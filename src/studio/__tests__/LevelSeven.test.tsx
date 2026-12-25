import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import CircleLesson from '../lesson/CircleLesson';
import DimLesson from '../lesson/DimLesson';
import DuskLesson from '../lesson/DuskLesson';
import LeadLesson from '../lesson/LeadLesson';
import { BROKEN, DUSK, KINGS, LEADING, MERRY_TUNE, ROW, SLEEVES, TAPS } from '../lesson/minors';
import { PACE_OF_SIXES } from '../lesson/pulse';
import { PACES } from '../lesson/staff';
import SwingLesson from '../lesson/SwingLesson';
import TurnLesson from '../lesson/TurnLesson';
import { midi } from '../music';
import {
  all,
  audio,
  choose,
  chord,
  click,
  copy,
  finish,
  heading,
  heard,
  opener,
  perform,
  press,
  ready,
  reset,
  speaksPlainly,
  strum,
  up,
} from './helpers/lessonDriver';

const SCREENS = {
  lead: LeadLesson,
  dim: DimLesson,
  turn: TurnLesson,
  dusk: DuskLesson,
  swing: SwingLesson,
  circle: CircleLesson,
};
const open = opener(SCREENS);
reset();
const choices = () => all('.ft-choices button').map((x) => x.textContent);
const pads = () => all('.ft-pads button').map((x) => x.textContent);
/** Beats of three go a little faster. */
const THREES = PACES[0] * PACE_OF_SIXES;
/** The last notes that sounded at one moment. */
const together = () => {
  const chord = audio.phrases.filter((p) => p.length > 1).at(-1)!;
  expect(new Set(chord.map((n) => n.at)).size).toBe(1);
  return chord.map((n) => midi(n.note));
};

describe('The minor scale', () => {
  it('is climbed by counting, from A to A', async () => {
    open('lead', 'climb');
    expect(heading()).toBe('Go up a whole step');
    expect(copy()).toBe('Starting on A.');
    await press(60);
    expect(heading()).toMatch(/^✗/);
    await press(59, 60, 62, 64, 65, 67, 69);
    expect(heading()).toBe('✓A minor scale');
    expect(copy()).toBe('The notes of C major, from A.');
    expect(ready()).toBe(true);
  });
  it('is told from the harmonic one by ear, and the note is not named before the answer', async () => {
    open('lead', 'ear');
    await click('Listen');
    expect(heard()).toEqual(up([4, 5, 7, 9]));
    expect(all('.ft-score .ft-head')).toHaveLength(0);
    await finish();
    await click('Harmonic');
    expect(heading()).toBe('✗No, natural');
  });
  it('is read with its G sharp, and played in time in an old carol', async () => {
    open('lead', 'play');
    await press(...up(LEADING));
    expect(heading()).toBe('✓You played in A minor');
    await click(/Next/);
    await perform('Start', MERRY_TUNE, PACES[0]);
    expect(copy()).toBe('God Rest Ye Merry, Gentlemen');
    expect(ready()).toBe(true);
  });
});

describe('Three kinds of chord', () => {
  it('minor turns diminished with its top note', async () => {
    open('dim', 'lower');
    expect(heading()).toBe('Lower the top note');
    expect(copy()).toBe('From A, a half step down.');
    await press(68);
    expect(heading()).toBe('✓D diminished');
    expect(together()).toEqual([62, 65, 68]);
    await click('Another chord');
    await press(70);
    await click('Another chord');
    await press(73);
    expect(ready()).toBe(true);
  });
  it('are read and told by ear', async () => {
    open('dim', 'look');
    expect(choices()).toEqual(['Major', 'Minor', 'Diminished']);
    await choose(0);
    expect(heading()).toBe('✓Yes, major');
    cleanup();
    open('dim', 'ear');
    await click('Listen');
    expect(heard()).toEqual([62, 65, 68]);
  });
  it('the tense one goes home from both sides', async () => {
    open('dim', 'home');
    expect(heading()).toBe('Now play C and E');
    expect(copy()).toBe('B → C, F → E: a half step each.');
    await press(60, 64);
    expect(heading()).toBe('✓Home: C major');
    expect(together()).toEqual([60, 64, 67]);
  });
});

describe('Chords turned over', () => {
  it('by an octave, from either end', async () => {
    open('turn', 'flip');
    expect(heading()).toBe('Raise the bottom note');
    await press(72);
    expect(heading()).toBe('✓E at the bottom');
    expect(copy()).toBe('First inversion.');
    await click('Another chord');
    expect(heading()).toBe('Lower the top note');
    await press(60);
    expect(copy()).toBe('Second inversion.');
  });
  it('are heard from the lowest note up, and the lowest is asked for', async () => {
    open('turn', 'ear');
    await click('Listen');
    // One after another, then together.
    expect(heard()).toEqual([60, 64, 67, 60, 64, 67]);
    await finish();
    await choose(0);
    expect(heading()).toMatch(/^✓Yes, /);
  });
  it('are played note by note, and then in time', async () => {
    open('turn', 'play');
    await press(...up(BROKEN.notes));
    expect(heading()).toBe('✓Your hand hardly moved');
    await click(/Next/);
    await perform('Start', BROKEN, PACES[0]);
    expect(ready()).toBe(true);
  });
});

describe('Home in minor', () => {
  it('has a darker chord by ear, not named before the answer', async () => {
    open('dusk', 'five');
    expect(all('.ft-chart span').map((x) => x.textContent)).toEqual(['Am', '?', 'Am']);
    await click('Listen');
    await finish();
    await click('E');
    expect(heading()).toBe('✓Yes, E');
  });
  it('has the same three chords on the guitar, in A minor too', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('dusk', 'press');
    expect(pads()).toEqual(['Am', 'Dm', 'E']);
    await chord(1, 4, 1, 5, 1, 4, 5, 1);
    expect(heading()).toBe('✓There and back, in minor');
  });
  it('goes under a song in three', async () => {
    open('dusk', 'time');
    await strum('Start', DUSK, PACES[0]);
    expect(ready()).toBe(true);
    await click(/Next/);
    await strum('Start', KINGS, PACES[0]);
    expect(copy()).toBe('We Three Kings');
    expect(ready()).toBe(true);
  });
});

describe('Beats of three', () => {
  it('are told by ear and by the time signature', async () => {
    open('swing', 'sign');
    expect(choices()).toEqual(['6/8', '9/8', '12/8']);
    await choose(1);
    expect(heading()).toBe('✓Yes, 9 eighth notes');
    cleanup();
    open('swing', 'ear');
    expect(heading()).toBe('Listen to the beat');
    await click('Listen');
    await finish();
    expect(heading()).toBe('How many parts in a beat?');
  });
  it.each([0, 1, 2])('are tapped, rhythm %i', async (i) => {
    open('swing', 'tap');
    for (const [k, tune] of TAPS.slice(0, i + 1).entries())
      await perform(k ? 'Another rhythm' : 'Start', tune, THREES);
    expect(heading()).toBe('✓' + ['6/8!', '9/8!', '12/8!'][i]);
  });
  it('carry a whole song, line by line', async () => {
    open('swing', 'row');
    await perform('Start', ROW[0], THREES);
    expect(ready()).toBe(false);
    await perform('The second line', ROW[1], THREES);
    expect(heading()).toBe('✓The whole song!');
    expect(ready()).toBe(true);
  });
});

describe('The circle of fifths', () => {
  const circle = (look: string) => all(`.ft-circle [data-look="${look}"]`).map((x) => x.textContent);
  it('is walked round, a sharp more at each step', async () => {
    open('circle', 'round');
    expect(heading()).toBe('Go up a 5th from C');
    expect(circle('on')).toEqual(['C']);
    await press(67);
    expect(circle('on')).toEqual(['G']);
    await press(74, 69);
    expect(heading()).toBe('✓One more ♯ each time');
    expect(copy()).toBe('G: 1♯ · D: 2♯ · A: 3♯');
  });
  it('and back, a flat more at each step', async () => {
    open('circle', 'back');
    await press(65, 58, 63);
    expect(copy()).toBe('F: 1♭ · B♭: 2♭ · E♭: 3♭');
    expect(ready()).toBe(true);
  });
  it('names keys by their signs, and the minor that goes with each', async () => {
    open('circle', 'key');
    expect(choices()).toEqual(['G', 'D', 'A']);
    await choose(1);
    expect(heading()).toBe('✓Yes, D major');
    cleanup();
    open('circle', 'minor');
    expect(heading()).toBe('Which minor goes with G?');
    expect(choices()).toEqual(['Am', 'Em', 'Bm']);
    await choose(1);
    expect(heading()).toBe('✓Yes, E minor');
  });
  it('ends with a tune 400 years old', async () => {
    open('circle', 'line');
    await press(...up(SLEEVES.notes));
    expect(heading()).toBe('✓A tune 400 years old');
    expect(copy()).toBe('Greensleeves');
  });
});

it('in Portuguese the notes, the keys and the chords have their names', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('circle', 'key');
  expect(choices()).toEqual(['Sol', 'Ré', 'Lá']);
  cleanup();
  open('dusk', 'press');
  expect(pads()).toEqual(['LámAm', 'RémDm', 'MiE']);
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
