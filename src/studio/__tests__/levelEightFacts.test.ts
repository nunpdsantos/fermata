import { describe, expect, it } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import { triad } from '../lesson/chords';
import type { Span } from '../lesson/highLow';
import { sizeIn } from '../lesson/intervals';
import { AROUND_A, HARMONIC, NATURAL } from '../lesson/minors';
import { countedIn, FEELS, starts } from '../lesson/pulse';
import { MAJOR } from '../lesson/scales';
import * as S from '../lesson/sounds';
import { spell, write } from '../lesson/spelling';
import { ASK, BAR, leadIn, lengthOf, turn, type Sound, type Tune } from '../lesson/staff';
import { fromSymbol, midi, mod, nameOf, stepNotes } from '../music';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const set = (xs: readonly number[]) => [...new Set(xs.map(mod))].sort((a, b) => a - b);
const between = (xs: readonly number[]) => xs.slice(1).map((n, i) => n - xs[i]);
const fours = <T, V>(list: readonly T[], answer: (item: T) => V) =>
  Array.from({ length: list.length }, (_, runs) =>
    Array.from({ length: ASK }, (_, i): unknown => answer(turn(list, runs, i))),
  );
const within = (notes: readonly Sound[], { under = 0, over = 12 }: Span) => {
  for (const n of notes) if (n !== null) expect(n >= -under && n <= over, String(n)).toBe(true);
};
const moved = (notes: readonly Sound[], by: number) => notes.map((n) => (n === null ? null : n + by));
/** The app's own scale of that name, from its first note. */
const scale = (root: number, name: Parameters<typeof stepNotes>[1]) => {
  const notes = stepNotes(spell(root), name, null).map((n) => midi(n) - 60);
  return set(notes.map((n) => n - root));
};
const known = (root: number, kind: S.Kind) =>
  set(fromSymbol(nameOf(spell(root)) + { major: '', minor: 'm', dim: 'dim', aug: 'aug' }[kind]).actual.notes.map(pc)); // prettier-ignore
/**
 * A line of LilyPond, the way the printed scores below are typed: its notes from middle C, and how many quarter
 * notes each lasts. After `near` each note is the nearest one of its name to the one before.
 */
function ly(line: string, near?: number) {
  const notes: Sound[] = [];
  const beats: number[] = [];
  let [last, lasts] = [near ?? 0, 1];
  for (const [, letter, sign, octaves, length, dot] of line.matchAll(
    /(?:^|\s)([a-gr])(is|es)?([',]*)(\d*)(\.?)/g,
  )) {
    if (length) lasts = (4 / Number(length)) * (dot ? 1.5 : 1);
    beats.push(lasts);
    if (letter === 'r') {
      notes.push(null);
      continue;
    }
    const step = 'cdefgab'.indexOf(letter);
    const up = [...octaves].reduce((n, x) => n + (x === "'" ? 1 : -1), 0);
    const shift = sign === 'is' ? 1 : sign === 'es' ? -1 : 0;
    // Counted in letters: `last` is seven to an octave from middle C.
    const place = near === undefined ? step + 7 * (up - 1) : last + mod7(step - last + 3) - 3 + 7 * up;
    last = place;
    notes.push(MAJOR[mod7(place)] + 12 * Math.floor(place / 7) + shift);
  }
  return { notes, beats };
}
const mod7 = (n: number) => ((n % 7) + 7) % 7;

describe('melodic minor', () => {
  it('is the app’s own, raised on the way up, and natural on the way down', () => {
    expect(set(S.MELODIC)).toEqual(scale(9, 'melodic_minor'));
    const [up, down] = [S.THERE_AND_BACK.slice(0, 8), S.THERE_AND_BACK.slice(7)];
    expect(up.map((n) => n + 3)).toEqual(S.MELODIC);
    expect([...down].reverse().map((n) => n + 3)).toEqual(NATURAL);
    expect(S.UPWARDS).toEqual(up.slice(-4));
    expect(S.DOWNWARDS).toEqual(down.slice(0, 4));
    expect(S.SMOOTH.notes).toEqual(up);
    expect(S.JUMPING.notes.map((n) => n + 3)).toEqual(HARMONIC);
    within(S.THERE_AND_BACK, AROUND_A);
  });
  it('the harmonic one jumps before its end, the melodic one does not, as the lesson says', () => {
    expect(between(S.JUMPING.notes)).toContain(3);
    expect(Math.max(...between(S.SMOOTH.notes))).toBe(2);
    expect(S.TOPS).toEqual({
      natural: NATURAL.slice(4).map((n) => n - 7),
      harmonic: HARMONIC.slice(4).map((n) => n - 7),
      melodic: S.MELODIC.slice(4).map((n) => n - 7),
    });
  });
  it('Bach’s Bourrée is the printed one and its bass too, moved from E minor', () => {
    const lines = [
      "e'8 fis g4 fis8 e dis4 e8 fis b,4 cis8 dis e4 d8 c b4 a8 g fis4 g8 a b8 a g fis e4",
      "e'8 fis g4 fis8 e dis4 e8 fis b,4 cis8 dis e4 d8 c b4 a8 g fis4. g8",
    ];
    // Typed after the C below middle C, seven letters down.
    const first = ly(lines[0], -7);
    const all = ly(lines[0] + ' ' + lines[1], -7);
    expect(S.BOURREE[0].notes).toEqual(moved(first.notes, 5));
    expect(S.BOURREE[0].beats).toEqual(first.beats);
    // The last chord, of three notes, by its upper one.
    expect(S.BOURREE.flatMap((l) => l.notes)).toEqual([...moved(all.notes, 5), 0]);
    expect(S.BOURREE.flatMap((l) => l.beats)).toEqual([...all.beats, 3]);
    const bass = ly(
      'g8 fis e4 a b a g4 fis e fis g4 a b a g4 b e,8 fis g fis e4 a b a g4 fis e fis g4 c d d, g2.',
      -7,
    );
    expect(S.BOURREE_BASSES.notes.map((n) => n + S.BASS_A - 60)).toEqual(moved(bass.notes, 5));
    expect(S.BOURREE_BASSES.beats).toEqual(bass.beats);
    // Under the first line alone it is the same, up to where that line ends.
    const count = S.BOURREE_BASS.notes.length;
    expect(S.BOURREE_BASSES.notes.slice(0, count)).toEqual(S.BOURREE_BASS.notes);
    expect(sum(S.BOURREE_BASS.beats)).toBe(sum(S.BOURREE[0].beats));
    expect(sum(S.BOURREE_BASSES.beats)).toBe(sum(S.BOURREE.map((l) => sum(l.beats))));
    for (const l of S.BOURREE) within(l.notes, S.BOURREE_SPAN);
  });
});

describe('two strange scales', () => {
  it('are the app’s own, up to the octave, and each step is as the lesson says', () => {
    expect(set(S.STRANGE.whole)).toEqual(scale(0, 'whole_tone'));
    expect(set(S.STRANGE.chromatic)).toHaveLength(12);
    expect(S.STRANGE.major).toEqual(MAJOR);
    expect(new Set(between(S.HALVES))).toEqual(new Set([1]));
    expect(new Set(between(S.STRANGE.chromatic))).toEqual(new Set([1]));
    expect(new Set(between(S.WHOLES))).toEqual(new Set([2]));
    // "Only six notes", "twelve to an octave".
    expect(set(S.WHOLES)).toHaveLength(6);
    for (const line of Object.values(S.STRANGE)) expect([line[0], line.at(-1)]).toEqual([0, 12]);
  });
  it('the Habanera is the printed one, a whole step lower than it stands there, nearly all half steps', () => {
    // In D minor: its last note is written out with a turn, of which this is the first.
    const line = ly('d8 cis c12 c c b8 bes a8 a16 a gis8 g f4', 8);
    expect(S.HABANERA.notes).toEqual(line.notes);
    line.beats.forEach((b, i) => expect(S.HABANERA.beats[i]).toBeCloseTo(b));
    const moves = between(S.HABANERA.notes).filter((d) => d);
    expect(moves.filter((d) => d === -1).length).toBeGreaterThan(moves.length / 2);
    expect(moves.every((d) => d < 0)).toBe(true);
    expect((lengthOf(S.HABANERA) - S.HABANERA.up!) % S.HABANERA.bar!).toBe(1);
    within(S.HABANERA.notes, S.HABANERA.span!);
  });
});

describe('four kinds of chord', () => {
  it('are the ones their names say', () => {
    for (const { root, kind } of [...S.LOOKS, ...S.EARS])
      expect(set(S.chordOf(root, kind)), root + kind).toEqual(known(root, kind));
    // "4+3", "3+4", "3+3" and "4+4" half steps.
    expect(S.KINDS.map((k) => between(S.KIND[k]))).toEqual([[4, 3], [3, 4], [3, 3], [4, 4]]); // prettier-ignore
  });
  it('major turns augmented when its top note goes up, and goes home when two notes go up again', () => {
    for (const root of S.RAISING)
      expect(S.chordOf(root, 'aug').map((n, i) => n - S.chordOf(root, 'major')[i])).toEqual([0, 0, 1]);
    for (const { from, to, home } of S.LEADS) {
      expect(from).toEqual(S.chordOf(from[0], 'aug'));
      expect(to.map((n, i) => n - from[i + 1])).toEqual([1, 1]);
      // The lowest one stays: with it the two make the chord they are said to.
      expect(set([from[0], ...to])).toEqual(set(triad(home)));
    }
  });
});

describe('sevenths and the tritone', () => {
  it('a minor seventh is a whole step short of the octave, a major one a half step', () => {
    expect(S.SEVENTHS.minor.notes).toEqual([0, 10, 12]);
    expect(S.SEVENTHS.major.notes).toEqual([0, 11, 12]);
    for (const { from, to } of S.TRITONES) expect((to - from) * 2).toBe(12);
    // Three whole steps, the first of them from F on the white keys.
    expect([5, 7, 9, 11].every((n) => MAJOR.includes(n))).toBe(true);
    for (const [low, high] of S.HOW_WIDE) expect(S.WIDTHS).toContain(high - low);
  });
  it('the ones to look at are on the white keys, and seven letters apart', () => {
    for (const pair of S.WHITE_SEVENTHS) {
      expect(pair.every((n) => MAJOR.includes(mod(n)))).toBe(true);
      expect([10, 11]).toContain(pair[1] - pair[0]);
      expect(sizeIn(pair, [])).toBe(7);
    }
    // And those to hear, once they are written.
    for (const pair of S.HOW_WIDE.filter(([a, b]) => b - a > 6)) expect(sizeIn(pair, [1, 10])).toBe(7);
  });
  it('a tritone goes home by a half step on each side, to two notes of the chord', () => {
    for (const { from, to, home } of S.OUTWARDS) {
      expect(from[1] - from[0]).toBe(6);
      expect(to.map((n) => Math.min(...from.map((x) => Math.abs(x - n))))).toEqual([1, 1]);
      expect(Math.abs(to[1] - to[0] - 6)).toBe(2);
      expect(home).toEqual(expect.arrayContaining([...to]));
      expect([known(0, 'major'), known(7, 'major')]).toContainEqual(set(home));
    }
  });
});

describe('which note is the beat', () => {
  it('one tune written three ways sounds the same', () => {
    const [one, ...others] = S.WRITTEN;
    for (const tune of others) {
      expect(tune.notes).toEqual(one.notes);
      expect(tune.beats.map((b) => b / tune.unit!)).toEqual(one.beats);
      expect(tune.bar! / tune.unit!).toBe(one.bar);
    }
    expect(S.WRITTEN.map((t) => t.unit)).toEqual([...S.UNITS]);
  });
  it('every rhythm fills its bars, and no note goes over a bar line', () => {
    for (const { beats, bar = BAR, unit = 1 } of [...S.WRITTEN, ...S.LOWER, ...S.THREES, ...S.TAPS]) {
      expect(sum(beats) % bar, beats.join()).toBe(0);
      expect(bar % unit).toBe(0);
      for (const [i, from] of starts(beats).entries())
        expect((from % bar) + beats[i], beats.join()).toBeLessThanOrEqual(bar);
    }
    // "What are there three of?"
    for (const { beats, bar, unit } of S.THREES) expect([bar, sum(beats)]).toEqual([3 * unit!, 3 * unit!]);
    expect(S.TAPS.map((t) => [t.bar! / t.unit!, 4 / t.unit!])).toEqual([[2, 2], [3, 2], [3, 8]]); // prettier-ignore
  });
  it('"Für Elise" is the printed one, and its first line goes on to the A', () => {
    const line = ly(
      "e''16 dis'' e'' dis'' e'' b' d'' c'' a'8 r16 c' e' a' b'8 r16 e' gis' b' c''8 r16 e' e'' dis'' e'' dis'' e'' b' d'' c''",
    );
    const mine = { notes: S.ELISE.flatMap((l) => l.notes), beats: S.ELISE.flatMap((l) => l.beats) };
    expect(mine.notes).toEqual([...line.notes, 9]);
    expect(mine.beats).toEqual([...line.beats, 1]);
    expect(S.ELISE_LINE.notes).toEqual(line.notes.slice(0, 9));
    expect((lengthOf(S.ELISE_LINE) - S.ELISE_LINE.up!) % S.ELISE_LINE.bar!).toBe(1);
    within(mine.notes, S.ELISE_SPAN);
  });
  it('the counting before a tune is in the notes its beat is', () => {
    // "Count to 2" before "Für Elise": a bar of three less the one it begins with. "Two bars" before Bach.
    expect(leadIn(S.ELISE_LINE) / countedIn(S.ELISE_LINE.unit)).toBe(2);
    expect(leadIn(S.BOURREE_LINE) + S.BOURREE_LINE.up!).toBe(2 * BAR);
    expect(Object.keys(FEELS).map(Number)).toEqual(expect.arrayContaining([...S.UNITS]));
  });
});

describe('the bass line', () => {
  const GROUNDS = [S.LEAPS, S.STEPS, S.LINE, ...S.HOW_IT_GOES];
  it('every note of it carries its chord: the chord’s own note, or its third', () => {
    for (const { roots, tune } of GROUNDS) {
      expect(roots).toHaveLength(tune.notes.length);
      tune.notes.forEach((n, i) => expect([0, 4], tune.notes.join()).toContain(mod(n - roots[i])));
      within(tune.notes, tune.span!);
    }
    for (const { roots, tune } of [S.LEAPS, S.STEPS, S.LINE]) {
      expect(lengthOf(tune) % BAR).toBe(0);
      expect([mod(tune.notes[0]), mod(tune.notes.at(-1)!), roots.at(-1)]).toEqual([0, 0, 0]);
    }
  });
  it('the same chords stand over a bass that jumps and over one that walks', () => {
    expect(S.STEPS.roots).toEqual(S.LEAPS.roots);
    expect(S.LEAPS.tune.notes.every((n, i) => mod(n) === S.LEAPS.roots[i])).toBe(true);
    expect(between(S.LEAPS.tune.notes).filter((d) => Math.abs(d) > 4)).toHaveLength(4);
    expect(S.STEPS.tune.notes.filter((n, i) => mod(n) !== S.STEPS.roots[i])).toEqual([-1, 4]);
    // By ear: one that jumps does so more than once, or widely.
    for (const { tune } of S.HOW_IT_GOES) {
      const moves = between(tune.notes).map(Math.abs);
      if (S.bySteps(tune.notes)) expect(Math.max(...moves)).toBeLessThan(3);
      else expect(moves.filter((d) => d > 4).length).toBeGreaterThan(1);
    }
  });
  it('one bass note fits one of the three chords only', () => {
    for (const { bass, root } of S.CARRIES)
      expect(S.ROOTS.filter((r) => [r, r + 4].map(mod).includes(mod(bass)))).toEqual([root]);
  });
  it('Pachelbel’s bass and his violin are the printed ones, moved from D, and every note is of its chord', () => {
    const bass = ly('d4 a b fis g d g a', -7).notes;
    expect(moved(bass, -bass[0]!)).toEqual(moved(S.ROUND, -S.ROUND[0]));
    expect(mod(bass[0]! - S.ROUND[0])).toBe(2);
    const violin = ly('fis4 e d cis b a b cis d cis b a g fis g e d', 7).notes;
    expect(S.CANON.flatMap((l) => l.notes)).toEqual(moved(violin, -2));
    // Printed over it: D, A, B minor, F sharp minor, G, D, G, A.
    const chords = [[0], [7], [9, true], [4, true], [5], [0], [5], [7]] as [number, boolean?][];
    S.CANON.flatMap((l) => l.notes).forEach((n, i) =>
      expect(set(triad(...chords[i % 8])), String(i)).toContain(mod(n)),
    );
    expect(lengthOf(S.CANON_BASS)).toBe(sum(S.CANON.map((l) => sum(l.beats))));
    expect(lengthOf(S.CANON_BASS) % BAR).toBe(0);
  });
  it('the chords over a bass stay near one another, above it', () => {
    for (const it of GROUNDS) {
      const { notes, length } = S.over(it, 48, 1);
      expect(notes).toHaveLength(3 * it.roots.length);
      it.roots.forEach((root, i) => {
        const hand = notes.slice(3 * i, 3 * i + 3).map((n) => midi(n.note));
        expect(set(hand)).toEqual(set(triad(root)));
        expect(Math.min(...hand)).toBeGreaterThan(48 + it.tune.notes[i]);
        expect(Math.max(...hand)).toBeLessThanOrEqual(70);
      });
      expect(length).toBeCloseTo(lengthOf(it.tune));
    }
  });
});

it('nothing on the staff has a sign that is not said, once it is spelt as the lessons spell it', () => {
  // In minor, raised notes and the same ones as they were, and the D sharp "Für Elise" begins with.
  const signs = (tune: Tune<Sound>) => set(write(tune).flatMap((x) => (x.sign ? [x.n!] : [])));
  expect(signs(S.BOURREE_LINE)).toEqual([5, 6, 7, 8]);
  expect(signs(S.ELISE_LINE)).toEqual([2, 3]);
  expect(signs(S.CANON_BASS)).toEqual([]);
});

it('the questions have more than one answer in every four', () => {
  const lists = {
    WHICH_MINOR: fours(S.WHICH_MINOR, (x) => x.kind),
    WHICH_SCALE: fours(S.WHICH_SCALE, (x) => x.kind),
    LOOKS: fours(S.LOOKS, (x) => x.kind),
    EARS: fours(S.EARS, (x) => x.kind),
    HOW_WIDE: fours(S.HOW_WIDE, ([a, b]) => b - a),
    WHITE_SEVENTHS: fours(S.WHITE_SEVENTHS, ([a, b]) => b - a),
    LOWER: fours(S.LOWER, (t) => t.unit),
    THREES: fours(S.THREES, (t) => t.unit),
    HOW_IT_GOES: fours(S.HOW_IT_GOES, (x) => S.bySteps(x.tune.notes)),
    CARRIES: fours(S.CARRIES, (x) => x.root),
  };
  for (const [name, goes] of Object.entries(lists))
    for (const four of goes) expect(new Set(four).size, name).toBeGreaterThan(1);
});
