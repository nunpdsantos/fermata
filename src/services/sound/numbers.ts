/**
 * Everything about the sound of the piano and the guitar that is a matter of taste, as plain numbers in one place:
 * change one, listen, change it again. Loudness between 0 and 1 is a share of the signal (0.5 is 6 dB down), `Db` is
 * decibels, `S` seconds, `Ms` milliseconds. What the recordings themselves are is in `sets/`.
 */

import type { GuitarSound, PianoSound } from '../../state/sounds.ts';

/** The room both instruments stand in, and what no sum of notes may go past. */
export const ROOM = {
  /**
   * How much of the hall is heard. Measured on a whole piece, 0.1 puts it 9 dB under the instrument itself (it answers
   * the low notes most), 0.07 puts it 13 dB under; 0 takes it away.
   */
  piano: 0.07,
  guitar: 0.1,
  /** Up to here the sound goes through untouched; from here it bends, and never reaches 1. */
  bendsFrom: 0.72,
};

export interface Tone {
  type: 'highpass' | 'lowshelf' | 'peaking';
  hz: number;
  db?: number;
  /** For a peak, how narrow. */
  q?: number;
}
/**
 * The guitar on a phone. Its loudspeaker gives back hardly anything under 300 Hz, where most of a nylon string is, so
 * the bass only takes strength from it: less of that, and more of what the ear knows a string by. Through an estimate
 * of such a loudspeaker it is 3 dB louder than the same without (December 2026). None: as on a computer.
 */
export const PHONE_GUITAR: readonly Tone[] = [
  { type: 'highpass', hz: 110 },
  { type: 'lowshelf', hz: 300, db: -3 },
  { type: 'peaking', hz: 900, db: 5, q: 0.6 },
  { type: 'peaking', hz: 2600, db: 4, q: 0.7 },
];

export interface InstrumentNumbers {
  /**
   * Which recording is taken, as if the note were played this much softer: below 1 a mellower one, as loud as before.
   * Not said: 1.
   */
  touch?: number;
  /** The whole instrument, louder or softer, at a low E1 and at a high C7 (the two are as loud as each other). */
  level: readonly [low: number, high: number];
  /** 1 is as wide as recorded, 0 is one point in the middle. */
  width: number;
  /** Softer is darker, stronger is brighter: from here up (at a low E1 and at a high C7), by the set's own steps. */
  shelfHz: readonly [low: number, high: number];
  /** The same for a set with one strength only: over the whole range from softest to loudest. */
  tiltDb: number;
  /** The filter never does more than this. */
  shelfMostDb: number;
  /** A note let go: how fast it dies (it falls to a third in this time), at a low E1 and at a high C7. */
  stopS: readonly [low: number, high: number];
  /** This share of it rings on in the wood and the other strings, and dies this fast. */
  stopRest: number;
  stopRestS: number;
  /** From this key up a piano has no dampers: a note let go rings to its end. */
  undamped: number;
  /** Its high notes die first: how fast, and how far. */
  stopHighsS: number;
  stopHighsDb: number;
  /** A learner's short tap still rings this long. */
  tapS: number;
  /** The small sound of the key or the finger let go, if the set has it. 0 takes it away. */
  letGo: number;
  /** Other strings that are free to ring, ringing with it. 0 takes it away. */
  sympathy: number;
  /** They come up slowly, and go on this long after the note. */
  sympathyRiseS: number;
  sympathyRingS: number;
  /** The same note again within this time never takes the same recording: a neighbour's, this many half steps away, may stand in. */
  againS: number;
  borrow: number;
}

export const PIANO: InstrumentNumbers = {
  level: [1.05, 1.05],
  width: 0.8,
  // From two and a half times the note's own pitch up.
  shelfHz: [107, 5440],
  tiltDb: 10,
  shelfMostDb: 7,
  // As the grand's own dampers do it, measured on its recordings of them.
  stopS: [0.095, 0.0275],
  stopRest: 0.055,
  stopRestS: 0.27,
  undamped: 90,
  stopHighsS: 0.05,
  stopHighsDb: 0,
  tapS: 0.35,
  letGo: 0.014,
  sympathy: 0.1,
  sympathyRiseS: 0.09,
  sympathyRingS: 0.4,
  againS: 0,
  borrow: 0,
};

export const GUITAR: InstrumentNumbers = {
  // A guitar's thin strings are much softer than its thick ones: half of that is made up for, so the tune is heard.
  level: [0.86, 2.6],
  width: 0.9,
  shelfHz: [1800, 1800],
  tiltDb: 12,
  shelfMostDb: 7,
  // A finger back on the string: the string stops, it does not fade.
  stopS: [0.045, 0.028],
  stopRest: 0,
  stopRestS: 0,
  undamped: Infinity,
  stopHighsS: 0.012,
  stopHighsDb: -30,
  tapS: 0.4,
  letGo: 0.1,
  sympathy: 0.18,
  sympathyRiseS: 0.07,
  sympathyRingS: 0.8,
  againS: 4,
  borrow: 2,
};

/** One of the sounds an instrument can have (`state/sounds.ts`): its recordings, and how they are played. */
export interface Sound {
  /** Which recordings: a file in `sets/`. */
  set: 'piano' | 'piano-upright' | 'guitar' | 'guitar-warm' | 'guitar-deep';
  numbers: InstrumentNumbers;
  /** On a phone: what is different, and the filters it goes through. */
  phone?: { numbers?: Partial<InstrumentNumbers>; tones: readonly Tone[] };
}
/**
 * On a phone the high notes are taken down and the low ones a little up: through an estimate of its loudspeaker they
 * came out 8 to 10 dB apart, and the high ones are what such a loudspeaker breaks up on (the owner heard it, 29 December
 * 2026).
 */
const PHONE_LEVEL = { level: [1, 1.46] } as const;
export const SOUNDS: { piano: Record<PianoSound, Sound>; guitar: Record<GuitarSound, Sound> } = {
  piano: {
    clear: { set: 'piano', numbers: PIANO },
    // The same grand, its hammers coming down more gently than the note is loud.
    warm: { set: 'piano', numbers: { ...PIANO, touch: 0.5 } },
    upright: { set: 'piano-upright', numbers: PIANO },
  },
  guitar: {
    clear: { set: 'guitar', numbers: GUITAR, phone: { numbers: PHONE_LEVEL, tones: PHONE_GUITAR } },
    // The same guitar, the snap of its strings half taken away; and a finger that comes back to them more softly.
    warm: {
      set: 'guitar-warm',
      numbers: { ...GUITAR, stopS: [0.075, 0.033], stopHighsS: 0.024 },
      phone: {
        numbers: PHONE_LEVEL,
        tones: [
          { type: 'highpass', hz: 100 },
          { type: 'lowshelf', hz: 270, db: -2.5 },
          { type: 'peaking', hz: 750, db: 4.5, q: 0.6 },
          { type: 'peaking', hz: 2600, db: 1.5, q: 0.7 },
        ],
      },
    },
    // Another guitar, played with the flesh of the finger: fuller in the bass.
    deep: {
      set: 'guitar-deep',
      numbers: { ...GUITAR, stopS: [0.09, 0.035], stopHighsS: 0.03 },
      phone: {
        numbers: { level: [1.15, 1.6] },
        tones: [
          { type: 'highpass', hz: 100 },
          { type: 'lowshelf', hz: 250, db: -3 },
          { type: 'peaking', hz: 800, db: 7, q: 0.5 },
        ],
      },
    },
  },
};

/** The hand on the neck, when the app has to choose the string itself. */
export const HAND = {
  /** Two notes closer than this are one chord: each on a string of its own. */
  chordS: 0.12,
  /** Cutting a note that should still sound counts like reaching this many frets further. */
  cutting: 5,
  /** So far up a hand goes by itself; past it only on the thinnest string, which has the notes nobody else has. */
  reach: 9,
};

/** Small differences when the app itself plays: never for a learner's own notes, nor where time is judged. */
export const HUMAN = {
  /** Early or late by at most this. */
  timeMs: 7,
  /** Softer or stronger by at most this share. */
  strength: 0.07,
  /** The first beat of a bar, and what falls between the beats. */
  first: 1.08,
  between: 0.95,
};

/** What a phone has to carry, and what a computer may. */
export const LIMITS = {
  /** Recordings unpacked and ready to sound, in megabytes. */
  phoneMB: 64,
  otherMB: 160,
  /** Notes sounding at once; past it the quietest goes, softly. */
  phoneVoices: 24,
  otherVoices: 48,
  stolenS: 0.05,
  /** Stopped before its time ("Stop", another page). */
  cancelledS: 0.012,
  /** Files asked for at once: few, so that on a slow line the very first is there soon; and the rest behind them. */
  firstAtOnce: 2,
  restAtOnce: 2,
  /** Files unpacked at once. */
  unpackAtOnce: 3,
  /** A recording this many half steps away may stand in while the right one is unpacked. */
  standIn: 3,
};
