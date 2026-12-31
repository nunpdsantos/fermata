/**
 * What the course keeps in this browser, in two keys of its own, and what can
 * be read of each. Pure: `lesson/place.ts` and `front/front.ts` read and write
 * them, and the backup file (utils/backupHelpers.ts) carries both.
 */
/** Where the learner is in each lesson (lesson/place.ts). */
export const LESSON_KEY = 'fermatina.studio.lesson.v1';
/** The first tune, the level and the lesson the learner is at, the songs played whole, the steps practised, gone past or left half-way (front/front.ts). */
export const FRONT_KEY = 'fermatina.studio.front.v1';
export type CourseKey = typeof LESSON_KEY | typeof FRONT_KEY;

export interface Place {
  step: number;
  /** Times finished or started again: the next time asks other questions. */
  runs: number;
  /** Finished at least once. */
  done?: boolean;
  /** One of its screens has been done since it was last begun. */
  did?: boolean;
  /** Which of them, a bit for each; added in release 33. */
  screens?: number;
  /** Left with some of them gone past: they wait, whether or not it is done; added in release 41. */
  left?: boolean;
  /** Notes played of a page of several lines, at the beginning of the line it was left in; added in release 41. */
  note?: number;
  /** That note is of the guitar's own music, where a lesson has other music for each instrument. */
  guitar?: true;
}
type Saved = Record<string, unknown>;
const isObj = (v: unknown): v is Saved => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : 0);

/** One lesson's place, each part on its own: what cannot be read counts as not begun. */
export function readPlace(v: unknown): Place {
  const p = isObj(v) ? v : {};
  // Before release 26 nothing was written about it: a lesson left half-way then counts as played in.
  const step = count(p.step);
  const did = p.did === true || (p.did === undefined && step > 0);
  // Before release 33 nothing was written about which: every one before the screen it was left at then counts as done.
  const screens = p.screens === undefined && did ? 2 ** Math.min(step, 30) - 1 : count(p.screens);
  return {
    step,
    runs: count(p.runs),
    ...(p.done === true && { done: true }),
    ...(did && { did }),
    ...(screens && { screens }),
    ...(p.left === true && screens && { left: true }),
    ...(count(p.note) && { note: count(p.note), ...(p.guitar === true && { guitar: true as const }) }),
  };
}

/** How many times each step of a skill was practised (practice/skills.ts); added in release 27. */
export const readSteps = (v: unknown): Record<string, number> =>
  Object.fromEntries(Object.entries(isObj(v) ? v : {}).map(([id, n]) => [id, count(n)]));

/** Where songs were left: the way each was being played, and the note. Added in release 41. */
export const readSongs = (v: unknown): Record<string, { step: number; note: number }> =>
  Object.fromEntries(
    Object.entries(isObj(v) ? v : {}).flatMap(([id, p]) =>
      isObj(p) ? [[id, { step: count(p.step), note: count(p.note) }]] : [],
    ),
  );

const READ: Record<CourseKey, (saved: Saved) => { read: Saved; begun: boolean }> = {
  [LESSON_KEY]: (saved) => {
    const at = Object.entries(isObj(saved.at) ? saved.at : {}).map(
      ([id, v]) => [id, { done: false, ...readPlace(v) }] as const,
    );
    return {
      read: { open: typeof saved.open === 'string' ? saved.open : null, at: Object.fromEntries(at) },
      begun: at.some(([, p]) => p.step > 0 || p.runs > 0 || p.done),
    };
  },
  [FRONT_KEY]: (saved) => {
    const read = {
      played: saved.played === true,
      past: saved.past === true,
      level: count(saved.level),
      // Added in release 38: the same by its first lesson, now that there are levels between the old ones.
      at: typeof saved.at === 'string' ? saved.at : null,
      last: typeof saved.last === 'string' ? saved.last : null,
      known: Array.isArray(saved.known) ? saved.known.filter((id) => typeof id === 'string') : [],
      // Added in release 41: which of them were played with the beat; in 43: when each thing was last done, and the concerts.
      ...(Array.isArray(saved.timed) && { timed: saved.timed.filter((id) => typeof id === 'string') }),
      ...(isObj(saved.when) && { when: saved.when }),
      ...(isObj(saved.concerts) && { concerts: saved.concerts }),
      steps: readSteps(saved.steps),
      passed: Array.isArray(saved.passed) ? saved.passed.filter((id) => typeof id === 'string') : [],
      // Added in release 34: what was left half-way.
      left: readSteps(saved.left),
      // Added in release 54: what went wrong so far in what was left half-way.
      ...(isObj(saved.slips) && { slips: readSteps(saved.slips) }),
      note: count(saved.note),
      // Added in release 41: where songs were left, which one is open, and what of each review was done.
      songs: readSongs(saved.songs),
      ...(typeof saved.song === 'string' && { song: saved.song }),
      parts: readSteps(saved.parts),
      // The learner's own song (Explore, Make a song): four chords or so.
      ...(Array.isArray(saved.mine) && { mine: saved.mine.filter((c) => typeof c === 'string') }),
      // Added in release 41: the lesson for players is offered, and how often it had been finished by then.
      ...(Number.isInteger(saved.chords) && { chords: count(saved.chords) }),
    };
    const begun =
      read.played ||
      read.past ||
      read.level > 0 ||
      read.note > 0 ||
      read.known.length > 0 ||
      !!read.mine?.length ||
      Object.keys(read.songs).length > 0;
    return { read, begun: begun || Object.values(read.steps).some((n) => n > 0) };
  },
};
export const isCourseKey = (key: string): key is CourseKey => key === LESSON_KEY || key === FRONT_KEY;

/** Is everything of `was` in what was read of it? What a later version adds is not a fault, and an absent part is a part not begun. */
function kept(was: unknown, read: unknown): boolean {
  if (was === undefined || was === null || was === false) return true;
  if (Array.isArray(was)) return Array.isArray(read) && was.length === read.length;
  if (isObj(was)) return isObj(read) && Object.keys(was).every((k) => !(k in read) || kept(was[k], read[k]));
  return was === read;
}

/**
 * A save of the course as the app reads it: `whole` when nothing was lost in
 * the reading, `begun` when it holds anything at all (the Learn tab writes
 * every lesson "not begun" for someone who never opened one).
 */
export function readCourse(key: CourseKey, saved: unknown): { read: Saved; begun: boolean; whole: boolean } {
  const { read, begun } = READ[key](isObj(saved) ? saved : {});
  return { read, begun, whole: isObj(saved) && kept(saved, read) };
}
