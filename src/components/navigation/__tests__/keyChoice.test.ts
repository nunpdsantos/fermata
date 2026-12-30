/**
 * Audit W1-09 (+ W2-06's key-picker part, review items 3/4/5) — each black key
 * is offered under the name with the smaller key signature for the scale
 * (D♭ major, C♯ minor, G♯ minor/melodic minor; for scales with no standard
 * signature, the smaller MAJOR signature), and choosing a scale changes the
 * root's name only when the other one is simpler.
 */
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { Note, ScaleType } from '../../../core/types/music';
import { useChooseScale } from '../keyChoice';
import { useAppStore } from '../../../state/store';
import { SCALE_FORMULAS, buildScale } from '../../../core/constants/scales';
import { preferredRootSpelling } from '../../../core/utils/degreeSpelling';
import { spellDegree, majorKeySignature, PARENT_RULE, ORACLE_SCALES, accMarks } from '../../../core/utils/__tests__/theoryOracle';

const TYPES = Object.keys(SCALE_FORMULAS) as ScaleType[];
const toNote = (s: string): Note => ({ natural: s[0], accidental: s.slice(1) }) as Note;
const str = (n: Note) => `${n.natural}${n.accidental}`;
/** The twelve roots as Explore offers them for a scale. */
const offered = (type: ScaleType) => Array.from({ length: 12 }, (_, pc) => str(preferredRootSpelling(pc, type)));
const key = () => str(useAppStore.getState().selectedKey);
/** Chooses these scales one after the other, from this key. */
function choose(root: string, from: ScaleType, ...types: ScaleType[]): string[] {
  useAppStore.setState({ selectedKey: toNote(root), selectedScale: from, selectedChord: null, selectedDegree: null });
  return types.map((type) => {
    const { result, unmount } = renderHook(() => useChooseScale());
    result.current(type);
    unmount();
    expect(useAppStore.getState().selectedScale).toBe(type);
    return key();
  });
}

/**
 * Oracle cost of a root spelling (review rule, 2026-10-30), compared element
 * by element: scales with a standard signature → that signature's size;
 * scales without one → [double accidentals in the spelled scale, the root's
 * major-signature size, accidental marks]. Scales are spelled by the oracle's
 * own formulas; the symmetric ones are left to the doubles budget below.
 */
function cost(root: string, type: ScaleType): number[] | null {
  const rule = PARENT_RULE[type];
  if (rule) return [majorKeySignature(spellDegree(root, rule)!).count];
  const or = ORACLE_SCALES[type];
  if (!or) return null;
  const notes = or.degrees.map((d) => spellDegree(root, d) ?? 'X###');
  const doubles = notes.filter((n) => n.length >= 3).length;
  return [doubles, majorKeySignature(root).count, notes.reduce((sum, n) => sum + accMarks(n), 0)];
}
const costlier = (a: number[], b: number[]) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
};

describe('W1-09 — root spelling chosen by mode', () => {
  it('major offers Db, Eb, F#, Ab, Bb; natural minor offers C#, Eb, F#, G#, Bb', () => {
    expect(offered('major')).toEqual(['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']);
    expect(offered('natural_minor')).toEqual(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']);
  });

  it('for every scale type, each offered black-key name is no costlier than its twin', () => {
    const TWIN: Record<string, string> = { 'C#': 'Db', Db: 'C#', 'D#': 'Eb', Eb: 'D#', 'F#': 'Gb', Gb: 'F#', 'G#': 'Ab', Ab: 'G#', 'A#': 'Bb', Bb: 'A#' };
    const bad: string[] = [];
    let compared = 0;
    for (const type of TYPES) for (const label of offered(type)) {
      const twin = TWIN[label];
      if (!twin) continue;
      const [a, b] = [cost(label, type), cost(twin, type)];
      if (!a || !b) continue;
      compared++;
      if (costlier(a, b)) bad.push(`${type}: offers ${label} [${a}] over ${twin} [${b}]`);
    }
    expect(compared).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });

  it('changing the scale respells the root only when the other name is simpler', () => {
    // Db minor would need Fb and Bbb; C# dorian (5) beats Db dorian (7).
    expect(choose('Db', 'major', 'natural_minor', 'dorian')).toEqual(['C#', 'C#']);
  });

  it('G# minor switched to melodic minor stays G# (5♯ beats A♭ melodic minor 7♭); the scale already on respells nothing', () => {
    expect(choose('G#', 'natural_minor', 'melodic_minor')).toEqual(['G#']);
    expect(choose('Gb', 'major', 'major')).toEqual(['Gb']);
  });

  it('scales without a signature take the smaller MAJOR signature (E♭ over D♯, A♭ over G♯)', () => {
    expect(offered('whole_tone')).toEqual(['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']);
  });

  it('double accidentals across every offered black-key root x all 37 scale types stay within budget (≤ 9)', () => {
    expect(TYPES).toHaveLength(37);
    let doubles = 0;
    for (const type of TYPES) for (const label of offered(type).filter((l) => l.length === 2)) {
      doubles += buildScale(toNote(label), type).notes.filter((n) => n.accidental.length === 2).length;
    }
    expect(doubles).toBeLessThanOrEqual(9);
  });

  it('C# altered is offered (not Db altered with four double flats); Eb blues (not D#), with no double flat', () => {
    expect(offered('altered')[1]).toBe('C#');
    expect(offered('blues')[3]).toBe('Eb');
    expect(buildScale(toNote('Eb'), 'blues').notes.map(str).join(' ')).toBe('Eb Gb Ab A Bb Db');
  });
});
