import { describe, expect, it } from 'vitest';
import { abc, BOOK } from '../front/songbook';
import * as B from '../lesson/building';
import { KEYS, OF, onKeys, REACH, triad } from '../lesson/chords';
import { figuresOf } from '../lesson/layOut';
import { joined, MODE, WHITE_FROM, type Line } from '../lesson/pieces';
import { TWINKLE } from '../lesson/pulse';
import { ODE } from '../front/ode';
import { MAJOR } from '../lesson/scales';
import { ASK, lengthOf, THIRD, turn, type Tune } from '../lesson/staff';
import { spell } from '../lesson/spelling';
import { midi, mod, nameOf } from '../music';
import { ly } from './helpers/printed';
import { between, known, letters, printed, scale, set, sum, whole, within } from './helpers/facts';

const white = (n: number) => MAJOR.includes(mod(n));

describe('two softer sevenths', () => {
  it('are the app’s own chords, in thirds', () => {
    for (const { root, kind } of [...B.ADDED, ...B.WHITE_FOURS, ...B.FOURS_HEARD]) {
      const chord = B.SEVENTH[kind].map((n) => n + root);
      expect(set(chord)).toEqual(known(nameOf(spell(root)) + B.SUFFIX[kind]));
      expect(letters(chord, [10])).toEqual([2, 2, 2]);
      within(chord, B.FOURS_SPAN);
    }
    for (const { root, kind } of [...B.ADDED, ...B.WHITE_FOURS])
      expect(B.SEVENTH[kind].every((n) => white(n + root))).toBe(true);
  });
  it('Satie’s melody is the songbook’s, over Fmaj7 and Cmaj7', () => {
    const lines = BOOK.gymno.lines.slice(0, 2).map((l) => abc(l));
    const own = B.SATIE.notes;
    expect(own.slice(0, lines[0].notes.length)).toEqual(lines[0].notes);
    whole(B.SATIE);
    within(own, B.SATIE.span);
    expect(own[B.SATIE.ties![0]]).toBe(own[B.SATIE.ties![0] - 1]);
    const { notes, length } = B.sway(1, 0);
    expect(length).toBe(lengthOf(B.SATIE));
    const bar = (i: number) =>
      set(notes.filter((n) => n.at >= i * 3 && n.at < i * 3 + 3).map((n) => midi(n.note)));
    expect([bar(0), bar(1)]).toEqual([known('Fmaj7'), known('Cmaj7')]);
    // In print, a whole step higher: G under B, D and F sharp; D under A, C sharp and F sharp.
    expect(set(ly('g b d fis').notes.map((n) => n! - 2))).toEqual(bar(0));
    expect(set(ly('d a cis fis').notes.map((n) => n! - 2))).toEqual(bar(1));
  });
});

describe('changing key', () => {
  it('"Deck the Halls" is the printed one, its third line in the fifth’s key', () => {
    const print = [
      'G3/2 F/2 E D| C D E C| D/2E/2 F/2D/2 E3/2 D/2| C B, C2',
      'G3/2 F/2 E D| C D E C| D/2E/2 F/2D/2 E3/2 D/2| C B, C2',
      'D3/2 E/2 F D| E3/2 F/2 G D| E/2^F/2 G A/2B/2 c| B A G2',
      'G3/2 F/2 E D| C D E C| A/2A/2 A/2A/2 G3/2 F/2| E D C2',
    ].map((l) => abc(l));
    B.HALLS.forEach((l, i) => {
      expect(l.notes).toEqual(print[i].notes);
      // There a letter is a quarter note; to the songbook it is an eighth.
      expect(l.beats).toEqual(print[i].beats.map((b) => b * 2));
      whole(l);
    });
    expect(B.HALLS.map((l) => l.notes.at(-1))).toEqual([0, 0, 7, 0]);
    expect(B.HALLS.map((l) => l.notes.filter((n) => !white(n!)))).toEqual([[], [], [6], []]);
    within(B.HALLS_TUNE.notes, B.HALLS_SPAN);
  });
  it('a line ends at its home, and only the one note C major has not says which', () => {
    for (const going of B.GOINGS) {
      expect(going.notes).toHaveLength(B.GOING_BEATS.length);
      expect(mod(going.notes.at(-1)!)).toBe(going.to);
      const strange = going.notes.filter((n) => !white(n));
      expect(strange).toEqual({ 0: [], 5: [10], 7: [6] }[going.to]);
      expect(B.stranger(going)).toBe(going.to ? going.notes.indexOf(strange[0]) : -1);
      // It is among the last four, and every note of the new home's scale.
      if (going.to) expect(B.stranger(going)).toBeGreaterThanOrEqual(3);
      const chords = B.leading(going, 1).notes;
      const at = (beat: number) => set(chords.filter((n) => n.at === beat).map((n) => midi(n.note)));
      expect(at(6)).toEqual(set(triad(going.to)));
      expect(at(4)).toEqual(set([0, 4, 7, 10].map((n) => n + going.to + 7)));
      // The tune's first note over each chord belongs to it.
      expect([at(0), at(4), at(6)].map((c, i) => c.includes(mod(going.notes[[0, 4, 6][i]])))).toEqual([true, true, true]); // prettier-ignore
    }
    for (const to of B.HOMES) expect(B.GOINGS.filter((g) => g.to === to).length).toBeGreaterThan(1);
  });
});

describe('the fifth of the fifth', () => {
  it('is D7 in C and A7 in G, a fifth above the fifth', () => {
    expect(set(OF[2])).toEqual(known(KEYS.piano.at[2]));
    expect(set(OF[2].map((n) => n + KEYS.guitar.home))).toEqual(known(KEYS.guitar.at[2]));
    expect(mod(OF[2][0] - OF[7][0])).toBe(7);
    const keys = onKeys(2);
    expect(set(keys)).toEqual(set(OF[2]));
    for (const n of keys) expect(n >= REACH[0] && n <= REACH[1]).toBe(true);
    expect([...keys].sort((a, b) => a - b)).toEqual(keys);
  });
  it('is built step by step, and goes a fifth down', () => {
    for (const { given, want, chord } of B.POINTING) {
      within([...given, ...want, ...chord], B.POINTING_SPAN);
      expect(want.some((n) => given.includes(n))).toBe(false);
    }
    const [major, seventh, home] = B.POINTING.map((p) => p.chord);
    expect([set(major), set(seventh), set(home)]).toEqual([known('D'), known('D7'), known('G')]);
    // F sharp up to G, C down to B.
    expect(B.POINTING[2].want).toEqual([6 + 1, 12 - 1]);
  });
  it('in a line of fifths each is a fifth above the next', () => {
    const roots = B.FALLING.chords.slice(1, 5).map((c) => OF[c][0]);
    expect(between(roots).map((n) => mod(-n))).toEqual([7, 7, 7]);
    expect(B.FALLING.beats).toHaveLength(B.FALLING.chords.length);
    expect(sum(B.FALLING.beats) % 4).toBe(0);
    for (const second of B.SECOND_PADS) expect(B.SECONDS.some((c) => c[1] === second)).toBe(true);
    expect(B.SECONDS.every((c) => c[0] === 1 && c[2] === 7 && c[3] === 1)).toBe(true);
  });
  it('"Jingle Bells" is the songbook’s, half as long, and its chords have its strong notes', () => {
    const book = joined(BOOK.jingle.lines.map((l) => abc(l)));
    const own = joined(B.JINGLES);
    const n = own.notes.length - 1;
    expect(own.notes.slice(0, n)).toEqual(book.notes.slice(0, n));
    expect(own.beats.slice(0, n)).toEqual(book.beats.slice(0, n).map((b) => b / 2));
    whole({ ...own, bar: 2 });
    expect(sum(own.beats)).toBe(sum(B.JINGLE.beats));
    let at = 0;
    const from = own.beats.map((b) => (at += b) - b);
    B.JINGLE.chords.forEach((c, i) => {
      const first = from.indexOf(i * 2);
      const [on, then] = own.notes.slice(first, first + 2).map((n) => mod(n!));
      const chord = OF[c].map(mod);
      // Where the bar begins on a note that leans, F over C or E over D7, the next one is of the chord.
      expect(chord.includes(on) || (chord.includes(then) && on - then < 3), `bar ${i + 1}`).toBe(true);
      expect(chord.includes(on), `bar ${i + 1}`).toBe(![5, 6, 13].includes(i));
    });
  });
});

describe('five and seven', () => {
  it('the tunes are the printed ones', () => {
    // The middle three of a "tuplet 3/2 { a8 g a }" are thirds of a beat.
    const waltz = (line: string) => {
      const { notes, beats } = ly(line, -7);
      return { notes: notes.map((n) => n! + 10), beats: beats.map((b) => (b === 0.5 ? THIRD : b)) };
    };
    expect(B.LIMPING[0]).toEqual(waltz('fis4 g a8 g a b4 cis d b cis2.'));
    expect(B.LIMPING[1].notes).toEqual(ly("a4 b cis8 b cis d4 e fis d e2.", -2).notes.map((n) => n! - 2 + 12)); // prettier-ignore
    printed(B.PROMENADE as Line, 'g4 f bes c8 f d4 c8 f d4 bes c g f', 7, 2);
    within(B.LIMPING_TUNE.notes, B.LIMPING_TUNE.span);
    within(B.PROMENADE.notes, B.PROMENADE.span);
    whole(B.LIMPING_TUNE);
    expect(lengthOf(B.PROMENADE)).toBe(5 + 6);
  });
  it('every rhythm fills its bars, whose groups make them up', () => {
    for (const t of [...B.COUNTED, ...B.FOUR_OR_FIVE, ...B.SIGNED, ...B.ODD_TAPS] as Tune[]) {
      whole(t);
      if (t.groups) expect(sum(t.groups)).toBe(t.bar);
    }
    const signs = B.SIGNED.map((t) => figuresOf(t.bar!, t.unit).join('/'));
    expect(new Set(signs)).toEqual(new Set(B.SIGNED_AS));
    expect(B.COUNTED.map((t) => figuresOf(t.bar!, t.unit)[0])).toEqual([4, 5, 7]);
    // Two whole bars of each, so that they can be counted.
    for (const t of B.FOUR_OR_FIVE) expect(lengthOf(t)).toBe(t.bar! * 2);
    expect(B.FOUR_OR_FIVE.filter((t) => t.bar === 5)).toHaveLength(3);
  });
});

describe('two more modes', () => {
  it('one note tells each from the scale beside it', () => {
    const differ = (a: Tune, b: Tune) =>
      a.notes.flatMap((n, i) => (n === b.notes[i] ? [] : [[n, b.notes[i]]]));
    expect(differ(B.MAJOR_F, B.LYDIAN_F)).toEqual([[10, 11]]);
    expect(differ(B.MINOR_E, B.PHRYGIAN_E)).toEqual([[6, 5]]);
    expect([MODE.lydian, MODE.phrygian]).toEqual([scale('lydian'), scale('phrygian')]);
    for (const t of [B.MAJOR_F, B.LYDIAN_F, B.MINOR_E, B.PHRYGIAN_E]) within(t.notes, t.span);
  });
  it('a line to look at begins and ends on its home note, on white keys', () => {
    for (const { notes, mode } of B.WHERE_HOME) {
      expect(notes.every(white)).toBe(true);
      expect([mod(notes[0]), mod(notes.at(-1)!)]).toEqual([WHITE_FROM[mode], WHITE_FROM[mode]]);
    }
    for (const m of B.HOME_MODES) expect(B.WHERE_HOME.some((x) => x.mode === m)).toBe(true);
  });
  it('the two tunes are on white keys and come home, one to F, one to E', () => {
    for (const [tune, home] of [
      [B.FLOATING_TUNE, 5],
      [B.BURNING, 4],
    ] as const) {
      expect(tune.notes.every((n) => white(n!))).toBe(true);
      expect([mod(tune.notes[0]!), mod(tune.notes.at(-1)!)]).toEqual([home, home]);
      whole(tune);
      within(tune.notes, tune.span);
    }
    // The note that makes each what it is, is in it.
    expect(B.FLOATING_TUNE.notes).toContain(11);
    expect(B.BURNING.notes).toContain(5);
  });
});

describe('the shape of a piece', () => {
  it('the lines are the known tunes', () => {
    expect(joined(B.STAR_SHAPE).notes.slice(0, 14)).toEqual(TWINKLE);
    expect(B.JOY_SHAPE[0].notes).toEqual(ODE);
    expect(B.SUSANNA_SHAPE.slice(0, 3)).toEqual(
      BOOK.susanna.lines.slice(0, 3).map((l) => ({ notes: abc(l).notes, beats: abc(l).beats })),
    );
    whole(B.SUSANNA_WHOLE);
    for (const l of [...B.STAR_SHAPE, ...B.JOY_SHAPE]) expect(sum(l.beats)).toBe(16);
  });
  it('a line is called A when it begins as the first one does', () => {
    for (const { letters, lines, hidden } of B.SHAPES) {
      expect(lines).toHaveLength(letters.length);
      lines.forEach((l, i) =>
        expect(String(l.notes) === String(lines[0].notes) ? 'A' : 'B', `${i}`).toBe(letters[i]),
      );
      // It cannot be read off the others: the first line is always told.
      expect(hidden).toBeGreaterThan(0);
    }
    expect(new Set(B.SHAPES.map((s) => s.letters[s.hidden]))).toEqual(new Set(['A', 'B']));
    // Each can be told from the others by what is asked.
    expect(new Set(B.SHAPES.map((s) => `${s.lines[0].notes} ${s.hidden}`)).size).toBe(B.SHAPES.length);
  });
  it('two lines are the same when they are, and are heard one after the other', () => {
    for (const { two, same, beats } of B.PAIRS) {
      const [a, b] = two.map((l) => B.opening(l, beats));
      expect(String(a.notes) === String(b.notes)).toBe(same);
      const { notes, at, length } = B.shaped([a, b], 60, 1);
      expect(notes).toHaveLength(a.notes.length + b.notes.length);
      expect(at.filter((x) => x !== undefined)).toEqual([0, 1]);
      expect(length).toBeCloseTo(sum(a.beats) + sum(b.beats) + 2, 9);
      expect(notes[a.notes.length].at).toBeCloseTo(sum(a.beats) + 1, 9);
    }
    expect(B.PAIRS.filter((p) => p.same)).toHaveLength(3);
  });
});

it('every list of questions is long enough, and turns round', () => {
  for (const list of [B.WHITE_FOURS, B.FOURS_HEARD, B.GOINGS, B.LEAVING, B.SECONDS, B.FOUR_OR_FIVE, B.SIGNED, B.WHERE_HOME, B.COLOURS_HEARD, B.PAIRS, B.SHAPES] as (readonly unknown[])[]) {
    const seen = new Set([0, 1, 2].flatMap((run) => Array.from({ length: ASK }, (_, i) => turn(list, run, i))));
    expect(seen.size).toBe(list.length);
  } // prettier-ignore
});
