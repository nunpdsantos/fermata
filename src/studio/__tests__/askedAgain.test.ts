import { afterEach, describe, expect, it, vi } from 'vitest';
import { placeKey, placeOf } from '../../components/drill/placeKey';
import { MODULE_INDEX } from '../../data/moduleIndex';
import { SCALE_TO_MODULE } from '../../data/scaleToModule';
import { homeOf } from '../../utils/queryExecutorChords';
import { DUETS } from '../front/duets';
import { isWide } from '../front/hard';
import { needsPedal, pedalled, wholeOf } from '../lesson/duet';
import { drawAgain, seedOf } from '../practice/seeds';

afterEach(drawAgain);

describe('what an exercise asks', () => {
  it('stays while it is not played to its end, and is another afterwards', () => {
    const first = seedOf('ear.up');
    expect(seedOf('ear.up')).toBe(first);
    expect(seedOf('ear.down')).not.toBe(first);
    drawAgain();
    expect(seedOf('ear.up')).not.toBe(first);
  });
  it('is the same after a reload', async () => {
    const first = seedOf('ear.up');
    vi.resetModules();
    const again = await import('../practice/seeds');
    expect(again.seedOf('ear.up')).toBe(first);
    again.drawAgain();
    vi.resetModules();
    expect((await import('../practice/seeds')).seedOf('ear.up')).not.toBe(first);
  });
});

describe('a place on the neck kept with its verdict', () => {
  it('reads back as the same one, and nothing else is a place', () => {
    for (const at of [{ stringIndex: 0, fret: 0 }, { stringIndex: 5, fret: 12 }]) expect(placeOf(placeKey(at))).toEqual(at);
    for (const odd of [null, undefined, '', 'C#', '1:', '12:3', '1:123']) expect(placeOf(odd)).toBeNull();
  });
});

describe('the chords of a lesson, opened in Explore', () => {
  it('are in the key they begin and end in; where they do not, or are too few, the key stays', () => {
    expect(homeOf('chords: G F C G')).toEqual({ root: { natural: 'G', accidental: '' }, minor: false });
    expect(homeOf('chords: Am F E Am')).toEqual({ root: { natural: 'A', accidental: '' }, minor: true });
    for (const other of ['chords: G F C', 'chords: G G', 'chords: G7 C G7', 'C major scale']) expect(homeOf(other), other).toBeNull();
  });
  it('every scale that has a lesson of its own leads to one there is', () => {
    const ids = new Set(MODULE_INDEX.map((m) => m.id));
    for (const [scale, id] of Object.entries(SCALE_TO_MODULE)) expect(ids.has(id!), scale).toBe(true);
  });
});

describe('a bass held by the pedal', () => {
  const satie = DUETS.find((d) => d.id === 'hands-gymno')!;
  it('is told each time it changes, and only in pieces that hold one', () => {
    const at = pedalled(wholeOf(satie.lines));
    // One to a bar of three.
    expect(at.length).toBeGreaterThan(4);
    for (const [i, beat] of at.entries()) expect(beat).toBe(i * 3);
    for (const d of DUETS) expect(d.lines.some(needsPedal)).toBe(d.lines.some((l) => pedalled(l).length > 0));
  });
  it('a stretch counts what a hand still holds, not only what it strikes at once', () => {
    expect(isWide('hands-gymno', true, 'left')).toBe(true);
    expect(isWide('hands-gymno', false)).toBe(false);
  });
});
