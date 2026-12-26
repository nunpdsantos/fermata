import { describe, expect, it } from 'vitest';
import { generateDrillBank } from '../../core/utils/drillBank';
import type { DrillItem } from '../../core/types/drill';
import { COURSE } from '../../studio/front/course';
import { KEYS } from '../../studio/lesson/scales';
import { WHICH_KEY } from '../../studio/lesson/minors';
import { FOURS, isDominant } from '../../studio/lesson/pieces';
import { LESSON_KEY } from '../../studio/courseSave';
import {
  COURSE_UNLOCKS,
  courseLessonOpening,
  isCourseLesson,
  nextInCourse,
  readCourseLessons,
  withCourse,
} from '../courseUnlocks';
import { isItemUnlocked, nothingUnlocked, unlockedFor } from '../drillUnlocks';

const bank = generateDrillBank({ includeRead: true });
const NONE = new Set<never>();
const after = (...done: string[]) => {
  const unlock = withCourse(unlockedFor([]), done, NONE);
  return bank.filter((item) => isItemUnlocked(unlock, item));
};
const kind = (item: DrillItem) => item.promptKey.split('.').at(-1)!;
const says = (items: readonly DrillItem[], prompt: string) =>
  items.filter((x) => kind(x) === prompt).map((x) => (x.answer.kind === 'choice' ? x.answer.correct : x.id));
const whole = COURSE.map(({ open }) => open).filter((id) => id !== 'tune');

describe('what the lessons of the course open in the Quiz', () => {
  it('nothing before the first of them, and every row asks something', () => {
    expect(nothingUnlocked(withCourse(unlockedFor([]), ['high', 'beat', 'five', 'half'], NONE))).toBe(true);
    for (const [id, rows] of Object.entries(COURSE_UNLOCKS)) {
      expect(isCourseLesson(id)).toBe(true);
      for (const row of rows) {
        const unlock = { whole: NONE, rows: [row] };
        expect(bank.filter((x) => isItemUnlocked(unlock, x)).length, `${id} ${row.family}`).toBeGreaterThan(
          0,
        );
      }
    }
  });
  it('never what no lesson of it says: degree names, Roman numerals, functions, cadences', () => {
    const all = after(...whole);
    expect(new Set(all.map((x) => x.family))).toEqual(
      new Set(['keysig', 'circle', 'scale', 'interval', 'triad', 'seventh', 'read']),
    );
    expect(all.filter((x) => kind(x) === 'degreeOf')).toEqual([]);
    expect([...new Set(says(all, 'pairToName'))].sort()).toEqual([
      'Major 3rd',
      'Major 7th',
      'Minor 3rd',
      'Minor 7th',
      'Perfect 4th',
      'Perfect 5th',
    ]);
    // No sign beyond the three of the circle's lesson.
    for (const x of all.filter(
      (x) => x.family === 'keysig' && x.answer.kind === 'choice' && /^\d/.test(x.answer.correct),
    ))
      expect(Number(x.answer.kind === 'choice' && x.answer.correct[0])).toBeLessThanOrEqual(3);
  });
  it('the keys are the ones the lessons show', () => {
    expect(KEYS.map(({ signature }) => signature).sort()).toEqual([-1, 0, 1]);
    expect(says(after('sign'), 'sigToKeyMajor').sort()).toEqual(['F major', 'G major']);
    expect(says(after('sign'), 'keyToCount')).toHaveLength(3);
    const signs = WHICH_KEY.map(({ signature }) => signature);
    expect([Math.min(...signs), Math.max(...signs)]).toEqual([-3, 3]);
    expect(says(after('sign', 'circle'), 'sigToKeyMajor')).toHaveLength(6);
    expect(says(after('circle'), 'relMinor').sort()).toEqual([
      'A minor',
      'B minor',
      'D minor',
      'E minor',
      'G minor',
    ]);
  });
  it('the chords are built from notes the lessons build them on', () => {
    const chords = (...done: string[]) =>
      after(...done)
        .filter((x) => kind(x) === 'spellChord')
        .map((x) => `${x.chord!.root} ${x.chord!.quality}`);
    expect(chords('triad').sort()).toEqual(['C major', 'F major', 'G major']);
    expect(chords('mood')).toHaveLength(12);
    const roots = FOURS.filter(({ notes }) => isDominant(notes)).map(({ notes }) => 'C D EF G A B'[notes[0]]);
    expect(
      chords('dominant')
        .map((c) => c[0])
        .sort(),
    ).toEqual([...roots].sort());
    // Which chord it is, whatever the order of its notes, waits for the lesson that turns them over.
    expect(after('triad', 'mood').some((x) => kind(x) === 'nameChord')).toBe(false);
    expect(after('turn').some((x) => kind(x) === 'nameChord')).toBe(true);
  });
  it('on the guitar, the notes read so far, at the nut', () => {
    expect(after('more')).toHaveLength(8);
    expect(after('more', 'black')).toHaveLength(18);
    expect(withCourse(unlockedFor([]), ['more'], new Set(['read'] as const)).rows).toEqual([]);
  });
  it('says which lesson comes next, and which one opens a topic', () => {
    const piano = new Set(['read'] as const);
    expect(nextInCourse([], piano)).toEqual({ moduleId: 'scale', families: ['scale'] });
    expect(nextInCourse([], NONE)).toEqual({ moduleId: 'more', families: ['read'] });
    expect(nextInCourse(['scale'], piano)?.moduleId).toBe('sign');
    expect(nextInCourse(whole, piano)).toBeNull();
    expect(courseLessonOpening('triad')).toBe('triad');
    expect(courseLessonOpening('roman')).toBeUndefined();
  });
  it('reads the lessons done from the course and writes nothing', () => {
    localStorage.setItem(
      LESSON_KEY,
      JSON.stringify({
        open: null,
        at: { scale: { step: 0, runs: 1, done: true }, sign: { step: 2 }, what: { done: true } },
      }),
    );
    const before = JSON.stringify(localStorage);
    expect(readCourseLessons()).toEqual(['scale']);
    expect(JSON.stringify(localStorage)).toBe(before);
    for (const broken of ['', 'null', '[]', '{"at":3}', '{'])
      expect(readCourseLessons({ getItem: () => broken })).toEqual([]);
    localStorage.removeItem(LESSON_KEY);
  });
});
