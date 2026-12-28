import { describe, expect, it } from 'vitest';
import { EARNED, gradeOf, type SongId } from '../front/course';
import { inTurn, isWide, warningOf, weightOf } from '../front/hard';

const ALL = Object.keys(EARNED) as SongId[];
const of = (grade: number, kind: RegExp) => ALL.filter((id) => gradeOf(id) === grade && kind.test(id));

describe('how hard a piece is', () => {
  it('is told of every one, and longer or wider is harder', () => {
    for (const id of ALL) expect(weightOf(id).load, id).toBeGreaterThan(0);
    expect(weightOf('hans').leap).toBe(7);
    expect(weightOf('ducks').load).toBeLessThan(weightOf('alouette').load);
    expect(weightOf('hands-mary').load).toBeLessThan(weightOf('hands-cuckoo').load);
    // Each grade asks for more than the one before, half way up its pieces.
    const middle = (g: number) => {
      const all = of(g, /^hands-/).map((id) => weightOf(id).load);
      return all.sort((a, b) => a - b)[Math.floor(all.length / 2)];
    };
    expect([2, 3, 4, 5].map(middle)).toEqual([2, 3, 4, 5].map(middle).sort((a, b) => a - b));
  });
  it('is said before it is chosen: a wide hand on the piano, wide leaps, or its length', () => {
    expect(warningOf('hands-candeur', true)?.[0]).toBe('Wide stretch');
    expect(isWide('thumb-valse', false)).toBe(false);
    expect(warningOf('green', true)?.[0]).toBe('Wide leaps');
    expect(warningOf('peces', true)?.[0]).toBe('Long');
    expect(warningOf('joy', true)).toBeUndefined();
    // Of the first grade's tunes, hardly any.
    expect(of(1, /./).filter((id) => warningOf(id, true))).toEqual(['alouette']);
  });
});

describe('what to play next', () => {
  it('is the easiest, now a tune and now both hands, and each of them once', () => {
    const open: SongId[] = ['auld', 'london', 'hands-star', 'hands-mary', 'saints'];
    const line = inTurn(open, []);
    expect([...line].sort()).toEqual([...open].sort());
    expect(line.map((id) => id.includes('-'))).toEqual([false, true, false, true, false]);
    expect(line[1]).toBe('hands-mary');
    expect(weightOf(line[0]).load).toBeLessThanOrEqual(weightOf(line[2]).load);
    // Two tunes played and no piece: pieces come first.
    expect(inTurn(open, ['joy', 'hans']).slice(0, 2)).toEqual(['hands-mary', 'hands-star']);
    expect(inTurn([], [])).toEqual([]);
  });
});
