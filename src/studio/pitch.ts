import type { Note, PitchClass, PitchedNote } from '../core/types/music';
import { getPitchClass as pc, getSimplestSpelling } from '../core/constants/notes';

/**
 * Notes as numbers, and back: what the course's music (lesson/, front/) is
 * reckoned in. It reaches no store, so that the public pages can draw that
 * music where there is no app (src/site/notation.tsx). music.ts hands these on.
 */
export const mod = (n: number) => ((n % 12) + 12) % 12;
export const atMidi = (m: number) => getSimplestSpelling(mod(m) as PitchClass);
export const midi = (n: PitchedNote) => 12 * (1 + n.octave) + pc(n);
export const pitch = (n: Note, m: number): PitchedNote => ({ ...n, octave: Math.floor(m / 12) - 1 });
export const tone = (m: number) => pitch(atMidi(m), m);
