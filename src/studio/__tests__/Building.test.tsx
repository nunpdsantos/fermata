import { describe, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import AwayLesson from '../lesson/AwayLesson';
import ColoursLesson from '../lesson/ColoursLesson';
import FormLesson from '../lesson/FormLesson';
import OddLesson from '../lesson/OddLesson';
import SecondaryLesson from '../lesson/SecondaryLesson';
import SoftLesson from '../lesson/SoftLesson';
import { reset, speaksPlainly } from './helpers/lessonDriver';

const SCREENS = {
  soft: SoftLesson,
  away: AwayLesson,
  secondary: SecondaryLesson,
  odd: OddLesson,
  colours: ColoursLesson,
  form: FormLesson,
};
reset();
describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
