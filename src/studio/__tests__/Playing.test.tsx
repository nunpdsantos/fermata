import { describe, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import BluesLesson from '../lesson/BluesLesson';
import BrokenLesson from '../lesson/BrokenLesson';
import PentaLesson from '../lesson/PentaLesson';
import RoundLesson from '../lesson/RoundLesson';
import ShiftLesson from '../lesson/ShiftLesson';
import TouchLesson from '../lesson/TouchLesson';
import { reset, speaksPlainly } from './helpers/lessonDriver';

const SCREENS = {
  touch: TouchLesson,
  shift: ShiftLesson,
  broken: BrokenLesson,
  round: RoundLesson,
  penta: PentaLesson,
  blues: BluesLesson,
};
reset();
describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
