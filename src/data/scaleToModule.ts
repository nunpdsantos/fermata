/** The theory lesson that teaches a scale: "Learn more" in the glossary, and Explore's Lessons. */
import type { ScaleType } from '../core/types/music';

export const SCALE_TO_MODULE: Partial<Record<ScaleType, string>> = {
  major: 'l1u3m1',
  natural_minor: 'l2u5m1',
  harmonic_minor: 'l2u5m2',
  melodic_minor: 'l2u5m2',
  dorian: 'l7u22m4', phrygian: 'l7u22m4', lydian: 'l7u22m4', mixolydian: 'l7u22m4', locrian: 'l7u22m4',
  pentatonic_major: 'l9u31m3', pentatonic_minor: 'l9u31m3', blues: 'l9u31m3', major_blues: 'l9u31m3',
  whole_tone: 'l7u23m4', diminished_whole_half: 'l7u23m4', diminished_half_whole: 'l7u23m4',
  chromatic: 'l1u1m4',
  altered: 'l7u23m3', lydian_dominant: 'l7u23m3', locrian_natural2: 'l7u23m3', dorian_b2: 'l7u23m3',
  lydian_augmented: 'l7u23m3', mixolydian_b6: 'l7u23m3',
  phrygian_dominant: 'l7u23m4',
  hungarian_minor: 'l7u23m4', hungarian_major: 'l7u23m4', double_harmonic: 'l7u23m4', persian: 'l7u23m4',
  neapolitan_minor: 'l7u23m4', neapolitan_major: 'l7u23m4', // Five-note scales, all four: the lesson where those are heard.
  hirajoshi: 'l9u31m3', in_sen: 'l9u31m3', iwato: 'l9u31m3', egyptian: 'l9u31m3',
};
