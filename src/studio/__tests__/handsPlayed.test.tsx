import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { useFront } from '../front/front';
import { linesOf, pressesOf, typed, wholeOf } from '../lesson/duet';
import { PACES } from '../lesson/staff';
import HandPractice from '../practice/HandPractice';
import { HANDS, type Way } from '../practice/hands';
import type { HandStep } from '../practice/skills';
import { useStudio } from '../session';
import { all, click, copy, heading, perform, performTwo, press, ready, reset } from './helpers/lessonDriver';

reset();
beforeEach(() => {
  useStudio.setState({ path: 'learn', tools: false, map: false });
  useFront.setState({
    steps: {},
    passed: [],
    left: {},
    practice: null,
    played: true,
    past: true,
    tune: false,
  });
});
const start = (step: HandStep, way: Way) => {
  useAppStore.setState({ instrument: way });
  useFront.setState({ practice: `hand.${step}` });
  render(<HandPractice step={step} />);
};
const tick = async (box: HTMLElement) => act(async () => void fireEvent.click(box));
const fingers = () => all('.ft-hand button');
const NAMES = {
  piano: ['1', '2', '3', '4', '5'],
  guitar: ['p', 'i', 'm', 'a'],
};
/** The finger the title asks for, by its place on the hand. */
const asked = (way: Way) => NAMES[way].indexOf(heading()!.replace(/^✗?Tap (finger|the green) /, ''));

describe.each(['piano', 'guitar'] as const)('hands on the %s', (way) => {
  it.each(Object.keys(HANDS) as HandStep[])('%s: played to its end, it is done', async (step) => {
    start(step, way);
    const screens = HANDS[step][way];
    for (const [i, it] of screens.entries()) {
      const at = `${step} ${way} ${i}`;
      expect(ready(), at).toBe(false);
      if (it.is === 'tune' || it.is === 'hear') await click(/^No (piano|guitar) here/);
      else if (it.is === 'look') for (const box of screen.getAllByRole('checkbox')) await tick(box);
      else if (it.is === 'which') for (const _ of NAMES[way]) await tick(fingers()[asked(way)]);
      else if ('right' in it) {
        const duet = wholeOf(linesOf([typed({ right: it.right, left: it.left })], way));
        const low = way === 'piano' ? 60 : 48;
        if (it.is === 'both') for (const p of pressesOf(duet, ['right', 'left'])) await press(low + p.n);
        else await performTwo('Start', duet, PACES[0] * 1.3, { low });
      } else {
        const low = way === 'piano' && it.clef !== 'bass' ? 60 : 48;
        if (it.is === 'time') await perform('Start', it, PACES[0] * (it.slow ?? 1), { low });
        else
          for (const [k, n] of it.notes.entries()) {
            if (n === null) continue;
            // The key to press says which finger, and there is only one.
            const shown = all('.ft-board [data-target] span').map((x) => x.textContent);
            expect(shown, `${at}, note ${k + 1}`).toEqual([[...(it.on ?? it.under)][k]]);
            expect(all('.ft-board [data-midi] span[data-finger]'), at).toHaveLength(1);
            await press(low + n);
          }
      }
      expect(ready(), `${at}: ${heading()}`).toBe(true);
      await click(/^(Next|Done)/);
    }
    expect(useFront.getState().steps).toEqual({ [`hand.${step}`]: 1 });
  });
});

describe('which finger is which', () => {
  it('one missed is shown, pressed, and asked again at the end', async () => {
    start('fingers', 'piano');
    const first = asked('piano');
    expect(first).not.toBe(0);
    await tick(fingers()[(first + 1) % 5]);
    expect(heading()).toBe(`✗Tap the green ${first + 1}`);
    expect(fingers()[first].dataset.answer).toBe('true');
    // Only the right one goes on.
    await tick(fingers()[(first + 2) % 5]);
    expect(heading()).toBe(`✗Tap the green ${first + 1}`);
    await tick(fingers()[first]);
    for (let i = 0; i < 4; i++) await tick(fingers()[asked('piano')]);
    expect(ready()).toBe(false);
    expect(asked('piano')).toBe(first);
    await tick(fingers()[first]);
    expect(ready()).toBe(true);
    expect(heading()).toBe('✓You know them all');
  });
});
describe('what to look at', () => {
  it('is for the learner to say, and can be taken back', async () => {
    start('sit', 'guitar');
    expect(heading()).toBe('Sit like this');
    expect(copy()).toMatch(/real guitar/);
    const boxes = screen.getAllByRole('checkbox');
    await tick(boxes[0]);
    expect(boxes[0].getAttribute('aria-checked')).toBe('true');
    await tick(boxes[0]);
    expect(boxes[0].getAttribute('aria-checked')).toBe('false');
    expect(ready()).toBe(false);
    cleanup();
  });
});
