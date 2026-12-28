import { describe, expect, it, vi } from 'vitest';
import type * as Chords from '../lesson/chords';
import * as spelling from '../lesson/spelling';
import { stepOf } from '../lesson/staff';
import { spellIntervalAbove } from '../../core/utils/degreeSpelling';
import { useAppStore } from '../../state/store';
import { everyStep } from './helpers/everyLesson';
import { reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
type Written = readonly { n: number; flat: boolean }[];
/** Everything that is put on a staff, as it is spelled there. */
const lines = vi.hoisted(() => [] as { together: boolean; notes: unknown }[]);
vi.mock('../lesson/spelling', async (original) => {
  const real = await original<typeof spelling>();
  return {
    ...real,
    write: (line: Parameters<typeof real.write>[0]) => {
      const written = real.write(line);
      lines.push({
        together: false,
        notes: written.flatMap((x) => (x.n === null ? [] : [{ n: x.n, flat: !!x.flat }])),
      });
      return written;
    },
  };
});
vi.mock('../lesson/chords', async (original) => {
  const real = await original<typeof Chords>();
  return {
    ...real,
    pile: (...args: Parameters<typeof real.pile>) => {
      const written = real.pile(...args);
      const notes = [written, ...(written.over ?? [])].map((x) => ({ n: x.n!, flat: !!x.flat }));
      lines.push({ together: true, notes: notes.sort((a, b) => a.n - b.n) });
      return written;
    },
  };
});

/** How many letters lie between two notes so many half steps apart: a minor sixth is six letters, never five. */
const LETTERS: Record<number, readonly number[]> = {
  0: [0], 1: [1, 0], 2: [1], 3: [2, 1], 4: [2], 5: [3], 6: [3, 4], 7: [4], 8: [5], 9: [5, 6], 10: [6], 11: [6], 12: [7],
}; // prettier-ignore
/** In a line a third can be a wide step, and a half step can keep its letter; two notes by themselves, and those of a chord, cannot. */
const wrongIn = (notes: Written, together = notes.length === 2) =>
  notes.slice(1).flatMap((b, i) => {
    const a = notes[i];
    const half = Math.abs(b.n - a.n);
    const letters = Math.abs(stepOf(b.n, b.flat) - stepOf(a.n, a.flat));
    const right = LETTERS[half] ?? [letters];
    return (together && half !== 6 ? right.slice(0, 1) : right).includes(letters)
      ? []
      : [`${a.n}${a.flat ? '♭' : ''} → ${b.n}${b.flat ? '♭' : ''}`];
  });

describe('What is on the staff of every lesson', () => {
  reset();
  it.each(['piano', 'guitar'] as const)(
    'counts the letters that are heard, on the %s',
    (instrument) => {
      useAppStore.setState({ instrument });
      const wrong: string[] = [];
      let seen = 0;
      everyStep((at) => {
        for (const { together, notes } of lines.splice(0)) {
          seen++;
          const found = wrongIn(notes as Written, together || undefined);
          // Six whole steps to an octave of seven letters: one of them has to look like a third.
          if (found.length && !/^tones, (whole|ear)/.test(at))
            wrong.push(`${at}: ${together ? 'chord ' : ''}${found.join(', ')}`);
        }
      }, 3);
      expect(seen).toBeGreaterThan(500);
      expect([...new Set(wrong)]).toEqual([]);
      // Every step of every lesson, three times over: long on a busy computer.
    },
    90_000,
  );
});

describe('Notes that sound together', () => {
  const name = ({ natural, accidental }: ReturnType<typeof spelling.spell>) => natural + accidental;
  /** Every chord the course and the exercises have: its third, its fifth and its seventh, in half steps. */
  const CHORDS = [
    [4, 7], [3, 7], [3, 6], [4, 8], [4, 7, 10], [4, 7, 11], [3, 7, 10], [3, 6, 10],
  ]; // prettier-ignore
  it('has a third and a fifth over its own note, from every white key and turned over', () => {
    for (const root of [0, 2, 4, 5, 7, 9, 11])
      for (const sizes of CHORDS) {
        const chord = [root, ...sizes.map((n) => root + n)];
        const own = spelling.spell(root);
        const wanted = [own, ...sizes.map((n, i) => spellIntervalAbove(own, 3 + 2 * i, n))].map(name);
        // The lessons write one sharp or flat to a note, and none on E, B, F or C: B augmented is not there.
        if (wanted.some((x) => x.length > 2 || ['E#', 'B#', 'Fb', 'Cb'].includes(x))) continue;
        for (let turned = 0; turned < chord.length; turned++) {
          const notes = [...chord.slice(turned), ...chord.slice(0, turned).map((n) => n + 12)];
          const flats = spelling.flatsOver(notes);
          // An augmented chord turned over is another one: its own note is the lowest.
          if (sizes[1] === 8 && turned) continue;
          expect(
            chord.map((n) => name(spelling.spell(n, flats))),
            chord.join(),
          ).toEqual(wanted);
        }
      }
  });
  it('has the letters of the interval, from every white key', () => {
    const NUMBER = [1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 7, 8];
    for (const low of [0, 2, 4, 5, 7, 9, 11])
      for (let half = 1; half <= 12; half++) {
        const own = spelling.spell(low);
        const wanted = name(spellIntervalAbove(own, NUMBER[half], half));
        if (['E#', 'B#', 'Fb', 'Cb'].includes(wanted)) continue;
        for (const pair of [
          [low, low + half],
          [low + half, low],
        ] as const)
          expect(name(spelling.spell(low + half, spelling.pairFlats(pair))), pair.join()).toBe(wanted);
      }
  });
});
