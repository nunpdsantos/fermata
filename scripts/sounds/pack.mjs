#!/usr/bin/env node
/**
 * Puts a prepared set of recordings into the app: its files under public/samples/, and what they are into
 * src/services/sound/sets/. A new choice of recordings is this one command and no code.
 *
 *   node scripts/sounds/pack.mjs <piano|guitar|guitar-warm|guitar-deep|piano-upright> <folder with manifest.json>
 *
 * manifest.json: { recordings: [{ file, midi, string?, strength, take, gain (dB), cents, bright? }], strengths:
 * [{ name, at, bright? }], first: [file], order?: [file], room?: file, releases?: [{ file, midi, gain }] }: see
 * docs/guide/instruments-and-audio.md.
 * The files get addresses of their own (the letters are what is in them), because a browser keeps them for a year.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const [name, from] = process.argv.slice(2);
const [, which, sound] = name?.match(/^(piano|guitar)(-[a-z]+)?$/) ?? [];
if (!which || !from) {
  console.error('usage: pack.mjs <piano|guitar>[-sound] <folder with manifest.json>');
  process.exit(2);
}
const manifest = JSON.parse(fs.readFileSync(path.join(from, 'manifest.json'), 'utf8'));
const problems = [];
// The first sound of each keeps the address it had when it was the only one.
const base = `/samples/${sound ? name : which + '2'}/`;
const to = path.join('public', base);
/** What is there already and is no recording: the licence. */
const kept = fs.existsSync(to) ? fs.readdirSync(to).filter((f) => !f.endsWith('.mp3')) : [];
for (const f of fs.existsSync(to) ? fs.readdirSync(to) : [])
  if (!kept.includes(f)) fs.rmSync(path.join(to, f));
fs.mkdirSync(to, { recursive: true });

const names = new Map();
let bytes = 0;
function put(file, there = to) {
  if (names.has(file)) return names.get(file);
  const source = path.join(from, file);
  if (!fs.existsSync(source)) {
    problems.push(`${file} is not in ${from}`);
    return file;
  }
  const data = fs.readFileSync(source);
  const mark = crypto.createHash('sha256').update(data).digest('hex').slice(0, 6);
  const name = `${path
    .basename(file, '.mp3')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}.${mark}.mp3`;
  fs.mkdirSync(there, { recursive: true });
  fs.writeFileSync(path.join(there, name), data);
  bytes += data.length;
  names.set(file, name);
  return name;
}

const strengths = (
  manifest.strengths ?? [{ name: manifest.recordings[0].strength, at: 0.65, bright: 0 }]
).map((s, i) => ({ name: s.name ?? i, at: s.at, brightDb: s.bright ?? 0 }));
const strengthOf = (s) => {
  const i = strengths.findIndex((x) => x.name === s);
  if (i >= 0) return i;
  if (Number.isInteger(s) && s < strengths.length) return s;
  problems.push(`a strength nobody described: ${s}`);
  return 0;
};
const tidy = (x) => Math.round((x ?? 0) * 100) / 100;
const rows = manifest.recordings.map((r) => {
  if (!Number.isInteger(r.midi)) problems.push(`${r.file}: no note`);
  if (which === 'guitar' && !(r.string >= 0 && r.string <= 5))
    problems.push(`${r.file}: no string from 0 to 5`);
  return [
    put(r.file),
    r.midi,
    r.string ?? -1,
    strengthOf(r.strength),
    r.take ?? 1,
    tidy(r.gain),
    tidy(r.cents),
    tidy(r.bright ?? strengths[strengthOf(r.strength)].brightDb),
  ];
});
const first = (manifest.first ?? []).map((f) => (typeof f === 'string' ? f : f.file));
if (!first.length) problems.push('nothing is said to come first');
for (const f of first)
  if (!manifest.recordings.some((r) => r.file === f)) problems.push(`first: ${f} is no recording`);
const set = {
  base,
  strengths: strengths.map(({ at }) => tidy(at)),
  first: first.map(put),
  // One hall for both instruments: the same file has the same address.
  ...(manifest.room && { room: `/samples/hall/${put(manifest.room, 'public/samples/hall')}` }),
  ...(manifest.releases?.length && {
    releases: manifest.releases.map((r) => [put(r.file), r.midi, tidy(r.gain)]),
  }),
};
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
// The strength most notes are played with before the others, first takes before second ones, the middle before the ends.
const usual = rows.find((r) => r[0] === set.first[0])[3];
const turn = manifest.order
  ? (r) => (set.first.includes(r[0]) ? -1 : manifest.order.findIndex((f) => names.get(f) === r[0]))
  : (r) =>
      set.first.includes(r[0]) ? -1 : Math.abs(r[3] - usual) * 1000 + (r[4] - 1) * 200 + Math.abs(r[1] - 60);
rows.sort((a, b) => turn(a) - turn(b));
const line = (row) => '    ' + JSON.stringify(row) + ',';
const { releases, ...rest } = set;
fs.writeFileSync(
  `src/services/sound/sets/${name}.ts`,
  `// Written by scripts/sounds/pack.mjs: do not edit. What was recorded, and by whom: public${base}LICENSE.txt
import type { PackedSet } from '../recordings.ts';

const set: PackedSet = {
${Object.entries(rest)
  .map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`)
  .join('\n')}
  // file, midi, string (-1 = none), strength, take, gain in dB, cents sharp, brightness in dB; in the order they load
  rows: [
${rows.map(line).join('\n')}
  ],
${releases ? `  // file, midi, gain in dB\n  releases: [\n${releases.map(line).join('\n')}\n  ],\n` : ''}};
export default set;
`,
);
const size = (files) => files.reduce((sum, f) => sum + fs.statSync(path.join(to, names.get(f))).size, 0);
console.log(
  `${name}: ${rows.length} recordings, ${(bytes / 1e6).toFixed(2)} MB; first ${first.length}, ${(size(first) / 1e6).toFixed(2)} MB`,
);
