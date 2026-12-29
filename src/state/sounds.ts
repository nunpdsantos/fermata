/** The sounds each instrument can have, as they are saved. The first is what a newcomer hears, and what a save that says nothing means. */
export const PIANO_SOUNDS = ['clear', 'warm', 'upright'] as const;
export const GUITAR_SOUNDS = ['clear', 'warm', 'deep'] as const;
export type PianoSound = (typeof PIANO_SOUNDS)[number];
export type GuitarSound = (typeof GUITAR_SOUNDS)[number];
