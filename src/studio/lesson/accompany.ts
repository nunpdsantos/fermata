/**
 * The chords of a song under the learner's own fingers, note by note: the
 * walking bass of a blues, and what goes under "Happy Birthday" and "Jingle
 * Bells" (release 44). Until then these three were pressed by name, which
 * trains when a chord changes and not the change itself. Pure;
 * accompany.test.ts holds every note to its chord and every line to its song.
 *
 * Notes are half steps from the lesson's C. The piano reads them in the bass
 * clef for the left hand, 5 the little finger; the guitar plays in G, inside the
 * shapes near the nut, `under` the hand that plucks and `on` the one on the
 * neck. The accompaniments are ours.
 */
import { JINGLE } from './building';
import { KEYS, PARTY_7, type Changes, type Place } from './chords';
import { BLUES_TUNE, TWELVE } from './playing';
import type { Tune } from './staff';

type Way = 'piano' | 'guitar';
/** Notes a beat each, and one finger for each. */
interface Bit {
  notes: readonly number[];
  under: string;
  on?: string;
}
export interface Own {
  tune: Tune;
  under: readonly string[];
  on?: readonly string[];
}
const bit = (notes: readonly number[], under: string, on?: string): Bit => ({ notes, under, on });
/** One after another; the last note lasts to the end of its bar. */
function line(way: Way, bar: number, bits: readonly Bit[]): Own {
  const notes = bits.flatMap((b) => b.notes);
  const beats = notes.map((_, i) => (i < notes.length - 1 ? 1 : bar));
  return {
    tune: {
      notes,
      beats,
      bar,
      signature: KEYS[way].signature,
      span: { under: Math.max(0, -Math.min(...notes)), over: Math.max(...notes) },
      ...(way === 'piano' && { clef: 'bass' as const }),
    },
    under: bits.flatMap((b) => [...b.under]),
    ...(way === 'guitar' && { on: bits.flatMap((b) => [...b.on!]) }),
  };
}

/** A song: its chords and tune, each chord once at one's own pace, and all of it with the beat. */
export interface OwnSong {
  line: Changes;
  /** The chords of `once`, by their places. */
  chords: readonly Place[];
  once: Record<Way, Own>;
  whole: Record<Way, Own>;
}

// The blues: each chord, and the sixth above it, on the way to the next.
const walk = (root: number, under: string, on?: string) =>
  bit(
    [0, 4, 7, 9].map((n) => root + n),
    under,
    on,
  );
const WALKS: Record<Way, Partial<Record<Place, Bit>>> = {
  piano: { 1: walk(0, '5321'), 4: walk(-7, '5321'), 5: walk(-5, '5321') },
  guitar: { 1: walk(-5, 'pppp', '3202'), 4: walk(0, 'ppim', '3202'), 5: walk(2, 'ppim', '0420') },
};
const HOME: Record<Way, Bit> = { piano: bit([0], '5'), guitar: bit([-5], 'p', '3') };
const walked = (way: Way, chords: readonly Place[]) =>
  line(way, 4, [...chords.slice(0, -1).map((c) => WALKS[way][c]!), HOME[way]]);
const both = (of: (way: Way) => Own): Record<Way, Own> => ({ piano: of('piano'), guitar: of('guitar') });
const ROUND: readonly Place[] = [1, 4, 5, 1];
export const WALKING: OwnSong = {
  line: { ...TWELVE, tune: BLUES_TUNE },
  chords: ROUND,
  once: both((way) => walked(way, ROUND)),
  whole: both((way) => walked(way, TWELVE.chords)),
};

// "Happy Birthday": the left hand hardly moves; on the guitar the thumb and two fingers.
const THREES: Record<Way, Partial<Record<Place, Bit>>> = {
  piano: { 1: bit([0, 4, 7], '531'), 4: bit([0, 5, 9], '521'), 7: bit([-1, 5, 7], '521') },
  guitar: {
    1: bit([-5, 7, 11], 'pim', '300'),
    4: bit([0, 7, 12], 'pim', '301'),
    7: bit([2, 9, 12], 'pim', '021'),
  },
};
/** The bar with two chords. */
const TURN: Record<Way, Bit> = {
  piano: bit([0, 7, -1], '515'),
  guitar: bit([-5, 11, 2], 'pmp', '300'),
};
const shapes = (way: Way, chords: readonly Place[]) => chords.map((c) => THREES[way][c]!);
export const BIRTHDAY_CHORDS: OwnSong = {
  line: PARTY_7,
  chords: [1, 4, 7, 1],
  once: both((way) => line(way, 3, [...shapes(way, [1, 4, 7]), HOME[way]])),
  whole: both((way) => line(way, 3, [...shapes(way, [1, 7, 7, 1, 1, 4]), TURN[way], HOME[way]])),
};

// "Jingle Bells": two notes to a bar.
const TWOS = {
  piano: {
    low: bit([0, 4], '53'),
    high: bit([7, 4], '13'),
    down: bit([4, 0], '35'),
    four: bit([5, 0], '25'),
    two: bit([2, 6], '42'),
    seven: bit([7, 5], '12'),
    last: bit([-1, 7], '51'),
  },
  guitar: {
    low: bit([-5, 11], 'pm', '30'),
    high: bit([2, 11], 'pm', '00'),
    down: bit([-5, 11], 'pm', '30'),
    four: bit([0, 12], 'pm', '31'),
    two: bit([-3, 13], 'pm', '02'),
    seven: bit([2, 12], 'pm', '01'),
    last: bit([2, 12], 'pm', '01'),
  },
} satisfies Record<Way, Record<string, Bit>>;
const sleigh = (way: Way) => {
  const { low, high, down, four, two, seven, last } = TWOS[way];
  const back = way === 'piano' ? high : low;
  return line(way, 2, [
    ...[low, high, low, high, four, back, two, seven],
    ...[down, high, low, high, four, back, last, HOME[way]],
  ]);
};
export const SLEIGH: OwnSong = {
  line: JINGLE,
  chords: [1, 4, 2, 7, 1],
  once: both((way) => {
    const { low, four, two, last } = TWOS[way];
    return line(way, 2, [low, four, two, last, HOME[way]]);
  }),
  whole: both(sleigh),
};
