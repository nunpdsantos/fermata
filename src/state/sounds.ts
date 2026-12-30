/** The sounds each instrument can have, as they are saved, and in the order they are shown. */
export const PIANO_SOUNDS = ['clear', 'warm', 'upright'] as const;
export const GUITAR_SOUNDS = ['clear', 'warm', 'deep'] as const;
/** What both begin with (the owner's choice, release 49): what a newcomer hears, and what a save that says nothing means. */
export const USUAL_SOUND = 'warm';
export type PianoSound = (typeof PIANO_SOUNDS)[number];
export type GuitarSound = (typeof GUITAR_SOUNDS)[number];
