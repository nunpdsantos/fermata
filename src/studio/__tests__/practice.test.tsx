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
import BuildPractice from '../practice/BuildPractice';
import HandPractice from '../practice/HandPractice';
import {
  PRACTICES,
  READY,
  SKILLS,
  STEPS,
  coreIn,
  stepsIn,
  type BuildStep,
  type AnswerStep,
  type EarStep,
  type HandStep,
  type Grade,
  type PracticeId,
  type ReadStep,
  type RhythmStep,
  type SingStep,
} from '../practice/skills';
import { useStudio } from '../session';
import {
  all,
  asksOneThing,
  choose,
  click,
  column,
  copy,
  finish,
  heading,
  looks,
  perform,
  press,
  ready,
  reset,
} from './helpers/lessonDriver';

const LANGUAGES = ['en', 'pt', 'es'] as const;
const SKIP = { en: /^(Next|Done)/, pt: /^(Seguinte|Concluir)/, es: /^(Siguiente|Terminar)/ };
/** What is drawn at random is drawn from this. */
const SEED = 0.5;
const open = (id: PracticeId) => {
  const [skill, step] = id.split('.');
  act(() => openPractice(id));
  return render(
    {
      read: <ReadPractice step={step as ReadStep} />,
      rhythm: <RhythmPractice step={step as RhythmStep} />,
      ear: <EarPractice step={step as EarStep | AnswerStep} />,
      sing: <SingPractice step={step as SingStep} />,
      build: <BuildPractice step={step as BuildStep} />,
      hand: <HandPractice step={step as HandStep} />,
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
    left: {},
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
        // What is extra is a tap away too, but does not count and is never next.
        const core = coreIn(skill, grade);
        const at = list.indexOf(core[1]);
        useFront.setState({
          skill: skill.id,
          steps: { [core[0].id]: 1 },
          practice: null,
          level: LEVELS.findIndex((l) => l.grade === grade),
        });
        const { unmount } = render(<Skill />);
        // Under the ear's last steps, the older lesson that asks about every kind of 7th chord.
        const more = skill.id === 'ear' && grade === 5 ? 1 : 0;
        expect(all('.ft-steps button')).toHaveLength(list.length + more);
        expect(screen.getByText(`1 / ${core.length}`)).toBeTruthy();
        expect(all('.ft-steps [data-done]')).toHaveLength(1);
        expect(all('.ft-steps button')[list.indexOf(core[0])].getAttribute('aria-label')).toMatch(/, done$/);
        expect(all('.ft-steps button')[at].getAttribute('aria-label')).toBe(`${heading()}, you are here`);
        await click('Start');
        expect(useFront.getState().practice).toBe(core[1].id);
        expect(all('.ft-steps small')).toHaveLength(list.length - core.length + more);
        await act(async () => all('.ft-steps button')[list.length - 1].click());
        expect(useFront.getState().practice).toBe(list.at(-1)!.id);
        if (more) {
          await click(/^All the 7th chords/);
          expect(useAppStore.getState()).toMatchObject({
            view: 'learn',
            pendingLearnTarget: { moduleId: 'l9u31m5' },
          });
        }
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
        asksOneThing(at);
        expect(all('.ft-scroll [data-call]').length, at).toBeGreaterThan(0);
        expect(ready(), at).toBe(false);
        expect(all('.ft-foot button').at(-1)!.textContent, at).toMatch(SKIP[lang]);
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
    // The clef first: the note it curls round, lit on the keys, and the other to count from.
    expect(heading()).toBe('This is G. Play it');
    expect(document.querySelector('.ft-board [data-target]')!.getAttribute('data-midi')).toBe('67');
    await press(67, 60);
    expect(heading()).toBe('✓Your two guides');
    await click('Next');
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
  it('"Help" lights the notes to count from, on the staff and on the instrument, for as long as it is wanted', async () => {
    const guides = () => all('.ft-score .ft-guide-name').map((x) => x.textContent);
    const board = () => all('.ft-board em').map((x) => x.textContent);
    open('read.five');
    for (let i = 0; i < 3; i++) await click(/^(Next|Done)/);
    expect(heading()).toBe('Play these 8 notes');
    const page = () =>
      all('.ft-ask, .ft-paper, .ft-stage')
        .map((x) => x.innerHTML)
        .join();
    const before = page();
    await click('Help');
    expect(heading()).toBe('Play these 8 notes');
    expect(copy()).toBe('The clef curls round G. Count from there.');
    expect(guides()).toEqual(['C', 'G']);
    expect(all('.ft-board em').map((x) => x.parentElement!.dataset.midi)).toEqual(['60', '67']);
    expect(document.querySelector('.ft-score')!.getAttribute('aria-label')).toMatch(/C: .*, G: on line 2$/);
    await click('Help');
    expect(page() === before).toBe(true);
    cleanup();
    // On the guitar every open string says its name too.
    act(() => useAppStore.setState({ instrument: 'guitar' }));
    open('read.five');
    for (let i = 0; i < 3; i++) await click(/^(Next|Done)/);
    expect(board()).toEqual([]);
    await click('Help');
    expect(board().sort()).toEqual(['A', 'B', 'C', 'D', 'E', 'E', 'G']);
    cleanup();
    act(() => useAppStore.setState({ instrument: 'piano' }));
    // The bass clef has its own.
    open('read.bass');
    await click(/^(Next|Done)/);
    await click('Help');
    expect(copy()).toBe('F is between the two dots. Count from there.');
    expect(guides().slice(0, 2)).toEqual(['C', 'F']);
  });
  it('"Help" with a rhythm shows how it is counted, the missing one too, and never the answer to what is heard', async () => {
    const names = () =>
      all('.ft-score text')
        .map((x) => x.textContent)
        .filter((x) => /\d/.test(x!));
    open('rhythm.long');
    await click(/^(Next|Done)/);
    expect(names()).toEqual([]);
    await click('Help');
    expect(copy()).toBe('Count aloud as you go.');
    expect(names()[0]).toMatch(/^1/);
    await click(/^(Next|Done)/);
    await click('Help');
    const bar = names().join(' ').replace(/[()]/g, '');
    expect(bar).toBe('1 2 3 4');
    await click(/^(Next|Done)/);
    expect(screen.queryByRole('button', { name: 'Help' })).toBeNull();
    await click(/^(Next|Done)/);
    expect(screen.getByRole('button', { name: 'Help' }).getAttribute('aria-pressed')).toBe('false');
  });
  it('a minor line says its key: the note it ends on', async () => {
    open('read.dark');
    while (screenNow() !== 'line') await click(/^(Next|Done)/);
    const { notes } = line('dark', seeded(SEED * 2 ** 32));
    expect(notes).toHaveLength(8);
    expect(copy()).toMatch(/^(A|E|D) minor$/);
    await click(/^(Next|Done)/);
    expect(copy()).toMatch(/^(A|E|D) minor$/);
  });
  it('an interval by ear shows its first note, and never what the second is called', async () => {
    open('ear.sixths');
    let seen = 0;
    for (let i = 0; i < all('.ft-dots i').length; i++) {
      if (
        all('.ft-score .ft-head').length === 1 &&
        all('.ft-score text').some((x) => x.textContent === '?')
      ) {
        // The clef's own sign and the question mark apart, one name.
        expect(all('.ft-score .ft-name').length).toBeLessThanOrEqual(1);
        seen++;
      }
      if (i < all('.ft-dots i').length - 1) await click(/^(Next|Done)/);
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('"Home" leaves it, from any screen, for home', async () => {
    useFront.setState({ skill: 'read' });
    open('read.bass');
    act(() => openHome());
    expect(useFront.getState()).toMatchObject({ practice: null, skill: null, tune: false });
    cleanup();
  });
});
