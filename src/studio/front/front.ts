import { useEffect, useMemo, useRef } from 'react';
import { create } from 'zustand';
import { frontIn, levelIn, songIn, tuneIn } from '../../state/bootView';
import { lost } from '../../state/lost';
import { useAppStore } from '../../state/store';
import { FRONT_KEY, readSongs, readSteps } from '../courseSave';
import {
  closeLesson,
  followLessons,
  isLesson,
  openLesson,
  partOf,
  useLesson,
  type LessonId,
} from '../lesson/place';
import { forget, halfPlayed, recall, type Stays } from '../lesson/stay';
import { setStudio, showPath, useStudio } from '../session';
import {
  GRADES,
  ofInstrument,
  OWN_IDS,
  ownId,
  PRACTICES,
  SKILLS,
  type Grade,
  type Kept,
  type OwnId,
  type PracticeId,
  type SkillId,
} from '../practice/skills';
import {
  COURSE,
  EARNED,
  gradeOf,
  levelSaved,
  LEVELS,
  placeIn,
  lessonsIn,
  practiceNow,
  rhythmOf,
  savedLevel,
  type Lesson,
  type SongId,
} from './course';
import { OWN, SONG_LENGTH } from './band';
import { ODE } from './ode';
import { leaveSpot } from './useSpot';
import {
  dayOf,
  kept as keptNow,
  plan,
  readDay,
  readWhen,
  songKept,
  ticked,
  type Day,
  type Kind,
  type Learner,
  type Thing,
} from './dayPlan';

/**
 * Studio's way in, for everybody since release 24 (24 December 2026): a first
 * tune instead of a question; then, since release 27, home: since release 43
 * three or four things for today and the doors to everything else. `/?try=start`,
 * the testers' link from before that, opens Learn.
 */
interface Front {
  /** The first tune has been played. */
  played: boolean;
  /** It has been, or whoever is here has used the app before, or said they already play: Learn opens at home. */
  past: boolean;
  /** The first tune is on screen, whether it is the first time or not. */
  tune: boolean;
  /** It has just been played to its end, and is still there, whatever was opened over it. */
  ended: boolean;
  /** The level the learner is in, counted from nought. */
  level: number;
  /** The one they are in: another may be on screen to be looked at, and is not kept. */
  settled: number;
  /** The last lesson they began: where home says they are, or, once it is finished, goes on from. */
  last: Lesson['open'] | null;
  /** The list of songs, or one of them, is on screen. */
  song: SongId | 'list' | null;
  /** The grade whose songs are listed, while they are: the learner's own, until another is asked for or a song of it opened. */
  shelf: Grade | null;
  /** The song the list was come back to from. */
  from: SongId | null;
  /** The map of the whole course is on screen, or under what was opened from there. */
  course: boolean;
  /** The lesson whose note was touched there, by its place in the course: it stays chosen, also when it was opened and left again. */
  touched: number | null;
  /** The lessons by name, the same way. */
  names: boolean;
  /** The steps of a skill, the same way; and the one being practised. */
  skill: SkillId | null;
  practice: PracticeId | null;
  /** How many times each step was practised to its end: by the instrument, where it matters (`useSteps`). */
  steps: Kept;
  /** Steps gone past without being done: home does not offer them again at once. */
  passed: readonly OwnId[];
  /** The screen each step was left at, for those left half-way; and the note the first tune was. */
  left: Kept;
  note: number;
  /**
   * Home offers the lesson for people who already play, because that was
   * asked for: how many times it had been finished then, so that finishing it
   * brings home back to the next lesson.
   */
  chords: number | null;
  /** The lesson or the step just done: its note fills in as the learner comes back. */
  filled: Lesson['open'] | PracticeId | null;
  /** The learner's own song there, kept; and the chord on the instrument, for as long as the app is open. */
  mine: readonly string[];
  shown: string | null;
  /** The song a link asked for is not one of them: the list says so. */
  lost: boolean;
  /** Songs played whole, and those of them that were played with the beat. */
  known: readonly SongId[];
  timed: readonly SongId[];
  /** Where the others were left: the way each was being played, and the note of it. */
  places: Partial<Record<SongId, SongPlace>>;
  /** What of a review, or of a step for the hands, has been done: a bit for each of its screens, until all of it has. */
  parts: Kept;
  /** What went wrong so far in an exercise that was left before its end: it still counts when that is played. */
  slips: Kept;
  /** The exercises, a line for each skill, are on screen or under what was opened from there. */
  drills: boolean;
  /** What was open in Learn when something was looked up over it: Back from that is here again (`backFromDetour`). Kept for this visit alone (`awayAt`). */
  detour: Detour | null;
  /** "Find my level" is on screen. Kept for this visit alone (`placedAt`): it is short. */
  placing: boolean;
  /** When each exercise was last done, and how soon it comes back; and the things of today. Added in release 43. */
  when: ReturnType<typeof readWhen>;
  today: Day | null;
  /** The piece each grade ended with, played whole and in time once everything else in it was done. Added in release 43. */
  concerts: Partial<Record<Grade, SongId>>;
}
type Detour = Pick<
  Front,
  | 'tune'
  | 'song'
  | 'shelf'
  | 'course'
  | 'touched'
  | 'names'
  | 'skill'
  | 'practice'
  | 'drills'
  | 'placing'
  | 'detour'
> & { lesson: LessonId | null; half: Stays };
interface SongPlace {
  step: number;
  note: number;
}
const isSong = (id: unknown): id is SongId => typeof id === 'string' && Object.hasOwn(EARNED, id);
/** What was practised, as it was saved. */
const practised = (saved: unknown): Kept => {
  const read = readSteps(saved);
  return Object.fromEntries(OWN_IDS.flatMap((id) => (read[id] ? [[id, read[id]]] : [])));
};
const onGuitar = () => useAppStore.getState().instrument !== 'piano';
/** The name it is written down by, on the instrument that is on. */
const own = (id: PracticeId) => ownId(id, onGuitar());
/** The piece of each grade, if it is one of that grade. */
const readConcerts = (saved: unknown): Front['concerts'] => {
  const all = (saved ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    GRADES.flatMap((g) => (isSong(all[g]) && gradeOf(all[g]) === g ? [[g, all[g]]] : [])),
  );
};
/** Where "Find my level" is, in this tab until it is closed: the grade whose line is being read, and how many were read. */
const PLACING_KEY = 'fermatina.studio.placing.v1';
interface Placed {
  grade: Grade | 0;
  read: number | null;
  /** What the line is drawn with, and the notes missed in it. Added in release 54. */
  seed?: number;
  way?: string;
  slips?: number;
  /** The answer came from its last slip, and not from "Too hard". */
  missed?: boolean;
  /** The grade chosen in place of the one that was found. */
  picked?: Grade;
}
export const placedAt = (): Placed | null => {
  try {
    const { grade, read, seed, way, slips, missed, picked } = JSON.parse(
      sessionStorage.getItem(PLACING_KEY)!,
    );
    const upTo = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= GRADES.length;
    return {
      grade: upTo(grade) ? grade : 0,
      read: upTo(read) ? read : null,
      ...(missed === true && { missed }),
      ...(!!picked && upTo(picked) && { picked }),
      ...(Number.isInteger(seed) && { seed, way: String(way), slips: Number.isInteger(slips) ? slips : 0 }),
    };
  } catch {
    return null;
  }
};
export const placeAt = (at: Placed | null) => {
  try {
    if (at) sessionStorage.setItem(PLACING_KEY, JSON.stringify(at));
    else sessionStorage.removeItem(PLACING_KEY);
  } catch {
    /* Optional */
  }
};
/** What was looked up over something else, and what waits under it, in this tab: a reload keeps both. */
const DETOUR_KEY = 'fermatina.studio.detour.v1';
type Over = Pick<Front, 'song' | 'shelf' | 'course' | 'names' | 'skill' | 'drills'>;
const readOver = (v: Partial<Record<string, unknown>>): Over => ({
  song: v.song === 'list' || isSong(v.song) ? v.song : null,
  shelf: GRADES.find((g) => g === v.shelf) ?? null,
  course: v.course === true,
  names: v.names === true,
  skill: SKILLS.find((s) => s.id === v.skill)?.id ?? null,
  drills: v.drills === true,
});
const readDetour = (v: unknown): Detour | null => {
  if (typeof v !== 'object' || v === null) return null;
  const was = v as Partial<Record<string, unknown>>;
  return {
    ...readOver(was),
    lesson: isLesson(was.lesson) ? was.lesson : null,
    half: typeof was.half === 'object' && was.half ? (was.half as Stays) : {},
    tune: was.tune === true,
    touched: null,
    practice: PRACTICES.find((s) => s.id === was.practice)?.id ?? null,
    placing: was.placing === true,
    detour: readDetour(was.detour),
  };
};
const awayAt = (): { over: Over; detour: Detour } | null => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DETOUR_KEY)!);
    const detour = readDetour(saved.detour);
    return detour && { over: readOver(saved.over ?? {}), detour };
  } catch {
    return null;
  }
};
const keepAway = ({ detour, song, shelf, course, names, skill, drills }: Front) => {
  try {
    if (detour)
      sessionStorage.setItem(
        DETOUR_KEY,
        JSON.stringify({ over: { song, shelf, course, names, skill, drills }, detour }),
      );
    else sessionStorage.removeItem(DETOUR_KEY);
  } catch {
    /* Optional */
  }
};
function initial(): Front {
  const front: Front = {
    played: false,
    past: false,
    tune: true,
    level: 0,
    settled: 0,
    last: null,
    song: null,
    shelf: null,
    from: null,
    ended: false,
    course: false,
    touched: null,
    names: false,
    skill: null,
    practice: null,
    steps: {},
    passed: [],
    left: {},
    note: 0,
    chords: null,
    filled: null,
    mine: [],
    shown: null,
    lost: false,
    known: [],
    timed: [],
    places: {},
    parts: {},
    slips: {},
    drills: false,
    detour: null,
    placing: false,
    when: {},
    today: null,
    concerts: {},
  };
  const newcomer = useStudio.getState().welcome;
  try {
    const saved = JSON.parse(localStorage.getItem(FRONT_KEY) ?? '{}');
    front.played = saved.played === true;
    front.level = front.settled = savedLevel(saved);
    front.last = COURSE.find((l) => l.open === saved.last)?.open ?? null;
    front.past = front.played || saved.past === true;
    if (Array.isArray(saved.known))
      front.known = (Object.keys(EARNED) as SongId[]).filter((id) => saved.known.includes(id));
    // Added in release 41: what was played whole before nobody wrote down how.
    const timed = Array.isArray(saved.timed) ? saved.timed : front.known;
    front.timed = front.known.filter((id) => timed.includes(id));
    if (Array.isArray(saved.mine))
      front.mine = saved.mine.filter((s: string) => OWN.includes(s)).slice(-SONG_LENGTH);
    front.steps = practised(saved.steps);
    if (Array.isArray(saved.passed)) front.passed = OWN_IDS.filter((id) => saved.passed.includes(id));
    front.left = practised(saved.left);
    if (Number.isInteger(saved.note) && saved.note > 0 && saved.note < ODE.length) front.note = saved.note;
    // Added in release 41: "I already play" is still said the day after.
    if (Number.isInteger(saved.chords) && saved.chords === useLesson.getState().at.key.runs)
      front.chords = saved.chords;
    front.places = Object.fromEntries(Object.entries(readSongs(saved.songs)).filter(([id]) => isSong(id)));
    front.parts = practised(saved.parts);
    front.slips = practised(saved.slips);
    front.when = readWhen(saved.when);
    front.today = readDay(saved.today);
    front.concerts = readConcerts(saved.concerts);
    // An exercise, or a song, opens again where it was left, as a lesson does.
    if (!useLesson.getState().open) {
      front.practice = PRACTICES.find((s) => s.id === saved.practice)?.id ?? null;
      if (!front.practice && isSong(saved.song)) front.song = saved.song;
    }
  } catch {
    /* Private browsing, or not ours: from the beginning. */
  }
  front.past ||= !newcomer;
  // A lesson that is open was asked for after it.
  front.placing = placedAt() !== null && !useLesson.getState().open;
  // A song opened by its link is a newcomer's own choice, also after a reload: the first tune waits at home.
  front.tune = !front.past && !front.song && !front.placing;
  // Something looked up over something else, unless the address asks for its own.
  const away = /[?&](try|song|lesson)=/.test(location.search) ? null : awayAt();
  if (away) {
    front.detour = away.detour;
    if (!useLesson.getState().open && !front.practice && !front.placing)
      Object.assign(front, away.over, { tune: false });
  }
  const url = new URL(location.href);
  if (frontIn(url.search)) {
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
    Object.assign(front, { practice: null, song: null, placing: false });
  }
  // `/?try=tune`: "Play your first tune", for whoever has played it too; what was open waits at home.
  if (tuneIn(url.search)) {
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
    Object.assign(front, { tune: true, practice: null, song: null, placing: false });
  }
  // `/?try=level`: which grade is theirs, asked at once; what was open waits at home.
  if (levelIn(url.search)) {
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
    Object.assign(front, { tune: false, practice: null, song: null, placing: true });
  }
  // `/?song=<id>`: that song for whoever opens it, and nothing of theirs changes: the first tune waits for a newcomer.
  const song = songIn(url.search);
  if (song !== null && !isSong(song)) {
    // One that is not here: the songs that are.
    url.searchParams.delete('song');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
    Object.assign(front, { tune: false, practice: null, song: 'list', placing: false, lost: true });
  }
  if (isSong(song)) {
    url.searchParams.delete('song');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
    Object.assign(front, { tune: false, practice: null, song, shelf: gradeOf(song), placing: false });
    // A piece for the guitar is a guitar's: whoever follows the link has asked for it.
    const { instrument, setInstrument } = useAppStore.getState();
    const way = song.startsWith('thumb-') ? 'guitar' : song.startsWith('hands-') ? 'piano' : instrument;
    if (way !== instrument) setInstrument(way);
  }
  // Left for something else, it does not come back over that.
  if (!front.placing) placeAt(null);
  return front;
}
const linked = isSong(songIn(location.search));
export const useFront = create<Front>(() => initial());
/** What is kept, as it stands now: another tab may have written it. Nothing, where it cannot be read. */
const readFront = (): Record<string, unknown> => {
  try {
    return JSON.parse(localStorage.getItem(FRONT_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
};
/** The day as it stands: another tab may have gone on with it, or begun the next one. */
const dayKept = (saved = readFront()): Day | null => {
  const { today } = useFront.getState();
  const kept = readDay(saved.today);
  return kept && !(today && today.day > kept.day) ? kept : today;
};
/** What is done stays done: here, and in another tab since this one was opened. */
const joined = (saved: Record<string, unknown>) => {
  const now = useFront.getState();
  const songs = Array.isArray(saved.known) ? saved.known : [];
  const known = (Object.keys(EARNED) as SongId[]).filter(
    (id) => now.known.includes(id) || songs.includes(id),
  );
  const beat = Array.isArray(saved.timed) ? saved.timed : songs;
  const timed = known.filter((id) => now.timed.includes(id) || beat.includes(id));
  const gone = Array.isArray(saved.passed) ? saved.passed : [];
  const passed = OWN_IDS.filter((id) => now.passed.includes(id) || gone.includes(id));
  const kept = practised(saved.steps);
  const steps: Kept = { ...kept };
  for (const [id, times] of Object.entries(now.steps) as [OwnId, number][])
    steps[id] = Math.max(times, kept[id] ?? 0);
  // Done in two tabs, the later day counts.
  const when: Record<string, readonly [number, number]> = { ...readWhen(saved.when) };
  for (const [id, at] of Object.entries(now.when)) if (!(when[id]?.[0] > at[0])) when[id] = at;
  const concerts = { ...readConcerts(saved.concerts), ...now.concerts };
  return { known, timed, passed, steps, when, concerts };
};
const keep = (change: Partial<Front>) => {
  const saved = readFront();
  // Whoever changes the day has read it first (`dayKept`).
  const today = change.today ?? dayKept(saved);
  useFront.setState({ ...change, today, ...(change.level !== undefined && { settled: change.level }) });
  const now = useFront.getState();
  const { settled, last, left, practice, chords, song, places, parts, slips, mine } = now;
  try {
    const { known, timed, passed, steps, when, concerts } = joined(saved);
    const played = now.played || saved.played === true;
    const past = now.past || played || saved.past === true;
    // Of the same go in two tabs, the one that is further; a new go begins at 0.
    const there = typeof saved.note === 'number' ? saved.note : 0;
    const note = now.played || !played ? (now.note && !now.played ? Math.max(now.note, there) : now.note) : 0;
    localStorage.setItem(
      FRONT_KEY,
      JSON.stringify({
        played,
        ...(past && !played && { past }),
        ...(settled && levelSaved(settled)),
        ...(last && { last }),
        ...(known.length && { known, timed }),
        ...(mine.length && { mine }),
        ...(Object.keys(steps).length && { steps }),
        ...(passed.length && { passed }),
        ...(Object.keys(left).length && { left }),
        ...(note && { note }),
        ...(practice && { practice }),
        ...(song && song !== 'list' && { song }),
        ...(Object.keys(places).length && { songs: places }),
        ...(Object.keys(parts).length && { parts }),
        ...(Object.keys(slips).length && { slips }),
        ...(chords !== null && { chords }),
        ...(Object.keys(when).length && { when }),
        ...(today && { today }),
        ...(Object.keys(concerts).length && { concerts }),
      }),
    );
  } catch {
    lost();
  }
};
useFront.subscribe((now, was) => {
  if (was.placing && !now.placing) placeAt(null);
  if (now.detour || was.detour) keepAway(now);
});
/** How far the first tune is, and the screen a step is at: where they go on from, opened again. */
export const tuneAt = (note: number) => useFront.setState({ note: note % ODE.length });
export const stepAt = (step: PracticeId, screen: number) =>
  useFront.setState(({ left }) => {
    const { [own(step)]: _, ...rest } = left;
    return { left: screen ? { ...rest, [own(step)]: screen } : rest };
  });
export const leftAt = (id: PracticeId) => useFront.getState().left[own(id)] ?? 0;
/** Where a song is, for as long as it has not been played to its end; nothing of it, and it begins anew. */
export const songAt = (id: SongId, place?: SongPlace) =>
  useFront.setState(({ places: { [id]: _, ...places } }) => ({
    places: place && (place.step || place.note) ? { ...places, [id]: place } : places,
  }));
/** Of a step whose parts are kept, what has been done: one screen more (or, with `on` false, one fewer), or all of it and none is kept. */
export const partDone = (step: PracticeId, screen?: number, on = true) =>
  useFront.setState(({ parts }) => {
    const { [own(step)]: was = 0, ...rest } = parts;
    if (screen === undefined) return { parts: rest };
    const bit = 1 << screen;
    return { parts: { ...rest, [own(step)]: on ? was | bit : was & ~bit } };
  });
export const partsOf = (id: PracticeId) => useFront.getState().parts[own(id)] ?? 0;
/** How often an exercise went wrong before it was left; none, once it has been counted. */
export const slipsOf = (id: PracticeId) => useFront.getState().slips[own(id)] ?? 0;
export const slipsAt = (step: PracticeId, many: number) =>
  useFront.setState(({ slips }) => {
    const { [own(step)]: _, ...rest } = slips;
    return { slips: many ? { ...rest, [own(step)]: many } : rest };
  });
/** What is written down as soon as it changes. */
const KEPT = ['practice', 'left', 'note', 'chords', 'song', 'places', 'parts', 'slips', 'mine'] as const;
useFront.subscribe((s, was) => {
  if (KEPT.some((k) => s[k] !== was[k])) keep({});
});
// What was asked for by its link is still open after a reload.
if (linked) keep({});
/** Come back to, this tab goes on from what was done in others meanwhile. It only reads: the last one played in is the one a reload opens. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  followLessons();
  const saved = readFront();
  const { level, settled, last, played, past } = useFront.getState();
  const at = Object.keys(saved).length ? savedLevel(saved) : settled;
  useFront.setState({
    ...joined(saved),
    today: dayKept(saved),
    played: played || saved.played === true,
    past: past || saved.played === true || saved.past === true,
    settled: at,
    // Another grade on screen is being looked at.
    level: level === settled ? at : level,
    last: COURSE.find((l) => l.open === saved.last)?.open ?? last,
  });
});
export const finishTune = () => {
  if (!useFront.getState().played) {
    useFront.setState({ filled: 'tune' });
    tick('lesson', 'tune');
  }
  keep({ played: true, past: true, ended: true });
};
export const showLevel = (level: number) => keep({ level });
/**
 * To another grade: to the first of its levels with something still to play.
 * Whoever has begun is only looking: what they play there says where they are,
 * and the next visit opens at it (`arrive`, `practise`). `stay`: they go on to it.
 */
export function showGrade(grade: Grade, stay = false) {
  const { played, last, steps } = useFront.getState();
  const { at } = useLesson.getState();
  const levels = LEVELS.map((_, i) => i).filter((i) => LEVELS[i].grade === grade);
  const open = ({ open }: Lesson) => (open === 'tune' ? !played : !at[open].done);
  const level = levels.find((i) => LEVELS[i].lessons.some(open)) ?? levels[0];
  if (!stay && (last || played || Object.keys(steps).length)) useFront.setState({ level });
  else keep({ level });
}
/** Home says what the lesson for players is, and offers it, before opening it; and the way back to the beginning. */
export const offerChords = (offer: boolean) =>
  useFront.setState({ chords: offer ? useLesson.getState().at.key.runs : null });
/** "Find my level", from the first tune, which waits under it, or from home. */
export const showPlacing = (placing: boolean) => useFront.setState({ placing });
/** Whoever plays by ear, or with chords: Learn opens at home from now on, with the first tune still to play. */
export const skipTune = () => {
  keep({ past: true, tune: false, placing: false });
  offerChords(true);
};
/** Where "Find my level" ends: at a grade, or in the lesson on the staff for whoever wants to read. Nothing before it is locked, or marked. */
export const startAt = (grade: Grade, first?: Lesson['open']) => {
  keep({ past: true, tune: false, placing: false });
  offerChords(false);
  if (!first) return showGrade(grade, true);
  keep({ level: LEVELS.findIndex(({ lessons }) => lessons.some((l) => l.open === first)) });
  // What they asked for is what they get: straight into it.
  begin({ open: first });
};
export const showTune = (tune: boolean) => useFront.setState({ tune, ended: false });
export const showSong = (song: Front['song']) => {
  const was = useFront.getState().song;
  if (song !== was) forget();
  useFront.setState({
    song,
    lost: false,
    // Back in the list, the song that was open is in sight.
    from: song === 'list' && was !== 'list' ? was : null,
    ...(song !== 'list' && { shelf: song && gradeOf(song) }),
  });
};
export const showShelf = (shelf: Grade) => useFront.setState({ shelf });
export const showCourse = (course: boolean) => useFront.setState({ course, touched: null });
export const touchLesson = (touched: number) => useFront.setState({ touched });
export const showNames = (names: boolean) => {
  leaveSpot('names');
  useFront.setState({ names });
};
export const showSkill = (skill: SkillId | null) => useFront.setState({ skill });
export const showDrills = (drills: boolean) => useFront.setState({ drills });
export const openPractice = (practice: PracticeId) => {
  if (useFront.getState().practice !== practice) forget();
  useFront.setState({ practice });
};
export const closePractice = () => {
  forget();
  useFront.setState({ practice: null });
};
/** Every screen of it was gone past. */
export const passPractice = (id: PracticeId) => {
  const { passed } = useFront.getState();
  stepAt(id, 0);
  if (!passed.includes(own(id))) keep({ passed: [...passed, own(id)] });
  // Nor does today: whoever goes past it has said so.
  change((things) => things.filter((t) => t.done || t.id !== id));
  closePractice();
};
/** What today's things are made from. */
export function learner(): Learner {
  const { level, last, played, note, steps, passed, when, known, timed, places } = useFront.getState();
  const { at } = useLesson.getState();
  const guitar = onGuitar();
  return {
    level,
    last,
    steps: ofInstrument(steps, guitar),
    passed: PRACTICES.map((s) => s.id).filter((id) => passed.includes(ownId(id, guitar))),
    when: ofInstrument(when, guitar),
    days: when,
    known,
    timed,
    done: ({ open }) => (open === 'tune' ? played : !!at[open].done),
    begun: ({ open }) => (open === 'tune' ? note : at[open].step) > 0,
    halfway: Object.keys(places) as SongId[],
    way: guitar ? 'guitar' : 'piano',
  };
}
/** Today's things, of every grade that was open today, changed. */
function change(to: (things: readonly Thing[], grade: Grade) => readonly Thing[]) {
  const today = dayKept();
  if (today?.day !== dayOf()) return;
  const of = Object.fromEntries(
    Object.entries(today.of).map(([g, things]) => [g, to(things, Number(g) as Grade)]),
  );
  keep({ today: { ...today, of } });
}
const tick = (kind: Kind, id: string) => {
  const now = learner();
  const lesson = kind === 'lesson' && COURSE.find((l) => l.open === id);
  const grade = lesson ? LEVELS[lesson.level].grade : PRACTICES.find((s) => s.id === id)?.grade;
  change((things, g) => ticked(things, kind, id, now, g === grade));
};
/** Today's things, as another tab has made them, or made now. */
export function openToday() {
  const today = dayKept();
  if (today?.day === dayOf() && today.of[LEVELS[useFront.getState().level].grade])
    useFront.setState({ today });
  else makeToday();
}
/** Today's things for the grade on screen, made: the first time it is seen that day, or for whoever wants more. */
export function makeToday() {
  const day = dayOf();
  const today = dayKept();
  const { grade } = LEVELS[useFront.getState().level];
  const things = plan(learner(), day);
  keep({ today: { day, of: { ...(today?.day === day && today.of), [grade]: things } } });
  return things;
}
/** A step was practised to its end, with so many slips in so many screens: its note fills in. */
export const practise = (id: PracticeId, slips = 0, screens = 1) => {
  tick('practice', id);
  const { steps, when, level } = useFront.getState();
  const it = own(id);
  useFront.setState({ filled: id });
  stepAt(id, 0);
  // Practised in the grade that is on screen: that is where they are now.
  keep({
    level,
    steps: { ...steps, [it]: (steps[it] ?? 0) + 1 },
    ...(!id.startsWith('review.') && { when: { ...when, [it]: keptNow(when[it], dayOf(), slips, screens) } }),
  });
};
/** Everything opened from home, closed. */
const HOME = {
  song: null,
  shelf: null,
  course: false,
  touched: null,
  names: false,
  skill: null,
  practice: null,
  drills: false,
  detour: null,
  placing: false,
} as const;
/** A lesson past its first screen is where the learner is; one only looked into, or played before, moves nothing. */
function arrive() {
  const { open, at } = useLesson.getState();
  const lesson = COURSE.find((l) => l.open === open);
  if (!open || !lesson || at[open].done || !at[open].step || useFront.getState().last === open) return;
  keep({ level: lesson.level, last: open });
}
arrive();
/** Every screen of it was gone past: its note stays empty, and the learner goes on from the next lesson. */
function pass(id: Lesson['open']) {
  const next = COURSE[COURSE.findIndex((l) => l.open === id) + 1];
  if (next) keep({ level: next.level, last: next.open });
}
/** After the lesson for players, whoever has played nothing else yet goes on to the chords, not to the first tune. */
function onwards() {
  const { played, last, steps } = useFront.getState();
  useFront.setState({ filled: 'key' });
  if (!played && !last && !Object.keys(steps).length)
    keep({ level: LEVELS.findIndex(({ lessons }) => lessons.some((l) => l.open === 'triad')) });
}
useLesson.subscribe((s, was) => {
  // Most of it played, a lesson is done as it closes; all of it, before that.
  const now = s.open ?? was.open;
  if (now && s.at[now].done && !was.at[now].done) {
    if (now !== 'key') tick('lesson', now);
    // The one chosen on the map has been played: it points to the next again.
    useFront.setState({ touched: null });
  }
  arrive();
  const id = was.open;
  if (!id || s.open) return;
  const { done, runs } = s.at[id];
  const finished = runs > was.at[id].runs;
  // Finished, the way on is home, wherever the lesson was opened from.
  if (finished) useFront.setState(HOME);
  if (id === 'key' && finished && done) return onwards();
  if (id !== useFront.getState().last) return;
  if (done) useFront.setState({ filled: id });
  else if (finished) pass(id);
});
// What was just finished is called by the name it has on that instrument: with the other one in hand it is not said again.
useAppStore.subscribe((s, was) => {
  const { filled } = useFront.getState();
  if (s.instrument !== was.instrument && PRACTICES.some((p) => p.id === filled))
    useFront.setState({ filled: null });
});
/** Home, from wherever the learner is. Whoever asks for it is not sent back to the first tune. */
export const openHome = () => {
  closeLesson();
  useFront.setState(HOME);
  keep({ past: true, tune: false });
  showPath('learn');
};
/** Home, to open there what was looked up; what was on in Learn waits, and comes back when that is left. */
export const openDetour = () => {
  const { tune, song, shelf, course, touched, names, skill, practice, drills, placing, detour } =
    useFront.getState();
  const lesson = useLesson.getState().open;
  const half = halfPlayed();
  const here = useAppStore.getState().view === 'explore' && useStudio.getState().path === 'learn';
  const on = here && (lesson || tune || song || course || names || skill || practice || drills || placing);
  openHome();
  if (on)
    useFront.setState({
      detour: {
        lesson,
        half,
        tune,
        song,
        shelf,
        course,
        touched,
        names,
        skill,
        practice,
        drills,
        placing,
        detour,
      },
    });
};
/** It was left, and home is on screen: what was on before it comes back instead. */
export const backFromDetour = () => {
  const { detour } = useFront.getState();
  if (!detour) return;
  const { lesson, half, ...was } = detour;
  if (lesson) openLesson(lesson);
  // Before it is on screen again: a line half played goes on where it was.
  recall(half);
  useFront.setState(was);
};
/** The map of the lessons, the same way; but a lesson left open, for Explore or the Quiz, comes back first. */
export const openCourse = () => {
  const away = useAppStore.getState().view !== 'explore' || useStudio.getState().path !== 'learn';
  if (away && useLesson.getState().open) return showPath('learn');
  openHome();
  showCourse(true);
};
/** How many times each step was practised, on the instrument that is on. */
export function useSteps() {
  const kept = useFront((s) => s.steps);
  const guitar = useAppStore((s) => s.instrument !== 'piano');
  return useMemo(() => ofInstrument(kept, guitar), [kept, guitar]);
}
/** Where the learner is in the course: what has been played of it, and what comes next. */
export function useCourse() {
  const level = useFront((s) => s.level);
  const last = useFront((s) => s.last);
  const tunePlayed = useFront((s) => s.played);
  const places = useLesson((s) => s.at);
  const done = ({ open }: Lesson) => (open === 'tune' ? tunePlayed : !!places[open].done);
  const steps = useSteps();
  const gone = useFront((s) => s.passed);
  const guitar = useAppStore((s) => s.instrument !== 'piano');
  const passed = PRACTICES.map((s) => s.id).filter((id) => gone.includes(ownId(id, guitar)));
  const { grade } = LEVELS[level];
  return {
    level,
    grade,
    places,
    done,
    /** Of a lesson with screens gone past, how many were played; and whether all of it was gone past. */
    part: ({ open }: Lesson) => (open === 'tune' ? 0 : partOf(open, places[open])),
    past: ({ open }: Lesson) => open !== 'tune' && !!places[open].runs && !places[open].done,
    next: placeIn(level, last, done),
    /** What to practise first, if anything. */
    practice: practiceNow(grade, last, steps, passed, done),
  };
}
/** Opens a lesson, or the first tune, which is one of them. */
export const begin = ({ open }: Pick<Lesson, 'open'>) =>
  open === 'tune' ? showTune(true) : openLesson(open);
/** A lesson opened from a view of its own, the Quiz: over that view, which Back returns to, and not over home. */
export const beginFromAway = (lesson: Pick<Lesson, 'open'>) => {
  closeLesson();
  useFront.setState(HOME);
  keep({ past: true, tune: false });
  begin(lesson);
  setStudio({ away: lesson.open });
  showPath('learn');
};
/** A song opens with the beat when that is what is left of it, or when it comes back: from cold, as at a concert. */
export const opensInTime = (id: SongId) =>
  beatIsNext(id) || (isToday(id) && useFront.getState().timed.includes(id));
/** One of today's things. */
export const isToday = (id: SongId) => {
  const { today } = useFront.getState();
  return today?.day === dayOf() && Object.values(today.of).some((of) => of.some((t) => t.id === id));
};
/** Enough of a long piece for one day: the rest of it is another day's. */
export const songToday = (id: SongId) => tick('song', id);
/** Played whole at one's own pace: what is still to come of it is the beat. */
export const beatIsNext = (id: SongId) => {
  const { known, timed } = useFront.getState();
  const first = rhythmOf(id);
  return (
    known.includes(id) &&
    !timed.includes(id) &&
    (!first || first === 'tune' || useLesson.getState().at[first].done)
  );
};
export const songPlayed = (id: SongId, beat = true, slips = 0) => {
  const { known, timed, when } = useFront.getState();
  if (beat) keep({ when: { ...when, [id]: songKept(when[id], dayOf(), slips) } });
  // Played whole before at one's own pace, it is the beat that was still to come.
  if (beat || !known.includes(id)) tick('song', id);
  if (known.includes(id) && (!beat || timed.includes(id))) return;
  keep({
    known: known.includes(id) ? known : [...known, id],
    timed: beat && !timed.includes(id) ? [...timed, id] : timed,
  });
};
/** A piece was played whole, with the beat: once all the rest of its grade is done, the first such piece is what the grade ends with. */
export const performed = (id: SongId) => {
  const grade = gradeOf(id);
  if (!concertDue(grade)) return;
  const { concerts } = useFront.getState();
  const today = dayKept();
  // That was the day: what there still is after the last grade begins tomorrow.
  keep({
    concerts: { ...concerts, [grade]: id },
    ...(today && { today: { ...today, of: { ...today.of, [grade]: [] } } }),
  });
};
/** Everything in a grade has been done but the piece it ends with. */
export function concertDue(grade: Grade) {
  const { last, steps, passed, done } = learner();
  const { concerts } = useFront.getState();
  return !concerts[grade] && lessonsIn(grade).every(done) && !practiceNow(grade, last, steps, passed, done);
}
/** The button pressed is gone, or says something else: the keyboard goes on from the title. */
export const toTitle = () => document.querySelector<HTMLElement>('.ft-front h1')?.focus();
/**
 * What was just finished, for the screens that show it, until the one it was
 * shown on has gone. In development React takes every new screen away and puts
 * it back at once: that is not going.
 */
export function useFilled() {
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      queueMicrotask(() => {
        if (!here.current) useFront.setState({ filled: null });
      });
    };
  }, []);
  return useFront((s) => s.filled);
}
/** Home offers the lesson for people who already play. */
export const useForPlayers = () => {
  const runs = useCourse().places.key.runs;
  return useFront((s) => s.chords) === runs;
};
