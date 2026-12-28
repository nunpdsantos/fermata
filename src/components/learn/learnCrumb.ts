import '../../i18n/learnWords/index.ts';
import { studio } from '../../studio/session.ts';

/** What the theory lessons' first page is called in the way back to it: "Theory" beside Studio's course, "Learn" in Classic. */
export const LEARN_CRUMB = studio ? 'learnWords.library.crumb' : 'nav.learn';
