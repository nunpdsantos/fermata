# Gotchas

### Gotchas

- `src/core/` is fermata-owned (the original shared source project was deleted); it is the framework-agnostic theory engine — edit freely but keep it framework-agnostic.
- TypeScript strictness is fully on (`noUnusedLocals: true`, `noUnusedParameters: true` since WS6); prefix genuinely-needed-but-unused params with `_`.
- Three core files were removed (queryProcessor, parserRegistry, queryOptionHandler) because they had unresolvable imports to UI components from the old app.
- `visual.ts` has `SynthPresetName` inlined (was imported from a hook in the old app).
- Tailwind v4 uses CSS-first config (`@import "tailwindcss"` in index.css) + `@tailwindcss/vite` plugin.
- Framer Motion uses `<LazyMotion features={domAnimation}>` + `m` component (not `motion`).
- VexFlow 5.0 uses camelCase API: `numBeats`/`beatValue` (not `num_beats`/`beat_value`).
- VexFlow loads its music fonts as base64 `data:` FontFaces at runtime — the CSP in `vercel.json` must keep `font-src 'self' data:` or production notation renders missing-glyph boxes (the dev server has no CSP; `vite preview` and the preview e2e run do). Notation imports `vexflow/bravura` (Bravura + Academico only — the same fonts the full entry selects; `vexflowBravuraParity.test` proves identical SVG).
- `index.html` has TWO inline scripts (the saved night theme before first paint; starting again when a file of the app does not arrive). The CSP allows each by its exact sha256 hash in `vercel.json` — any edit to one, even whitespace, needs the new hash (`documentShell.test.ts` and `check:bundle` fail until it matches; production would silently block it).
- Header-only deploys never reach installed PWAs: the service worker precaches `index.html` WITH its response headers, and identical content means no SW update. Any `vercel.json` header change must be paired with a content change (e.g. the build comment atop `index.html`).
- **The seconds of a switch-over (2026-12-26).** While a new version replaces the old one, the server can answer 404 for a file of the app (seen on the live site in the first seconds of releases 33 and 35, one simulated visitor each; why Vercel does it is not known). `vercel.json` marked everything under `/assets/` "keep for a year", and a header rule there cannot tell a file from a 404, so browsers built on Chromium (Chrome, Samsung Internet, Edge) kept the 404: the app did not start for that visitor on later visits either, and somebody who had the app stayed on the old version, because Workbox fetches hashed files with the browser's cache allowed. Three things stand against it; keep all three:
  1. `/assets/` is kept for 60 seconds, never "immutable". It costs little: once the worker is installed, it serves the files.
  2. The second inline script of `index.html` asks again for the files that did not come, past the browser's cache, and starts the page again when they are there: at most three times in two minutes, never under somebody who has touched the app, and only while there is no screen (`#root` is empty, or holds the `data-view-missing` of `ViewSlot.tsx`): what else is missing, such as a shared link's own code, the app says itself.
  3. `public/sw-not-found.js` makes the worker ask once more for a file that is "not found", past the browser's cache.
  `e2e/start-again.spec.ts` acts all of it out (production build only).
- **A stand-in for framer-motion keeps one component for each tag** (31 December 2026). `new Proxy({}, { get: (_t, tag) => make(tag) })` makes a new component at every drawing, so React rebuilds everything under it and whatever had the focus loses it: `QuickSearch.test.tsx` failed once in 300 to 450 runs, when the course's rows arrived after the box had the focus. Keep them in a `Map`. The library itself has one for each tag; the app was never at fault.
