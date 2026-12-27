import type { ComponentType } from 'react';
import { cleanup } from '@testing-library/react';
import { expect } from 'vitest';
import { LESSONS, type LessonId } from '../../lesson/place';
import { opener } from './lessonDriver';

const files = import.meta.glob<{ default: ComponentType }>('../../lesson/*Lesson.tsx', { eager: true });
const nameOf = (path: string) => path.match(/(\w+)Lesson\.tsx$/)![1].toLowerCase();
/** Every lesson there is, by the name it is saved under. */
export const SCREENS = Object.fromEntries(
  Object.entries(files).map(([path, file]) => [nameOf(path), file.default]),
) as Record<LessonId, ComponentType>;

/** Opens each step of each lesson in turn, for what every one of them owes; `goes`: so often, for a quiz has other cards the next time. */
export function everyStep(see: (at: string, id: LessonId, step: string) => void, goes = 1) {
  const open = opener(SCREENS);
  let count = 0;
  for (const [id, steps] of Object.entries(LESSONS) as [LessonId, readonly string[]][]) {
    expect(SCREENS[id], id).toBeTruthy();
    for (const step of steps)
      for (let runs = 0; runs < goes; runs++) {
        open(id, step as never, runs);
        see(`${id}, ${step}`, id, step);
        cleanup();
        count++;
      }
  }
  expect(count).toBeGreaterThan(300);
}
