import { describe, expect, it } from 'vitest';
import { EARNED, gradeOf, LEVELS } from '../front/course';
import { DUETS, lineAt } from '../front/duets';
import { SONGS } from '../front/tunes';
import { lengthOf, momentsOf, pressesOf, wholeOf, type Hand } from '../lesson/duet';
import { sheetOf } from '../lesson/pageOf';
import { exact, starts } from '../lesson/pulse';

const order = LEVELS.flatMap((l) => l.lessons.map((x) => x.open));
const STRINGS = [40, 45, 50, 55, 59, 64];
/** Whether one left hand can hold them all, each on a string of its own, within four frets of one another. */
function held(notes: readonly number[], strings: readonly number[] = STRINGS, frets: number[] = []): boolean {
  const pressed = frets.filter((f) => f > 0);
  if (pressed.length && Math.max(...pressed) - Math.min(...pressed) > 4) return false;
  if (!notes.length) return true;
  const [n, ...rest] = notes;
  return strings.some(
    (s, i) =>
      n >= s &&
      n - s <= 12 &&
      held(rest, [...strings.slice(0, i), ...strings.slice(i + 1)], [...frets, n - s]),
  );
}

describe('the pieces for two hands', () => {
  it('are earned by a lesson each, and come in the order of those lessons on each instrument', () => {
    const ids = Object.keys(EARNED).filter((id) => /^(hands|thumb)-/.test(id));
    expect(DUETS.map((d) => d.id)).toEqual(ids);
    for (const way of ['piano', 'guitar']) {
      const at = DUETS.filter((d) => d.for === way).map((d) => order.indexOf(EARNED[d.id]));
      expect(at[0]).toBeGreaterThan(-1);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
  });
  it('are there in every grade from the second, on both instruments', () => {
    for (const way of ['piano', 'guitar'])
      expect(new Set(DUETS.filter((d) => d.for === way).map((d) => gradeOf(d.id)))).toEqual(
        new Set([2, 3, 4, 5]),
      );
  });
  it('begin with the songs of the course, and each has a name of its own on its instrument', () => {
    for (const way of ['piano', 'guitar']) {
      const names = DUETS.filter((d) => d.for === way).map(({ name }) => JSON.stringify(name));
      expect(new Set(names).size).toBe(names.length);
      expect(names[0]).toBe(JSON.stringify(SONGS.find((s) => s.id === 'mary')!.name));
    }
  });
});

describe.each(DUETS.map((d) => [d.id, d] as const))('%s', (_, { lines, for: way }) => {
  const whole = wholeOf(lines);
  const { bar = 4, up = 0 } = whole;
  const low = way === 'piano' ? 60 : 48;
  it('has whole bars: every voice as long as the others, and no note over a bar line but a tied one', () => {
    const long = lines.map((l) => {
      const each = l.parts.map((p) => lengthOf(p.events));
      expect(new Set(each).size, JSON.stringify(each)).toBe(1);
      return each[0];
    });
    const all = exact(long.reduce((a, b) => a + b, 0));
    expect([0, up]).toContain(exact(all % bar));
    for (const { events } of whole.parts) {
      const at = starts(events.map((e) => e.beats));
      events.forEach((e, i) => {
        const into = exact((((at[i] - up) % bar) + bar) % bar);
        const over = exact(into + e.beats);
        expect(over, `${at[i]}: ${JSON.stringify(e)}`).toBeLessThanOrEqual(bar);
      });
    }
  });
  it('what is held was sounding, and goes on', () => {
    for (const { events } of whole.parts)
      events.forEach((e, i) => {
        for (const x of e.notes) if (x.held) expect(events[i - 1]?.notes.map((y) => y.n)).toContain(x.n);
      });
  });
  it('lies under the hands', () => {
    const presses = pressesOf(whole);
    for (const p of presses) {
      expect(p.n + low).toBeGreaterThanOrEqual(way === 'piano' ? 36 : 40);
      expect(p.n + low).toBeLessThanOrEqual(way === 'piano' ? 91 : 79);
    }
    for (const { at, notes } of momentsOf(presses)) {
      if (way === 'guitar') expect(held(notes.map((n) => n + low)), `${at}: ${notes}`).toBe(true);
      else
        for (const hand of ['right', 'left'] as Hand[]) {
          const its = presses.filter((p) => p.hand === hand && p.at === at).map((p) => p.n);
          expect(Math.max(0, ...its.map((n) => n - Math.min(...its))), `${hand} ${at}`).toBeLessThanOrEqual(
            12,
          );
        }
    }
  });
  it('can be drawn: every length has its room on the page, on any screen', () => {
    for (const duet of [whole, ...lines])
      for (const { width, height, placed } of sheetOf(duet, { eight: way === 'guitar', meter: true }).lines) {
        expect(width).toBeGreaterThan(5);
        expect(height).toBeGreaterThan(5);
        for (const x of placed) expect(Number.isFinite(x.left), JSON.stringify(x.beats)).toBe(true);
      }
    for (const { events } of whole.parts)
      for (const { beats } of events) expect([0.25, 1 / 3, 0.5, 0.75, 1, 1.5, 2, 3, 4]).toContain(beats);
  });
  it('a miss is found in its own line', () => {
    const begins = starts(lines.map((l) => lengthOf(l.parts[0].events)));
    begins.forEach((b, i) => {
      expect(lineAt({ lines }, b)).toBe(i);
      if (i) expect(lineAt({ lines }, b - 0.25)).toBe(i - 1);
    });
  });
});

/**
 * The first line of each, as the program copied it from the printed score, by
 * the names of its keys (note numbers of the piano). All of them were compared
 * with the sound of those scores, note by note, on 27 December 2026.
 */
it('the best known begin as they should', () => {
  const first = (id: string, hand: Hand, many: number) => {
    const { lines, for: way } = DUETS.find((d) => d.id === id)!;
    return pressesOf(lines[0], [hand])
      .slice(0, many)
      .map((p) => p.n + (way === 'piano' ? 60 : 48));
  };
  // Petzold's Minuet in G: D G A B C D G G; Für Elise: E D# E D# E B D C A.
  expect(first('hands-minuet', 'right', 8)).toEqual([74, 67, 69, 71, 72, 74, 67, 67]);
  expect(first('hands-elise', 'right', 9)).toEqual([76, 75, 76, 75, 76, 71, 74, 72, 69]);
  // Bach's first prelude: C E in the left hand, G C E in the right.
  expect(first('hands-prelude', 'left', 2)).toEqual([60, 64]);
  expect(first('hands-prelude', 'right', 3)).toEqual([67, 72, 76]);
  // Mozart's theme in A: C# D C# E E.
  expect(first('hands-sonata', 'right', 5)).toEqual([73, 74, 73, 76, 76]);
});
