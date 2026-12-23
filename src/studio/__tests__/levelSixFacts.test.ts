import { describe, expect, it } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import {
  ALL_THREE,
  band,
  BUILD,
  ENDS,
  FIRST_CHANGE,
  FITTING,
  FLATTED,
  FOUR_OR_FIVE,
  HOW_MANY,
  JOURNEY,
  KEYS,
  MARCH,
  MATCH,
  minorOnWhite,
  MOODS,
  OF,
  ONE_DARK,
  onKeys,
  PARTY,
  pile,
  QUICK,
  REACH,
  SAINTS,
  SONG,
  STAR,
  STEADY,
  strummed,
  THERE_AND_BACK,
  TO_FOUR,
  triad,
  TURN,
  under,
  WHICH,
  WHITE,
  type Changes,
  type Place,
} from '../lesson/chords';
import { starts, TWINKLE } from '../lesson/pulse';
import { MAJOR } from '../lesson/scales';
import { spell, write } from '../lesson/spelling';
import { ASK, BAR, lengthOf, turn } from '../lesson/staff';
import { fromSymbol, guitarVoicings, midi, mod, nameOf, tone } from '../music';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const set = (xs: readonly number[]) => [...new Set(xs.map(mod))].sort((a, b) => a - b);
const THREE: readonly Place[] = [1, 4, 5];
const PLACES: readonly Place[] = [1, 4, 5, 6];
/** The app's own chord of that name. */
const known = (symbol: string) => set(fromSymbol(symbol).actual.notes.map(pc));
const symbolOf = (root: number, minor?: boolean) =>
  nameOf(spell(root, FLATTED)).replace('♭', 'b').replace('♯', '#') + (minor ? 'm' : '');
const fours = <T, V>(list: readonly T[], answer: (item: T) => V) =>
  Array.from({ length: list.length }, (_, runs) =>
    Array.from({ length: ASK }, (_, i): unknown => answer(turn(list, runs, i))),
  );

describe('the chords', () => {
  it.each(['piano', 'guitar'] as const)('are the ones their names say, on the %s', (instrument) => {
    const { home, at } = KEYS[instrument];
    for (const place of PLACES)
      expect(known(at[place]), at[place]).toEqual(set(OF[place].map((n) => n + home)));
    // Its fourth, fifth and sixth notes, counted on its scale.
    for (const place of PLACES) expect(OF[place][0]).toBe(MAJOR[place - 1]);
  });
  it('have their own note lowest, as the lesson says: on the keys and on the strings', () => {
    for (const place of PLACES) {
      const notes = onKeys(place);
      expect(set(notes)).toEqual(set(OF[place]));
      expect(mod(notes[0])).toBe(mod(OF[place][0]));
      for (const n of notes) {
        expect(n).toBeGreaterThanOrEqual(REACH[0]);
        expect(n).toBeLessThanOrEqual(REACH[1]);
        expect(MAJOR).toContain(mod(n));
      }
      const symbol = KEYS.guitar.at[place];
      const grip = guitarVoicings(fromSymbol(symbol).actual, 'standard', 0)[0];
      expect(set(grip.notes.map(midi)), symbol).toEqual(known(symbol));
      expect(mod(midi(grip.notes[0])), symbol).toBe(mod(OF[place][0] + KEYS.guitar.home));
      // Played with the fingers near the nut.
      expect(Math.max(...grip.stops.map((s) => s.fret)), symbol).toBeLessThanOrEqual(3);
    }
  });
  it('are built by taking one white key and skipping one', () => {
    for (const root of [...BUILD, ...WHICH]) {
      const at = triad(root).map((n) => [...MAJOR, 14].indexOf(n));
      expect(at).toEqual([at[0], at[0] + 2, at[0] + 4]);
      expect(known(symbolOf(root))).toEqual(set(triad(root)));
    }
  });
  it('stand one note over another on the staff, each on a line or each in a space', () => {
    for (const root of BUILD) {
      const { n, over } = pile(triad(root));
      expect([n, ...over!.map((x) => x.n)]).toEqual(triad(root));
      expect(over!.filter((x) => x.sign)).toEqual([]);
    }
    expect(pile(triad(0, true)).over![0]).toMatchObject({ n: 3, flat: true, sign: '♭' });
  });
});

describe('major and minor', () => {
  it('differ by a half step in the middle', () => {
    for (const { root, minor } of [...TURN, ...MOODS]) {
      expect(known(symbolOf(root, minor))).toEqual(set(triad(root, minor)));
      const [a, b] = [triad(root), triad(root, true)];
      expect(a.map((n, i) => n - b[i])).toEqual([0, 1, 0]);
    }
  });
  it('on the white keys, minor has E–F or B–C between its two lowest notes', () => {
    for (const root of WHITE) {
      const [low, middle] = triad(root, minorOnWhite(root));
      expect(MAJOR).toContain(mod(middle));
      const inside = [[4, 5], [11, 12]].some(([x, y]) => x >= low && y <= middle); // prettier-ignore
      expect(inside, String(root)).toBe(minorOnWhite(root));
    }
    expect(set(WHITE.filter(minorOnWhite))).toEqual([2, 4]);
  });
  it('one of the chords to play is minor, two are major', () => {
    const { at } = KEYS.piano;
    expect([...new Set(ONE_DARK)].filter((p) => at[p].endsWith('m'))).toEqual([6]);
    expect(new Set(ONE_DARK).size).toBe(3);
  });
});

describe('the questions', () => {
  it('have more than one answer in every four', () => {
    const lists = {
      WHICH: fours(WHICH, (n) => n),
      HOW_MANY: fours(HOW_MANY, (n) => n.length),
      MOODS: fours(MOODS, (m) => m.minor),
      WHITE: fours(WHITE, minorOnWhite),
      ENDS: fours(ENDS, (c) => c.at(-1) === 1),
      FOUR_OR_FIVE: fours(FOUR_OR_FIVE, (p) => p),
      MATCH: fours(MATCH, (m) => m.chord),
      FITTING: fours(FITTING, (f) => f.fits),
    };
    for (const [name, goes] of Object.entries(lists))
      for (const four of goes) expect(new Set(four).size, name).toBeGreaterThan(1);
  });
  it('all begin at home, and the way home is 5 to 1', () => {
    for (const line of [JOURNEY, ...ENDS, FIRST_CHANGE, ONE_DARK, THERE_AND_BACK]) expect(line[0]).toBe(1);
    for (const line of [JOURNEY, FIRST_CHANGE, ONE_DARK, THERE_AND_BACK]) expect(line.at(-1)).toBe(1);
    expect(JOURNEY.slice(-2)).toEqual([5, 1]);
  });
  it('about which chord fits: only one of the three has every note', () => {
    for (const { notes, chord } of MATCH) {
      const fit = THREE.filter((p) => notes.every((n) => set(OF[p]).includes(mod(n))));
      expect(fit, notes.join()).toEqual([chord]);
      expect(BAR % notes.length).toBe(0);
    }
  });
  it('about clashes: a half step from one of its notes, and in none of them', () => {
    for (const { notes, chord, fits } of FITTING) {
      const inside = notes.every((n) => set(OF[chord]).includes(mod(n)));
      const rubs = notes.every((n) => OF[chord].some((c) => [1, 11].includes(mod(n - c))));
      expect([inside, rubs], notes.join()).toEqual(fits ? [true, false] : [false, true]);
    }
  });
});

describe('chords in time', () => {
  const LINES = { STEADY, TO_FOUR, ALL_THREE, QUICK, STAR, PARTY, MARCH } satisfies Record<string, Changes>;
  it('fill whole bars, no more than four to a row', () => {
    for (const [name, { chords, beats, bar = BAR }] of Object.entries(LINES)) {
      expect(chords, name).toHaveLength(beats.length);
      expect(sum(beats) % bar, name).toBe(0);
      // No chord goes on over a bar line.
      for (const [i, from] of starts(beats).entries())
        expect((from % bar) + beats[i], name).toBeLessThanOrEqual(bar);
      expect(chords.at(-1), name).toBe(name === 'TO_FOUR' ? 4 : 1);
    }
    expect(QUICK.chords).toEqual(ALL_THREE.chords);
    expect(QUICK.beats).toEqual(ALL_THREE.beats.map((b) => b / 2));
  });
  it('last as long as the tune over them, and hold most of what it sounds', () => {
    for (const line of [STAR, PARTY, MARCH]) {
      // The chords go on to the end of the tune's last bar.
      const lasts = lengthOf(line.tune!) - (line.tune!.up ?? 0);
      const bar = line.bar ?? BAR;
      expect(sum(line.beats)).toBe(Math.ceil(lasts / bar) * bar);
      for (const [i, place] of line.chords.entries()) {
        const { notes, beats } = under(line, i);
        const sounding = notes.flatMap((n, k) => (n === null ? [] : [{ n: mod(n), b: beats[k] }]));
        const inside = sounding.filter(({ n }) => set(OF[place]).includes(n));
        expect(sum(inside.map((x) => x.b)) / sum(sounding.map((x) => x.b)), `${i}: ${place}`).toBeGreaterThanOrEqual(0.5); // prettier-ignore
      }
    }
    expect(STAR.tune!.notes).toEqual(TWINKLE);
  });
  it('a pickup sounds before the first chord, not under it', () => {
    expect(PARTY.tune!.notes.slice(0, 2)).toEqual([-5, -5]);
    expect(under(PARTY, 0).notes).toEqual([-3, -5, 0]);
  });
});

describe('"When the Saints Go Marching In"', () => {
  it('is the printed one, each note twice as long', () => {
    // As the German, French and Dutch Wikipedias print it, in 2/4 with eighths as the unit.
    const bars = 'z CEF|G4|z CEF|G4|z CEF|G2E2|C2E2|D4|z EED|C4|E2G2|GF3|z2 EF|G2E2|C2 D2|C4'.split('|');
    const read = bars.map((bar) =>
      [...bar.matchAll(/([zC-G])(\d?)/g)].map(([, n, b]) => [n, Number(b || 1)]),
    );
    const notes = read.flat().map(([n]) => (n === 'z' ? null : MAJOR['CDEFG'.indexOf(n as string)]));
    expect(SONG.notes).toEqual(notes);
    expect(SONG.beats).toEqual(read.flat().map(([, b]) => b));
    // A bar there is a bar of four here.
    for (const bar of read) expect(sum(bar.map(([, b]) => b as number))).toBe(BAR);
    for (const line of SAINTS) expect(lengthOf(line)).toBe(4 * BAR);
  });
  it('ends at home, and needs no signs but the one at the start', () => {
    expect(SONG.notes.at(-1)).toBe(0);
    for (const { home, signature } of Object.values(KEYS)) {
      const line = write({ notes: SONG.notes.map((n) => (n === null ? null : n + home)), signature });
      expect(line.filter((x) => x.sign)).toEqual([]);
    }
  });
  it('has a band that plays only the notes of its chords, one on every beat', () => {
    const { home } = KEYS.guitar;
    const score = band(MARCH, home, 1, 4);
    const from = starts(MARCH.beats);
    for (const { note, at } of score.notes) {
      const place = MARCH.chords[from.filter((b) => b <= at - 4).length - 1];
      expect(set(OF[place].map((n) => n + home))).toContain(pc(note));
    }
    expect(new Set(score.notes.map((n) => n.at))).toEqual(
      new Set(Array.from({ length: 64 }, (_, i) => i + 4)),
    );
  });
});

describe('a strum', () => {
  it('starts one string after another on the guitar, together on the piano, and tells its place once', () => {
    const chords = [[60, 64, 67], [65, 69, 72]].map((c) => c.map(tone)); // prettier-ignore
    const guitar = strummed(chords, [2, 2], 1, { guitar: true });
    expect(guitar.notes.map((n) => n.at)).toEqual([0, 0.018, 0.036, 2, 2.018, 2.036]);
    expect(guitar.at).toEqual([0, undefined, undefined, 1, undefined, undefined]);
    expect(strummed(chords, [2, 2], 1).notes.map((n) => n.at)).toEqual([0, 0, 0, 2, 2, 2]);
  });
});
