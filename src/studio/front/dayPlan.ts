import {
  gradeOf,
  EARNED,
  LEVELS,
  levelAfter,
  placeIn,
  practiceNow,
  COURSE,
  type Lesson,
  type SongId,
  rhythmOf,
} from './course';
import {
  GRADES,
  OWN_IDS,
  PRACTICES,
  STEPS,
  type Grade,
  type Kept as Written,
  type PracticeId,
  type Practised,
  type Step,
} from '../practice/skills';
import type { Way } from '../lesson/duet';
import { inTurn } from './hard';

/**
 * Three or four things for today, about a quarter of an hour: something whose
 * time to come back has come, the next lesson, the exercise that goes with it,
 * a song. Made once a day and kept for that day. Pure: front.ts keeps it, and
 * useToday.ts shows it.
 */

/** The day somebody is in, counted from 1 January 1970, by the clock on their wall. */
export const dayOf = (now = new Date()) =>
  Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);

/** So many days after the last time an exercise comes back, each time it goes well the next of them. */
export const SPACES = [1, 3, 7, 16, 35] as const;
/** The day an exercise was last done, and which of the spaces comes after it. */
export type Kept = readonly [day: number, space: number];
export type When = Partial<Record<PracticeId, Kept>>;
/** The same of a song, from the day it was played with the beat. */
export type SongDays = Partial<Record<SongId, Kept>>;
/** A song comes back after a week, or after three days if it did not go at the first try; then as an exercise does. */
export const songKept = (was: Kept | undefined, day: number, slips: number): Kept =>
  was ? kept(was, day, slips, 1) : [day, slips ? 1 : 2];
/**
 * It has been done today, with so many slips in so many screens. More than two
 * a screen and it is back tomorrow; more than one, after as long as last time.
 * Done again before its time says nothing new. The first time, what went well
 * is back after three days, so that what did not comes before it.
 */
export function kept(was: Kept | undefined, day: number, slips: number, screens: number): Kept {
  if (slips > 2 * screens) return [day, 0];
  if (!was) return [day, slips > screens ? 0 : 1];
  const early = day < was[0] + SPACES[was[1]];
  return [day, early || slips > screens ? was[1] : Math.min(was[1] + 1, SPACES.length - 1)];
}
/** What was saved of it, each on its own. */
export function readWhen(saved: unknown): Written<Kept> & SongDays {
  const all = Object.entries(saved && typeof saved === 'object' ? saved : {});
  const good = (v: unknown): v is Kept =>
    Array.isArray(v) && v.length === 2 && v.every(Number.isInteger) && v[0] > 0 && v[1] in SPACES;
  return Object.fromEntries(
    all.filter(([id, v]) => good(v) && (OWN_IDS.some((own) => own === id) || Object.hasOwn(EARNED, id))),
  );
}

const SLOTS = ['warm', 'again', 'owed', 'lesson', 'with', 'song'] as const;
type Slot = (typeof SLOTS)[number];
/**
 * One of them. `lesson` and `with` (what goes with that lesson) have no `id`
 * until they are done: they follow the learner, who may go past one or begin
 * another. The rest say from the start which exercise or song they are.
 */
export interface Thing {
  slot: Slot;
  id?: string;
  done?: true;
}
export type Kind = 'lesson' | 'practice' | 'song';
/** A thing with its name: what home draws. */
export interface Row extends Thing {
  id: string;
  kind: Kind;
}
const kindOf = ({ slot, id }: Thing): Kind =>
  slot === 'lesson' ? 'lesson' : slot === 'song' || (id && !id.includes('.')) ? 'song' : 'practice';

/** What is known of the learner: all of it is kept in front.ts and place.ts. */
export interface Learner {
  level: number;
  last: Lesson['open'] | null;
  done: (l: Lesson) => boolean;
  /** Left half-way: it is gone on with before anything else is begun. */
  begun?: (l: Lesson) => boolean;
  steps: Practised;
  passed: readonly PracticeId[];
  when: When;
  known: readonly SongId[];
  timed: readonly SongId[];
  /** Songs left half-way, the latest one last. */
  halfway: readonly SongId[];
  way: Way;
  /** When each song was last played with the beat. */
  days?: SongDays;
}
/** Exercises for the fingers: one of them warms up (their ids begin so). */
const isHand = ({ id }: Pick<Step, 'id'>) => id.startsWith('hand.');
/** A piece for two hands is written for one of the two instruments. */
const isFor = (id: string, way: Way) => !id.startsWith(way === 'piano' ? 'thumb-' : 'hands-');

/** The lessons to come, as many as are asked for: of this level, then of the others of its grade. */
export function ahead({ level, last, done }: Learner, many: number): Lesson[] {
  const all: Lesson[] = [];
  const gone = (l: Lesson) => done(l) || all.some((x) => x.id === l.id);
  for (let at: number | undefined = level; all.length < many && at !== undefined; at = levelAfter(at, gone)) {
    for (let next = placeIn(at, last, gone); next !== undefined && all.length < many;) {
      all.push(COURSE[next]);
      next = placeIn(at, COURSE[next].open, gone);
    }
  }
  return all;
}
/** The exercise that goes with a lesson, still to do and not gone past. */
const withOf = (lesson: Lesson | undefined, { steps, passed }: Learner): Step | undefined => {
  const at = lesson && COURSE.find((l) => l.id === lesson.id);
  return STEPS.find(
    (s) =>
      at &&
      s.after === at.open &&
      s.grade === LEVELS[at.level].grade &&
      !steps[s.id] &&
      !passed.includes(s.id) &&
      !s.extra &&
      !isHand(s),
  );
};
/**
 * How much its time an exercise has waited, 1 when that has just come; undefined before. One done before anybody wrote down when has waited
 * least. One from two grades down that has come back well three times is known: it leaves its place to what is harder.
 */
const KNOWN = 3;
function waited({ id, grade }: Step, { steps, when, level }: Learner, day: number) {
  if (!steps[id]) return undefined;
  const at = when[id];
  if (!at) return -1;
  if (grade <= LEVELS[level].grade - 2 && at[1] >= KNOWN) return undefined;
  // Against how long it was to wait: what went wrong yesterday is back before what was well known a month ago.
  const by = (day - at[0]) / SPACES[at[1]];
  return by < 1 ? undefined : by;
}
/** Of some exercises, the one that has waited longest. */
function dueIn(steps: readonly Step[], learner: Learner, day: number) {
  return steps.reduce<{ step?: Step; by: number }>(
    (best, step) => {
      const by = waited(step, learner, day);
      return by !== undefined && by > best.by ? { step, by } : best;
    },
    { by: -2 },
  ).step;
}
/** Nothing warms the hands up two days running unless its time has come. */
const REST = 2;
function warmUp(learner: Learner, day: number) {
  const { level, steps, passed, done, when } = learner;
  const { grade } = LEVELS[level];
  const hands = STEPS.filter((s) => isHand(s) && s.grade <= grade);
  const own = hands.filter((s) => s.grade === grade);
  const on = (s: Step) => when[s.id]?.[0] ?? 0;
  // What is known once it has been seen warms nobody up, and nothing does twice in a day.
  const did = (of: readonly Step[], rest: number) =>
    of.filter((s) => steps[s.id] && !s.once && on(s) <= day - rest);
  return (
    own.find(
      (s) => !steps[s.id] && !passed.includes(s.id) && done(COURSE.find((l) => l.open === s.after)!),
    ) ??
    dueIn(did(own, 1), learner, day) ??
    did(hands, REST).sort((a, b) => on(a) - on(b))[0]
  );
}
/** The exercises of the grade whose lesson has been done and they have not, the oldest lesson first. */
function waiting({ level, steps, passed, done }: Learner): Step[] {
  const { grade } = LEVELS[level];
  const lesson = (s: Step) => COURSE.findIndex((l) => l.open === s.after);
  return STEPS.filter(
    (s) =>
      s.grade === grade &&
      !s.extra &&
      !isHand(s) &&
      !steps[s.id] &&
      !passed.includes(s.id) &&
      done(COURSE[lesson(s)]),
  ).sort((a, b) => lesson(a) - lesson(b));
}
/** One left half-way; one played whole, but not yet with the beat; or the easiest of those a lesson has opened, of this grade first. */
function songs({ level, done, known, timed, halfway, way }: Learner): SongId[] {
  const { grade } = LEVELS[level];
  const open = (Object.keys(EARNED) as SongId[]).filter(
    (id) => !known.includes(id) && done(COURSE.find((l) => l.open === EARNED[id])!),
  );
  const played = known.filter((id) => gradeOf(id) === grade && isFor(id, way));
  const mine = inTurn(
    open.filter((id) => gradeOf(id) === grade && isFor(id, way)),
    played,
  );
  const all = [
    // One of a harder grade waits in its own: it is no part of today.
    ...[...halfway].reverse().filter((id) => gradeOf(id) <= grade),
    ...known.filter((id) => {
      const rhythm = rhythmOf(id);
      return !timed.includes(id) && (!rhythm || done(COURSE.find((l) => l.open === rhythm)!));
    }),
    ...mine,
    ...open.filter((id) => gradeOf(id) < grade).reverse(),
  ];
  return [...new Set(all)].filter((id) => isFor(id, way));
}
/**
 * A song played before, of this grade or the one below, whose time to come back has come: the one that has waited longest.
 * One played before release 43 wrote down when has waited least, as an exercise has.
 */
function returning({ level, timed, way, days = {} }: Learner, day: number): SongId | undefined {
  const { grade } = LEVELS[level];
  const over = (id: SongId) => {
    const at = days[id];
    return at ? day - at[0] - SPACES[at[1]] : -1;
  };
  return timed
    .filter((id) => isFor(id, way) && gradeOf(id) >= grade - 1 && (!days[id] || over(id) >= 0))
    .sort((a, b) => over(b) - over(a))[0];
}
/** One day in three the song is one that comes back, unless another was left half-way. */
const RETURN = 3;
function songOf(learner: Learner, day: number): SongId | undefined {
  const [song] = songs(learner);
  const back = returning(learner, day);
  return !song || (back && day % RETURN === 0 && !learner.halfway.includes(song)) ? (back ?? song) : song;
}
const FEW = 3;
const MOST = 4;
/** After the last grade, for as long as somebody likes: the hands, something to read, something whose time has come, and a piece. */
function daily(learner: Learner, day: number): Thing[] {
  const { steps, when } = learner;
  const on = (s: Step) => when[s.id]?.[0] ?? 0;
  const own = STEPS.filter((s) => steps[s.id] && !s.once && !isHand(s) && on(s) < day).sort(
    (a, b) => on(a) - on(b),
  );
  const late = own.filter((s) => s.grade >= GRADES.length - 1);
  const read = late.find((s) => s.id.startsWith('read.'));
  const rest = own.filter((s) => !s.id.startsWith('read.'));
  const back = dueIn(rest, learner, day) ?? rest.find((s) => late.includes(s));
  const hand = warmUp(learner, day);
  const song = songOf(learner, day);
  return [
    ...(hand ? [{ slot: 'warm', id: hand.id } as const] : []),
    ...(read ? [{ slot: 'owed', id: read.id } as const] : []),
    ...(back ? [{ slot: 'again', id: back.id } as const] : []),
    ...(song ? [{ slot: 'song', id: song } as const] : []),
  ];
}
/** So many exercises behind the lessons, and the day has another of them instead of a new lesson. */
const BEHIND = 3;
/** Today's things for the grade the learner is in; none once all of it has been done. */
export function plan(learner: Learner, day: number): Thing[] {
  const { level, last, steps, passed, done } = learner;
  const { grade } = LEVELS[level];
  const late = waiting(learner);
  const owed = late[0] ?? practiceNow(grade, last, steps, passed, done);
  const [next] = ahead(learner, 1);
  if (!next && !owed) return grade === GRADES.at(-1) ? daily(learner, day) : [];
  const lesson = late.length < BEHIND || (next && learner.begun?.(next)) ? next : undefined;
  const hand = owed && isHand(owed) ? owed : warmUp(learner, day);
  const again = dueIn(
    STEPS.filter((s) => !isHand(s)),
    learner,
    day,
  );
  const song = songOf(learner, day);
  const other = songs(learner).find((id) => id !== song);
  // Played at one's own pace only, a song waits for its return as an exercise does.
  const back = again ?? (other && learner.known.includes(other) ? { id: other } : undefined);
  const things: Thing[] = [
    ...(hand ? [{ slot: 'warm', id: hand.id } as const] : []),
    ...(back ? [{ slot: 'again', id: back.id } as const] : []),
    ...(owed && owed !== hand ? [{ slot: 'owed', id: owed.id } as const] : []),
    ...(next && !lesson ? [{ slot: 'owed', id: late[1].id } as const] : []),
    ...(lesson ? [{ slot: 'lesson' } as const] : []),
    ...(withOf(lesson, learner) ? [{ slot: 'with' } as const] : []),
    ...(song ? [{ slot: 'song', id: song } as const] : []),
  ];
  // Too much for one day: what goes with the lesson can wait for tomorrow if something else has waited already,
  // and of the two old things there is one a day, unless the hands have something new.
  const fresh = !!hand && !steps[hand.id];
  const waits: readonly Slot[] = [
    ...(owed && owed !== hand ? (['with'] as const) : []),
    fresh || day % 2 ? 'again' : 'warm',
    'with',
  ];
  for (const slot of waits)
    if (things.length > MOST) {
      const at = things.findIndex((t) => t.slot === slot);
      if (at >= 0) things.splice(at, 1);
    }
  // Too little for a day: more lessons, or at the end of a grade more of its exercises, before the song.
  const place = () => things.length - (song ? 1 : 0);
  const more = ahead(learner, FEW).length - 1;
  for (let i = 0; i < more && things.length < FEW; i++) things.splice(place(), 0, { slot: 'lesson' });
  let then: Practised = { ...steps, ...(owed && { [owed.id]: 1 }), ...(hand && { [hand.id]: 1 }) };
  while (!next && things.length < FEW) {
    const next = practiceNow(grade, last, then, passed, done);
    if (!next) break;
    things.splice(place(), 0, { slot: 'owed', id: next.id });
    then = { ...then, [next.id]: 1 };
  }
  return things;
}
/**
 * The things as they stand now: the lesson the learner is at, and what goes with it. What is no longer there to do is
 * left out. The hands learn each instrument by itself: with the day, what they did on the other one has no ✓ on this.
 */
export function rowsOf(things: readonly Thing[], learner: Learner, day?: number): Row[] {
  const next = ahead(learner, things.length);
  const lessons = things.filter((t) => t.slot === 'lesson').map((t) => t.id ?? next.shift()?.open);
  const first = COURSE.find((l) => l.open === lessons[0]);
  return things.flatMap((thing) => {
    const id =
      thing.slot === 'lesson'
        ? lessons.shift()
        : (thing.id ?? (thing.slot === 'with' ? withOf(first, learner)?.id : undefined));
    const { done, ...rest } = thing;
    if (id && kindOf({ ...thing, id }) === 'song' && !isFor(id, learner.way)) {
      // Written for the other instrument: on this one the day has another in its place.
      const instead = !done && songs(learner).find((s) => !things.some((t) => t.id === s));
      return instead ? [{ ...rest, id: instead, kind: 'song' as const }] : [];
    }
    if (!id) return [];
    const elsewhere = day && isHand({ id: id as Step['id'] }) && learner.when[id as PracticeId]?.[0] !== day;
    if (done && elsewhere && learner.passed.includes(id as PracticeId)) return [];
    return [{ ...rest, ...(done && !elsewhere && { done }), id, kind: kindOf({ ...thing, id }) }];
  });
}
/**
 * Something was done: the thing it was has its ✓. A lesson is the day's lesson,
 * whichever it was, in the day of its own grade (`own`); on another grade's
 * nothing is ticked but what stands there by its name.
 */
export function ticked(
  things: readonly Thing[],
  kind: Kind,
  id: string,
  learner: Learner,
  own = true,
): readonly Thing[] {
  const rows = rowsOf(things, learner);
  const left = things.map((t, i) => ({ t, i })).filter(({ t }) => !t.done);
  const its = left.find(({ t }) => t.id === id && kindOf(t) === kind);
  const loose = left.find(({ t }) =>
    kind === 'lesson'
      ? t.slot === 'lesson' && !t.id
      : kind === 'practice'
        ? t.slot === 'with' && !t.id && rows.some((r) => r.slot === 'with' && r.id === id)
        : t.slot === 'song' && rows.some((r) => r.slot === 'song' && r.id === id),
  );
  const at = (its ?? (own ? loose : undefined))?.i;
  return at === undefined ? things : things.map((t, i) => (i === at ? { ...t, id, done: true } : t));
}

/** The things of a day, for each grade that was open on it. */
export interface Day {
  day: number;
  of: Partial<Record<Grade, readonly Thing[]>>;
}
/** What was saved of the day; anything that cannot be read, and it is made anew. */
export function readDay(saved: unknown): Day | null {
  const { day, of } = (saved ?? {}) as { day?: unknown; of?: unknown };
  if (!Number.isInteger(day) || !of || typeof of !== 'object') return null;
  const song = (id: unknown) => typeof id === 'string' && Object.hasOwn(EARNED, id);
  const step = (id: unknown) => PRACTICES.some((s) => s.id === id);
  const known = (slot: Slot, id: unknown) =>
    slot === 'lesson'
      ? COURSE.some((l) => l.open === id)
      : slot === 'song'
        ? song(id)
        : step(id) || (slot === 'again' && song(id));
  const good = (t: Thing) =>
    SLOTS.includes(t?.slot) &&
    (t.id === undefined ? !t.done && (t.slot === 'lesson' || t.slot === 'with') : known(t.slot, t.id));
  const grades = GRADES.flatMap((g) => {
    const things = (of as Record<string, unknown>)[g];
    // None at all is a day too: that of the piece a grade ends with.
    return Array.isArray(things) && things.every(good)
      ? [[g, things.map(({ slot, id, done }) => ({ slot, ...(id && { id }), ...(done && { done: true }) }))]]
      : [];
  });
  return { day: day as number, of: Object.fromEntries(grades) as Day['of'] };
}
