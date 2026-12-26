/**
 * What each lesson of Studio's own course opens in the Quiz (Drill), for
 * whoever follows the lessons: only what that lesson has taught, in the words
 * it used (release 33). The table of the older lessons is `drillUnlocks.ts`;
 * a row here says a part of a family in the same way.
 *
 * Left out, because no lesson of the course says them: the names of the
 * degrees (supertonic), Roman numerals, a chord's function, the names of the
 * cadences, seconds and sixths by kind, and positions on the neck beyond the
 * first. The theory lessons open those.
 */
import type { DrillFamily } from '../core/types/drill';
import type { ChordQuality } from '../core/types/music';
import { COURSE } from '../studio/front/course';
import { LESSON_KEY, readPlace } from '../studio/courseSave';
import type { LessonId } from '../studio/lesson/place';
import { openFamilies, unlockAll, type DrillUnlock, type DrillUnlockRow } from './drillUnlocks';

const NATURALS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const chords = (quality: ChordQuality, ...roots: string[]) => roots.map((root) => ({ root, quality }));
const ask = (...kinds: string[]) => kinds.map((kind) => `drill.prompts.${kind}`);

/** Two white keys, named; and a note this far above a white key. */
const named = (...answers: string[]): DrillUnlockRow => ({
  family: 'interval',
  prompts: ask('pairToName'),
  params: { lower: NATURALS, upper: NATURALS },
  answers,
});
const above = (...interval: string[]): DrillUnlockRow => ({
  family: 'interval',
  prompts: ask('noteAbove'),
  params: { interval, root: NATURALS },
});
const steps = (...n: number[]): DrillUnlockRow => ({
  family: 'interval',
  prompts: ask('semitonesToName'),
  params: { n },
});
/** The keys as the bank names them, and how many signs each has. */
const signatures = (kind: 'Major' | 'Minor', keys: Readonly<Record<string, string>>): DrillUnlockRow[] => [
  {
    family: 'keysig',
    prompts: ask('keyToCount', 'keyToAcc'),
    params: { key: Object.keys(keys).map((k) => `${k} ${kind.toLowerCase()}`) },
  },
  {
    family: 'keysig',
    prompts: ask(`sigToKey${kind}`),
    params: { sig: Object.values(keys).filter(Boolean) },
  },
];
const scales = (keys: readonly string[], ...scale: string[]): DrillUnlockRow => ({
  family: 'scale',
  keys,
  prompts: ask('spellScale'),
  params: { scale },
});
const WHITE_ROOTS = ['C', 'D', 'E', 'F', 'G', 'A'];

export const COURSE_UNLOCKS: Readonly<Partial<Record<LessonId, readonly DrillUnlockRow[]>>> = {
  // On the guitar the notes read so far, where they are at the nut: C to C, then the black keys between.
  more: [{ family: 'read', stages: [1], written: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] }],
  black: [
    {
      family: 'read',
      stages: [1],
      written: ['C#4', 'Db4', 'D#4', 'Eb4', 'F#4', 'Gb4', 'G#4', 'Ab4', 'A#4', 'Bb4'],
    },
  ],
  // The lesson climbs from C and then from F, with its flat.
  scale: [scales(['C', 'F'], 'C major', 'F major')],
  sign: [scales(['G'], 'G major'), ...signatures('Major', { C: '', G: '1♯', F: '1♭' })],
  // Counted by letters, both ends included.
  count: [{ family: 'interval', prompts: ask('letterThird') }],
  third: [named('Major 3rd', 'Minor 3rd'), above('major 3rd', 'minor 3rd'), steps(3, 4)],
  fifth: [named('Perfect 4th', 'Perfect 5th'), above('perfect 4th', 'perfect 5th'), steps(5, 7)],
  wide: [steps(12)],
  triad: [{ family: 'triad', prompts: ask('spellChord'), chords: chords('major', 'C', 'F', 'G') }],
  mood: [
    {
      family: 'triad',
      prompts: ask('spellChord'),
      chords: [...chords('major', ...WHITE_ROOTS), ...chords('minor', ...WHITE_ROOTS)],
    },
  ],
  lead: [scales(['a'], 'A natural minor', 'A harmonic minor')],
  dim: [{ family: 'triad', prompts: ask('spellChord'), chords: chords('diminished', 'B', 'D', 'E', 'G') }],
  // The notes come in any order: the lesson tells which one names the chord.
  turn: [
    {
      family: 'triad',
      prompts: ask('nameChord'),
      chords: [...chords('major', ...WHITE_ROOTS), ...chords('minor', ...WHITE_ROOTS)],
    },
  ],
  circle: [
    scales(['D', 'Bb'], 'D major', 'B♭ major'),
    ...signatures('Major', { D: '2♯', A: '3♯', 'B♭': '2♭', 'E♭': '3♭' }),
    ...signatures('Minor', { A: '', E: '1♯', B: '2♯', D: '1♭', G: '2♭' }),
    { family: 'keysig', prompts: ask('relMinor'), params: { key: ['C', 'G', 'D', 'F', 'B♭'] } },
    { family: 'keysig', prompts: ask('relMajor'), params: { key: ['A', 'E', 'B', 'D', 'G'] } },
    { family: 'circle', prompts: ask('fifthUp'), params: { note: ['B♭', 'F', 'C', 'G', 'D'] } },
    { family: 'circle', prompts: ask('fifthDown'), params: { note: ['C', 'F', 'B♭', 'G', 'D', 'A'] } },
    { family: 'circle', prompts: ask('nextSharp', 'nextFlat'), params: { acc: ['F♯', 'C♯', 'B♭', 'E♭'] } },
  ],
  melodic: [scales(['a'], 'A melodic minor')],
  aug: [{ family: 'triad', prompts: ask('spellChord'), chords: chords('augmented', 'C', 'F', 'G') }],
  seventh: [named('Major 7th', 'Minor 7th'), above('major 7th', 'minor 7th'), steps(6, 10, 11)],
  dominant: [
    { family: 'seventh', prompts: ask('spellChord'), chords: chords('dominant7', 'C', 'D', 'E', 'G') },
  ],
};

/** The course's lessons that open something, in its order. */
const OPENING = COURSE.flatMap(({ open }) => (open !== 'tune' && COURSE_UNLOCKS[open] ? [open] : []));
export const isCourseLesson = (id: string): id is LessonId => COURSE.some(({ open }) => open === id);

/** The lessons of the course that are done, from their own save (lesson/place.ts); never writes. */
export function readCourseLessons(storage: Pick<Storage, 'getItem'> = localStorage): string[] {
  try {
    const at = (JSON.parse(storage.getItem(LESSON_KEY) ?? '{}') as { at?: unknown } | null)?.at;
    return Object.entries(at ?? {}).flatMap(([id, place]) =>
      isCourseLesson(id) && readPlace(place).done ? [id] : [],
    );
  } catch {
    return [];
  }
}

const rowsOf = (done: ReadonlySet<string>) =>
  OPENING.filter((id) => done.has(id)).flatMap((id) => COURSE_UNLOCKS[id]!);
/** What the course's lessons add to what the older ones have opened. */
export function withCourse(
  unlock: DrillUnlock,
  done: Iterable<string>,
  excluded: ReadonlySet<DrillFamily>,
): DrillUnlock {
  return unlockAll(unlock, rowsOf(new Set(done)), excluded);
}

/** The next lesson of the course that opens something, and what it is about; null once all of them are done. */
export function nextInCourse(done: Iterable<string>, excluded: ReadonlySet<DrillFamily>) {
  const all = new Set(done);
  for (const moduleId of OPENING) {
    if (all.has(moduleId)) continue;
    const families = openFamilies(withCourse({ whole: new Set(), rows: [] }, [moduleId], excluded));
    if (families.length) return { moduleId, families: families.map(({ family }) => family) };
  }
  return null;
}

/** The first lesson of the course that asks anything of this family. */
export const courseLessonOpening = (family: DrillFamily): string | undefined =>
  OPENING.find((id) => COURSE_UNLOCKS[id]!.some((row) => row.family === family));
