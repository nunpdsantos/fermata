/**
 * What a share link's `key` accepts (the seat's decision 7, 2026-11-10): all
 * 21 spellings — the seven letters, each natural, sharp or flat — E♯, B♯, F♭
 * and C♭ included, which Explore itself never offers. Each, through the link's
 * own path (read → parse → apply), lands as spelled, with a scale and chords
 * that Explore can draw. (Drawn on the page: e2e/share-links.spec.ts.)
 */
import { describe, it, expect } from 'vitest';
import { useAppStore } from '../../state/store';
import { readShareParams } from '../../state/shareParams';
import { parseShareLink } from '../shareLinkParse';
import { applyShareTarget } from '../shareLinkOpen';
import { getDiatonicChordsForScale } from '../../core/constants/chords';
import { buildScale } from '../../core/constants/scales';
import { preferredRootSpelling } from '../../core/utils/degreeSpelling';
import { noteToString, type NaturalNote, type Note } from '../../core/types/music';

const LETTERS: NaturalNote[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SPELLINGS: Note[] = LETTERS.flatMap((natural) => (['', '#', 'b'] as const).map((accidental) => ({ natural, accidental })));
const SCALES = ['major', 'natural_minor'] as const;

describe('a share link\'s key: all 21 spellings', () => {
  it('the parser takes every one, as spelled (Explore offers fewer)', () => {
    expect(SPELLINGS).toHaveLength(21);
    for (const n of SPELLINGS) {
      const s = noteToString(n);
      expect(parseShareLink(readShareParams(`?key=${encodeURIComponent(s)}`)).key, s).toEqual(n);
    }
    const offered = new Set(SCALES.flatMap((scale) => Array.from({ length: 12 }, (_, pc) => noteToString(preferredRootSpelling(pc, scale)))));
    expect(SPELLINGS.map(noteToString).filter((s) => !offered.has(s))).toEqual(expect.arrayContaining(['B#', 'Cb', 'E#', 'Fb']));
  });

  it.each(SCALES)('each lands as spelled, its scale and its chords with it (%s)', (scale) => {
    for (const n of SPELLINGS) {
      const s = noteToString(n);
      applyShareTarget(parseShareLink(readShareParams(`?key=${encodeURIComponent(s)}&scale=${scale}`)));
      const { selectedKey, selectedScale } = useAppStore.getState();
      expect([selectedKey, selectedScale], s).toEqual([n, scale]);
      const built = buildScale(selectedKey, selectedScale);
      expect(noteToString(built.notes[0]), s).toBe(s);
      expect(new Set(built.notes.map((x) => x.natural)).size, s).toBe(7);
      expect(getDiatonicChordsForScale(built), s).toHaveLength(7);
    }
  });
});
