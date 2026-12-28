import { describe, expect, it } from 'vitest';
import { kept, readKept } from '../lesson/useRounds';
import { picksFor } from '../practice/picks';
import { GRADES } from '../practice/skills';

describe('the questions of a quiz left half-way', () => {
  it('are kept one by one: a missed one is asked again, an answered one is not', () => {
    expect(readKept(kept([0, 1]), 5)).toEqual([0, 1]);
    // The second was missed, the two after it were answered.
    expect(readKept(kept([0, 2, 3]), 5)).toEqual([0, 2, 3]);
    expect(readKept(kept([1]), 5)).toEqual([1]);
  });
  it('read a place kept before this as it was meant: how many, from the first', () => {
    expect(readKept(0, 4)).toEqual([]);
    expect(readKept(3, 4)).toEqual([0, 1, 2]);
    // More than there are now: it begins again.
    expect(readKept(4, 4)).toEqual([]);
  });
});

describe('what a review asks', () => {
  it.each(GRADES)('grade %d: the same until it is done, and one of each skill', (grade) => {
    expect(picksFor(grade, 0)).toEqual(picksFor(grade, 0));
    expect(picksFor(grade, 3)).toEqual(picksFor(grade, 3));
    for (const picks of [picksFor(grade, 0), picksFor(grade, 1)]) {
      expect(picks).toHaveLength(6);
      expect(picks.every(Boolean)).toBe(true);
    }
  });
  it('grade 2 asks for the two hands together the first time', () => {
    const [read, , , , , hand] = picksFor(2, 0);
    expect([read, hand]).toEqual(['both', 'both']);
  });
});
