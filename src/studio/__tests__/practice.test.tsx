import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openHome, openPractice, useFront } from '../front/front';
import { LEVELS } from '../front/course';
import Skill from '../front/Skill';
import { gaps, line, names, pairs, seeded, taps, tunes, values } from '../practice/make';
import EarPractice from '../practice/EarPractice';
import ReadPractice from '../practice/ReadPractice';
import RhythmPractice from '../practice/RhythmPractice';
import Review from '../practice/Review';
import SingPractice from '../practice/SingPractice';
import {
  PRACTICES,
  READY,
  SKILLS,
  STEPS,
  stepsIn,
  type EarStep,
  type Grade,
  type PracticeId,
  type ReadStep,
  type RhythmStep,
  type SingStep,
} from '../practice/skills';
import { useStudio } from '../session';
import {
  all,
  choose,
  click,
  column,
  finish,
  heading,
  looks,
  perform,
  press,
  ready,
  reset,
} from './helpers/lessonDriver';

const LANGUAGES = ['en', 'pt', 'es'] as const;
const SKIP = { en: 'Skip this', pt: 'Passar à frente', es: 'Saltar esto' };
/** What is drawn at random is drawn from this. */
const SEED = 0.5;
const open = (id: PracticeId) => {
  const [skill, step] = id.split('.');
  act(() => openPractice(id));
  return render(
    {
      read: <ReadPractice step={step as ReadStep} />,
      rhythm: <RhythmPractice step={step as RhythmStep} />,
      ear: <EarPractice step={step as EarStep} />,
      sing: <SingPractice step={step as SingStep} />,
      review: <Review grade={Number(step) as Grade} />,
    }[skill]!,
  );
};
const steps = () => useFront.getState().steps;
const screenNow = () => document.querySelector<HTMLElement>('.ft-lesson')!.dataset.step;

reset();
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
  useStudio.setState({ path: 'learn', tools: false, map: false });
  useFront.setState({
    steps: {},
    passed: [],
    level: 0,
    last: null,
    skill: null,
    practice: null,
    filled: null,
    played: true,
    past: true,
    tune: false,
  });
});

describe('the steps of a skill', () => {
  it.each(READY)(
    'are those of grade %s, the next one on the button and every one a tap away',
    async (grade) => {
      for (const skill of SKILLS) {
        const list = stepsIn(skill, grade);
        useFront.setState({
          skill: skill.id,
          steps: { [list[0].id]: 1 },
          practice: null,
          level: LEVELS.findIndex((l) => l.grade === grade),
        });
        const { unmount } = render(<Skill />);
        expect(all('.ft-steps button')).toHaveLength(list.length);
        expect(screen.getByText(`1 / ${list.length}`)).toBeTruthy();
        expect(all('.ft-steps [data-done]')).toHaveLength(1);
        expect(all('.ft-steps button')[0].getAttribute('aria-label')).toMatch(/, done$/);
        expect(all('.ft-steps button')[1].getAttribute('aria-label')).toBe(`${heading()}, you are here`);
        await click('Start');
        expect(useFront.getState().practice).toBe(list[1].id);
        await act(async () => all('.ft-steps button').at(-1)!.click());
        expect(useFront.getState().practice).toBe(list.at(-1)!.id);
        unmount();
      }
    },
  );
  it('once all are done, offers the one practised least', () => {
    const often = Object.fromEntries(STEPS.map((s) => [s.id, 3]));
    useFront.setState({ skill: 'rhythm', steps: { ...often, 'rhythm.dot': 1 } });
    render(<Skill />);
    expect(heading()).toBe('Dotted quarter note');
    expect(screen.getByRole('button', { name: 'Practise again' })).toBeTruthy();
  });
  it('names its notes as the learner does', () => {
    useAppStore.setState({ solfege: true } as never);
    useFront.setState({ skill: 'read' });
    render(<Skill />);
    expect(heading()).toMatch(/^From \S+ to \S+$/);
    expect(heading()).not.toMatch(/[{}]/);
  });
});

describe.each(LANGUAGES)('in %s', (lang) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });
  it.each(PRACTICES.map((s) => s.id))(
    '%s: every screen says one thing to do; gone past, it is not done',
    async (id) => {
      open(id);
      const dots = all('.ft-dots i').length;
      expect(dots).toBeGreaterThanOrEqual(3);
      const seen = new Set<string>();
      for (let i = 0; i < dots; i++) {
        const at = `${id} ${screenNow()}`;
        seen.add(screenNow()!);
        expect(heading()!.length, at).toBeGreaterThan(3);
        expect(heading()!.length, heading()!).toBeLessThan(28);
        expect(all('.ft-scroll [data-call]').length, at).toBeGreaterThan(0);
        expect(ready(), at).toBe(false);
        expect(all('.ft-foot button').at(-1)!.textContent, at).toBe(SKIP[lang]);
        for (const o of all('.ft-choices button'))
          expect(o.getAttribute('aria-label') ?? o.textContent, at).toBeTruthy();
        await click(SKIP[lang]);
      }
      expect(seen.size).toBe(dots);
      // Gone past, it is not done, and home does not offer it again at once.
      expect(useFront.getState()).toMatchObject({ practice: null, steps: {}, filled: null, passed: [id] });
    },
  );
});

describe('practising', () => {
  it('a rhythm step: every question answered, every rhythm tapped, and the step has been done', async () => {
    const step = 'dot';
    open(`rhythm.${step}`);
    const rnd = seeded(SEED * 2 ** 32);
    const made = [values(step, rnd), gaps(step, rnd), pairs(step, rnd), taps(step, rnd)] as const;
    await click('Listen');
    await finish();
    expect(heading()).toBe('A dot adds half');
    await click('Next');
    for (const [i, v] of made[0].entries()) {
      if (i) await click('Another one');
      await choose(v.options.indexOf(v.right));
      expect(heading()).toMatch(/^✓Yes, /);
      await finish();
    }
    await click('Next');
    for (const [i, g] of made[1].entries()) {
      if (i) await click('Another bar');
      // The first one wrong: the way on is there all the same.
      const right = g.options.findIndex((c) => c.join() === g.cells[g.gap].join());
      await choose(i ? right : (right + 1) % g.options.length);
      expect(heading()).toMatch(i ? /^✓/ : /^✗No, /);
      expect(all('.ft-score text').some((x) => x.textContent === '?')).toBe(false);
      await finish();
    }
    await click('Next');
    await click('Listen');
    await finish();
    for (const [i, p] of made[2].entries()) {
      if (i) {
        await click('Another one');
        await finish();
      }
      await choose(p.right);
      expect(heading()).toBe('✓Yes, that one');
      await finish();
    }
    await click('Next');
    expect(steps()).toEqual({});
    for (const [i, t] of made[3].entries()) {
      await perform(i ? 'Another rhythm' : 'Start', t, 60 / 72);
      expect(looks().filter(Boolean)).toEqual(t.notes.filter((n) => n !== null).map(() => 'right'));
    }
    expect(steps()).toEqual({ 'rhythm.dot': 1 });
    expect(useFront.getState().filled).toBe('rhythm.dot');
    // Once more is not another time through.
    await perform('Again', made[3][2], 60 / 72);
    expect(steps()).toEqual({ 'rhythm.dot': 1 });
    await click('Done');
    expect(useFront.getState().practice).toBeNull();
  });
  it('a reading step: named, found, read and played in time', async () => {
    const step = 'five';
    open(`read.${step}`);
    const rnd = seeded(SEED * 2 ** 32);
    const [say, find] = [names(step, rnd, 6, true), names(step, rnd, 4, false)];
    const { ways } = await import('../practice/make');
    ways(rnd);
    const lines = [line(step, rnd), line(step, rnd, 1)];
    const played = tunes(step, rnd, 2);
    for (const [i, x] of say.entries()) {
      if (i) await click(/^Another/);
      await choose(x.from.indexOf(x.note));
      expect(heading()).toMatch(/^✓/);
      await finish();
    }
    await click('Next');
    for (const [i, x] of find.entries()) {
      if (i) await click(/^Another/);
      await column(x.from.indexOf(x.note));
      expect(heading()).toMatch(/^✓/);
      await finish();
    }
    await click('Next');
    await press(...lines[0].notes.map((n) => 60 + n!));
    expect(heading()).toBe('✓You read all eight');
    await click('Next');
    for (const [i, t] of played.entries()) {
      await perform(i ? 'Another tune' : 'Start', t, 1);
      expect(heading()).toMatch(/^✓/);
    }
    expect(steps()).toEqual({ 'read.five': 1 });
  });
  it('"Home" leaves it, from any screen, for home', async () => {
    useFront.setState({ skill: 'read' });
    open('read.bass');
    act(() => openHome());
    expect(useFront.getState()).toMatchObject({ practice: null, skill: null, tune: false });
    cleanup();
  });
});
