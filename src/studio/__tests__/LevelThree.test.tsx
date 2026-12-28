import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import CopyLesson from '../lesson/CopyLesson';
import DanceLesson from '../lesson/DanceLesson';
import DotLesson from '../lesson/DotLesson';
import EighthLesson from '../lesson/EighthLesson';
import {
  BUNS,
  CUCKOO,
  DANCE,
  EASY,
  FILL_REST,
  HARD,
  HOLES,
  JOY,
  QUICK,
  THREES,
  WALTZ,
} from '../lesson/keeping';
import { starts } from '../lesson/pulse';
import RestLesson from '../lesson/RestLesson';
import { PACES, turn, type Sound, type Tune } from '../lesson/staff';
import ThreeLesson from '../lesson/ThreeLesson';
import {
  all,
  audio,
  choose,
  click,
  finish,
  heading,
  heard,
  looks,
  next,
  opener,
  perform,
  press,
  ready,
  reset,
  speaksPlainly,
  up,
} from './helpers/lessonDriver';

const SCREENS = {
  eighth: EighthLesson,
  rest: RestLesson,
  three: ThreeLesson,
  dot: DotLesson,
  copy: CopyLesson,
  dance: DanceLesson,
};
const open = opener(SCREENS);
reset();
const sounded = (tune: Tune<Sound>) => tune.notes.filter((n) => n !== null);
const staff = () => screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label');

describe('Two to a beat', () => {
  it('is heard over its beat, counted, and then named', async () => {
    open('eighth', 'hear');
    expect(all('.ft-head text').map((x) => x.textContent)).toEqual(['1', '2', '3', '&', '4', '&']);
    await click('Listen');
    // The tune, four ticks under it and the end.
    expect(heard().filter((n) => n === 64)).toHaveLength(6);
    expect(ready()).toBe(false);
    await finish();
    expect(heading()).toBe('Two share one beat');
    expect(ready()).toBe(true);
  });
  it('by ear: nothing on the page gives it away, and the bar is written once answered', async () => {
    open('eighth', 'ear');
    expect(staff()).toContain('?');
    await click('Listen');
    await finish();
    await choose(QUICK[0].right);
    expect(heading()).toBe('✓Yes, that one');
    expect(looks()).toHaveLength(QUICK[0].from[QUICK[0].right].notes.length);
    expect(all('.ft-choices button').map((x) => x.getAttribute('aria-label'))).toEqual([
      'Rhythm 1: quarter note, quarter note, quarter note, quarter note',
      'Rhythm 2: eighth note, eighth note, quarter note, quarter note, quarter note',
    ]);
  });
  it('is tapped, then played, to the end of the tune', async () => {
    open('eighth', 'tap');
    await perform('Start', BUNS, PACES[0]);
    expect(heading()).toBe('✓You tapped it in time');
    expect(looks()).toEqual(BUNS.notes.map(() => 'right'));
  });
});

describe('Silences', () => {
  it('a bar is filled by the rest that makes four', async () => {
    open('rest', 'sign');
    await click('Half rest, 2 beats');
    expect(heading()).toBe('✗No, count to four');
    expect(all('.ft-choices button').map((x) => x.hasAttribute('data-answer'))).toEqual([true, false, false]);
    // Three notes are heard, and the rest is not.
    const notes = audio.phrases.at(-1)!.filter((n) => n.volume! > 0.7);
    expect(notes).toHaveLength(FILL_REST[0].bar.length - 1);
  });
  it('are left empty: a rest is never wrong unless something is played in it', async () => {
    open('rest', 'tap');
    await perform('Start', HOLES, PACES[0]);
    expect(heading()).toBe('✓You tapped it in time');
    expect(looks()).toEqual(HOLES.notes.map((n) => (n === null ? undefined : 'right')));
    await perform('Again', { ...HOLES, notes: HOLES.notes.map((n) => n ?? 4) }, PACES[0]);
    expect(heading()).toBe('✗Nearly. Once more');
    expect(looks()).toEqual(HOLES.notes.map((n) => (n === null ? 'wrong' : 'right')));
  });
});

describe('Counting in three', () => {
  it('by ear: the time signature is written only once it is answered', async () => {
    open('three', 'ear');
    expect(all('.ft-figure')).toHaveLength(0);
    await click('Listen');
    await finish();
    expect(all('.ft-figure')).toHaveLength(0);
    expect(staff()).not.toMatch(/\/4/);
    await click(`${THREES[0]} beats`);
    expect(heading()).toBe('✓Yes, in three');
    expect(all('.ft-figure')).toHaveLength(2);
  });
  it('counts three before the start, and three to a bar', async () => {
    open('three', 'play');
    await perform('Start', WALTZ, PACES[0]);
    expect(heading()).toBe('✓You read it in time');
    const first = audio.phrases[0].filter((n) => n.volume);
    expect(first[3].at).toBeCloseTo(3 * PACES[0]);
    expect(ready()).toBe(true);
  });
});

describe('The dot', () => {
  it('says how long a note is in beats', async () => {
    open('dot', 'how');
    await click('1½ beats');
    expect(heading()).toBe('✗No, 3 beats');
    // Whoever hears the page is told the figure, not the answer.
    expect(staff()).toBe('Staff: treble clef. on line 1 · dotted half note');
  });
  it('gives "Ode to Joy" its own rhythm', async () => {
    open('dot', 'play');
    await perform('Start', JOY, PACES[0]);
    expect(heading()).toBe('✓You read it in time');
    expect(looks()).toEqual(JOY.notes.map(() => 'right'));
  });
});

describe('Copy the rhythm', () => {
  it('sounds first, out of sight, is tapped back, and is then seen', async () => {
    open('copy', 'one');
    const [first, second] = EASY.map((_, i) => turn(EASY, 0, i));
    expect(all('.ft-head')).toHaveLength(0);
    await perform('Start', first, PACES[0], { lead: 4 });
    expect(heading()).toBe('✓Just like it');
    expect(looks()).toEqual(first.notes.map(() => 'right'));
    // One bar of it, and then only the beat.
    const model = audio.phrases[0].filter((n) => n.volume! > 0.7);
    expect(model.map((n) => n.at / PACES[0])).toEqual(starts(first.beats).map((b) => expect.closeTo(b)));
    expect(ready()).toBe(false);
    await perform('Another one', second, PACES[0], { lead: 4 });
    expect(heading()).toBe('✓Just like it');
  });
  it('a miss is tried again, slower, and is the same one', async () => {
    open('copy', 'two');
    await perform('Start', HARD[0], PACES[0], { lead: 4, wrong: () => true });
    // Not one tap: nothing was nearly right.
    expect(heading()).toBe('✗Nothing yet. Once more');
    await perform('Again, slower', HARD[0], PACES[1], { lead: 4, wrong: (i) => !i });
    expect(heading()).toBe('✗Nearly. Once more');
    expect(screen.getByText('1 missing.')).toBeTruthy();
    await perform('Again, slower', HARD[0], PACES[2], { lead: 4 });
    expect(heading()).toBe('✓Just like it');
  });
  it('is finished when all four are done, and begins with another the next time', async () => {
    open('copy', 'one');
    for (const [i, t] of EASY.entries()) await perform(i ? 'Another one' : 'Start', t, PACES[0], { lead: 4 });
    expect(ready()).toBe(true);
  });
});

describe('A little dance', () => {
  it('is read past its rests, a line at a time', async () => {
    open('dance', 'one');
    const notes = sounded(CUCKOO[0]);
    expect(screen.getByText(new RegExp(`0 / ${notes.length}`), { selector: '.ft-overline' })).toBeTruthy();
    await press(...up(notes.slice(0, 2)));
    // Past the rest, on to the next note.
    expect(looks().slice(0, 4)).toEqual(['have', 'have', 'have', 'next']);
    expect(next()).toBe(1);
    await press(...up(notes.slice(2)));
    expect(heading()).toBe('✓A cuckoo calls');
    await click('Hear it');
    expect(audio.phrases.at(-1)!.filter((n) => n.volume === 0)).toHaveLength(2);
  });
  it('has a band under it, and is judged as before', async () => {
    open('dance', 'dance');
    await perform('Start', DANCE, PACES[0]);
    expect(heading()).toBe('✓You kept the dance going');
    expect(audio.phrases[0].map((n) => n.at)).toEqual(
      [...audio.phrases[0].map((n) => n.at)].sort((a, b) => a - b),
    );
    expect(ready()).toBe(true);
  });
  it('is the same an octave lower on the guitar', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('dance', 'three');
    await press(...up(sounded(CUCKOO[2]), 48));
    expect(heading()).toBe('✓You have all of it');
  });
});

describe.each(['en', 'pt', 'es'])('every screen in %s', (lang) => speaksPlainly(SCREENS, lang));
