import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import CountLesson from '../lesson/CountLesson';
import FifthLesson from '../lesson/FifthLesson';
import GuessLesson from '../lesson/GuessLesson';
import {
  ALL,
  AULD,
  BIRTHDAY,
  between,
  COUNTS,
  CUCKOOS,
  FIND_IT,
  JUMPS,
  JUMPY,
  MAJORS,
  MINORS,
  STARLIGHT,
  WIDE,
} from '../lesson/intervals';
import ThirdLesson from '../lesson/ThirdLesson';
import WideLesson from '../lesson/WideLesson';
import WorkLesson from '../lesson/WorkLesson';
import {
  all,
  choose,
  click,
  copy,
  finish,
  heading,
  heard,
  opener,
  press,
  ready,
  reset,
  speaksPlainly,
  up,
} from './helpers/lessonDriver';

const SCREENS = {
  count: CountLesson,
  third: ThirdLesson,
  fifth: FifthLesson,
  wide: WideLesson,
  guess: GuessLesson,
  work: WorkLesson,
};
const open = opener(SCREENS);
reset();
const names = () => all('.ft-score .ft-head text').map((x) => x.textContent);
const staff = () => screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label');

describe('How far apart', () => {
  it('is counted key by key, both ends included', async () => {
    open('count', 'count');
    expect(heading()).toBe('Play every note, C to E');
    await press(60, 64);
    expect(heading()).toBe('✗Play every note, C to E');
    expect(copy()).toBe('That was E.');
    await press(62, 64);
    expect(heading()).toBe('✓C to E: a third');
    expect(names()).toEqual(['1', '2', '3']);
    expect(ready()).toBe(false);
    for (const pair of COUNTS.slice(1)) {
      await click('Two more');
      await press(...up(between(pair)));
    }
    expect(heading()).toBe('✓D to G: a fourth');
    expect(ready()).toBe(true);
  });
  it('is seen, and named when the answer is in', async () => {
    open('count', 'look');
    expect(names()).toEqual([]);
    await click('2nd');
    expect(heading()).toBe('✗No, this is a third');
    expect(names()).toEqual(['C', 'E']);
  });
  it('is played, up and down', async () => {
    open('count', 'play');
    expect(heading()).toBe('Go up a 3rd from C');
    await press(64, 67);
    expect(heading()).toBe('Go down a 3rd from A');
    await press(...up(JUMPS.slice(2).map(([, to]) => to)));
    expect(heading()).toBe('✓You can count them');
    expect(ready()).toBe(true);
  });
});

describe('Two kinds of third', () => {
  it('are found by counting half steps: major has four', async () => {
    open('third', 'major');
    expect(heading()).toBe('Go up 4 half steps from C');
    await press(...up(MAJORS.map(([, to]) => to)));
    expect(heading()).toBe('✓That is a major third');
  });
  it('minor has three, and from C it is a flat', async () => {
    open('third', 'minor');
    await press(64);
    expect(copy()).toBe('That was E.');
    await press(63);
    expect(document.querySelector('.ft-board [data-midi="63"]')!.getAttribute('aria-label')).toBe('E♭4');
    await press(...up(MINORS.slice(1).map(([, to]) => to)));
    expect(heading()).toBe('✓That is a minor third');
  });
  it('are told by ear, and the second note shown after', async () => {
    open('third', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 64]);
    await finish();
    expect(names()).toEqual(['C']);
    await click('Minor');
    expect(heading()).toBe('✗No, major');
    expect(names()).toEqual(['C', 'E']);
  });
  it('are both in the cuckoo', async () => {
    open('third', 'cuckoo');
    await press(...up(CUCKOOS));
    expect(copy()).toBe('E–C: major. G–E: minor.');
  });
});

describe('Fourths and fifths', () => {
  it('begin two tunes', async () => {
    open('fifth', 'two');
    await click('4th');
    expect(heard()).toEqual(up(AULD.notes));
    expect(copy()).toBe('Auld Lang Syne: C–F.');
    expect(new Set(names())).toEqual(new Set(['C', 'F']));
    await finish();
    expect(ready()).toBe(false);
    await click('5th');
    expect(heard()).toEqual(up(STARLIGHT.notes));
    await finish();
    expect(copy()).toBe('4th: C–F · 5th: C–G');
    expect(ready()).toBe(true);
  });
});

describe('Wide jumps', () => {
  it('are heard in a tune and then made', async () => {
    open('wide', 'hear');
    await click('Listen');
    expect(heard()).toEqual(up(JUMPY.notes));
    await finish();
    expect(heading()).toBe('Each jump is a sixth');
  });
  it('an octave is asked for by its name', async () => {
    open('wide', 'play');
    expect(heading()).toBe('Go up a 6th from C');
    await press(69);
    // A seventh is asked about at the end: it is played first.
    expect(heading()).toBe('Go up a 7th from C');
    await press(71);
    expect(heading()).toBe('Go up an octave from C');
    await press(...up(WIDE.slice(2).map(([, to]) => to)));
    expect(ready()).toBe(true);
  });
});

describe('By ear alone', () => {
  it('names what fell', async () => {
    open('guess', 'down');
    await click('Listen');
    expect(heard()).toEqual([67, 65]);
    await finish();
    await choose(0);
    expect(heading()).toBe('✓Yes, a second');
  });
  it('finds the second note, with the way to go, then the jump, then the note itself', async () => {
    open('guess', 'find');
    await click('Listen');
    await finish();
    await press(60, 69);
    expect(heading()).toBe('↓Go lower');
    await press(69);
    expect(heading()).toBe('✗Go up a 3rd from C');
    expect(all('[data-target]')).toHaveLength(0);
    await press(69);
    expect(all('[data-target]')).toHaveLength(1);
    await press(64);
    expect(copy()).toBe('C–E: a third.');
    for (const pair of FIND_IT.slice(1)) {
      await click('The next one');
      await press(...up(pair));
    }
    expect(heading()).toBe('✓All four, by ear');
    expect(ready()).toBe(true);
  });
});

describe('Work out a tune', () => {
  it('is written down as it is found, and never before', async () => {
    open('work', 'one');
    expect(staff()).toBe('Staff: treble clef. key signature: 1 flat. ?, ?, ?, ?, ?, ?');
    await click('Listen');
    expect(heard()).toEqual(up(BIRTHDAY[0].notes));
    await press(60, 60);
    expect(staff()!.match(/\?/g)).toHaveLength(4);
    await press(62, 60, 64, 64);
    expect(heading()).toBe('✗Go up a 4th from C');
    await press(65, 64);
    expect(copy()).toBe('The jump is a fourth.');
    expect(staff()).not.toContain('?');
    expect(ready()).toBe(true);
  });
  it('says so when the note stays the same', async () => {
    open('work', 'four');
    // Before it has been heard a key only sounds.
    await press(70);
    expect(heading()).toBe('Listen to these 6 notes');
    await click('Listen');
    await finish();
    await press(70, 69, 69);
    expect(heading()).toBe('✗The same note again');
  });
  it('is played whole at the end, on the guitar too', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('work', 'whole');
    await press(...up(ALL.notes, 48));
    expect(heading()).toBe('✓You worked it out');
    expect(copy()).toBe('Happy Birthday');
    await click('Listen');
    expect(heard()).toEqual(up(ALL.notes, 48));
  });
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
