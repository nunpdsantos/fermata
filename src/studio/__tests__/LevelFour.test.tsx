import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import BlackLesson from '../lesson/BlackLesson';
import HalfLesson from '../lesson/HalfLesson';
import MinorLesson from '../lesson/MinorLesson';
import MoreLesson from '../lesson/MoreLesson';
import ScaleLesson from '../lesson/ScaleLesson';
import {
  BLACK,
  CHANGED,
  DARK,
  darker,
  HOMES,
  JACQUES,
  JOY_IN_C,
  JOY_IN_F,
  MAJOR,
  MOODS,
  MOON,
  MORE,
  NEXT,
  RAG,
  SIGNED,
  STAR,
} from '../lesson/scales';
import SignLesson from '../lesson/SignLesson';
import { PACES } from '../lesson/staff';
import {
  all,
  choose,
  click,
  column,
  copy,
  finish,
  heading,
  heard,
  looks,
  opener,
  perform,
  press,
  ready,
  reset,
  speaksPlainly,
  up,
} from './helpers/lessonDriver';

const SCREENS = {
  more: MoreLesson,
  half: HalfLesson,
  black: BlackLesson,
  scale: ScaleLesson,
  minor: MinorLesson,
  sign: SignLesson,
};
const open = opener(SCREENS);
reset();
const names = () => all('.ft-score .ft-head text').map((x) => x.textContent);
const staff = () => screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label');

describe('Three more notes', () => {
  it('are met one at a time, on the staff and on the instrument', async () => {
    open('more', 'meet');
    expect(heading()).toBe('This is A. Play it');
    await press(71);
    expect(heading()).toBe('✗This is A. Play it');
    expect(copy()).toBe('That was B.');
    await press(...up(MORE));
    expect(heading()).toBe('✓Now you have eight');
    expect(names()).toEqual(['A', 'B', 'C']);
    expect(ready()).toBe(true);
    await click('Hear them');
    expect(heard()).toEqual(up(MORE));
  });
  it('make a tune with the five', async () => {
    open('more', 'song');
    await perform('Start', STAR, PACES[0]);
    expect(heading()).toBe('✓You read it in time');
  });
});

describe('Half and whole steps', () => {
  it('the next key, black or white, is a half step; the note to start from may be heard again', async () => {
    open('half', 'next');
    expect(heading()).toBe('Go up 1 key from C');
    await press(60);
    expect(heading()).toBe('Go up 1 key from C');
    await press(62);
    expect(heading()).toBe('✗Go up 1 key from C');
    for (const n of NEXT) await press(60 + n + 1);
    expect(heading()).toBe('✓That is a half step');
    expect(ready()).toBe(true);
  });
  it('is asked in frets on the guitar', () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('half', 'over');
    expect(heading()).toBe('Go up 2 frets from C');
  });
  it('shows the second note only when it is named', async () => {
    open('half', 'ear');
    await click('Listen');
    await finish();
    expect(names()).toEqual(['E']);
    await click('Half');
    expect(heading()).toBe('✓Yes, a half step');
    expect(names()).toEqual(['E', 'F']);
  });
});

describe('Sharps and flats', () => {
  it('are the keys in between, each written with its sign', async () => {
    open('black', 'meet');
    expect(heading()).toBe('This is F♯. Play it');
    await press(66);
    expect(heading()).toBe('✓This is B♭. Play it'.slice(1));
    await press(...up(BLACK.slice(1)));
    expect(names()).toEqual(['F♯', 'B♭', 'C♯', 'E♭']);
    expect(staff()).toMatch(
      /sharp in space 1 \(F♯\).*flat on line 3 \(B♭\).*sharp on a ledger.*flat on line 1 \(E♭\)/,
    );
  });
  it('are read, a natural among them, and what is played wrongly is named as it is written', async () => {
    open('black', 'play');
    expect(staff()).toContain('sharp in space 1, natural in space 1');
    await press(70);
    expect(copy()).toBe('That was B♭.');
    expect(document.querySelector('.ft-board [data-midi="70"]')!.getAttribute('aria-label')).toBe('B♭4');
    await press(...up(SIGNED));
    expect(heading()).toBe('✓You can read them all');
  });
  it('one key has two names, and ragtime uses the sharp', async () => {
    open('black', 'rag');
    expect(copy()).toBe('D♯ and E♭ are the same key.');
    expect(staff()).toContain('sharp in the space just below the staff');
    await press(...up(RAG.notes));
    expect(heading()).toBe('✓That is ragtime');
    expect(copy()).toBe('The Entertainer, Scott Joplin');
  });
});

describe('The major scale', () => {
  it('is climbed step by step, and written as it goes', async () => {
    open('scale', 'climb');
    expect(heading()).toBe('Go up a whole step');
    // The key passed on the way is counted, not marked wrong.
    await press(61);
    expect(heading()).toBe('Go up a whole step');
    expect(screen.getByText('That is 1. Keep going.')).toBeTruthy();
    await press(62, 64);
    expect(heading()).toBe('Go up a half step');
    await press(...up(MAJOR.slice(3)));
    expect(heading()).toBe('✓A major scale');
    expect(names()).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C']);
  });
  it('needs a flat from F: the pattern finds it', async () => {
    open('scale', 'other');
    await press(...up(MAJOR.slice(1).map((n) => n + 5)));
    expect(heading()).toBe('✓The same climb');
    expect(copy()).toBe('From F it needs a flat: B♭.');
    expect(names()).toEqual(['F', 'G', 'A', 'B♭', 'C', 'D', 'E', 'F']);
    expect(all('.ft-board [data-midi]').map((k) => +k.dataset.midi!)).toEqual(
      expect.arrayContaining([65, 70, 77]),
    );
  });
  it('comes home, or stops on the way', async () => {
    open('scale', 'home');
    await click('Listen');
    expect(heard()).toEqual(up(HOMES[0].notes));
    await finish();
    expect(names()).toEqual([]);
    await click('Home');
    expect(heading()).toBe('✗No, not yet');
  });
});

describe('Major and minor', () => {
  it('both are heard before going on, and one note is another', async () => {
    open('minor', 'two');
    await click('Major');
    expect(heard()).toEqual(up(JACQUES.notes));
    await finish();
    expect(ready()).toBe(false);
    await click('Minor');
    expect(heard()).toEqual(up(darker(JACQUES).notes));
    expect(copy()).toBe('With E♭.');
    expect(names()).toEqual(['E♭', 'E♭', 'E♭', 'E♭']);
    expect(staff()!.match(/flat on line 1 \(E♭\)/g)).toHaveLength(4);
    await finish();
    expect(heading()).toBe('One note changed');
    expect(ready()).toBe(true);
  });
  it('is told by ear', async () => {
    open('minor', 'hear');
    await click('Listen');
    await finish();
    await choose(MOODS[0].minor ? 1 : 0);
    expect(heading()).toBe('✓Yes, minor');
    expect(names()).toContain('E♭');
  });
  it('is played, alone and with the beat', async () => {
    open('minor', 'play');
    await press(...up(DARK));
    expect(heading()).toBe('✓You played in minor');
    expect(ready()).toBe(true);
  });
  it('a tune in minor played in major is not right', async () => {
    open('minor', 'tune');
    await perform('Start', JACQUES, PACES[0]);
    expect(heading()).toContain('✗');
    expect(looks().filter((x) => x === 'wrong').length).toBeGreaterThanOrEqual(4);
  });
});

describe('Two keys', () => {
  it('the sign at the start says it for the whole line', async () => {
    open('sign', 'see');
    expect(all('.ft-clef path').length).toBeGreaterThan(0);
    await click('♭ each time');
    const each = heard();
    expect(staff()!.match(/flat/g)).toHaveLength(2);
    await finish();
    await click('♭ once');
    expect(heard()).toEqual(each);
    expect(staff()).toContain('key signature: 1 flat');
    expect(staff()!.match(/, flat|\. flat/g)).toBeNull();
    await finish();
    expect(copy()).toBe('♭ at the start: every B is B♭.');
  });
  it('says which note it changes', async () => {
    open('sign', 'changed');
    await column(CHANGED[0].right);
    expect(heading()).toBe('✓Yes, B♭');
    expect(names()).toEqual(['A', 'B♭', 'G']);
  });
  it('is read: the note looks white and is black', async () => {
    open('sign', 'moon');
    expect(copy()).toBe('Every F is F♯.');
    await press(...up(MOON.notes.slice(0, 8)), 65);
    expect(copy()).toBe('That was F.');
    await press(...up(MOON.notes.slice(8)));
    expect(heading()).toBe('✓You read a key signature');
  });
  it('one tune, two keys', async () => {
    open('sign', 'two');
    await perform('Start', JOY_IN_C, PACES[0]);
    expect(heading()).toBe('✓In C, in time');
    expect(ready()).toBe(false);
    await perform('Now in F', JOY_IN_F, PACES[0]);
    expect(heading()).toBe('✓One tune, two keys');
    expect(ready()).toBe(true);
  });
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
