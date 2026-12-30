import { describe, it, expect } from 'vitest';
import { CHORD_QUALITY_NAMES } from '../../core/constants/chords';
import { CHORD_QUALITY_NAMES_ES, CHORD_QUALITY_NAMES_PT } from '../chordQualityNames';
import { chordQualityLabel, translateChordQuality } from '../content/musicTerms';
import { qualityName } from '../../utils/qualityName';

const QUALITIES = Object.keys(CHORD_QUALITY_NAMES) as (keyof typeof CHORD_QUALITY_NAMES)[];
// Written the same in every language (the lessons use them as is).
const SAME_EVERYWHERE = new Set(['six_nine', 'sus2sus4']);

describe('chord-quality names in PT / ES (D-17, W11-A review)', () => {
  it.each(['pt', 'es'] as const)('%s: every quality has its own name — no English fallback', (lang) => {
    const table = lang === 'pt' ? CHORD_QUALITY_NAMES_PT : CHORD_QUALITY_NAMES_ES;
    expect(Object.keys(table).sort()).toEqual([...QUALITIES].sort());
    for (const q of QUALITIES) {
      const name = qualityName(q, lang);
      expect(name, q).toBe(table[q]);
      expect(name.trim(), q).not.toBe('');
      expect(name, `${q} leaks an id`).not.toMatch(/_|[a-z]\d+[a-z]/i);
      if (!SAME_EVERYWHERE.has(q)) expect(name, `${q} is still English`).not.toBe(CHORD_QUALITY_NAMES[q]);
    }
  });

  it.each(['pt', 'es'] as const)('%s: the same name the exercises use, where the exercise dictionary has one', (lang) => {
    for (const q of QUALITIES) {
      const known = translateChordQuality(q, lang) !== q.replace(/_/g, ' ');
      if (known) expect(qualityName(q, lang), q).toBe(chordQualityLabel(q, lang));
    }
  });

  it('English keeps the English names', () => {
    for (const q of QUALITIES) expect(qualityName(q, 'en')).toBe(CHORD_QUALITY_NAMES[q]);
    expect(qualityName('not_a_quality', 'pt')).toBe('not a quality');
  });
});
