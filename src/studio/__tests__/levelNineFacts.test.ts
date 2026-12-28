import { describe, expect, it } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import { WHOLE } from '../front/duets';
import { between as part, lengthOf as long, momentsOf, pressesOf, wholeOf } from '../lesson/duet';
import { MARCH_LINE, SCALE, type Line } from '../lesson/pieces';
import * as P from '../lesson/pieces';
import { PARTY, PARTY_7, triad } from '../lesson/chords';
import type { Span } from '../lesson/highLow';
import { HARMONIC } from '../lesson/minors';
import { starts } from '../lesson/pulse';
import { MAJOR } from '../lesson/scales';
import { spell, write } from '../lesson/spelling';
import { ASK, lengthOf, stepOf, turn, type Sound, type Tune } from '../lesson/staff';
import { fromSymbol, midi, mod, nameOf, stepNotes } from '../music';
import { ly } from './helpers/printed';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const set = (xs: readonly number[]) => [...new Set(xs.map(mod))].sort((a, b) => a - b);
const between = (xs: readonly number[]) => xs.slice(1).map((n, i) => n - xs[i]);
const moved = (notes: readonly Sound[], by: number) => notes.map((n) => (n === null ? null : n + by));
const within = (notes: readonly Sound[], { under = 0, over = 12 }: Span) => {
  for (const n of notes) if (n !== null) expect(n >= -under && n <= over, String(n)).toBe(true);
};
/** The app's own scale of that name, from C. */
const scale = (name: Parameters<typeof stepNotes>[1]) =>
  stepNotes(spell(0), name, null).map((n) => midi(n) - 60);
/** The app's own chord of that name. */
const known = (symbol: string) => set(fromSymbol(symbol).actual.notes.map(pc));
/** Letters from the lowest to each of the others: a chord of thirds is 2, 2, 2. */
const letters = (notes: readonly number[], flats: readonly number[] = []) =>
  between(notes.map((n) => stepOf(n, flats.includes(mod(n)))));
/** That a printed line and ours are the same notes, so many half steps apart, and as long. */
const printed = (mine: Line, line: string, near: number | undefined, by: number) => {
  const theirs = ly(line, near);
  expect(mine.notes).toEqual(moved(theirs.notes, by));
  expect(mine.beats).toEqual(theirs.beats);
};

describe('the tunes are the printed ones', () => {
  it('the theme of the Sonata in A, and its bass, moved to C', () => {
    const [ask, answer] = P.THEME;
    printed(ask, "cis''8. d''16 cis''8 e''4 e''8 b'8. cis''16 b'8 d''4 d''8 a'4 a'8 b'4 b'8 cis''4 e''16 d'' cis''4 b'8", undefined, -9); // prettier-ignore
    printed(answer, "cis''8. d''16 cis''8 e''4 e''8 b'8. cis''16 b'8 d''4 d''8 a'4 b'8 cis''4 d''8 cis''4 b'8 a'4 r8", undefined, -9); // prettier-ignore
    const [low, last] = P.THEME_BASSES;
    printed(low, "a8. b16 a8 cis'4 cis'8 gis8. a16 gis8 b4 b8 fis4 fis8 gis4 gis8 a4 d8 e4.", undefined, -9);
    printed(last, "a8. b16 a8 cis'4 cis'8 gis8. a16 gis8 b4 b8 fis4 gis8 a4 d8 e4 e,8 a,4 r8", undefined, -9);
    // Each hand as long as the other, in whole bars; one stops on the fifth, the other at home.
    for (const i of [0, 1]) expect([sum(P.THEME[i].beats), sum(P.THEME_BASSES[i].beats)]).toEqual([12, 12]);
    expect([ask.notes.at(-1), low.notes.at(-1)]).toEqual([2, -17]);
    expect([answer.notes.at(-2), mod(last.notes.at(-2)!)]).toEqual([0, 0]);
    // "They begin the same."
    expect(answer.notes.slice(0, 11)).toEqual(ask.notes.slice(0, 11));
  });
  it('"Drunken Sailor"', () => {
    printed(P.SAILOR[0], 'a8 a16 a16 a8 a16 a16 a8 d,8 f8 a8 g8 g16 g16 g8 g16 g16 g8 c,8 e8 g8', 7, 0);
    printed(P.SAILOR[1], 'a8 a16 a16 a8 a16 a16 a8 b8 c8 d8 c8 a8 g8 e8 d4 d4', 7, 0);
    // In Dorian from D: its notes, B and no B flat among them, and D at the end.
    const notes = P.SAILOR.flatMap((l) => l.notes) as number[];
    expect(set(notes.map((n) => n - 2))).toEqual(set(P.MODE.dorian));
    expect(notes.at(-1)).toBe(2);
    within(notes, P.SAILOR_SPAN);
  });
  it('"Hava Nagila", a whole step higher', () => {
    printed(P.HAVA[0], 'd4 d4. fis8 es d fis4 fis4. a8 g fis g4 g4. bes8 a g fis4 es16 d es8 d2', 0, 2);
    printed(P.HAVA[1], "fis8 fis4 es8 d d d4 es8 es4 d8 c c c4 c es8. d16 c8 c g'4 fis es16 d es8 d2", 4, 2);
    // All of it is in the Spanish-Arab scale from E.
    const notes = P.HAVA.flatMap((l) => l.notes) as number[];
    for (const n of notes) expect(set(P.SPANISH_E)).toContain(mod(n));
    expect(notes.at(-1)).toBe(4);
  });
  it('the "Turkish March", twice as long on paper, over its left hand', () => {
    const line = ly("b16 a gis a c8 r d16 c b c e8 r f16 e dis e b'16 a gis a b a gis a c4", 7);
    expect(P.TURCA.notes).toEqual(line.notes);
    expect(P.TURCA.beats).toEqual(line.beats.map((b) => b * 2));
    within(P.TURCA.notes, P.TURCA.span!);
    // Its first two turns: above, the note, below, the note.
    expect(P.TURNS.notes).toEqual(P.TURCA.notes.slice(0, 11));
    for (const [at, main] of [
      [0, 9],
      [6, 12],
    ] as const)
      // prettier-ignore
      expect(P.TURNS.notes.slice(at, at + 4).map((n) => Math.sign(n! - main))).toEqual([1, 0, -1, 0]);
    within(P.TURNS.notes, P.TURNS.span!);
    // "a8 (<e' c>) q q", twice, then "a, <e' c> a, <e' c>" and the first of the next: a bass note, or two over it.
    expect(sum(MARCH_LINE.beats)).toBe(lengthOf(P.TURCA));
    const { notes, length } = P.marching(60, 1, 0);
    expect(length).toBe(lengthOf(P.TURCA));
    const at = (beat: number) => notes.filter((n) => n.at === beat + 2).map((n) => midi(n.note) - 60);
    for (const [bar, basses] of [[0], [0], [0, 2], [0]].entries())
      for (const beat of [0, 1, 2, 3].filter((b) => bar < 3 || b < 2))
        expect(at(bar * 4 + beat), `${bar} ${beat}`).toEqual(basses.includes(beat) ? [-3] : [0, 4]);
  });
  it('the Minuet, both hands, without its ornaments', () => {
    const right = [
      "d4 g,8 a b c d4 g, g e' c8 d e fis g4 g, g",
      'c4 d8 c b a b4 c8 b a g fis4 g8 a b g a2.',
      "d4 g,8 a b c d4 g, g e' c8 d e fis g4 g, g",
      'c4 d8 c b a b4 c8 b a g a4 b8 a g fis g2.',
    ];
    const left =
      "g2 a4 b2. c2. b2. a2. g2. d'4 b g d' d,8 c' b a b2 a4 g b g c2. b4 c8 b a g a2 fis4 g2 b4 c d d, g2 g4";
    printed(P.joined(P.MINUET), right.join(' '), 7, 0);
    printed(P.joined(P.MINUET_BASS), left, 0, 0);
    for (const i of [0, 1, 2, 3])
      expect([sum(P.MINUET[i].beats), sum(P.MINUET_BASS[i].beats)]).toEqual([12, 12]);
    const all = { ...P.joined(P.MINUET), bar: 3, signature: 1 };
    within(all.notes, P.MINUET_SPAN);
    // In G, it says so once, and no note needs a sign of its own.
    expect(write(all).some((x) => x.sign)).toBe(false);
    expect(P.MINUET[2]).toEqual(P.MINUET[0]);
  });
});

describe.each(Object.entries(WHOLE))(
  'the whole piece on the %s',
  (_, { piece, half, key, beats, glances, stops }) => {
    const whole = wholeOf(piece.lines);
    const { bar = 4, unit = 1, signature = 0 } = whole;
    const top = ([from, to]: readonly [number, number]) => {
      const at = momentsOf(pressesOf(part(whole, from * bar, to * bar), ['right'])).at(-1)!;
      return ((Math.max(...at.notes) % 12) + 12) % 12;
    };
    it('is what the four questions say it is', () => {
      // Its signature: G has one sharp, A three, a fifth higher each time.
      expect((signature * 7) % 12).toBe(key.home);
      expect(key.from[1]).toBe(key.home);
      expect(key.sharp).toHaveLength(signature);
      expect(bar / unit).toBe(beats);
      // Where it stops, and where it ends.
      expect(top(glances.pause)).toBe(stops);
      expect(stops).not.toBe(key.home);
      expect(top(glances.end)).toBe(key.home);
      expect(glances.end[1] * bar).toBe(long(whole.parts[0].events));
    });
    it('is shown two bars at a time, each complete', () => {
      for (const [from, to] of Object.values(glances)) {
        const glance = part(whole, from * bar, to * bar);
        for (const { events } of glance.parts) expect(long(events)).toBe(2 * bar);
      }
      expect(half).toBeLessThan(piece.lines.length);
    });
  },
);

describe('the dominant seventh', () => {
  it('is the app’s own, one third over another', () => {
    for (const { root, flats } of [...P.ADD, ...P.ADD_ON_GUITAR]) {
      const chord = P.DOMINANT.map((n) => n + root);
      expect(set(chord)).toEqual(known(nameOf(spell(root)) + '7'));
      expect(letters(chord, flats)).toEqual([2, 2, 2]);
      within(chord, P.ADD.some((x) => x.root === root) ? P.DOMINANT_SPAN : P.GUITAR_SPAN);
    }
    // "4 half steps, then 3, then 3."
    expect(between(P.DOMINANT)).toEqual([4, 3, 3]);
  });
  it('is told from other sevenths, all of them written in thirds', () => {
    for (const { notes, flats } of P.FOURS) {
      expect(letters(notes, flats)).toEqual([2, 2, 2]);
      expect(P.isDominant(notes)).toBe(String(set(notes)) === String(known(nameOf(spell(notes[0])) + '7')));
    }
    expect(P.FOURS.filter((x) => P.isDominant(x.notes))).toHaveLength(4);
    for (const { root, kind } of P.BY_EAR)
      expect(set(P.FULL[kind].map((n) => n + root))).toEqual(
        known(nameOf(spell(root)) + { major: '', minor: 'm', dominant: '7' }[kind]),
      );
  });
  it('goes home by a half step up and one down, and the band of the party has it for its fifth', () => {
    for (const { from, to, home, flats } of [...P.HOMEWARDS, ...P.HOMEWARDS_ON_GUITAR]) {
      expect(from).toEqual(P.DOMINANT.map((n) => n + from[0]));
      expect(to).toEqual([from[1] + 1, from[3] - 1]);
      expect(set(home)).toEqual(set(triad(from[0] + 5)));
      expect(home).toEqual(expect.arrayContaining([...to]));
      expect(letters(from, flats)).toEqual([2, 2, 2]);
      within([...from, ...home], from[0] > 0 ? P.GUITAR_SPAN : P.DOMINANT_SPAN);
    }
    expect(PARTY_7.beats).toEqual(PARTY.beats);
    expect(PARTY_7.chords.map((c) => (c === 7 ? 5 : c))).toEqual(PARTY.chords);
    expect(PARTY_7.chords).not.toContain(5);
  });
});

describe('cadences', () => {
  it('end as they are called, by the bass and by the chords', () => {
    const step = (n: number) => MAJOR.indexOf(mod(n)) + 1;
    for (const { notes, ends } of P.BASSES)
      expect(notes.slice(-2).map(step), notes.join()).toEqual(P.STEPS[ends]);
    for (const { chords, ends } of P.ENDINGS)
      expect(chords.slice(-2).map((c) => (c === 7 ? 5 : c))).toEqual(P.STEPS[ends]);
    for (const kind of P.CADENCES)
      expect([P.BASSES, P.ENDINGS].map((list) => list.filter((x) => x.ends === kind).length)).toEqual([2, 2]);
  });
});

describe('modes', () => {
  it('are the app’s own, and the white keys from the notes the lesson names', () => {
    expect(P.MODE).toEqual({
      major: scale('major'),
      dorian: scale('dorian'),
      mixolydian: scale('mixolydian'),
      minor: scale('natural_minor'),
      lydian: scale('lydian'),
      phrygian: scale('phrygian'),
    });
    for (const mode of Object.keys(P.MODE) as P.Mode[])
      expect(set(P.MODE[mode].map((n) => n + P.WHITE_FROM[mode]))).toEqual(set(MAJOR));
  });
  it('one note tells each from the scale beside it', () => {
    const differ = (a: Tune, b: Tune) => a.notes.flatMap((n, i) => (n === b.notes[i] ? [] : [[n, b.notes[i]]]));
    expect(differ(P.MINOR_D, P.DORIAN_D)).toEqual([[10, 11]]);
    expect(differ(P.MAJOR_G, P.MIXOLYDIAN_G)).toEqual([[6, 5]]);
  }); // prettier-ignore
  it('a line to look at begins and ends on the home note of its mode, on white keys', () => {
    for (const { notes, mode } of P.WHERE_FROM) {
      for (const n of notes) expect(MAJOR).toContain(mod(n));
      expect([mod(notes[0]), mod(notes.at(-1)!)]).toEqual([P.WHITE_FROM[mode], P.WHITE_FROM[mode]]);
    }
  });
});

describe('scales from elsewhere', () => {
  it('are the app’s own, with one wide step and with two', () => {
    expect(P.FAR).toEqual({ spanish: scale('phrygian_dominant'), hungarian: scale('hungarian_minor') });
    expect([P.leaps(SCALE.major), P.leaps(P.FAR.spanish), P.leaps(P.FAR.hungarian), P.leaps(HARMONIC)]).toEqual([0, 1, 2, 1]); // prettier-ignore
    expect(between(P.SPANISH_E)).toEqual(between(P.FAR.spanish));
    expect(between(P.HUNGARIAN_A)).toEqual(between(P.FAR.hungarian));
    within(P.SPANISH_E, P.SPANISH_SPAN);
    within(P.HUNGARIAN_A, P.HUNGARIAN_SPAN);
  });
  it('on the staff each goes up letter by letter', () => {
    for (const { root, kind, flats } of P.LOOK_FAR)
      expect(letters(P.LOOKED[kind].map((n) => n + root), flats), kind + root).toEqual(Array(7).fill(1)); // prettier-ignore
    // From C, as they are shown once they have been heard.
    expect(letters(SCALE.spanish, [1, 8, 10])).toEqual(Array(7).fill(1));
    expect(letters(SCALE.hungarian, [3, 8])).toEqual(Array(7).fill(1));
    expect(letters(P.MODE.dorian, [3, 10])).toEqual(Array(7).fill(1));
    expect(letters(P.MODE.mixolydian, [3, 10])).toEqual(Array(7).fill(1));
  });
});

describe('ornaments', () => {
  it('last as long as the note they stand on, and go where their name says', () => {
    for (const n of [7, 9, 12]) {
      const beside = [1, -1].map((d) => MAJOR[mod7(MAJOR.indexOf(mod(n)) + d)]);
      for (const o of P.ORNAMENTS) {
        const { notes, beats } = P.played(o, n);
        expect(sum(beats), o).toBeCloseTo(2);
        expect(notes.at(-1)).toBe(n);
        for (const x of notes) if (x !== n) expect(mod(x)).toBe(beside[x > n ? 0 : 1]);
        const way = notes.map((x) => Math.sign(x - n)).join(' ');
        expect(way).toMatch({ trill: /^(0 1 )+0$/, mordent: /^0 -1 0$/, turn: /^1 0 -1 0$/, grace: /^1 0$/ }[o]);
        // The picture of it goes the same way.
        const shape = P.shapeOf(o);
        expect(way.startsWith(shape.map((x) => Math.sign(x - shape.at(o === 'trill' ? 0 : -1)!)).join(' '))).toBe(true);
      }
    }
    expect(P.signedAs('grace', 7)).toMatchObject({ n: 7, grace: { n: 9 } });
    expect(P.signedAs('turn', 7)).toMatchObject({ n: 7, mark: 'turn' });
  }); // prettier-ignore
});
const mod7 = (n: number) => ((n % 7) + 7) % 7;

it('every note of a tune with bars ends in the bar it began in, and the last bar is full', () => {
  for (const { notes, beats, bar = 4, up = 0 } of [...P.HALVES, P.SAILOR_TUNE, P.TURCA, P.TURNS]) {
    expect(notes).toHaveLength(beats.length);
    for (const [i, from] of starts(beats).entries())
      expect(((((from - up) % bar) + bar) % bar) + beats[i], notes.join()).toBeLessThanOrEqual(bar);
  }
});
it('the questions have more than one answer in every four', () => {
  const fours = <T, V>(list: readonly T[], answer: (item: T) => V) =>
    list.map((_, runs) => Array.from({ length: ASK }, (_, i): unknown => answer(turn(list, runs, i))));
  const lists = {
    FOURS: fours(P.FOURS, (x) => P.isDominant(x.notes)),
    BY_EAR: fours(P.BY_EAR, (x) => x.kind),
    BASSES: fours(P.BASSES, (x) => x.ends),
    ENDINGS: fours(P.ENDINGS, (x) => x.ends),
    WHERE_FROM: fours(P.WHERE_FROM, (x) => x.mode),
    HEAR_MODES: fours(P.HEAR_MODES, (x) => x.mode),
    FAR_AWAY: fours(P.FAR_AWAY, (x) => x.kind),
    LOOK_FAR: fours(P.LOOK_FAR, (x) => x.kind),
    SIGNS: fours(P.SIGNS, (x) => x.ornament),
  };
  for (const [name, goes] of Object.entries(lists))
    for (const four of goes) expect(new Set(four).size, name).toBeGreaterThan(1);
});
