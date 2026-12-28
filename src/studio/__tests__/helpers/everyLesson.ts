import { createElement, type ComponentType } from 'react';
import { cleanup, render } from '@testing-library/react';
import { expect } from 'vitest';
import { useFront } from '../../front/front';
import { LESSONS, type LessonId } from '../../lesson/place';
import BuildPractice from '../../practice/BuildPractice';
import HandPractice from '../../practice/HandPractice';
import EarPractice from '../../practice/EarPractice';
import ReadPractice from '../../practice/ReadPractice';
import RhythmPractice from '../../practice/RhythmPractice';
import SingPractice from '../../practice/SingPractice';
import { STEPS } from '../../practice/skills';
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

/** The page of an exercise, by its name: "read.names". */
export const EXERCISES: Record<string, ComponentType<never>> = {
  read: ReadPractice,
  rhythm: RhythmPractice,
  ear: EarPractice,
  sing: SingPractice,
  build: BuildPractice,
  hand: HandPractice,
};
/** Opens each screen of each exercise in turn, made afresh `goes` times. */
export function everyExercise(see: (at: string) => void, goes = 1) {
  let count = 0;
  for (const { id } of STEPS) {
    const [skill, step] = id.split('.');
    for (let go = 0; go < goes; go++) {
      const met = new Set<string>();
      for (let k = 0; ; k++) {
        useFront.setState({ practice: id, left: { [id]: k } });
        render(createElement(EXERCISES[skill] as ComponentType<{ step: string }>, { step }));
        const name = document.querySelector<HTMLElement>('.ft-lesson')!.dataset.step!;
        // Past the last one it opens the last again.
        if (!met.has(name)) see(`${id}, ${name}`);
        cleanup();
        if (met.has(name)) break;
        met.add(name);
        count++;
      }
    }
  }
  expect(count).toBeGreaterThan(300);
}
