import { describe, expect, it } from 'vitest';
import { buildScale } from '../../core/constants/scales';
import { getPitchClass } from '../../core/constants/notes';
import { noteToString } from '../../core/types/music';
import { ODE } from '../front/ode';
import { layOut, type Written } from '../lesson/layOut';
import { starts } from '../lesson/pulse';
import {
  B_FLAT,
  BLACK,
  CHANGED,
  DARK,
  darker,
  E_FLAT,
  F,
  FIND,
  FLATS,
  HIGHER_UP,
  HOMES,
  JACQUES,
  JOY_IN_C,
  JOY_IN_F,
  JOY_SPELLED,
  KEYS,
  LOOKS,
  MAJOR,
  MOODS,
  MOON,
  MORE,
  NEXT,
  OVER,
  PATTERN,
  RAG,
  READ_BLACK,
  SIGNED,
  STAR,
  STEPS,
  UP,
  WHICH,
  WHICH_KEY,
} from '../lesson/scales';
import { signed, spell, write } from '../lesson/spelling';
import { ASK, FIVE, lengthOf, stepOf, turn, type Tune } from '../lesson/staff';
import { mod } from '../music';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const WHITE = [0, 2, 4, 5, 7, 9, 11];
const TUNES = { STAR, UP, JACQUES, DARKER: darker(JACQUES), MOON, JOY_IN_C, JOY_IN_F, JOY_SPELLED };
/**
 * Reads a written line back as a musician would, from where each note stands
 * and the signs before it: a sign lasts to the end of its bar, and the key
 * signature for the whole line.
 */
function played(line: readonly Written[], signature = 0, bar = 4): number[] {
  const from = starts(line.map((x) => x.beats ?? 0));
  const by = { '♯': 1, '♭': -1, '♮': 0 };
  const letters = signature < 0 ? [6, 2, 5, 1, 4].slice(0, -signature) : [3, 0, 4, 1, 5].slice(0, signature);
  let held: Record<number, number> = {};
  let now = 0;
  return line.map((x, i) => {
    const at = Math.floor(from[i] / bar);
    if (at !== now) [held, now] = [{}, at];
    const step = stepOf(x.n!, x.flat);
    if (x.sign) held[step] = by[x.sign];
    const usual = letters.includes(step % 7) ? Math.sign(signature) : 0;
    return Math.floor(step / 7) * 12 + WHITE[step % 7] + (held[step] ?? usual);
  });
}

describe('how a line is written', () => {
  it('says exactly what is to be played, in every tune', () => {
    for (const [name, tune] of Object.entries(TUNES))
      expect(played(write(tune), tune.signature), name).toEqual([...tune.notes]);
    for (const notes of [SIGNED, DARK, HIGHER_UP, RAG.notes])
      expect(played(write({ notes, flats: notes === RAG.notes ? [] : FLATS }))).toEqual([...notes]);
    // The reader above does find a mistake: the same line without its signs is another tune.
    expect(played(write(JOY_SPELLED).map(({ sign: _, ...x }) => x))).not.toEqual([...JOY_SPELLED.notes]);
  });
  it('writes a sign once in a bar, and again in the next', () => {
    const signs = (tune: Tune) => write(tune).map((x) => x.sign ?? '');
    const twice = { notes: [3, 3, 0, 0, 3, 4, 3, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1], flats: FLATS };
    expect(signs(twice)).toEqual(['♭', '', '', '', '♭', '♮', '♭', '']);
    expect(signs(JOY_IN_F).join('')).toBe('');
    expect(signs(JOY_SPELLED).filter(Boolean)).toEqual(['♭', '♭']);
    expect(signs(MOON).join('')).toBe('');
  });
  it('writes every sign where there are no bars, and ♮ only to take one away', () => {
    expect(write({ notes: DARK, flats: FLATS }).filter((x) => x.sign === '♭')).toHaveLength(
      DARK.filter((n) => n === E_FLAT).length,
    );
    expect(write({ notes: SIGNED, flats: FLATS }).map((x) => x.sign ?? '')).toEqual([
      '', '♯', '♮', '', '', '♭', '', '', '♭', '', '♯', '',
    ]); // prettier-ignore
  });
  it('names the black keys as they are written', () => {
    expect(BLACK.map((n) => noteToString(spell(n, FLATS)))).toEqual(['F#', 'Bb', 'C#', 'Eb']);
    expect(noteToString(spell(E_FLAT))).toBe('D#');
    for (let n = 0; n < 25; n++)
      for (const flats of [[], FLATS]) expect(getPitchClass(spell(n, flats))).toBe(mod(n));
  });
  it('gives every key signature the notes of its major scale, and its signs their places', () => {
    const roots = {
      1: 'G',
      2: 'D',
      3: 'A',
      4: 'E',
      5: 'B',
      '-1': 'F',
      '-2': 'Bb',
      '-3': 'Eb',
      '-4': 'Ab',
      '-5': 'Db',
    };
    for (const [signature, root] of Object.entries(roots)) {
      const { notes } = buildScale(
        { natural: root[0] as 'G', accidental: root[1] === 'b' ? 'b' : '' },
        'major',
      );
      const black = notes.filter((n) => n.accidental).map(getPitchClass);
      expect(new Set(signed(+signature)), root).toEqual(new Set(black));
      const { signs } = layOut([{ n: 0 }], 'plain', 'line', { key: +signature });
      expect(signs.map(({ at }) => mod(at * 2 + 2 - 0) % 7)).toEqual(
        signed(+signature).map((n) => stepOf(n, +signature < 0) % 7),
      );
    }
  });
});

describe('the tunes', () => {
  it('fill their bars, and no note is held over a bar line', () => {
    for (const [name, { notes, beats }] of Object.entries(TUNES)) {
      expect(notes, name).toHaveLength(beats.length);
      expect(sum(beats) % 4, name).toBe(0);
      starts(beats).forEach((from, i) =>
        expect(Math.floor(from / 4), name).toBe(Math.floor((from + beats[i] - 0.01) / 4)),
      );
    }
  });
  // Letters and lengths as the scores have them: "Frère Jacques" (en.wikipedia, the first voice, F to C),
  // "Au clair de la lune" (fr.wikipedia, third line, C to G), "The Entertainer" (Mutopia, the first phrase).
  it('are the ones they are said to be', () => {
    expect(JACQUES.notes).toEqual([5, 7, 9, 5, 5, 7, 9, 5, 9, 10, 12, 9, 10, 12].map((n) => n - 5));
    expect(MOON.notes).toEqual([14, 14, 14, 14, 9, 9, 14, 12, 11, 9, 7].map((n) => n - 5));
    expect(MOON.beats).toEqual([1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4]);
    expect(RAG).toEqual({ notes: [2, 3, 4, 12, 4, 12, 4, 12], beats: [0.5, 0.5, 0.5, 1, 0.5, 1, 0.5, 3] });
    expect(STAR.notes).toEqual([0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0]);
  });
  it('are one tune in two keys: every note as far up', () => {
    expect(new Set(JOY_IN_F.notes.map((n, i) => n - ODE[i]))).toEqual(new Set([F]));
    expect(JOY_IN_F.beats).toEqual(JOY_IN_C.beats);
    expect(JOY_IN_F.notes).toContain(B_FLAT);
  });
  it('stay on the board the lesson shows, but for the scale of F', () => {
    for (const { notes } of Object.values(TUNES)) for (const n of notes) expect(n >= 0 && n <= 12).toBe(true);
  });
  it('are minor by one note alone', () => {
    const dark = darker(JACQUES);
    dark.notes.forEach((n, i) => expect(n).toBe(JACQUES.notes[i] === 4 ? 3 : JACQUES.notes[i]));
    expect(dark.notes).not.toEqual(JACQUES.notes);
    expect(lengthOf(dark)).toBe(lengthOf(JACQUES));
  });
});

describe('what is said about scales', () => {
  it('two, two, one, two, two, two, one is the major scale, from C and from F', () => {
    const up = (from: number) => PATTERN.reduce<number[]>((all, by) => [...all, all.at(-1)! + by], [from]);
    expect(up(0)).toEqual([...MAJOR]);
    const inF = buildScale({ natural: 'F', accidental: '' }, 'major').notes;
    expect(up(F).slice(0, 7).map(mod)).toEqual(inF.map(getPitchClass));
    expect(inF.filter((n) => n.accidental).map(noteToString)).toEqual(['Bb']);
    // "Half steps: 3 to 4, and 7 to 8."
    expect(PATTERN.flatMap((by, i) => (by === 1 ? [i + 1] : []))).toEqual([3, 7]);
  });
  it('only E to F and B to C are white neighbours with nothing between', () => {
    const near = MAJOR.slice(1).flatMap((n, i) => (n - MAJOR[i] === 1 ? [[MAJOR[i], n]] : []));
    expect(near).toEqual([
      [4, 5],
      [11, 12],
    ]);
  });
  it('minor has the third a half step lower', () => {
    const third = (type: 'major' | 'natural_minor') =>
      getPitchClass(buildScale({ natural: 'C', accidental: '' }, type).notes[2]);
    expect([third('major'), third('natural_minor')]).toEqual([4, E_FLAT]);
    for (const { notes, minor } of MOODS) expect(notes.includes(minor ? 3 : 4)).toBe(true);
    for (const { notes, minor } of MOODS) expect(notes.includes(minor ? 4 : 3)).toBe(false);
  });
  it('home is the note the scale is named after', () => {
    for (const { notes, home } of HOMES) expect(mod(notes.at(-1)!) === 0).toBe(home);
    for (const { signature, home } of KEYS) {
      const { notes } = buildScale(spell(home), 'major');
      expect(new Set(notes.filter((n) => n.accidental).map(getPitchClass))).toEqual(
        new Set(signed(signature)),
      );
    }
  });
});

describe('what is asked', () => {
  it('has one right answer, among those offered', () => {
    for (const { note, from } of [...FIND, ...READ_BLACK]) {
      expect(from.filter((n) => n === note)).toHaveLength(1);
      expect(new Set(from).size).toBe(from.length);
    }
    for (const n of WHICH) expect(MORE).toContain(n);
    for (const { signature, notes, right } of CHANGED)
      expect(notes.map((n) => signed(signature).includes(mod(n)))).toEqual(notes.map((_, i) => i === right));
  });
  it('asks for steps that are a half or a whole, and in view', () => {
    for (const [a, b] of [...STEPS, ...LOOKS]) expect([1, 2]).toContain(b - a);
    for (const [a, b] of LOOKS) expect(WHITE).toEqual(expect.arrayContaining([mod(a), mod(b)]));
    for (const n of NEXT) expect(n + 1).toBeLessThanOrEqual(12);
    for (const n of OVER) expect(n + 2).toBeLessThanOrEqual(12);
    for (const n of [...HIGHER_UP, ...SIGNED, ...DARK]) expect(n >= 0 && n <= 12).toBe(true);
    expect(HIGHER_UP.some((n) => !FIVE.includes(n))).toBe(true);
  });
  it('holds both answers in every four, and the same one is not always right', () => {
    const lists: Record<string, readonly unknown[]> = {
      WHICH,
      STEPS: STEPS.map(([a, b]) => b - a),
      LOOKS: LOOKS.map(([a, b]) => b - a),
      HOMES: HOMES.map((x) => x.home),
      MOODS: MOODS.map((x) => x.minor),
      WHICH_KEY,
      FIND: FIND.map((x) => x.from.indexOf(x.note)),
      READ_BLACK: READ_BLACK.map((x) => x.from.indexOf(x.note)),
      CHANGED: CHANGED.map((x) => x.right),
    };
    for (const [name, list] of Object.entries(lists))
      for (let runs = 0; runs < 6; runs++) {
        const four = Array.from({ length: ASK }, (_, i) => turn(list, runs, i));
        expect(new Set(four).size, name + runs).toBeGreaterThan(1);
        expect(Math.max(...four.map((x) => four.filter((y) => y === x).length)), name + runs).toBeLessThan(4);
      }
  });
});
