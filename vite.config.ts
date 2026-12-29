import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parseReleaseNotes, versionInfo } from './src/release/releaseNotes.ts'
import { NOT_FOUND_FILE, servedFile, type PathKind } from './src/site/notFound.ts'
import { exactPrecache } from './src/site/workerPrecache.ts'
import { ANALYTICS_SRC } from './src/site/analytics.ts'

// `vite preview` serves the PRODUCTION security headers from vercel.json (the
// catch-all rule), so the preview-build browser tests run under the real CSP
// — the dev server has none, which is how the data:-font and inline-script
// gotchas in CLAUDE.md used to slip through to production.
function productionHeaders(): Record<string, string> {
  const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
    headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>
  }
  const all = vercel.headers.find((r) => r.source === '/(.*)')?.headers ?? []
  return Object.fromEntries(all.map((h) => [h.key, h.value]))
}

/**
 * `vite preview` answers an address that is no file of the build as Vercel
 * does (2026-11-18, audit A21): status 404 with dist/404.html, the site's own
 * not-found page (src/site/notFound.ts has the rule and the documentation's
 * words). Left alone, preview would answer such an address with the app's
 * index.html and status 200 (its single-page fallback), so no browser test
 * could see the status production gives. Without a 404.html it answers as
 * Vercel's default does: 404 and a bare line. Preview only: the dev server
 * is untouched.
 */
function previewNotFound(): Plugin {
  return {
    name: 'fermatina-preview-not-found',
    configurePreviewServer(server) {
      const dist = path.resolve(server.config.root, server.config.build.outDir)
      const kindOf = (rel: string): PathKind => {
        try {
          const s = statSync(path.join(dist, rel))
          return s.isFile() ? 'file' : s.isDirectory() ? 'dir' : null
        } catch {
          return null
        }
      }
      const headers = productionHeaders()
      server.middlewares.use((req, res, next) => {
        if ((req.method !== 'GET' && req.method !== 'HEAD') || servedFile(req.url ?? '/', kindOf) !== null) return next()
        const page = path.join(dist, NOT_FOUND_FILE)
        const body = existsSync(page) ? readFileSync(page) : Buffer.from('404: NOT_FOUND\n')
        res.statusCode = 404
        for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
        res.setHeader('Content-Type', existsSync(page) ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8')
        res.setHeader('Content-Length', String(body.length))
        res.end(req.method === 'HEAD' ? undefined : body)
      })
    },
  }
}

/**
 * Visit counting (2026-12-06, src/site/analytics.ts): index.html and every
 * search page load /_vercel/insights/script.js, which Vercel serves on the
 * deployment; it is no file of the build. Left alone, the dev server answers
 * a browser's request for it with 404 (seen in Chromium, 2026-12-06) and
 * `vite preview` with the not-found page: a console error on every load of
 * the app and of every page, which the browser tests that collect console
 * messages count. Both answer it here with an empty script instead: what the
 * real one amounts to in a browser test, where it stops on its first
 * statement (it returns when navigator.webdriver is set; read in the live
 * script, version 0.1.3, 2026-12-06) and sends nothing; and no visit on this
 * machine is ever counted. GET and HEAD of that one address only; nothing of
 * the build changes.
 */
function vercelInsightsStandIn(): Plugin {
  const answer: Connect.NextHandleFunction = (req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || (req.url ?? '').split(/[?#]/)[0] !== ANALYTICS_SRC) return next()
    const body = Buffer.from('/* Vercel Web Analytics is served by Vercel on the deployment; this is the local stand-in (vite.config.ts). */\n')
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Length', String(body.length))
    res.end(req.method === 'HEAD' ? undefined : body)
  }
  return {
    name: 'fermatina-vercel-insights-stand-in',
    configureServer(server) {
      server.middlewares.use(answer)
    },
    configurePreviewServer(server) {
      server.middlewares.use(answer)
    },
  }
}

/**
 * Precache CLOSURE (workbox manifestTransform): any chunk a precached file
 * imports statically is precached too, followed transitively. Otherwise a
 * precached shell file (Quick Search, the fretboard, Drill …) fails offline
 * on a fresh install the moment a refactor splits one of its imports into a
 * new chunk — the old fix was to list each such chunk by name (prng,
 * fingeringStore, moduleIndex, scaleParser), which breaks on every split.
 * `npm run check:sw` verifies the result.
 */
const DIST_DIR = new URL('./dist/', import.meta.url)
type PrecacheEntry = { url: string; revision: string | null; size: number }
function addStaticImportClosure(entries: PrecacheEntry[]): { manifest: PrecacheEntry[]; warnings: string[] } {
  const manifest = [...entries]
  const seen = new Set(manifest.map((e) => e.url))
  const queue = manifest.map((e) => e.url).filter((u) => u.startsWith('assets/') && u.endsWith('.js'))
  while (queue.length) {
    const url = queue.shift()!
    const file = new URL(url, DIST_DIR)
    if (!existsSync(file)) continue
    const source = readFileSync(file, 'utf8')
    for (const m of source.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)) {
      const dep = `assets/${m[1]}`
      if (seen.has(dep)) continue
      seen.add(dep)
      // Hashed file names: the name is the revision.
      manifest.push({ url: dep, revision: null, size: statSync(new URL(dep, DIST_DIR)).size })
      queue.push(dep)
    }
  }
  return { manifest, warnings: [] }
}

/**
 * Release notes + the build's version file (W9b). release-notes.json (repo
 * root, newest first) is the source; a malformed file fails the build. The
 * app gets its own release number and note (`__APP_RELEASE__`), and every
 * build publishes dist/version.json — build id, date, release, critical,
 * criticalSince, one-line notes in EN/PT/ES — which a running app fetches to
 * show "What's new" and to tell a critical update. It is NOT precached (the
 * globs below have no *.json): the network copy describes the waiting version.
 */
const RELEASES = parseReleaseNotes(JSON.parse(readFileSync(new URL('./release-notes.json', import.meta.url), 'utf8')))
const BUILD_DATE = new Date().toISOString().slice(0, 10)
function buildId(): string {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_SHA
  if (fromVercel) return fromVercel.slice(0, 12)
  try {
    return execSync('git rev-parse --short=12 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return 'unknown'
  }
}
function versionJson(): Plugin {
  return {
    name: 'fermata-version-json',
    apply: 'build',
    generateBundle() {
      const info = versionInfo(RELEASES, buildId(), BUILD_DATE)
      this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify(info, null, 2)}\n` })
    },
  }
}

/**
 * The worker's precache answers a precached file at its own address only
 * (2026-11-19, review of audit A21): once vite-plugin-pwa has written
 * dist/sw.js (its closeBundle; this one runs after it, in sequence),
 * `exactPrecache` (src/site/workerPrecache.ts, pure, unit-tested; the why
 * and the documentation's addresses are there) turns Workbox's "clean URLs"
 * off on its one precacheAndRoute call, or stops the build naming what it
 * found. Nothing of the app needs a clean URL: its one page is index.html,
 * answered at `/` by the directory index (unchanged) and at /index.html
 * itself; the manifest's start_url and shortcut are `/` and `/?view=drill`.
 * `npm run check:sw` checks the result.
 */
function workerExactPrecache(): Plugin {
  return {
    name: 'fermatina-worker-exact-precache',
    apply: 'build',
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        const file = new URL('sw.js', DIST_DIR)
        writeFileSync(file, exactPrecache(readFileSync(file, 'utf8')))
      },
    },
  }
}

/**
 * The first screen's own files are asked for with the entry, not after it has
 * run (release 23): StudioView and what it is made of came one step later, and
 * on a slow phone the first key half a second later (measured: a mid-range
 * phone's speed, 1.6 Mbit/s). Classic loads them for nothing, once.
 */
function firstScreenPreload(): Plugin {
  return {
    name: 'fermatina-first-screen-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const files = new Set<string>()
        const add = (file: string) => {
          const chunk = bundle?.[file]
          if (files.has(file) || chunk?.type !== 'chunk') return
          files.add(file)
          chunk.imports.forEach(add)
        }
        const first = Object.values(bundle ?? {}).find((c) => c.type === 'chunk' && c.name === 'StudioView')
        if (!first) throw new Error('fermatina-first-screen-preload: StudioView is no longer a chunk of its own')
        add(first.fileName)
        return [...files]
          .filter((file) => !html.includes(file))
          .map((file) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${file}` }, injectTo: 'head' as const }))
      },
    },
  }
}

/** Entry module of a translated-content chunk (see chunkFileNames). */
function isTranslatedContent(modulePath: string): boolean {
  return modulePath.includes('/src/i18n/content/') || /\/src\/.+\.[a-z]{2}\.(ts|json)$/.test(modulePath)
}

export default defineConfig({
  // The build's UTC date, shown in Settings ("Fermatina · build 2026-10-31",
  // W11-A). src/buildInfo.ts reads it; unit tests run without it.
  define: {
    __BUILD_DATE__: JSON.stringify(BUILD_DATE),
    // This build's newest release and its note (src/buildInfo.ts) — never
    // the build id, so a commit without code changes ships no update the same
    // UTC day (__BUILD_DATE__ above does change the bundle on a later day).
    __APP_RELEASE__: JSON.stringify({ release: RELEASES[0].release, notes: RELEASES[0].notes }),
  },
  preview: {
    headers: productionHeaders(),
  },
  plugins: [
    react(),
    tailwindcss(),
    versionJson(),
    firstScreenPreload(),
    // Before previewNotFound: preview would answer the counter's address with the not-found page.
    vercelInsightsStandIn(),
    previewNotFound(),
    VitePWA({
      // 'prompt' (audit W9-06 / D-21): a new version installs in the background
      // and WAITS; the "new version — reload" toast asks, and only the
      // learner's tap activates it (usePWA.ts). 'autoUpdate' reloaded the page
      // a few seconds after launch without asking.
      registerType: 'prompt',
      manifest: {
        // The name a person reads (2026-11-14: Fermata became Fermatina). The
        // installed app's start_url, scope and shortcut address are unchanged
        // (there is no `id`): an installed copy keeps being the same app.
        name: 'Fermatina — Music Theory',
        short_name: 'Fermatina',
        description: 'Learn to read and play music on the piano or the classical guitar, from the first note to grade 5. Free, with no account and no ads. Works offline.',
        theme_color: '#f5efe2',
        background_color: '#f5efe2',
        display: 'standalone',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'Start Drill',
            short_name: 'Drill',
            url: '/?view=drill',
            icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
      },
      workbox: {
        // The FIRST install takes control of the open page at once, so runtime
        // caching (samples, notation, lesson data) works from the first
        // session — as it did under autoUpdate. Updates wait for the learner:
        // prompt mode adds no skipWaiting on install (only a SKIP_WAITING
        // message handler the toast's Reload sends). Spelled out as `false` so
        // it cannot come back by accident; src/__tests__/promptModeWorker.test.ts
        // fails if it does.
        clientsClaim: true,
        skipWaiting: false,
        // W9b: a worker can count the app's open windows for a page about to
        // apply an update silently (public/sw-window-count.js; a tab that
        // cannot say it is idle counts as busy — src/services/otherTabs.ts).
        // And it asks again for a file of the app that is "not found"
        // (public/sw-not-found.js), so a 404 kept by the browser cannot hold
        // back an update.
        importScripts: ['sw-window-count.js', 'sw-not-found.js'],
        // EVERY JS and CSS file of the build is precached (W9b, superseding
        // D-22's "load on demand" for code chunks): app code, every level's
        // curriculum / exercises / templates, VexFlow, and every translated-
        // content `i18n-*` chunk. This includes the lazy Fretboard, Quick
        // Search and W11-B NeckView, plus Explore / Learn / StaffNotation /
        // celebrationSound; Drill and its shared prng must work from a fresh
        // offline install (the manifest's "Start Drill" shortcut). Views must
        // open offline after one online visit, even without an HTTP cache;
        // usePWA warms files loaded before the worker took control.
        // A page still running an older build — an
        // update waiting, "Later" — then never needs the server for its own
        // files: after a deploy those URLs are gone from the server, and a
        // view or level opened for the first time used to fail until the
        // reload. Cost (measured, CLAUDE.md PWA section): the precache grows
        // to the whole code bundle, downloaded once, AFTER the page has
        // loaded (the worker registers on window load — first paint is not
        // delayed), then only changed files per update (hashed names).
        // Audio samples stay on demand (runtime-cached below). `npm run
        // check:sw` fails if any JS/CSS file is not precached.
        globPatterns: ['**/*.{css,html,ico,png,svg,woff2}', 'assets/**/*.js'],
        // The search pages (2026-11-14, scripts/pages/: /en/, /pt/, /es/ and
        // everything under them, their /pages.css and the shared preview
        // image /og.png) are for search engines and visitors from a link, not
        // the app: never precached (a learner's install never downloads them;
        // the pages are written after `vite build`, the image is in public/).
        // The workbox default ignore is kept. `npm run check:sw` fails if one
        // of them is precached. The tester's sheet (2026-11-14, /test/: its
        // page, script and stylesheet, written after `vite build` like the
        // search pages) is not the app either: `test/**` is never precached
        // (check:sw fails if this entry or a precached test/ file appears).
        // /favicon.ico (2026-11-15) is for whatever asks for it without
        // reading a page (search engines, old browsers); no page links it
        // and the app never uses it: not precached (check:sw fails if it is).
        // /404.html (2026-11-18, the site's not-found page, written after
        // `vite build` like the search pages) is the server's answer to an
        // address that is no file, never the app's: not precached either.
        // The pages' pictures of the app (/pictures/) and their drawn music
        // (/notation/) are only theirs: not precached (check:sw fails if one is).
        globIgnores: ['**/node_modules/**/*', 'en/**', 'pt/**', 'es/**', 'pictures/**', 'notation/**', 'pages.css', 'og.png', 'test/**', 'favicon.ico', '404.html'],
        // The worker's navigation fallback answers a navigation with the app's
        // index.html; since 2026-11-18 only for the app's own address (the
        // allowlist below), and this denylist is the second lock behind it,
        // naming what must never be answered with the app even if the
        // allowlist is ever widened. robots.txt and sitemap.xml (for search
        // engines: 2026-11-14) are files, not pages of the app, and the search
        // pages are pages of their own: a browser the worker controls gets
        // them from the server too — someone with the app installed who
        // follows a link to a lesson page gets the page, not the app. So does
        // the tester's sheet, /test/ (2026-11-14): a tester with the app
        // installed who opens /test/ gets the sheet, not the app. So does
        // /favicon.ico (2026-11-15), which is not precached: added when the
        // fallback answered every navigation (a typed /favicon.ico then got
        // the app's shell, measured on the build); since 2026-11-18 the
        // allowlist alone keeps it from the app, and the entry stays as the
        // second lock, like the others.
        // `npm run check:sw` tests every generated page against this list —
        // and only it can: while the allowlist stands, no address on this
        // list reaches the fallback, so no browser test sees an entry go.
        navigateFallbackDenylist: [/^\/robots\.txt$/, /^\/sitemap\.xml$/, /^\/favicon\.ico$/, /^\/(?:en|pt|es)(?:[/?#]|$)/, /^\/test(?:[/?#]|$)/],
        // And the fallback answers ONLY the app's own address (2026-11-18,
        // audit A21): `/` (or /index.html) with any query — the share links,
        // ?lesson=, ?view=drill of the manifest's shortcut. The app reads no
        // path (it has none), so any other address is nobody's: the server
        // answers it with the not-found page and status 404, as it does for a
        // browser without the app; offline it gets the browser's own "no
        // connection" — before this, the worker showed the app at a mistyped
        // address. Workbox tests pathname + search against it (the hash never
        // reaches it). `npm run check:sw` tests both lists.
        navigateFallbackAllowlist: [/^\/(?:index\.html)?(?:\?|$)/],
        // A precached file's static imports, transitively — a no-op while the
        // globs take every chunk; kept so narrowing them can never leave a
        // precached file with an import that is not.
        manifestTransforms: [addStaticImportClosure],
        runtimeCaching: [
          // The recordings of the piano and the guitar, the hall they stand in
          // and the metronome's two clicks: fetched as they are needed, kept
          // for a year, so what was heard once is heard offline too. A file's
          // name carries what is in it (scripts/sounds/pack.mjs), so a new
          // recording is a new address. maxEntries holds every file of every
          // sound with room to spare: check:sw counts them.
          {
            urlPattern: /\/samples\/(?:piano2|guitar2|guitar-warm|guitar-deep|piano-upright|hall|click)\/.*\.mp3$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'recordings',
              expiration: { maxEntries: 1200, maxAgeSeconds: 365 * 24 * 60 * 60, purgeOnQuotaError: true },
            },
          },
          // (The caches of the recordings before release 42, piano-samples and
          // guitar-samples, are deleted by usePWA once this worker controls the
          // page. Their files stay on the server for one release, for a page
          // still running the version before: then public/samples/piano and
          // public/samples/guitar can go.)
          // (The code-chunk runtime caches of before W9b — vexflow-cache,
          // content-cache, app-chunks — are gone: every chunk is precached.
          // usePWA deletes the old caches once this worker controls the page.)
        ],
      },
      // Dev service worker disabled: a registered SW during development
      // serves stale-cached modules and causes confusing behavior. Production
      // registration is unaffected.
      devOptions: {
        enabled: false,
      },
    }),
    // After VitePWA has written dist/sw.js: its precache answers exact addresses only.
    workerExactPrecache(),
  ],
  build: {
    rollupOptions: {
      output: {
        // Translated content gets an `i18n-` file-name prefix: any chunk whose
        // entry module lives under src/i18n/content/ (the PT/ES overlays,
        // loaded per language and level) or is a language-suffixed data file
        // (e.g. moduleTitles.pt.ts). `npm run check:sw` finds every overlay
        // chunk by it (and by the loader's glob map) and fails if one is not
        // precached.
        chunkFileNames(chunk) {
          const entry = chunk.facadeModuleId?.replace(/\\/g, '/') ?? '';
          return isTranslatedContent(entry) ? 'assets/i18n-[name]-[hash].js' : 'assets/[name]-[hash].js';
        },
        manualChunks(id) {
          // Keep the stable renderer cacheable across new Studio releases.
          if (/node_modules\/(react-dom|react|scheduler)\//.test(id)) return 'react-runtime';
          if (id.includes('node_modules/vexflow')) return 'vexflow';
          if (id.includes('node_modules/framer-motion')) return 'framer-motion';
          if (id.includes('node_modules/zustand')) return 'zustand';
          if (id.includes('node_modules/react-i18next') || id.includes('node_modules/i18next')) return 'i18next';
        },
      },
    },
  },
})
