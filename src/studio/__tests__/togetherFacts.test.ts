import { describe, expect, it } from 'vitest';
import { lengthOf, momentsOf, pressesOf, reachOf, writeDuet, type Duet, type Way } from '../lesson/duet';
import { starts } from '../lesson/pulse';
import * as T from '../lesson/together';

const WAYS: readonly Way[] = ['piano', 'guitar'];
const DUETS: Record<string, Record<Way, Duet>> = {
  buns: T.BUNS,
  turns: T.JOY_TURNS,
  same: T.SAME,
  under: T.UNDER,
  joy: T.JOY,
  halves: T.HALVES,
  answers: T.ANSWERS,
  waltz: T.WALTZ,
};

describe('the low notes', () => {
  it.each(WAYS)('%s: every note asked for has been met or can be counted from one that was', (way) => {
    const { meet, name, line, span } = T.LOW[way];
    const [least, most] = [-(span.under ?? 0), span.over ?? 12];
    for (const n of [...meet, ...name.map((x) => x.note), ...line]) {
      expect(n).toBeGreaterThanOrEqual(least);
      expect(n).toBeLessThanOrEqual(most);
      // Counting on from a note to count from: a few letters away at the most.
      expect(Math.min(...meet.map((m) => Math.abs(m - n)))).toBeLessThanOrEqual(3);
    }
    for (const { note, from } of name) {
      expect(from).toContain(note);
      expect(new Set(from).size).toBe(from.length);
      expect([...from]).toEqual([...from].sort((a, b) => a - b));
    }
  });
});

describe('what the two hands play', () => {
  const all = Object.entries(DUETS).flatMap(([name, d]) => WAYS.map((way) => [name, way, d[way]] as const));
  it.each(all)('%s on the %s: whole bars, both voices as long, no sharps or flats', (_, way, duet) => {
    const { bar = 4 } = duet;
    const long = duet.parts.map((p) => lengthOf(p.events));
    expect(new Set(long).size).toBe(1);
    expect(long[0] % bar).toBe(0);
    for (const { events } of duet.parts)
      starts(events.map((e) => e.beats)).forEach((at, i) =>
        expect((at % bar) + events[i].beats).toBeLessThanOrEqual(bar),
      );
    expect(
      writeDuet(duet)
        .flat()
        .filter((x) => x.sign),
    ).toEqual([]);
    // Five fingers on their keys: the left hand never moves, but for the waltz's B just beside.
    const [low, high] = reachOf(pressesOf(duet, ['left']));
    expect(high - low).toBeLessThanOrEqual(way === 'piano' ? 8 : 12);
    // The thumb stays on the three low strings.
    if (way === 'guitar') {
      expect(low + 48).toBeGreaterThanOrEqual(40);
      expect(high + 48).toBeLessThan(55 + 5);
    }
  });
  it('take turns: never both at once in "Taking turns"', () => {
    for (const d of [T.BUNS, T.JOY_TURNS])
      for (const way of WAYS) {
        for (const { notes } of momentsOf(pressesOf(d[way]))) expect(notes).toHaveLength(1);
      }
  });
  it('come together in "Both together", and only there for the first time', () => {
    for (const way of WAYS) {
      const same = momentsOf(pressesOf(T.SAME[way]));
      for (const { notes } of same) expect(notes).toHaveLength(2);
      expect(momentsOf(pressesOf(T.UNDER[way])).filter((m) => m.notes.length === 2).length).toBeLessThan(
        momentsOf(pressesOf(T.UNDER[way])).length / 2,
      );
    }
  });
  it('the bass has a note for two of the tune, and moves while the tune holds', () => {
    for (const way of WAYS) {
      const [right, left] = (['right', 'left'] as const).map((h) =>
        pressesOf(T.HALVES[way], [h]).map((p) => p.at),
      );
      expect(left.every((at) => at % 2 === 0)).toBe(true);
      expect(right.length).toBe(14);
      const answers = pressesOf(T.ANSWERS[way], ['left']).map((p) => p.at);
      // In the bars where the tune has one long note.
      expect(answers.filter((at) => at >= 4 && at < 8)).toEqual([4, 5, 6, 7]);
    }
  });
  it('a waltz is a low note and then its chord, twice', () => {
    const left = momentsOf(pressesOf(T.WALTZ.piano, ['left'])).slice(0, 3);
    expect(left.map((m) => m.notes.length)).toEqual([1, 2, 2]);
    const guitar = momentsOf(pressesOf(T.WALTZ.guitar)).slice(0, 3);
    expect(guitar.map((m) => m.notes.length)).toEqual([1, 2, 2]);
  });
  it('whose is the marked note: as many of each, and each card marks a note', () => {
    for (const { of, hand, event } of T.WHOSE)
      for (const way of WAYS)
        expect(of[way].parts.find((p) => p.hand === hand)!.events[event].notes).toHaveLength(1);
    // The guitar has one staff for both: only a stem can say whose a note is.
    for (const { of, hand, event } of T.WHOSE)
      expect(of.guitar.parts.find((p) => p.hand === hand)!.events[event].beats).toBeLessThan(4);
    expect(T.WHOSE.filter((x) => x.hand === 'right')).toHaveLength(T.WHOSE.length / 2);
  });
});
