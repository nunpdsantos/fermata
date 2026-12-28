import { describe, expect, it } from 'vitest';
import { DUETS } from '../front/duets';
import { PART } from '../front/opening';
import { SONGS } from '../front/tunes';
import { needsPedal } from '../lesson/duet';

describe('what is only part of a work', () => {
  it('is something the app plays', () => {
    const all: string[] = [...SONGS, ...DUETS].map((s) => s.id);
    expect(Object.keys(PART).filter((id) => !all.includes(id))).toEqual([]);
  });
  it('is said of every tune with a composer, but for the one that is all here', () => {
    const composed = SONGS.filter(({ name }) => /\(\p{Lu}/u.test(typeof name === 'string' ? name : name[0]));
    expect(composed.length).toBeGreaterThan(10);
    expect(composed.filter(({ id }) => !(id in PART)).map(({ id }) => id)).toEqual(['lullaby']);
  });
});
describe('a bass that no hand can hold under its own chords', () => {
  it('is said to need the pedal, and only that', () => {
    expect(DUETS.filter((d) => d.for === 'piano' && d.lines.some(needsPedal)).map((d) => d.id)).toEqual([
      'hands-gymno',
    ]);
  });
});
