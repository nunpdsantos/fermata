/**
 * Learn's screens, and how each is written in a history entry
 * (state/appHistory.ts, audit P3): `''` the overview, `level/l2`,
 * `unit/l2/u5` (a starting track's page too), `module/l1/u3/l1u3m1` (the
 * lesson) and `module/…/run` (its check, practice round or result: one entry,
 * so the result replaces the check and Back from either is the lesson),
 * `review/l1/u3/l1u3m1` (a review is its check). Pure, so it is tested alone.
 */
import { MODULE_INDEX } from '../data/moduleIndex';
import type { LessonPart } from '../state/storeTypes';

export type LearnScreen =
  | { type: 'levels' }
  | { type: 'level'; levelId: string }
  | { type: 'unit'; levelId: string; unitId: string }
  /**
   * `run`: its check (or result) is open; undefined = as the lesson decides (a saved check opens).
   * `part`: where a link asked for (no part of the place: Back to the lesson is where it was read).
   */
  | { type: 'module'; levelId: string; unitId: string; moduleId: string; section?: string | null; run?: boolean; part?: LessonPart }
  | { type: 'review'; levelId: string; unitId: string; moduleId: string };

export function learnPlace(s: LearnScreen): string {
  switch (s.type) {
    case 'levels': return '';
    case 'level': return `level/${s.levelId}`;
    case 'unit': return `unit/${s.levelId}/${s.unitId}`;
    case 'module': return `module/${s.levelId}/${s.unitId}/${s.moduleId}${s.run ? '/run' : ''}`;
    case 'review': return `review/${s.levelId}/${s.unitId}/${s.moduleId}`;
  }
}

/**
 * A lesson's own level and unit, from the lesson itself (the module index),
 * so no caller pairs a lesson with a unit it is not in. Until 19 November 2026
 * "Next lesson" from a unit's last lesson passed the CURRENT unit with the
 * next lesson's id, and Learn showed an empty panel (review 2 of the Back
 * stream, item 1; in the code since the first Learn view, February 2026).
 * null = an id the curriculum does not have.
 */
export function lessonAt(moduleId: string): { levelId: string; unitId: string; moduleId: string } | null {
  const m = MODULE_INDEX.find((x) => x.id === moduleId);
  return m ? { levelId: m.level, unitId: m.unitId, moduleId } : null;
}

/** The screen an entry names, when every id in it is one the curriculum has (an entry from another release may not). */
export function learnScreenOf(place: string): LearnScreen | null {
  if (place === '') return { type: 'levels' };
  const [type, levelId, unitId, moduleId, run, ...rest] = place.split('/');
  if (rest.length > 0) return null;
  if (type === 'level' && unitId === undefined) {
    return MODULE_INDEX.some((m) => m.level === levelId) ? { type, levelId } : null;
  }
  if (type === 'unit' && moduleId === undefined) {
    return MODULE_INDEX.some((m) => m.level === levelId && m.unitId === unitId) ? { type, levelId, unitId } : null;
  }
  if ((type === 'module' || type === 'review') && MODULE_INDEX.some((m) => m.id === moduleId && m.level === levelId && m.unitId === unitId)) {
    if (type === 'review') return run === undefined ? { type, levelId, unitId, moduleId } : null;
    if (run === undefined || run === 'run') return { type, levelId, unitId, moduleId, run: run === 'run' };
  }
  return null;
}
