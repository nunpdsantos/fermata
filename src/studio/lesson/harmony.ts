/**
 * "Your chords live in a key": the music of the lesson, pure. Every claim its
 * sentences make about notes is worked out here from the engine, and
 * lessonHarmony.test.ts checks them.
 *
 * The song: "Knockin' on Heaven's Door" (Bob Dylan, 1973) is in G major and
 * goes G D Am Am, G D C C from start to end (songnotes.net/lessons/88, read 22
 * December 2026; jonmaclennan.com gives the same key and four chords).
 * Songbooks write Am or Am7: Am7 adds a G, which changes nothing said here.
 * Only its chords are used: no words, no melody.
 */
import { buildScale } from '../../core/constants/scales';
import { getPitchClass as pc } from '../../core/constants/notes';
import type { Note, PitchedNote } from '../../core/types/music';
import type { Cycle } from '../../components/explore/progression/progressionLoop';
import { COUNT_IN_PITCH } from '../../utils/rhythmPlayback';
import { fromSymbol, midi, mod, pitch } from '../music';

export const SONG_TITLE = 'Knockin’ on Heaven’s Door';
/** Two beats to an entry. */
export const SONG = ['G', 'D', 'Am', 'Am', 'G', 'D', 'C', 'C'] as const;
/** The song as it is read: a chord held twice as long is written once. */
export const LINE: readonly string[] = SONG.filter((c, i) => c !== SONG[i - 1]);
/** Which chord of LINE sounds at an entry of SONG. */
export const chipAt = (entry: number) =>
  SONG.slice(0, (entry % SONG.length) + 1).filter((c, i) => c !== SONG[i - 1]).length - 1;
/** The song's four chords, in the order it brings them. */
export const FAMILY: readonly string[] = [...new Set<string>(SONG)];

export const HOME: Note = { natural: 'G', accidental: '' };
export const KEY_NOTES = buildScale(HOME, 'major').notes;
const inKey = (n: Note) => KEY_NOTES.some((k) => pc(k) === pc(n));

export const notesOf = (symbol: string) => fromSymbol(symbol).actual.notes;
/** The notes of a chord that the key does not have. */
export const outside = (symbol: string) => notesOf(symbol).filter((n) => !inKey(n));
/** The key's own note on the same letter: F♯ for F, G for G♯. */
export const keyNoteFor = (n: Note) => KEY_NOTES.find((k) => k.natural === n.natural)!;
/** Which of the key's notes the first `count` chords have brought. */
export const gathered = (count: number) => {
  const have = new Set<number>(FAMILY.slice(0, count).flatMap((c) => notesOf(c).map(pc)));
  return KEY_NOTES.map((k) => have.has(pc(k)));
};
/** The notes the chord at `index` adds to the ones before it. */
export const brought = (index: number) => {
  const before = gathered(index);
  return notesOf(FAMILY[index]).filter((n) => !before[KEY_NOTES.findIndex((k) => pc(k) === pc(n))]);
};

export interface EarRound {
  chords: readonly string[];
  /** Where the stranger is. */
  at: number;
}
/**
 * The song's four chords with one of them replaced. First a chord that shares
 * no note with the others, then one that differs from the song's by a single
 * note. A second time through the lesson asks the other of each pair.
 */
export const EAR: readonly (readonly EarRound[])[] = [
  [
    { chords: ['G', 'Db', 'Am', 'C'], at: 1 },
    { chords: ['G', 'D', 'Am', 'Db'], at: 3 },
  ],
  [
    { chords: ['G', 'D', 'A', 'C'], at: 2 },
    { chords: ['G', 'Dm', 'Am', 'C'], at: 1 },
  ],
];

/** The last question: one of these is made only of the key's notes. */
export const CHOICES = ['F', 'Em', 'E'] as const;
export const FITS = 'Em';
export const NEW_SONG = ['G', 'D', FITS, 'C'] as const;

/** Every chord the lesson plays, and the seventh chords the course adds to them. */
export const ALL_CHORDS = [
  ...new Set<string>([...SONG, ...EAR.flat().flatMap((r) => r.chords), ...CHOICES, 'D7', 'A7']),
];

/** The piano keeps to one octave, so the hand and the picture hardly move. */
export const HAND: readonly [number, number] = [55, 67];
export const handful = (symbol: string): PitchedNote[] =>
  notesOf(symbol)
    .map((n) => pitch(n, HAND[0] + mod(pc(n) - mod(HAND[0]))))
    .sort((a, b) => midi(a) - midi(b));

export const TEMPO = 72;
export const SLOW = 54;
export const BEATS = 2;
export const COUNT = 4;

interface Strum {
  /** One entry per two beats; the same array twice in a row is a chord held on. */
  chords: readonly (readonly PitchedNote[])[];
  bpm: number;
  guitar: boolean;
  /** One plain strum on every beat, to play along with. */
  plain?: boolean;
  countIn?: boolean;
  /** A last chord to come to rest on. */
  end?: readonly PitchedNote[];
}
/**
 * The chords as someone would play them. Four clicks first when asked for:
 * their `chordAt` is −4 … −1, so the screen can count.
 */
export function strummed({ chords, bpm, guitar, plain, countIn, end }: Strum): Cycle {
  const beat = 60 / bpm;
  const notes: Cycle['notes'] = [];
  const chordAt: Cycle['chordAt'] = [];
  const chordStarts: number[] = [];
  let t = 0;
  if (countIn) {
    for (let b = 0; b < COUNT; b++) {
      notes.push({ note: COUNT_IN_PITCH, at: b * beat, duration: beat * 0.25, volume: b ? 0.5 : 0.8 });
      chordAt.push(b - COUNT);
    }
    t = COUNT * beat;
  }
  /** One stroke across the strings; on the piano, the notes together. */
  const stroke = (ps: readonly PitchedNote[], at: number, beats: number, volume: number, index?: number) =>
    ps.forEach((note, i) => {
      notes.push({ note, at: at + (guitar ? i * 0.018 : 0), duration: beats * beat, volume });
      chordAt.push(i ? undefined : index);
    });
  chords.forEach((ps, i) => {
    const held = i > 0 && ps === chords[i - 1];
    chordStarts.push(t);
    stroke(ps, t, plain ? 0.95 : 1, held ? 0.5 : 0.62, i);
    if (plain) stroke(ps, t + beat, 0.95, 0.44);
    else if (guitar) {
      stroke(ps, t + beat, 0.5, 0.42);
      // The hand coming back up brushes the thin strings.
      stroke([...ps].reverse().slice(0, 3), t + 1.5 * beat, 0.5, 0.3);
    } else stroke(ps.slice(1), t + beat, 0.95, 0.38);
    t += BEATS * beat;
  });
  if (end) {
    chordStarts.push(t);
    stroke(end, t, 3, 0.62, chords.length);
    t += 3 * beat;
  }
  return { notes, chordAt, chordStarts, length: t };
}
