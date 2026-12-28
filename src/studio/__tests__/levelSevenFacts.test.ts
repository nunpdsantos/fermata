import { describe, expect, it } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import { KEYS, MINOR_KEY, OF_MINOR, onKeys, REACH_MINOR, triad, type Changes } from '../lesson/chords';
import type { Span } from '../lesson/highLow';
import * as M from '../lesson/minors';
import { starts, under } from '../lesson/pulse';
import { MAJOR } from '../lesson/scales';
import { signed, spell, write } from '../lesson/spelling';
import { ASK, BAR, leadIn, lengthOf, turn, type Sound, type Tune } from '../lesson/staff';
import { majorOf, minorOf } from '../lesson/useKeyNames';
import { fromSymbol, guitarVoicings, midi, mod, nameOf, stepNotes } from '../music';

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
/** The app's own scale and chord of that name. */
const scale = (root: number, name: Parameters<typeof stepNotes>[1]) =>
  stepNotes(spell(root), name, null).map((n) => midi(n) - 60);
const known = (root: number, minor?: string) =>
  set(fromSymbol(nameOf(spell(root)) + (minor ?? '')).actual.notes.map(pc));
/** A line of ABC, the way printed tunes are typed: its notes from middle C, and how many eighth notes each lasts. */
function abc(line: string, key: Readonly<Record<string, number>>) {
  const notes: Sound[] = [];
  const lasts: number[] = [];
  for (const bar of line.split('|')) {
    const signs = { ...key };
    for (const [, sign, letter, n, half] of bar.matchAll(/([_^]?)([A-Ga-gz])(\d*)(\/2)?/g)) {
      const name = letter.toUpperCase();
      if (sign) signs[name] = sign === '^' ? 1 : -1;
      const at = MAJOR['CDEFGAB'.indexOf(name)] + (letter === name ? 0 : 12) + (signs[name] ?? 0);
      notes.push(letter === 'z' ? null : at);
      lasts.push(Number(n || 1) / (half ? 2 : 1));
    }
  }
  return { notes, lasts };
}
const moved = (notes: readonly Sound[], by: number) => notes.map((n) => (n === null ? null : n + by));

describe('the minor scale', () => {
  it('is A minor, natural and harmonic, and the natural one has the notes of C major', () => {
    expect(M.CLIMB.map((n) => n - M.A)).toEqual(M.NATURAL);
    expect(set(M.CLIMB)).toEqual(set(scale(9, 'natural_minor')));
    expect(set(M.CLIMB)).toEqual(set(MAJOR));
    expect(set(M.RAISED.notes)).toEqual(set(scale(9, 'harmonic_minor')));
    const changed = M.PLAIN.notes.flatMap((n, i) =>
      n === M.RAISED.notes[i] ? [] : [[n, M.RAISED.notes[i]]],
    );
    expect(changed).toEqual([[M.G, M.G_SHARP]]);
  });
  it('by ear, the harmonic ones are those with G sharp, never both, and all end or begin at the top', () => {
    for (const { notes, raised } of M.HEARD) {
      expect([notes.includes(M.G_SHARP), notes.includes(M.G)]).toEqual([raised, !raised]);
      expect(set(notes).every((n) => set(raised ? M.RAISED.notes : M.CLIMB).includes(n))).toBe(true);
      within(notes, M.AROUND_A);
    }
  });
  it('ends with one, three and one half steps, as the lesson says', () => {
    expect(between(M.TOP)).toEqual([1, 3, 1]);
    expect(M.RAISED.notes.slice(-4)).toEqual(M.TOP);
    expect(M.LEADING.at(-1)).toBe(M.A);
    expect(set(M.LEADING).every((n) => set(M.RAISED.notes).includes(n))).toBe(true);
    within(M.LEADING, M.AROUND_A);
  });
});

describe('three kinds of chord', () => {
  it('are the ones their names say', () => {
    for (const { root, kind } of [...M.LOOKS, ...M.EARS])
      expect(set(M.chordOf(root, kind)), root + kind).toEqual(known(root, { major: '', minor: 'm', dim: 'dim' }[kind])); // prettier-ignore
    // "4+3", "3+4" and "3+3" half steps.
    expect(M.KINDS.map((k) => between(M.KIND[k]))).toEqual([[4, 3], [3, 4], [3, 3]]); // prettier-ignore
  });
  it('minor turns diminished when its top note goes down by a half step', () => {
    for (const root of [...M.LOWERED, ...M.LOWERED_ON_GUITAR]) {
      const [minor, dim] = [M.chordOf(root, 'minor'), M.chordOf(root, 'dim')];
      expect(minor.map((n, i) => n - dim[i])).toEqual([0, 0, 1]);
      expect(minor).toEqual(triad(root, true));
    }
  });
  it('the diminished one goes home by a half step on each side', () => {
    for (const { from, to, home } of [...M.LEADS, ...M.LEADS_ON_GUITAR]) {
      expect(from).toEqual(M.chordOf(from[0], 'dim'));
      expect([to[0] - from[0], from[2] - to[1]]).toEqual([1, 1]);
      expect(home).toEqual(M.chordOf(to[0], 'major'));
      expect(home).toEqual(expect.arrayContaining([...to]));
    }
  });
});

describe('chords turned over', () => {
  it('are the same three notes, one of them an octave away', () => {
    for (const { given, want, chord, way } of M.TURNING) {
      expect(set(chord)).toEqual(set(given));
      expect(want).toBe(way === 'up' ? Math.min(...given) + 12 : Math.max(...given) - 12);
      expect(chord).toEqual([...chord].sort((a, b) => a - b));
      expect(chord.at(way === 'up' ? -1 : 0)).toBe(want);
      // "First inversion" has the chord's third at the bottom, "second" its fifth.
      const root = given[0];
      expect(chord).toEqual(M.turned(way === 'up' ? root : root - 12, way === 'up' ? 1 : 2));
    }
  });
  it('the note above the wide gap names the chord, as the lesson says', () => {
    for (const { root, position } of M.GAPS) {
      const notes = M.turned(root, position);
      const gaps = between(notes);
      expect(Math.max(...gaps)).toBe(5);
      expect(mod(notes[gaps.indexOf(5) + 1])).toBe(mod(root));
      expect([0, 5, 7]).toContain(mod(root));
      within(notes, M.GAPS_SPAN);
    }
  });
  it('the broken chords are C, F, C’s fifth and home, a chord to a bar, the hand within an octave', () => {
    const { notes, beats } = M.BROKEN;
    const bars: number[][] = [];
    for (const [i, from] of starts(beats).entries()) (bars[Math.floor(from / BAR)] ??= []).push(notes[i]);
    expect(lengthOf(M.BROKEN) % BAR).toBe(0);
    const [c, f, g] = [0, 5, 7].map((n) => M.chordOf(n, 'major'));
    for (const [i, chord] of [c, f, g, c].entries())
      expect(set(bars[i]).every((n) => set(chord).includes(n))).toBe(true);
    // Before the last bar no lowest note is more than a step from the one before.
    expect(bars.slice(0, 3).map((bar) => Math.min(...bar))).toEqual([0, 0, -1]);
    within(notes, M.BROKEN.span!);
  });
});

describe('home in minor', () => {
  const THREE = [1, 4, 5] as const;
  it('its chords are A minor, D minor and E, which has the G sharp', () => {
    for (const p of THREE) {
      const symbol = MINOR_KEY.at[p];
      expect(set(fromSymbol(symbol).actual.notes.map(pc)), symbol).toEqual(
        set(OF_MINOR[p].map((n) => n + M.A)),
      );
      const keys = onKeys(p, true);
      expect(set(keys)).toEqual(set(OF_MINOR[p].map((n) => n + M.A)));
      expect(keys.every((n) => n >= REACH_MINOR[0] && n <= REACH_MINOR[1])).toBe(true);
      const grip = guitarVoicings(fromSymbol(symbol).actual, 'standard', 0)[0];
      expect(set(grip.notes.map(midi)), symbol).toEqual(set(keys));
      expect(Math.max(...grip.stops.map((s) => s.fret)), symbol).toBeLessThanOrEqual(3);
    }
    expect(OF_MINOR[5].map((n) => mod(n + M.A))).toContain(M.G_SHARP);
    expect(MINOR_KEY.signature).toBe(KEYS.piano.signature);
  });
  it('the chords fill whole bars and end at home', () => {
    for (const { chords, beats, bar = BAR } of [M.DUSK, M.KINGS] as Changes[]) {
      expect(chords).toHaveLength(beats.length);
      expect(sum(beats) % bar).toBe(0);
      expect([chords[0], chords.at(-1)]).toEqual([1, 1]);
    }
    expect(M.DUSK.chords.slice(-2)).toEqual([5, 1]);
    expect(lengthOf(M.KINGS.tune!)).toBe(sum(M.KINGS.beats));
  });
  it('"We Three Kings" is the printed one, moved from E minor, with its chords', () => {
    const line = abc('B2A|G2E|FGF|E2z', { F: 1 });
    expect(M.KINGS.tune!.notes).toEqual([...moved(line.notes, -4), ...moved(line.notes, -4)]);
    expect(M.KINGS.tune!.beats).toEqual([...line.lasts, ...line.lasts]);
    // Printed over it: Em, Em, B7, Em.
    expect(M.KINGS.chords).toEqual([1, 1, 5, 1, 1, 1, 5, 1]);
  });
});

describe('beats of three', () => {
  it('every rhythm fills its bars, and no note goes over a bar line', () => {
    for (const { beats, bar = BAR, unit = 1 } of [...M.PARTS, ...M.SIGNS, ...M.TAPS, ...M.ROW]) {
      expect(sum(beats) % bar, beats.join()).toBe(0);
      expect(bar % unit).toBe(0);
      for (const [i, from] of starts(beats).entries())
        expect((from % bar) + beats[i], beats.join()).toBeLessThanOrEqual(Math.max(bar, beats[i]));
    }
  });
  it('are of six, nine or twelve eighth notes, and by ear a beat has parts in two or in three', () => {
    for (const { beats, unit = 1 } of M.PARTS) {
      const from = starts(beats);
      // Something begins where the parts of a beat do, and nothing between them.
      expect(from.some((b) => b % unit !== 0)).toBe(true);
      expect(from.every((b) => b % 0.5 === 0)).toBe(true);
    }
    // One bar each, of 6, 9 and 12 eighth notes, and each of the three is there twice.
    expect(M.SIGNS.map((t) => sum(t.beats) * 2).sort((a, b) => a - b)).toEqual([6, 6, 9, 9, 12, 12]);
    expect(M.SIGNS.every((t) => sum(t.beats) === t.bar)).toBe(true);
    expect(M.TAPS.map((t) => t.bar! * 2)).toEqual([6, 9, 12]);
  });
  it('"Row, Row, Row Your Boat" is the printed one', () => {
    const lines = ['C3C3|C2DE3|E2DE2F|G6', 'cccGGG|EEECCC|G2FE2D|C6'].map((l) => abc(l, {}));
    expect(M.ROW.map((l) => l.notes)).toEqual(lines.map((l) => l.notes));
    expect(M.ROW.map((l) => l.beats)).toEqual(lines.map((l) => l.lasts.map((n) => n / 2)));
  });
});

describe('the circle of fifths', () => {
  it('goes round by fifths, up one way and down the other, each from where the last one ended', () => {
    for (const { from, to } of M.ROUND) expect(to - from).toBe(7);
    for (const { from, to } of M.BACK) expect(to - from).toBe(-7);
    expect(M.ROUND.map(({ to }) => mod(to))).toEqual([1, 2, 3].map(majorOf));
    expect(M.BACK.map(({ to }) => mod(to))).toEqual([-1, -2, -3].map(majorOf));
    for (const steps of [M.ROUND, M.BACK])
      for (const [i, { from }] of steps.entries()) expect(mod(from)).toBe(i ? mod(steps[i - 1].to) : 0);
    within(M.BACK.flatMap(({ from, to }) => [from, to]), M.BACK_SPAN); // prettier-ignore
  });
  it('each key has the signs it is said to, and its minor the same ones', () => {
    for (let k = -3; k <= 3; k++) {
      // Without another sign, the signature's scale is the key's own, major from one note and minor from the other.
      const signs = signed(k).map(mod);
      expect(signs).toHaveLength(Math.abs(k));
      const black = set(MAJOR.map((n) => n + majorOf(k)));
      expect(black).toEqual(set(M.NATURAL.map((n) => n + minorOf(k))));
      expect(write({ notes: black, signature: k }).filter((x) => x.sign)).toEqual([]);
      expect(minorOf(k)).toBe(mod(majorOf(k) - 3));
    }
  });
  it('the questions offer the right answer once, among others', () => {
    for (const { signature, from } of [...M.WHICH_KEY, ...M.RELATIVES]) {
      expect(from.filter((k) => k === signature)).toHaveLength(1);
      expect(new Set(from).size).toBe(3);
    }
  });
});

describe('the old tunes', () => {
  it('are counted in so that the strong tick comes on the first whole bar, not on what goes before it', () => {
    for (const tune of [M.MERRY_TUNE, M.SLEEVES]) {
      const { bar = BAR, up = 0 } = tune;
      const lead = leadIn(tune);
      const { notes, at } = under(lengthOf(tune), lead, 1, tune);
      const loud = Math.max(...notes.map((n) => n.volume ?? 0));
      const strong = notes.flatMap((n, i) => (n.volume === loud ? [at[i]!] : []));
      expect(lead + up).toBe(bar);
      expect(strong).toEqual(strong.map((_, i) => (i - 1) * bar + up));
      expect(strong).toContain(up);
    }
    // "Count to 3", "count to 5": the last count before the tune begins.
    expect([leadIn(M.MERRY_TUNE), leadIn(M.SLEEVES) * 2]).toEqual([3, 5]);
  });
  it('"God Rest Ye Merry, Gentlemen" is the printed one, moved from E minor', () => {
    const lines = [
      'E|EBBA|GFED|EFGA|B3',
      'B|cABc|deBA|GEFG|A2',
      'GA|B2cB|BAGF|E2G1/2F1/2E|A2',
      'GA|Bcde|BAGF|E3',
    ];
    const read = lines.map((l) => abc(l, { F: 1 }));
    expect(M.MERRY.map((l) => l.notes)).toEqual([read[0], ...read].map((l) => moved(l.notes, -7)));
    expect(M.MERRY.map((l) => l.beats)).toEqual([read[0], ...read].map((l) => l.lasts));
    for (const l of M.MERRY) within(l.notes, M.MERRY_SPAN);
    expect(lengthOf(M.MERRY_TUNE)).toBe(4 * BAR);
    expect(M.MERRY.at(-1)!.notes.at(-1)).toBe(M.A);
  });
  it('"Greensleeves" is the printed one, moved from G minor, with its two raised notes', () => {
    const lines = [
      'G|B2cd3/2_e1/2d|c2AF3/2G1/2A|B2GG3/2^F1/2G|A2^FD2G',
      'B2cd3/2_e1/2d|c2AF3/2G1/2A|B3/2A1/2G^F3/2E1/2F|G2GG3',
      'f3f3/2e1/2d|c2AF3/2G1/2A|B2GG3/2^F1/2G|A2^FD3',
      'f3f3/2e1/2d|c2AF3/2G1/2A|B2G^F3/2E1/2F|G3G3',
    ].map((l) => abc(l, { B: -1 }));
    expect(M.GREEN.map((l) => l.notes)).toEqual(lines.map((l) => moved(l.notes, -3)));
    expect(M.GREEN.map((l) => l.beats)).toEqual(lines.map((l) => l.lasts.map((n) => n / 2)));
    // The four lines after what comes before the first bar are whole bars.
    expect((sum(M.GREEN.map((l) => sum(l.beats))) - 0.5) % 3).toBe(0);
    // One line on its own: in E minor, with the sharp of G major at the start and D sharp raised.
    const signs = write(M.SLEEVES).filter((x) => x.sign);
    expect(new Set(signs.map((x) => mod(x.n!)))).toEqual(new Set([3]));
    expect(mod(M.SLEEVES.signature! * 7 - 3)).toBe(4);
    within(M.SLEEVES.notes, M.SLEEVES.span!);
  });
});

it('the questions have more than one answer in every four', () => {
  const lists = {
    HEARD: fours(M.HEARD, (h) => h.raised),
    LOOKS: fours(M.LOOKS, (l) => l.kind),
    EARS: fours(M.EARS, (l) => l.kind),
    GAPS: fours(M.GAPS, (g) => mod(g.root)),
    BOTTOMS: fours(M.BOTTOMS, (p) => p),
    PULLS: fours(M.PULLS, (p) => p),
    PARTS: fours(M.PARTS as readonly Tune<Sound>[], (t) => t.unit ?? 1),
    SIGNS: fours(M.SIGNS as readonly Tune<Sound>[], (t) => t.bar),
    WHICH_KEY: fours(M.WHICH_KEY, (k) => k.signature),
    RELATIVES: fours(M.RELATIVES, (k) => k.signature),
    WHERE: [...fours(M.WHICH_KEY, (k) => k.from.indexOf(k.signature)), ...fours(M.RELATIVES, (k) => k.from.indexOf(k.signature))], // prettier-ignore
  };
  for (const [name, goes] of Object.entries(lists))
    for (const four of goes) expect(new Set(four).size, name).toBeGreaterThan(1);
});
