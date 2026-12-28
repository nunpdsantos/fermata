/**
 * Looks at every screen of the course, and the rest of the app, on real phone and
 * tablet systems: Safari in Apple's iPhone and iPad simulators, Chrome on an
 * Android phone set to each Samsung's screen. With the piano, then the guitar
 * (a few lessons with it; all of them on one phone of each make).
 * A small server serves dist/ with probe.js in front of the app; the phone's
 * browser opens one address and goes through all the screens by itself, so
 * nothing emulates it. .github/workflows/phones.yml runs this.
 *
 *   npm run build, then
 *   node scripts/phones/look.mjs iphone "iPhone SE (3rd generation)" ...
 *   node scripts/phones/look.mjs android         (a running emulator, or a phone on USB: --as-is)
 *   node scripts/phones/look.mjs here webkit 1133x650 412x778 [--app]   (a browser on this computer at these
 *                                                sizes; --app leaves most lessons out,
 *                                                --only=circle,hands.both looks at those alone)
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
const PORT = Number(process.env.PHONES_PORT ?? 4517);
const [kind, ...names] = process.argv.slice(2);
const only = names.find((n) => n.startsWith('--only='))?.slice(7).split(',');

// ---- The screens: every step of every lesson, and the way in. ----
const source = readFileSync(path.join(root, 'src/studio/lesson/place.ts'), 'utf8').split('export const LESSONS = {')[1].split('} as const')[0];
const LESSONS = [...source.matchAll(/(\w+): \[([^\]]*)\]/g)].map((m) => [m[1], m[2].match(/\w+/g)]);
if (LESSONS.length < 36) throw new Error(`only ${LESSONS.length} lessons read from place.ts`);
const keys = readFileSync(path.join(root, 'src/studio/courseSave.ts'), 'utf8');
const [LESSON_KEY, FRONT_KEY] = ['LESSON_KEY', 'FRONT_KEY'].map((k) => keys.match(new RegExp(`${k} = '([^']+)'`))[1]);
const PHOTOGRAPHED = new Set(['first', 'played', 'players', 'place.line', 'place.level', 'home', 'today', 'drills', 'path', 'map', 'skill.read', 'skill.rhythm', 'skill.ear', 'path.2', 'steps.shapes', 'intervals.both', 'write.tune', 'one.back', 'five.say', 'sing.tune', 'bass.meet', 'far.time', 'off.gap', 'triplets.which', 'names', 'songs', 'chords', 'key.hear', 'high.tune', 'five.play', 'copy.one', 'mood.press', 'more.find', 'change.two', 'along', 'circle.round', 'dim.look', 'grand.line', 'turn.line', 'hands.both', 'dictation.rhythm', 'two.alone', 'voices.high', 'long.page', 'both.both', 'cadences.all', 'voices.low', 'aug.look', 'pulse.lower', 'ground.carry', 'chords.say', 'chords.time', 'ties.hear', 'beat.order', 'scales.all', 'duet.both', 'dominant.party', 'close.bass', 'ornament.look', 'whole.whole', 'both.under', 'walk.long', 'waltz.time', 'piece.both', 'broken.time', 'whole.look', 'moving.read', 'eight.read']);
const NAVIGATION_KEY = readFileSync(path.join(root, 'src/studio/session.ts'), 'utf8').match(/storageKey = '([^']+)'/)[1];
/** Of the steps to practise, those with the most on screen: the line at home, the grade, the step in it, its screen. */
const PRACTICE = [
  ['octave.find', 1, 1, 1, 'find'], ['far.high', 1, 2, 0, 'high'], ['far.say', 1, 2, 0, 'say'], ['far.time', 1, 2, 0, 'time'],
  ['bass.meet', 1, 2, 1, 'meet'], ['bass.line', 1, 2, 1, 'line'], ['keys.line', 1, 2, 2, 'line'], ['sight.time', 1, 2, 3, 'time'],
  ['sixteenths.hear', 2, 2, 0, 'hear'], ['sixteenths.tap', 2, 2, 0, 'tap'], ['off.gap', 2, 2, 1, 'gap'], ['triplets.value', 2, 2, 2, 'value'], ['triplets.which', 2, 2, 2, 'which'],
  ['three.echo', 3, 1, 0, 'echo'], ['steps.shapes', 3, 1, 1, 'shapes'], ['mood.chord', 3, 1, 3, 'chord'], ['intervals.both', 3, 2, 1, 'both'], ['chords.third', 3, 2, 2, 'third'], ['write.tune', 3, 2, 3, 'tune'],
  ['one.back', 4, 1, 0, 'back'], ['three.along', 4, 1, 1, 'along'], ['five.say', 4, 1, 2, 'say'], ['minor.read', 4, 2, 2, 'read'], ['sing.tune', 4, 2, 3, 'tune'],
  ['grand.line', 1, 3, 0, 'line'], ['tenor.first', 1, 3, 2, 'tenor'], ['turn.line', 1, 3, 3, 'line'],
  ['silent.gap', 2, 3, 1, 'gap'], ['compound.tap', 2, 3, 2, 'tap'], ['hands.both', 2, 3, 3, 'both'],
  ['signs.line', 1, 4, 0, 'line'], ['alto.alto', 1, 4, 1, 'alto'], ['voices.say', 1, 4, 2, 'say'], ['voices.high', 1, 4, 2, 'high'], ['long.page', 1, 4, 3, 'page'],
  ['quick.gap', 2, 4, 0, 'gap'], ['halves.value', 2, 4, 1, 'value'], ['both.both', 2, 4, 3, 'both'],
  ['augmented.chord', 3, 4, 0, 'chord'], ['augmented.echo', 3, 4, 0, 'echo'], ['cadences.closed', 3, 4, 2, 'closed'], ['cadences.all', 3, 4, 2, 'all'], ['voices.ways', 3, 4, 3, 'ways'], ['voices.low', 3, 4, 3, 'low'],
  ['jumps.read', 4, 4, 2, 'read'], ['clefs.say', 4, 4, 3, 'say'],
  ['four.line', 1, 5, 0, 'line'], ['clefs.time', 1, 5, 1, 'time'], ['chords.say', 1, 5, 2, 'say'], ['chords.build', 1, 5, 2, 'build'], ['chords.time', 1, 5, 2, 'time'], ['page.page', 1, 5, 3, 'page'],
  ['ties.hear', 2, 5, 0, 'hear'], ['ties.which', 2, 5, 0, 'which'], ['across.gap', 2, 5, 1, 'gap'], ['beat.order', 2, 5, 2, 'order'], ['beat.tap', 2, 5, 2, 'tap'], ['bars.hear', 2, 5, 3, 'hear'],
  ['every.small', 3, 5, 0, 'small'], ['dominant.chord', 3, 5, 1, 'chord'], ['scales.minors', 3, 5, 2, 'minors'], ['scales.all', 3, 5, 2, 'all'], ['duet.both', 3, 5, 3, 'both'],
  ['four.along', 4, 5, 0, 'along'], ['modes.along', 4, 5, 1, 'along'], ['free.read', 4, 5, 2, 'read'], ['all.tune', 4, 5, 3, 'tune'],
  ['steps.walk', 5, 1, 0, 'walk'], ['major.wrong', 5, 1, 1, 'wrong'], ['major.time', 5, 1, 1, 'time'],
  ['chords.major', 5, 2, 1, 'major'], ['chords.look', 5, 2, 1, 'look'], ['three.line', 5, 2, 3, 'line'],
  ['turned.first', 5, 3, 2, 'first'], ['relatives.round', 5, 3, 3, 'round'], ['blues.which', 5, 4, 2, 'which'],
  ['sevenths.add', 5, 5, 0, 'add'], ['cadences.name', 5, 5, 2, 'name'], ['cadences.time', 5, 5, 2, 'time'], ['every.alone', 5, 5, 3, 'alone'],
  ['two.read', 1, 3, 4, 'read'], ['moving.read', 1, 4, 4, 'read'], ['eight.read', 1, 5, 4, 'read'], ['eight.time', 1, 5, 4, 'time'],
  ['bottom.chord', 3, 3, 1, 'chord'], ['dictation.rhythm', 3, 3, 3, 'rhythm'], ['others.along', 4, 3, 2, 'along'], ['two.alone', 4, 3, 3, 'alone'],
];
/** The pieces for two hands in each grade (src/studio/front/course.ts); the act in probe.js says when there are others. */
const PIECES = { piano: [0, 5, 5, 5, 4], guitar: [0, 5, 5, 4, 4] };
const TOPICS = ['notes', 'intervals', 'chords', 'scales', 'keys', 'progressions'];
/** The rest of the app: Explore's subjects, what opens over them, the old lessons, practice, Classic and the public pages. */
const rest = (app) => {
  const at = (topic) => ({ ...app, [NAVIGATION_KEY]: { topic, path: 'explore' } });
  const over = (name) => ({ name: `over.${name}`, url: '/?view=explore', ready: '.ft-frame[data-topic]', act: name, scrolls: true, photo: true, saved: at('chords') });
  return [
    ...TOPICS.map((topic) => ({ name: `explore.${topic}`, url: '/?view=explore', ready: `.ft-frame[data-topic="${topic}"]`, scrolls: true, instrument: topic !== 'keys', photo: true, saved: at(topic) })),
    ...['instrument', 'search', 'settings', 'lessons', 'practise'].map(over),
    ...['explore', 'learn', 'drill'].map((view) => ({ name: `classic.${view}`, url: `/?classic=1&view=${view}`, ready: `#${view}-panel button`, scrolls: true, photo: true, saved: app })),
    { name: 'page.home', url: '/pt/', ready: 'h1', scrolls: true, photo: true, saved: app },
    { name: 'page.lessons', url: '/en/lessons/', ready: 'h1', scrolls: true, photo: true, saved: app },
    { name: 'page.test', url: '/test/', ready: 'h1', scrolls: true, photo: true, saved: app },
  ];
};
const HOME = '.ft-front[data-step="home"] .ft-go';
const screens = (instrument, course) => {
  const app = { 'music-theory-app': { state: { instrument, lastView: 'explore' }, version: 6 } };
  // Somebody on the course: Explore is the simple one. Whoever used the app before it keeps every tool there (src/studio/session.ts).
  const front = { [FRONT_KEY]: { played: true, past: true }, [NAVIGATION_KEY]: { path: 'learn', tools: false } };
  // The first tune greets whoever has done nothing yet, an instrument chosen or not (src/state/welcomeGate.ts).
  const fresh = { ...app, 'fermata-welcome-v1': 'pending' };
  return [
    { name: 'first', url: '/', ready: '.ft-front[data-step="first"] .ft-board', saved: fresh },
    { name: 'played', url: '/', ready: '.ft-front[data-step="first"] .ft-board', act: 'played', saved: fresh },
    { name: 'players', url: '/', ready: '.ft-front[data-step="first"] .ft-board', act: 'players', saved: fresh },
    ...['line', 'level'].map((name) => ({ name: `place.${name}`, url: '/', ready: '.ft-front[data-step="first"] .ft-board', act: name, saved: fresh })),
    // Home always fits one screen, for whoever has only played the first tune and with the things of a day.
    { name: 'home', url: '/', ready: HOME, saved: { ...app, ...front } },
    { name: 'today', url: '/', ready: '.ft-today button', saved: { ...app, ...front, [FRONT_KEY]: { played: true, level: 1, last: 'names', steps: { 'read.five': 1, 'rhythm.long': 1 } }, [LESSON_KEY]: { open: null, at: Object.fromEntries(LESSONS.slice(1, 6).map(([id]) => [id, { step: 0, runs: 1, done: true }])) } } },
    { name: 'drills', url: '/', ready: HOME, act: 'drills', scrolls: true, saved: { ...app, ...front } },
    { name: 'path', url: '/', ready: HOME, act: 'course', scrolls: true, saved: { ...app, ...front } },
    { name: 'path.2', url: '/', ready: HOME, act: 'course', at: [2], scrolls: true, saved: { ...app, ...front } },
    ...['read', 'rhythm', 'ear', 'sing', 'build'].map((id, i) => ({ name: `skill.${id}`, url: '/', ready: HOME, act: 'skill', at: [i + 1], scrolls: true, saved: { ...app, ...front } })),
    ...PRACTICE.map(([name, ...at]) => ({ name, url: '/', ready: HOME, act: 'practice', at, saved: { ...app, ...front } })),
    // Half-way through the course, the lesson last opened well down the map.
    { name: 'map', url: '/', ready: HOME, act: 'later', scrolls: true, saved: { ...app, ...front, [FRONT_KEY]: { played: true, level: 3, last: 'scale' }, [LESSON_KEY]: { open: null, at: Object.fromEntries(LESSONS.slice(1, 20).map(([id]) => [id, { step: 0, runs: 1, done: true }])) } } },
    { name: 'names', url: '/', ready: HOME, act: 'names', scrolls: true, saved: { ...app, ...front, [FRONT_KEY]: { played: true, level: 3, last: 'scale' }, [LESSON_KEY]: { open: null, at: Object.fromEntries(LESSONS.slice(1, 20).map(([id]) => [id, { step: 0, runs: 1, done: true }])) } } },
    { name: 'songs', url: '/', ready: HOME, act: 'songs', scrolls: true, saved: { ...app, ...front } },
    { name: 'along', url: '/', ready: HOME, act: 'along', saved: { ...app, ...front } },
    { name: 'chords', url: '/', ready: HOME, act: 'chords', saved: { ...app, ...front } },
    // Every piece for two hands, both together, and one with the beat.
    ...PIECES[instrument].flatMap((many, i) =>
      Array.from({ length: many }, (_, n) => ({ name: `piece.${i + 1}.${n + 1}`, url: '/', ready: HOME, act: 'piece', at: [i + 1, n, 2, many], photo: n === many - 1, saved: { ...app, ...front } })),
    ),
    { name: 'piece.time', url: '/', ready: HOME, act: 'piece', at: [5, 0, 3, PIECES[instrument][4]], photo: true, saved: { ...app, ...front } },
    ...rest(app),
    ...(course ? LESSONS : LESSONS.slice(0, 2)).flatMap(([id, steps]) =>
      steps.map((step, i) => ({
        name: `${id}.${step}`, url: `/?try=${id}`, ready: `.ft-lesson[data-step="${step}"] .ft-question`,
        saved: { ...app, [LESSON_KEY]: { open: id, at: { [id]: { step: i, runs: 0 } } } },
      })),
    ),
  ].filter((s) => !only || only.some((x) => s.name.startsWith(x))).map((s, n) => ({ ...s, n, photo: s.photo || PHOTOGRAPHED.has(s.name) }));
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
      // The phone went down under the camera: this screen is opened again.
      if ((job.photo || result.wrong.length) && (await run.photo(job.name)) === false) return res.destroy();
      run.results.push({ name: job.name, ...result });
      run.at = n + 1;
      run.heard = Date.now();
    }
    send(TYPES['.json'], JSON.stringify({ url: run.jobs[run.at]?.url ?? null }));
    if (run.at === run.jobs.length) run.finish();
    return;
  }
  let file = path.join(dist, path.normalize(decodeURIComponent(pathname)));
  if (pathname !== '/' && existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');
  const there = file.startsWith(dist) && existsSync(file) && !statSync(file).isDirectory();
  // No service worker, which would keep one phone's page for the next, and no visit counter.
  if (/^\/(sw|workbox)/.test(pathname) || (!there && path.extname(pathname))) return res.writeHead(404).end();
  if (!there) file = path.join(dist, 'index.html');
  if (file.endsWith('index.html')) return send(TYPES['.html'], readFileSync(file, 'utf8').replace(/<head[^>]*>/, '$&<script src="/__phones/probe.js"></script>'));
  send(TYPES[path.extname(file)] ?? 'application/octet-stream', readFileSync(file));
});
await new Promise((r) => server.listen(PORT, r));

/** Sends one phone through the screens; `open` takes it to an address, `shot` photographs it. */
async function visit(phone, instrument, { open, shot }, course = instrument === 'piano') {
  const label = `${phone}${instrument === 'guitar' ? ', guitar' : ''}`;
  const folder = path.join(out, label.replace(/[^\w ,-]/g, '').replace(/[ ,]+/g, '-'));
  mkdirSync(folder, { recursive: true });
  const started = Date.now();
  const results = await new Promise((resolve, reject) => {
    const jobs = screens(instrument, course);
    const mine = (run = { jobs, at: 0, results: [], heard: Date.now(), finish: () => resolve(run.results), photo: (name) => shot(path.join(folder, `${name}.png`)) });
    let times = 0;
    const watch = setInterval(() => {
      if (mine.at === jobs.length) return clearInterval(watch);
      if (Date.now() - mine.heard < (mine.at ? 25_000 : 90_000)) return;
      // The browser stalled or was never ready: open the same screen again.
      if (++times > 8) {
        clearInterval(watch);
        return reject(new Error(`${label}: stuck at ${jobs[mine.at].name}`));
      }
      console.log(`${label}: nothing heard at ${jobs[mine.at].name}, opening it again; asked last for\n   ${asked.slice(-6).join('\n   ')}`);
      try {
        shot(path.join(folder, `stalled-${times}.png`));
      } catch {
        /* A photograph less. */
      }
      mine.heard = Date.now();
      open(`http://localhost:${PORT}${jobs[mine.at].url}`);
    }, 1000);
    open(`http://localhost:${PORT}${jobs[0].url}`);
  });
  const wrong = results.filter((r) => r.wrong.length);
  const view = results.find((r) => r.view)?.view;
  writeFileSync(`${folder}.json`, JSON.stringify({ label, view, results }, null, 1));
  const line = `| ${label} | ${view ? `${view[0]} × ${view[1]} at ${view[2]}` : '?'} | ${results.length} | ${wrong.length || 'none'} | ${Math.round((Date.now() - started) / 1000)} s |`;
  console.log(line);
  for (const r of results.filter((r) => r.settled)) console.log(`   (${r.name} settled late: ${r.settled})`);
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
  console.log(`${runtime.name}; it can be: ${runtime.supportedDeviceTypes.filter((d) => /iPhone|iPad/.test(d.productFamily)).map((d) => d.name).join(', ')}`);
  for (const name of names) {
    const type = runtime.supportedDeviceTypes.find((d) => d.name === name) ?? runtime.supportedDeviceTypes.find((d) => d.name.startsWith(name));
    if (!type) throw new Error(`${runtime.name} has no ${name}`);
    const id = simctl('create', `Fermatina ${name}`, type.identifier, runtime.identifier).trim();
    simctl('boot', id);
    simctl('bootstatus', id, '-b');
    /** A phone just switched on is busy for a while, and says no. */
    const patiently = (tell) => {
      for (let i = 0; ; i++) {
        try {
          return tell();
        } catch (e) {
          if (i === 8) throw e;
          console.log(`${name} is not ready (${String(e.stderr || e.message).trim().split('\n')[0]})`);
          execFileSync('sleep', ['10']);
        }
      }
    };
    patiently(() => simctl('launch', id, 'com.apple.mobilesafari'));
    execFileSync('sleep', ['5']);
    const phone = {
      open: (url) => patiently(() => simctl('openurl', id, url)),
      shot: (file) => patiently(() => simctl('io', id, 'screenshot', file)),
    };
    failed += await visit(name, 'piano', phone);
    failed += await visit(name, 'guitar', phone, name === 'iPhone 17');
    simctl('shutdown', id);
    simctl('delete', id);
  }
} else if (kind === 'android') {
  /** The line to the phone drops now and then: wait for it, tell it again where our server is, and repeat. */
  let screen = null;
  /** How often the phone itself went down and was started again. */
  let falls = 0;
  const online = () => /\tdevice$/m.test(sh('adb', 'devices'));
  const revive = () => {
    if (++falls > 6) throw new Error('the phone went down more than six times');
    console.log(`the phone went down: starting it again. ${readFileSync(path.join(root, 'emulator.log'), 'utf8').match(/^the emulator ended.*$/gm)?.at(-1) ?? 'It left no word.'}`);
    execFileSync(process.env.PHONES_UP, { stdio: 'ignore', timeout: 460_000 });
    if (screen) dress(...screen);
  };
  const again = (tell) => {
    for (let i = 0; ; i++) {
      try {
        return tell();
      } catch (e) {
        if (i === 5) throw e;
        console.log(`the line to the phone dropped (${String(e.stderr || e.message).trim().split('\n')[0]})`);
        try {
          for (let n = 0; n < 10 && !online(); n++) execFileSync('sleep', ['2']);
          if (!online() && process.env.PHONES_UP) revive();
          execFileSync('sleep', ['3']);
          sh('adb', 'reverse', `tcp:${PORT}`, `tcp:${PORT}`);
        } catch {
          /* Still away: the next turn waits again. */
        }
      }
    }
  };
  const adb = (...args) => again(() => sh('adb', ...args));
  const shell = (line) => adb('shell', line);
  const chrome = 'com.android.chrome';
  const phone = {
    open: (url) => {
      adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
      shell(`am start -a android.intent.action.VIEW -d '${url}' ${chrome}`);
    },
    /** False when the phone went down meanwhile: what it shows now is not the screen that was asked for. */
    shot: (file) => {
      const before = falls;
      const photo = again(() => execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 }));
      if (falls !== before) return false;
      writeFileSync(file, photo);
      return true;
    },
  };
  /** The welcome Chrome shows once, the three buttons a Samsung has under the page, and the Samsung's screen. */
  function dress(size, density, text) {
    shell(`am set-debug-app --persistent ${chrome}`);
    shell(`pm grant ${chrome} android.permission.POST_NOTIFICATIONS`);
    shell(`echo '_ --disable-fre --no-first-run --no-default-browser-check --disable-gpu-rasterization --disable-features=Vulkan,DefaultANGLEVulkan' > /data/local/tmp/chrome-command-line`);
    shell('cmd overlay enable com.android.internal.systemui.navbar.threebutton || true');
    shell(`am force-stop ${chrome}`);
    shell(`wm size ${size}`);
    shell(`wm density ${density}`);
    shell(`settings put system font_scale ${text}`);
    execFileSync('sleep', ['4']);
  }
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
      ['Galaxy Tab S9', '1600x2560', 340],
      ['Galaxy Tab S9, sideways', '2560x1600', 340],
      ['Galaxy Tab A9+', '1200x1920', 240],
    ];
    // A name brings every phone that begins with it; with "=" before it, only itself.
    const chosen = names.length ? SAMSUNGS.filter(([n]) => names.some((x) => (x[0] === '=' ? n === x.slice(1) : n.startsWith(x)))) : SAMSUNGS;
    if (!chosen.length) throw new Error(`no phone here is called ${names.join(' or ')}`);
    for (const [name, size, density, text = 1] of chosen) {
      dress(...(screen = [size, density, text]));
      failed += await visit(name, 'piano', phone);
      failed += await visit(name, 'guitar', phone, name === 'Galaxy S20 FE');
    }
    shell('wm size reset; wm density reset; settings put system font_scale 1.0');
  }
} else if (kind === 'here') {
  const browser = await (await import('@playwright/test'))[names[0] ?? 'chromium'].launch();
  const course = !names.includes('--app');
  for (const size of names.filter((n) => /^\d+x\d+$/.test(n)))
    for (const instrument of ['piano', 'guitar']) {
      const [width, height] = size.split('x').map(Number);
      const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
      failed += await visit(size, instrument, { open: (url) => void page.goto(url).catch(() => {}), shot: (file) => page.screenshot({ path: file }).catch(() => {}) }, course);
      await page.close();
    }
  await browser.close();
} else throw new Error('Say iphone, android or here (see the top of this file).');

server.close();
console.log(failed ? `${failed} screens do not fit` : 'Every screen fits.');
process.exit(failed ? 1 : 0);
