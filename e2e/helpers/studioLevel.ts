import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import {
  main,
  next,
  visit,
  walk,
  type Moment,
  type Opts,
  type Step,
  type Timed,
  type Visit,
} from './studioLessons';

/** What each screen asks to be played, by lesson and step; src/studio/__tests__/browserTunes.test.ts writes it and holds it to the lessons. */
const TUNES = JSON.parse(readFileSync(new URL('./studioTunes.json', import.meta.url), 'utf8')) as Record<
  string,
  readonly Timed[]
>;
/** What two hands press, on each instrument, by lesson and step: the beat, then the keys; the same test writes it. */
export type Way = 'piano' | 'guitar';
const DUETS = JSON.parse(readFileSync(new URL('./studioDuets.json', import.meta.url), 'utf8')) as Record<
  Way,
  Record<string, readonly Moment[]>
> & { slow: Record<Way, Record<'piece' | 'whole' | 'song', number>> };
export const SLOW = DUETS.slow;
export const both = (way: Way, step: string) => {
  if (!DUETS[way][step]) throw new Error(`studioDuets.json has no ${step} for the ${way}`);
  return DUETS[way][step];
};
export const hands = (way: Way, step: string): Step => ['hands', both(way, step)];
export const duet = (way: Way, step: string, slow = 1): Step => ['duet', both(way, step), slow];
const at = (step: string) => {
  if (!TUNES[step]) throw new Error(`studioTunes.json has no ${step}`);
  return TUNES[step];
};
const played = (step: string) => at(step).map(({ notes }) => notes.filter((n) => n !== null));
/** Everything is played to its end on the first; the others are for how it looks. */
export const SIZES: readonly Opts[] = [
  { lang: 'en' },
  { lang: 'pt', how: 'guitar' },
  { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 },
  { lang: 'en', w: 1440, h: 900, how: 'night' },
];
export const EAR: Step = ['quiz', { ear: true }];
export const COLUMN: Step = ['quiz', { columns: true }];
export const read = (step: string): Step => ['read', played(step)[0]];
export const time = (step: string, paces?: readonly number[]): Step => ['tunes', at(step), paces];
export const stack = (step: string): Step => ['stack', ...played(step)];
export const hunt = (step: string): Step => ['hunt', played(step)[0]];
export const pads = (step: string): Step => ['pads', played(step)[0]];
export const strum = (step: string): Step => ['strum', played(step)[0]];
/** The name of a step that asks other notes of the guitar. */
export const onWay = (way: Way, step: string) => (way === 'guitar' ? `${step}, guitar` : step);
/** Chords to be heard one after another. */
export const LISTEN: Step = [
  'do',
  async ({ page }: Visit) => {
    await main(page).click();
    await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 25_000 });
  },
];
type Steps = readonly Step[] | ((way: Way) => readonly Step[]);
/** `lows`: where C is in a lesson that is read in another clef: on the piano, and on the guitar. */
export function level(lessons: Record<string, Steps>, lows: Record<string, readonly [number, number]> = {}) {
  for (const lesson of Object.keys(lessons))
    for (const [i, size] of SIZES.entries()) {
      const { lang, w = 390, h = 664, how } = size;
      test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({
        browser,
      }) => {
        test.setTimeout(300_000);
        const v = await visit(browser, '/?try=' + lesson, size);
        const steps = lessons[lesson];
        await walk(
          { ...v, low: lows[lesson]?.[how === 'guitar' ? 1 : 0] ?? v.low },
          typeof steps === 'function' ? steps(how === 'guitar' ? 'guitar' : 'piano') : steps,
          i > 0,
        );
        expect(v.errors).toEqual([]);
        await v.context.close();
      });
    }
}
