/**
 * Looks at every screen of the course on a real phone system: Safari in Apple's
 * iPhone simulator, Chrome on an Android phone set to each Samsung's screen.
 * A small server serves dist/ with probe.js in front of the app; the phone's
 * browser opens one address and goes through all the screens by itself, so
 * nothing emulates it. .github/workflows/phones.yml runs this.
 *
 *   npm run build, then
 *   node scripts/phones/look.mjs iphone "iPhone SE (3rd generation)" ...
 *   node scripts/phones/look.mjs android         (a running emulator, or a phone on USB: --as-is)
 *   node scripts/phones/look.mjs here [webkit]   (a browser on this computer, to try the script itself)
 *
 * Writes phones/<phone>/*.png, phones/<phone>.json and a summary; exits 1 when
 * something does not fit.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = path.join(root, 'dist');
const out = path.join(root, 'phones');
// Not 4190: Safari refuses that port (the Fetch standard's list of blocked ones).
const PORT = 4321;
const [kind, ...names] = process.argv.slice(2);

// ---- The screens: every step of every lesson, and the way in. ----
const source = readFileSync(path.join(root, 'src/studio/lesson/place.ts'), 'utf8').split('export const LESSONS = {')[1].split('} as const')[0];
const LESSONS = [...source.matchAll(/(\w+): \[([^\]]*)\]/g)].map((m) => [m[1], m[2].match(/\w+/g)]);
if (LESSONS.length < 36) throw new Error(`only ${LESSONS.length} lessons read from place.ts`);
const keys = readFileSync(path.join(root, 'src/studio/courseSave.ts'), 'utf8');
const [LESSON_KEY, FRONT_KEY] = ['LESSON_KEY', 'FRONT_KEY'].map((k) => keys.match(new RegExp(`${k} = '([^']+)'`))[1]);
const PHOTOGRAPHED = new Set(['first', 'played', 'path', 'chords', 'key.hear', 'high.tune', 'five.play', 'copy.one', 'mood.press', 'more.find', 'change.two']);
const screens = (instrument) => {
  const app = { 'music-theory-app': { state: { instrument, lastView: 'explore' }, version: 6 } };
  const front = { [FRONT_KEY]: { played: true, past: true } };
  return [
    { name: 'first', url: '/?try=start', ready: '.ft-front[data-step="first"] .ft-board', saved: app },
    { name: 'played', url: '/?try=start', ready: '.ft-front[data-step="first"] .ft-board', act: 'played', saved: app },
    { name: 'path', url: '/?try=start', ready: '.ft-climb', scrolls: true, saved: { ...app, ...front } },
    { name: 'along', url: '/?try=start', ready: '.ft-climb', act: 'along', saved: { ...app, ...front } },
    { name: 'chords', url: '/?try=start', ready: '.ft-climb', act: 'chords', saved: { ...app, ...front } },
    { name: 'explore', url: '/?view=explore', ready: '.ft-frame[data-topic]', scrolls: true, saved: app },
    ...LESSONS.flatMap(([id, steps]) =>
      steps.map((step, i) => ({
        name: `${id}.${step}`, url: `/?try=${id}`, ready: `.ft-lesson[data-step="${step}"] .ft-question`,
        saved: { ...app, [LESSON_KEY]: { open: id, at: { [id]: { step: i, runs: 0 } } } },
      })),
    ),
  ].map((s, n) => ({ ...s, n }));
};

// ---- The server. ----
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const probe = readFileSync(path.join(root, 'scripts/phones/probe.js'), 'utf8');
let run = null;
/** What the phone asked for last, to say where it stopped. */
const asked = [];
const body = async (req) => {
  let text = '';
  for await (const part of req) text += part;
  return text;
};
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://phone');
  asked.push(`${new Date().toISOString().slice(14, 19)} ${req.method} ${req.url}`);
  const send = (type, content) => res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(content);
  if (pathname === '/__phones/probe.js') return send(TYPES['.js'], `const JOB = ${JSON.stringify(run.jobs[run.at] ?? run.jobs[0])};\n${probe}`);
  if (pathname === '/__phones/report') {
    const { n, ...result } = JSON.parse(await body(req));
    const job = run.jobs[n];
    if (n === run.at) {
      if (PHOTOGRAPHED.has(job.name) || result.wrong.length) run.photo(job.name);
      run.results.push({ name: job.name, ...result });
      run.at = n + 1;
      run.heard = Date.now();
    }
    send(TYPES['.json'], JSON.stringify({ url: run.jobs[run.at]?.url ?? null }));
    if (run.at === run.jobs.length) run.finish();
    return;
  }
  let file = path.join(dist, path.normalize(decodeURIComponent(pathname)));
  const there = file.startsWith(dist) && existsSync(file) && !statSync(file).isDirectory();
  // No service worker, which would keep one phone's page for the next, and no visit counter.
  if (/^\/(sw|workbox)/.test(pathname) || (!there && path.extname(pathname))) return res.writeHead(404).end();
  if (!there) file = path.join(dist, 'index.html');
  if (file.endsWith('index.html')) return send(TYPES['.html'], readFileSync(file, 'utf8').replace(/<head[^>]*>/, '$&<script src="/__phones/probe.js"></script>'));
  send(TYPES[path.extname(file)] ?? 'application/octet-stream', readFileSync(file));
});
await new Promise((r) => server.listen(PORT, r));

/** Sends one phone through the screens; `open` takes it to an address, `shot` photographs it. */
async function visit(phone, instrument, { open, shot }) {
  const label = `${phone}${instrument === 'guitar' ? ', guitar' : ''}`;
  const folder = path.join(out, label.replace(/[^\w ,-]/g, '').replace(/[ ,]+/g, '-'));
  mkdirSync(folder, { recursive: true });
  const started = Date.now();
  const results = await new Promise((resolve, reject) => {
    const jobs = screens(instrument);
    run = { jobs, at: 0, results: [], heard: Date.now(), finish: () => resolve(run.results), photo: (name) => shot(path.join(folder, `${name}.png`)) };
    let again = 0;
    const watch = setInterval(() => {
      if (run.at === jobs.length) return clearInterval(watch);
      if (Date.now() - run.heard < (run.at ? 25_000 : 90_000)) return;
      // The browser stalled or was never ready: open the same screen again.
      if (++again > 3) {
        clearInterval(watch);
        shot(path.join(folder, 'stuck.png'));
        return reject(new Error(`${label}: stuck at ${jobs[run.at].name}`));
      }
      console.log(`${label}: nothing heard at ${jobs[run.at].name}, opening it again; asked last for\n   ${asked.slice(-6).join('\n   ')}`);
      shot(path.join(folder, `stalled-${again}.png`));
      run.heard = Date.now();
      open(`http://localhost:${PORT}${jobs[run.at].url}`);
    }, 1000);
    open(`http://localhost:${PORT}${jobs[0].url}`);
  });
  const wrong = results.filter((r) => r.wrong.length);
  const view = results.find((r) => r.view)?.view;
  writeFileSync(`${folder}.json`, JSON.stringify({ label, view, results }, null, 1));
  const line = `| ${label} | ${view ? `${view[0]} × ${view[1]} at ${view[2]}` : '?'} | ${results.length} | ${wrong.length || 'none'} | ${Math.round((Date.now() - started) / 1000)} s |`;
  console.log(line);
  for (const r of wrong.slice(0, 30)) console.log(`   ${r.name}: ${r.wrong.join('; ')}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + '\n' + wrong.map((r) => `| | ${r.name} | ${r.wrong.join('; ')} | | |\n`).join(''));
  return wrong.length;
}
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, '| Phone | Page inside the browser | Screens | Do not fit | Time |\n|---|---|---|---|---|\n');

const sh = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
let failed = 0;

if (kind === 'iphone') {
  const simctl = (...args) => sh('xcrun', 'simctl', ...args);
  const runtime = JSON.parse(simctl('list', 'runtimes', '-j')).runtimes.filter((r) => r.isAvailable && r.platform === 'iOS').at(-1);
  console.log(`${runtime.name}; phones it can be: ${runtime.supportedDeviceTypes.filter((d) => d.productFamily === 'iPhone').map((d) => d.name).join(', ')}`);
  for (const name of names) {
    const type = runtime.supportedDeviceTypes.find((d) => d.name === name);
    if (!type) throw new Error(`${runtime.name} has no ${name}`);
    const id = simctl('create', `Fermatina ${name}`, type.identifier, runtime.identifier).trim();
    simctl('boot', id);
    simctl('bootstatus', id, '-b');
    const phone = { open: (url) => simctl('openurl', id, url), shot: (file) => simctl('io', id, 'screenshot', file) };
    failed += await visit(name, 'piano', phone);
    if (name === names[0]) failed += await visit(name, 'guitar', phone);
    simctl('shutdown', id);
    simctl('delete', id);
  }
} else if (kind === 'android') {
  const adb = (...args) => sh('adb', ...args);
  const shell = (line) => adb('shell', line);
  const chrome = 'com.android.chrome';
  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  const phone = {
    open: (url) => shell(`am start -a android.intent.action.VIEW -d '${url}' ${chrome}`),
    shot: (file) => writeFileSync(file, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 })),
  };
  console.log(`Android ${shell('getprop ro.build.version.release').trim()}, Chrome ${shell(`dumpsys package ${chrome}`).match(/versionName=(\S+)/)?.[1]}`);
  if (names.includes('--as-is')) failed += await visit(shell('getprop ro.product.model').trim(), 'piano', phone);
  else {
    // Real screens: pixels, and the density the phone leaves the factory with.
    const SAMSUNGS = [
      ['Galaxy S20 FE', '1080x2400', 420],
      ['Galaxy S20 FE, large text', '1080x2400', 420, 1.3],
      ['Galaxy S20 FE, everything larger', '1080x2400', 480, 1.3],
      ['Galaxy S25', '1080x2340', 480],
      ['Galaxy S25 Ultra', '1440x3120', 600],
      ['Galaxy A16', '1080x2340', 450],
      ['Galaxy Z Flip', '1080x2640', 420],
      ['Galaxy Z Fold, closed', '904x2316', 420],
      ['Galaxy Z Fold, open', '1812x2176', 420],
    ];
    const chosen = names.length ? SAMSUNGS.filter(([n]) => names.some((x) => n.startsWith(x))) : SAMSUNGS;
    // The welcome Chrome shows once, and the three buttons a Samsung has under the page.
    shell(`am set-debug-app --persistent ${chrome}`);
    shell(`pm grant ${chrome} android.permission.POST_NOTIFICATIONS`);
    shell(`echo '_ --disable-fre --no-first-run --no-default-browser-check --disable-features=Vulkan,DefaultANGLEVulkan' > /data/local/tmp/chrome-command-line`);
    shell('cmd overlay enable com.android.internal.systemui.navbar.threebutton || true');
    for (const [name, size, density, text = 1] of chosen) {
      shell(`am force-stop ${chrome}`);
      shell(`wm size ${size}`);
      shell(`wm density ${density}`);
      shell(`settings put system font_scale ${text}`);
      await new Promise((r) => setTimeout(r, 4000));
      failed += await visit(name, 'piano', phone);
      if (name === chosen[0][0]) failed += await visit(name, 'guitar', phone);
    }
    shell('wm size reset; wm density reset; settings put system font_scale 1.0');
  }
} else if (kind === 'here') {
  const browser = await (await import('@playwright/test'))[names[0] ?? 'chromium'].launch();
  for (const instrument of ['piano', 'guitar']) {
    const page = await browser.newPage({ viewport: { width: 412, height: 778 }, isMobile: true, hasTouch: true });
    failed += await visit('This computer', instrument, { open: (url) => void page.goto(url).catch(() => {}), shot: () => {} });
    await page.close();
  }
  await browser.close();
} else throw new Error('Say iphone, android or here (see the top of this file).');

server.close();
console.log(failed ? `${failed} screens do not fit` : 'Every screen fits.');
process.exit(failed ? 1 : 0);
