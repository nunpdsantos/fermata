/** Every file beside the pages that a page may ask for, as the build writes them: the stylesheet, public/ and the drawings of the first bars. */
import { DRAWN, notationSrc } from '../coursePages';
import { STYLESHEET } from '../render';

const publicFiles = Object.keys(import.meta.glob('../../../public/**/*', { query: '?url', import: 'default', eager: true })).map((f) => f.replace('../../../public', ''));

export const PAGE_COUNT = 438;
export const servedFiles = (): string[] => ['/', STYLESHEET, ...publicFiles, ...[...DRAWN.keys()].map(notationSrc)];
