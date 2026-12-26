import { describe, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import ClefsLesson from '../lesson/ClefsLesson';
import GallopLesson from '../lesson/GallopLesson';
import GrandLesson from '../lesson/GrandLesson';
import OffLesson from '../lesson/OffLesson';
import SixthLesson from '../lesson/SixthLesson';
import TrioLesson from '../lesson/TrioLesson';
import { reset, speaksPlainly } from './helpers/lessonDriver';

const SCREENS = {
  grand: GrandLesson,
  clefs: ClefsLesson,
  sixth: SixthLesson,
  gallop: GallopLesson,
  trio: TrioLesson,
  off: OffLesson,
};
reset();
describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
