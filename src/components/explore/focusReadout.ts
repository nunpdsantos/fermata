/** How a key and a chord are named on screen. */
import { noteToString, type Chord, type Note, type Scale } from '../../core/types/music.ts';
import { withGlyphs } from '../../core/utils/accidentalGlyphs.ts';
import { CHORD_SYMBOLS } from '../../core/constants/chords.ts';

type T = (key: string, opts?: Record<string, unknown>) => string;

/** "C Major", "A Natural Minor": the key as the rest of Explore names it. */
export function keyName(scale: Scale, t: T, name: (n: Note) => string = withGlyphs): string {
  return `${name(scale.root)} ${t(`scaleName.${scale.type}`)}`;
}

/** "G", "Dm", "Bdim", "G7": the chord symbol the chord cards print. */
export function chordSymbol(chord: Chord): string {
  // A chord the parser built ("Am(add9)", "Cm(add9)/G") carries its whole
  // name, root and bass included (final review of wave 2: "AAm(add9)").
  if (chord.algorithmicDisplayName) return withGlyphs(chord.algorithmicDisplayName);
  const base = `${noteToString(chord.root)}${CHORD_SYMBOLS[chord.quality] ?? ''}`;
  return withGlyphs(chord.bassNote ? `${base}/${noteToString(chord.bassNote)}` : base);
}
