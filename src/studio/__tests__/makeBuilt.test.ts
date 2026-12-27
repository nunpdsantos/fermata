import { describe, expect, it } from 'vitest';
import type { Note, ScaleType } from '../../core/types/music';
import { intervalBetween, spellIntervalAbove, spellScale } from '../../core/utils/degreeSpelling';
import type { Place } from '../lesson/chords';
import { WHITE_FROM, type Mode } from '../lesson/pieces';
import { spell } from '../lesson/spelling';
import { lengthOf, stepOf, type Tune } from '../lesson/staff';
import { seeded } from '../practice/make';
import {
  BRIGHT,
  BUILT,
  CHORD,
  FOURS,
  majorHome,
  minorHome,
  onDegree,
  scaleOn,
  THREES,
  type Chord,
  type Exercise,
  type Scale,
  type ScaleKind,
} from '../practice/makeBuilt';
import { SKILLS, type BuildStep } from '../practice/skills';

/** Every exercise a learner can be given is made from a number: these are hundreds of them, for every step. */
const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 3);
const STEPS = Object.keys(BUILT) as BuildStep[];
const pc = (n: number) => ((n % 12) + 12) % 12;
const by = (notes: readonly number[]) => notes.slice(1).map((n, i) => n - notes[i]);
const say = ({ natural, accidental }: Note) => natural + accidental;
const names = (notes: readonly number[], flats: readonly number[]) => notes.map((n) => say(spell(n, flats)));

/** What the app's own theory calls each scale: the names are held to its spelling. */
const TYPE: Record<ScaleKind, ScaleType> = {
  major: 'major',
  minor: 'natural_minor',
  dorian: 'dorian',
  mixolydian: 'mixolydian',
  lydian: 'lydian',
  phrygian: 'phrygian',
  harmonic: 'harmonic_minor',
  melodic: 'melodic_minor',
  penta: 'pentatonic_major',
  pentaMinor: 'pentatonic_minor',
  blues: 'blues',
  fiveMajor: 'major',
  fiveMinor: 'natural_minor',
};
const scaleIs = ({ root, kind, notes, flats, span }: Scale, ups = notes[0] < notes.at(-1)!) => {
  const up = ups ? notes : [...notes].reverse();
  expect(up[0]).toBe(root);
  const all = spellScale(spell(root, flats), TYPE[kind]).map(say);
  const five = kind === 'fiveMajor' || kind === 'fiveMinor';
  expect(names(up, flats), `${kind} on ${root}`).toEqual(five ? all.slice(0, 5) : [...all, all[0]]);
  // All of it in view, and near the lesson's octave.
  expect(root).toBeGreaterThanOrEqual(-3);
  expect(root).toBeLessThanOrEqual(8);
  expect(Math.min(...notes)).toBeGreaterThanOrEqual(-span.under!);
  expect(Math.max(...notes)).toBeLessThanOrEqual(span.over!);
};
/** Third, fifth and seventh of each kind, as the app's own theory spells them. */
const OVER: Record<Chord['kind'], readonly [number, number][]> = {
  major: [[3, 4], [5, 7]],
  minor: [[3, 3], [5, 7]],
  dim: [[3, 3], [5, 6]],
  aug: [[3, 4], [5, 8]],
  major7: [[3, 4], [5, 7], [7, 11]],
  minor7: [[3, 3], [5, 7], [7, 10]],
  dominant: [[3, 4], [5, 7], [7, 10]],
}; // prettier-ignore
const chordIs = ({ root, kind, notes, flats, position }: Chord) => {
  const first = spell(root, flats);
  const upright = [first, ...OVER[kind].map(([number, half]) => spellIntervalAbove(first, number, half))].map(
    say,
  );
  expect(names(notes, flats), `${kind} on ${root}, ${position}`).toEqual([
    ...upright.slice(position),
    ...upright.slice(0, position),
  ]);
  expect(by(notes).every((d) => d > 0)).toBe(true);
  const view = CHORD[kind].length > 3 ? FOURS : THREES;
  expect(notes[0]).toBeGreaterThanOrEqual(-view.under!);
  expect(notes.at(-1)!).toBeLessThanOrEqual(view.over!);
};
const said = (x: unknown) => JSON.stringify(x);
const different = (cards: readonly unknown[]) => expect(new Set(cards.map(said)).size).toBe(cards.length);
/** Never the same thing twice running. */
const turning = (all: readonly unknown[]) =>
  all.forEach((x, i) => expect(said(x), said(all)).not.toBe(said(all[i + 1])));
const chosen = (from: readonly unknown[], right: unknown) => {
  different(from);
  expect(from.map(said)).toContain(said(right));
  expect(from.length).toBeGreaterThan(1);
  expect(from.length).toBeLessThanOrEqual(4);
};
/** The first five notes of a scale, or the last. */
const five = (notes: readonly number[], { notes: all }: Scale) =>
  expect([all.slice(0, 5), all.slice(-5)].map(said)).toContain(said(notes));
/** The letters go as far as the notes do. */
const moves = (pair: readonly [number, number], flats: readonly number[]) => {
  const [low, high] = [...pair].sort((a, b) => a - b).map((n) => spell(n, flats));
  return intervalBetween(low, high);
};
const inBars = (tune: Tune) => {
  expect(lengthOf(tune) % (tune.bar ?? 4)).toBe(0);
  expect(tune.beats).toHaveLength(tune.notes.length);
  const { under = 0, over = 12 } = tune.span ?? {};
  expect(Math.min(...tune.notes)).toBeGreaterThanOrEqual(-under);
  expect(Math.max(...tune.notes)).toBeLessThanOrEqual(over);
};
const NEXT: Partial<Record<Place, readonly Place[]>> = { 2: [5, 7], 5: [1, 6], 7: [1, 6] };

function check(x: Exercise) {
  switch (x.is) {
    case 'moves':
      expect(x.asks).toHaveLength(5);
      turning(x.asks.map(([a]) => a));
      for (const [a, b] of x.asks) {
        const { quality, number } = moves([a, b], x.flats);
        const wide = Math.abs(b - a);
        if (x.ask === 'step') expect([wide, number, quality]).toEqual([wide, 2, wide === 1 ? 'm' : 'M']);
        if (x.ask === 'size')
          expect([pc(a), pc(b)].every((n) => [0, 2, 4, 5, 7, 9, 11].includes(n))).toBe(true);
        if (x.ask === 'kind') expect(quality + number).toBe({ 3: 'm3', 4: 'M3', 5: 'P4', 7: 'P5' }[wide]);
        if (x.ask === 'relative') expect([b - a, quality + number]).toEqual([-3, 'm3']);
        expect(Math.min(a, b)).toBeGreaterThanOrEqual(0);
        expect(Math.max(a, b)).toBeLessThanOrEqual(x.ask === 'relative' ? 14 : 18);
      }
      return;
    case 'walk': {
      const at = x.line.map((n) => stepOf(n, x.flats.includes(pc(n))));
      expect(by(at).map(Math.abs)).toEqual([1, 1, 1, 1, 1, 1]);
      expect(by(x.line).every((d) => Math.abs(d) < 3)).toBe(true);
      expect(Math.min(...x.line)).toBeGreaterThanOrEqual(0);
      return expect(Math.max(...x.line)).toBeLessThanOrEqual(12);
    }
    case 'climb':
      return scaleIs(x.scale);
    case 'pairs':
      different(x.cards);
      for (const { pair, flats, from } of x.cards) {
        const { quality, number } = moves(pair, flats);
        const wide = pair[1] - pair[0];
        chosen(from, x.ask === 'size' ? (wide === 12 ? 8 : number) : wide);
        const QUALITY: Record<number, string> = { 1: 'm2', 2: 'M2', 3: 'm3', 4: 'M3' };
        if (x.ask !== 'size') expect(quality + number).toBe(QUALITY[wide]);
        expect(pair[0]).toBeGreaterThanOrEqual(0);
        expect(pair[1]).toBeLessThanOrEqual(14);
      }
      return;
    case 'wrong':
      different(x.cards);
      for (const { scale, whole, notes, flats, right } of x.cards) {
        scaleIs(scale);
        five(whole, scale);
        expect(notes.flatMap((n, i) => (n === whole[i] ? [] : [i]))).toEqual([right]);
        const [is, was] = [names(notes, flats), names(whole, scale.flats)];
        // The same letters, one of them with another sign; all the others as they were.
        expect(is.map((n) => n[0])).toEqual(was.map((n) => n[0]));
        expect(is.flatMap((n, i) => (n === was[i] ? [] : [i]))).toEqual([right]);
        expect(pc(whole[right])).not.toBe(pc(scale.root));
      }
      return;
    case 'scales':
      different(x.cards);
      chosen(x.from, x.cards[0].kind);
      expect(new Set(x.cards.map((c) => c.kind)).size).toBe(x.from.length);
      return x.cards.forEach((c) => {
        scaleIs(c);
        expect(x.from).toContain(c.kind);
      });
    case 'tells':
      different(x.cards);
      for (const { scale, plain, notes, right } of x.cards) {
        scaleIs(scale);
        five(notes, scale);
        expect(plain).toBe(BRIGHT.includes(scale.kind) ? 'major' : 'minor');
        const usual = scaleOn(scale.root, plain).notes;
        expect(notes.flatMap((n, i) => (usual.includes(n) ? [] : [i]))).toEqual([right]);
      }
      return;
    case 'keys':
    case 'signs':
      different(x.cards);
      for (const { signature, from } of x.cards) {
        chosen(from, signature);
        // Three flats down from C there are as many black keys as the signature says.
        const notes = scaleOn(majorHome(signature), 'major').notes.slice(0, 7);
        expect(notes.filter((n) => ![0, 2, 4, 5, 7, 9, 11].includes(pc(n)))).toHaveLength(
          Math.abs(signature),
        );
        expect(pc(minorHome(signature) + 3)).toBe(majorHome(signature));
      }
      return;
    case 'needs':
      for (const { signature, notes, right } of x.cards) {
        expect(notes).toHaveLength(5);
        expect(notes.every((n) => [0, 2, 4, 5, 7, 9, 11].includes(pc(n)))).toBe(true);
        const key = scaleOn(majorHome(signature), 'major').notes.map(pc);
        expect(notes.flatMap((n, i) => (key.includes(pc(n)) ? [] : [i]))).toEqual([right]);
        expect(key).toContain(pc(notes[right] + signature));
      }
      return different(x.cards);
    case 'stack':
      different(x.rounds);
      for (const { chord, given = 0, degree, home } of x.rounds) {
        chordIs(chord);
        expect(given).toBeLessThan(chord.notes.length);
        if (degree) expect(said(chord)).toBe(said(onDegree(home!, degree)));
      }
      return;
    case 'chords':
      different(x.cards);
      for (const { chord, from } of x.cards) {
        chordIs(chord);
        chosen(
          from.map((c) => [pc(c.root), c.kind]),
          [pc(chord.root), chord.kind],
        );
        expect(from).toHaveLength(4);
      }
      return;
    case 'kinds':
      different(x.cards);
      expect(new Set(x.cards.map((c) => c.kind)).size).toBe(x.from.length);
      return x.cards.forEach(chordIs);
    case 'positions':
      different(x.cards);
      expect(new Set(x.cards.map((c) => c.position)).size).toBe(3);
      return x.cards.forEach(chordIs);
    case 'degrees':
      different(x.cards);
      for (const { home, degree, chord, from, degrees } of x.cards) {
        chordIs(chord);
        chosen(degrees, degree);
        expect(from.map(said)).toEqual(degrees.map((d) => said(onDegree(home, d))));
        // Only the notes of the key.
        const key = scaleOn(home, 'major').notes.map(pc);
        expect(chord.notes.every((n) => key.includes(pc(n)))).toBe(true);
        expect(pc(chord.root)).toBe(key[degree - 1]);
      }
      return;
    case 'tops':
      different(x.cards);
      for (const { chord, from } of x.cards) {
        chordIs(chord);
        chosen(from, chord.notes[3]);
        different(names(from, chord.flats));
      }
      return;
    case 'cadences':
    case 'endings':
      different(x.cards);
      expect(new Set(x.cards.map((c) => c.kind)).size).toBe(4);
      if (x.is === 'endings')
        for (const { chords, hidden, from } of x.cards) {
          chosen(from, chords[hidden]);
          // Never the chord next to it: no chord comes twice running.
          expect(from).not.toContain(chords[hidden === 3 ? 2 : 3]);
        }
      return;
    case 'pads': {
      const { chords, beats } = x.line;
      expect(chords).toHaveLength(8);
      expect(beats).toEqual(chords.map(() => 4));
      expect(new Set(chords)).toEqual(new Set(x.pads));
      expect([chords[0], chords.at(-1)]).toEqual([1, 1]);
      expect([5, 7]).toContain(chords.at(-2));
      turning(chords);
      return chords.forEach((c, i) => {
        if (NEXT[c] && chords[i + 1]) expect(NEXT[c]).toContain(chords[i + 1]);
      });
    }
    case 'time':
      x.tunes.forEach(inBars);
      x.scales?.forEach((s) => scaleIs(s));
      return different(x.tunes);
  }
}

describe('chords and scales', () => {
  it('has a maker for each of its steps, in the order they come', () => {
    expect(STEPS.map((s) => `build.${s}`)).toEqual(
      SKILLS.find((s) => s.id === 'build')!.steps.map((s) => s.id),
    );
  });
  it.each(STEPS)('%s: right, written as it should be, and never the same twice', (step) => {
    const all = new Set<string>();
    for (const seed of SEEDS) {
      const screens = BUILT[step](seeded(seed));
      expect(Object.keys(screens).length).toBeGreaterThanOrEqual(4);
      expect(Object.keys(screens).length).toBeLessThanOrEqual(5);
      Object.values(screens).forEach(check);
      all.add(said(screens));
    }
    // Made fresh each time.
    expect(all.size).toBe(SEEDS.length);
  });
  it('says which note makes a mode what it is as its lesson does', () => {
    const at = (mode: Mode, plain: ScaleKind) => {
      const { notes } = scaleOn(WHITE_FROM[mode], mode);
      const usual = scaleOn(WHITE_FROM[mode], plain).notes;
      return notes.findIndex((n, i) => n !== usual[i]) + 1;
    };
    expect([
      at('dorian', 'minor'),
      at('phrygian', 'minor'),
      at('lydian', 'major'),
      at('mixolydian', 'major'),
    ]).toEqual([6, 2, 4, 7]);
  });
});
