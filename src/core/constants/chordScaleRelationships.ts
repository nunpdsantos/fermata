/**
 * Chord-Scale Relationships
 *
 * Maps chord qualities to compatible scales for improvisation and harmony
 * guidance (the chord panel's "scales that fit").
 *
 * Based on jazz theory and common practice: each chord quality maps to
 * primary (best fit), secondary, and colour scale choices.
 *
 * Every scale offered holds every tone the chord names (QA report 2 of 18
 * November 2026, P1): a chord-scale is built by writing "all of the notes of
 * the chord (including upper extensions and altered notes)" and filling in
 * between them (Robert Hutchinson, Music Theory for the 21st-Century
 * Classroom, §31.10, https://musictheory.pugetsound.edu/mt21c/HowToDetermineChord-ScaleRelationships.html).
 * A scale tone a half step above a chord tone (an avoid note) is allowed; a
 * scale that puts a neighbour in place of a chord tone is not — whatever its
 * fit. Nine such pairings were removed (each marked below). Three pairings
 * that leave a tone out on purpose stay, each marked `exception` and saying
 * so in its sentence: major pentatonic over maj7 (a subset: no 7th) and the
 * blues scale over 7 and 7♯9 (the blues idiom: its ♭3 for the major 3rd) —
 * the seat's ruling on the review, decision D-14. The blues scale is another
 * kind of suggestion, not a chord-scale: Open Music Theory 2e, §6.7
 * "Chord-Scale Theory" (Gotham et al.), read at
 * https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.07%3A_Chord-Scale_Theory
 * on 19 November 2026: "Chord-Scale Theory generally does not account for
 * neighbor tones, passing tones, secondary leading tones, and blue notes".
 * `__tests__/chordScaleRelationships.test.ts` checks the whole table on every
 * root, and `getKeyScaleSuggestions` drops, at run time, any scale that would
 * not hold a chord the parser built with notes of its own or a slash chord's
 * bass (an exception keeps leaving out only its own `lacks`).
 *
 * (Audit W9-17 / C-90: the never-used substitution table — with musically
 * wrong text such as dim7 → half-dim7 "Add minor 7th" and maj7 → maj6
 * "Avoid b7 in melody" — and the unused reverse / mode lookups were deleted
 * rather than left waiting to be wired up.)
 */

import { ChordQuality, ScaleType, Chord, Scale } from '../types/music';

import { getPitchClass } from './notes';
import { SCALE_FORMULAS } from './scales';

/** A scale that goes with a chord. */
export interface ScaleSuggestion {
  scale: ScaleType;
  fit: 'primary' | 'secondary' | 'color'; // How well it fits
  keyNotes?: boolean;
  /**
   * A suggestion that does NOT hold every tone the chord names, on purpose
   * (the seat's ruling on the review of P1, 19 November 2026; decision D-14):
   * a five-note subset that leaves a tone out, or the blues idiom, whose ♭3
   * stands in for the chord's major 3rd. `lacks` = the semitones above the
   * root it leaves out.
   * Only the three entries listed in the test may carry this.
   */
  exception?: { kind: 'subset' | 'blues idiom'; lacks: number[] };
}

// Chord-scale mappings based on jazz theory and common practice
export const CHORD_SCALE_MAP: Record<ChordQuality, ScaleSuggestion[]> = {
  // === MAJOR FAMILY ===
  major: [
    { scale: 'major', fit: 'primary' },
    { scale: 'lydian', fit: 'secondary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
  ],
  major7: [
    { scale: 'major', fit: 'primary' },
    // Hutchinson's Table 31.10.3: "C∆7 → C major scale or C Lydian scale".
    { scale: 'lydian', fit: 'primary' },
    // A subset (C D E G A): none of its notes clashes; it leaves out the 7th.
    {
      scale: 'pentatonic_major', fit: 'secondary',
      exception: { kind: 'subset', lacks: [11] },
    },
  ],
  major6: [
    { scale: 'major', fit: 'primary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
  ],
  major9: [
    { scale: 'major', fit: 'primary' },
    { scale: 'lydian', fit: 'primary' },
  ],
  major11: [
    { scale: 'major', fit: 'primary' },
    // (Lydian went, P1: its F♯ replaces the natural 11 the chord names.)
  ],
  major13: [
    { scale: 'major', fit: 'primary' },
    { scale: 'lydian', fit: 'primary' },
  ],
  six_nine: [
    { scale: 'major', fit: 'primary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
  ],
  add9: [
    { scale: 'major', fit: 'primary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
  ],
  // Cm(add9): C D E♭ G — the 9th (D) is the natural 2nd of both minors, as for minor9.
  minor_add9: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'natural_minor', fit: 'secondary' },
  ],
  add11: [
    { scale: 'major', fit: 'primary' },
    // (Lydian went, P1: its F♯ replaces the natural 11 the chord names.)
  ],

  // === MINOR FAMILY ===
  minor: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'natural_minor', fit: 'primary' },
    { scale: 'pentatonic_minor', fit: 'secondary' },
    { scale: 'blues', fit: 'color' },
  ],
  minor7: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'natural_minor', fit: 'secondary' },
    { scale: 'pentatonic_minor', fit: 'secondary' },
    { scale: 'phrygian', fit: 'color' },
  ],
  minor6: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'melodic_minor', fit: 'secondary' },
  ],
  minor9: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'natural_minor', fit: 'secondary' },
  ],
  minor11: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'natural_minor', fit: 'secondary' },
  ],
  minor13: [{ scale: 'dorian', fit: 'primary' }],
  minor_six_nine: [
    { scale: 'dorian', fit: 'primary' },
    { scale: 'melodic_minor', fit: 'secondary' },
  ],
  minor_major7: [
    { scale: 'melodic_minor', fit: 'primary' },
    { scale: 'harmonic_minor', fit: 'secondary' },
  ],

  // === DOMINANT FAMILY ===
  dominant7: [
    { scale: 'mixolydian', fit: 'primary' },
    // The blues idiom (the header): no major 3rd, and the sentence says so.
    {
      scale: 'blues',
      fit: 'secondary',
      exception: { kind: 'blues idiom', lacks: [4] },
    },
    { scale: 'bebop_dominant', fit: 'color' },
  ],
  dominant9: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'bebop_dominant', fit: 'secondary' },
  ],
  dominant11: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'dorian', fit: 'secondary' },
  ],
  dominant13: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'lydian_dominant', fit: 'secondary' },
  ],
  dominant7sus4: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'dorian', fit: 'secondary' },
  ],
  dominant9sus4: [
    { scale: 'mixolydian', fit: 'primary' },
  ],

  // === ALTERED DOMINANTS ===
  dominant7flat9: [
    { scale: 'diminished_half_whole', fit: 'primary' },
    { scale: 'phrygian_dominant', fit: 'secondary' },
    // (Altered went, P1: it has no perfect 5th. Hutchinson: C7(♭9) → C
    // Octatonic (Half-Whole).)
  ],
  dominant7sharp9: [
    { scale: 'diminished_half_whole', fit: 'primary' },
    // The blues idiom (the header): no major 3rd, and the sentence says so.
    {
      scale: 'blues',
      fit: 'secondary',
      exception: { kind: 'blues idiom', lacks: [4] },
    },
    // (Altered, with no perfect 5th, went, P1. Hutchinson: C7(♯9) → C
    // Octatonic (Half-Whole).)
  ],
  dominant7flat5: [
    { scale: 'lydian_dominant', fit: 'primary' },
    { scale: 'whole_tone', fit: 'secondary' },
    { scale: 'altered', fit: 'color' },
  ],
  dominant7sharp5: [
    { scale: 'whole_tone', fit: 'primary' },
    { scale: 'altered', fit: 'secondary' },
  ],
  dominant7alt: [
    { scale: 'altered', fit: 'primary' },
    // (Half-whole went, P1: its natural 13 replaces the chord's b13.
    // Hutchinson: C7alt → C Diminished-Whole Tone, this scale.)
  ],
  dominant9sharp11: [
    { scale: 'lydian_dominant', fit: 'primary' },
  ],
  dominant7sharp11: [
    { scale: 'lydian_dominant', fit: 'primary' },
    // (Whole tone went, P1: its #5 replaces the chord's perfect 5th.
    // Hutchinson: C7(♯11) → C Lydian-Dominant.)
  ],
  major9sharp11: [
    { scale: 'lydian', fit: 'primary' },
  ],
  dominant7flat13: [
    { scale: 'mixolydian_b6', fit: 'primary' },
    // (Altered went, P1: it has no perfect 5th, which the chord keeps.)
  ],
  dominant13flat9: [
    { scale: 'diminished_half_whole', fit: 'primary' },
  ],

  // === SUSPENDED ===
  sus2: [
    { scale: 'major', fit: 'primary' },
    { scale: 'mixolydian', fit: 'secondary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
  ],
  sus4: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'dorian', fit: 'secondary' },
    { scale: 'egyptian', fit: 'secondary' },
  ],
  sus2sus4: [
    { scale: 'mixolydian', fit: 'primary' },
    { scale: 'egyptian', fit: 'secondary' },
  ],

  // === DIMINISHED FAMILY ===
  diminished: [
    { scale: 'diminished_whole_half', fit: 'primary' },
    { scale: 'locrian', fit: 'secondary' },
  ],
  diminished7: [
    { scale: 'diminished_whole_half', fit: 'primary' },
  ],
  half_diminished7: [
    { scale: 'locrian', fit: 'primary' },
    { scale: 'locrian_natural2', fit: 'secondary' },
  ],
  diminished_major7: [
    { scale: 'diminished_whole_half', fit: 'primary' },
  ],

  // === AUGMENTED FAMILY ===
  augmented: [
    { scale: 'whole_tone', fit: 'primary' },
    { scale: 'lydian_augmented', fit: 'secondary' },
  ],
  augmented7: [
    { scale: 'whole_tone', fit: 'primary' },
    { scale: 'altered', fit: 'secondary' },
  ],
  augmented_major7: [
    { scale: 'lydian_augmented', fit: 'primary' },
  ],
  major7flat5: [
    { scale: 'lydian', fit: 'primary' },
  ],

  // === POWER CHORD ===
  power: [
    { scale: 'pentatonic_minor', fit: 'primary' },
    { scale: 'pentatonic_major', fit: 'secondary' },
    { scale: 'blues', fit: 'secondary' },
  ],

  // === MAJOR 7 #11 (LYDIAN CHORD) ===
  major7sharp11: [
    { scale: 'lydian', fit: 'primary' },
  ],

  // === COMBINATION ALTERED DOMINANTS ===
  dominant7sharp5flat9: [
    { scale: 'altered', fit: 'primary' },
    // (Whole tone went, P1: its natural 9 replaces the chord's b9.)
  ],
  dominant7flat5flat9: [
    { scale: 'altered', fit: 'primary' },
    { scale: 'diminished_half_whole', fit: 'secondary' },
  ],
  dominant7sharp5sharp9: [
    { scale: 'altered', fit: 'primary' },
    // (Whole tone went, P1: its natural 9 replaces the chord's #9.)
  ],
  dominant7flat5sharp9: [
    { scale: 'altered', fit: 'primary' },
    { scale: 'diminished_half_whole', fit: 'secondary' },
  ],
};

/**
 * Get scale suggestions for a chord quality, ordered by fit
 * (primary → secondary → colour).
 */
export function getScaleSuggestions(quality: ChordQuality): ScaleSuggestion[] {
  return CHORD_SCALE_MAP[quality] || [];
}

/**
 * Every tone `chord` names is a note of `scale` built on the chord's root
 * (pitch classes), except the semitones above the root an exception may
 * leave out (`lacks`). A slash bass is among `chord.notes`: the parser puts
 * a bass that is not a chord tone there (`chordFromParsed`: C/D → D C E G).
 */
export function scaleHoldsChord(chord: Chord, scale: ScaleType, lacks: readonly number[] = []): boolean {
  const root = getPitchClass(chord.root);
  const held = new Set([...SCALE_FORMULAS[scale], ...lacks].map((i) => (root + i) % 12));
  return chord.notes.every((n) => held.has(getPitchClass(n)));
}

/** How many catalogue scales the panel offers, at most, for a chord no listed suggestion holds. */
export const HOLDING_SCALES_CAP = 4;

/**
 * The scales of `catalogue` (in its order: the Scale picker's teaching
 * order) that hold every note of `chord`, at most `HOLDING_SCALES_CAP`; the
 * chromatic scale, which holds any chord, is never one of them. For a chord
 * no listed suggestion holds (the review of the second round: Cm(add11),
 * Cm7♭9, C/B♭ … were left with no scale at all).
 */
export function scalesHoldingChord(chord: Chord, catalogue: readonly ScaleType[]): ScaleSuggestion[] {
  return catalogue
    .filter((type) => type !== 'chromatic' && scaleHoldsChord(chord, type))
    .slice(0, HOLDING_SCALES_CAP)
    .map((scale) => ({ scale, fit: 'secondary' }));
}

/** The key's own pitch set, rotated onto this chord root, precedes quality
 * suggestions when the entire chord is diatonic and the catalogue names it.
 * A suggestion that would not hold the chord as it is — a chord the parser
 * built with notes of its own (Cm(add11) borrows minor's list), or a slash
 * chord whose bass the scale lacks (C/F♯: not Major) — is left out (P1); an
 * exception keeps leaving out only its own `lacks` (C7 keeps Blues, C7/D
 * does not). Where nothing is left and a `catalogue` is given, the catalogue
 * scales that hold every note of the chord are offered instead. */
export function getKeyScaleSuggestions(chord: Chord, key: Scale, catalogue?: readonly ScaleType[]): ScaleSuggestion[] {
  const listed = getScaleSuggestions(chord.quality).filter((s) => scaleHoldsChord(chord, s.scale, s.exception?.lacks));
  const suggestions = listed.length > 0 || !catalogue ? listed : scalesHoldingChord(chord, catalogue);
  const pcs = new Set(key.notes.map(getPitchClass));
  if (!chord.notes.every((n) => pcs.has(getPitchClass(n)))) return suggestions;
  const root = getPitchClass(chord.root);
  const intervals = [...pcs].map((pc) => (pc - root + 12) % 12).sort((a, b) => a - b);
  const match = (Object.keys(SCALE_FORMULAS) as ScaleType[]).find((type) =>
    SCALE_FORMULAS[type].length === intervals.length && SCALE_FORMULAS[type].every((n, i) => n === intervals[i]));
  if (!match) return suggestions;
  return [{ ...suggestions.find((s) => s.scale === match), scale: match, fit: 'primary', keyNotes: true },
    ...suggestions.filter((s) => s.scale !== match)];
}
