import { describe, expect, it } from 'vitest';
import { keyOfSong } from '../actions';
import type { Note, ScaleType } from '../../core/types/music';

const C: Note = { natural: 'C', accidental: '' };
const name = (chords: string, root = C, scale: ScaleType = 'major') => {
  const key = keyOfSong(chords.split(' '), root, scale);
  return key && `${key.root.natural}${key.root.accidental} ${key.mode}`;
};

describe('a song opens in the key its chords belong to', () => {
  it.each([
    ['G D Em C', 'G major'],
    ['D A Bm G', 'D major'],
    ['Bb F Gm Eb', 'Bb major'],
    ['Em C G D', 'E minor'],
  ])('%s, found from C major, is in %s', (chords, key) => {
    expect(name(chords)).toBe(key);
  });
  it('keeps the key on screen while it holds every chord', () => {
    expect(name('C G Am F')).toBeNull();
    expect(name('Am F C G')).toBeNull();
    expect(name('Am F C G', { natural: 'A', accidental: '' }, 'natural_minor')).toBeNull();
  });
  it('keeps the key when no key holds every chord', () => {
    expect(name('C E7 F Fm')).toBeNull();
  });
});
