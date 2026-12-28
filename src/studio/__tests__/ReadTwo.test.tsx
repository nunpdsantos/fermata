import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openPractice, useFront } from '../front/front';
import { momentsOf, pressesOf, wholeOf } from '../lesson/duet';
import { PACES } from '../lesson/staff';
import { seeded } from '../practice/make';
import { forTwo } from '../practice/makeTwo';
import { SLOW } from '../practice/useTwoParts';
import ReadPractice from '../practice/ReadPractice';
import { STEPS, TWO, type TwoStep } from '../practice/skills';
import {
  all,
  asksOneThing,
  click,
  heading,
  looks,
  performTwo,
  press,
  ready,
  reset,
} from './helpers/lessonDriver';

const SEED = 0.5;
reset();
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
  useFront.setState({ steps: {}, left: {}, practice: null });
});
const open = (step: TwoStep) => {
  act(() => openPractice(`read.${step}`));
  return render(<ReadPractice step={step} />);
};

describe.each(TWO.flatMap((step) => (['piano', 'guitar'] as const).map((way) => [step, way] as const)))(
  'reading for two hands: %s, %s',
  (step, way) => {
    it('two at their own pace and one with the beat, and the step is counted', async () => {
      useAppStore.setState({ instrument: way });
      const low = way === 'piano' ? 60 : 48;
      const [first, second, last] = forTwo(step, way, seeded(SEED * 2 ** 32));
      open(step);
      for (const piece of [first, second]) {
        asksOneThing(step);
        for (const { notes } of momentsOf(pressesOf(wholeOf(piece))))
          await press(...notes.map((n) => n + low));
        expect([heading(), ready()]).toEqual([
          step === 'turns' ? '✓One after the other' : '✓Both parts at once',
          true,
        ]);
        await click('Next');
      }
      asksOneThing(step + ', time');
      expect(useFront.getState().steps).toEqual({});
      await performTwo('Start', wholeOf(last), PACES[0] * SLOW[step], { low });
      expect(
        looks()
          .filter(Boolean)
          .every((x) => x === 'right'),
      ).toBe(true);
      expect(useFront.getState().steps).toEqual({ [`read.${step}`]: 1 });
    });
  },
);
it('each comes after a lesson that plays with both hands or on two staves', () => {
  expect(TWO.map((t) => STEPS.find((s) => s.id === `read.${t}`)!.after)).toEqual([
    'turns',
    'both',
    'waltz',
    'grand',
    'broken',
    'whole',
  ]);
  expect(all('.ft-lesson')).toHaveLength(0);
});
