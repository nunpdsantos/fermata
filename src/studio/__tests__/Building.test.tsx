import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import AwayLesson from '../lesson/AwayLesson';
import { SLEIGH } from '../lesson/accompany';
import * as B from '../lesson/building';
import ColoursLesson from '../lesson/ColoursLesson';
import FormLesson from '../lesson/FormLesson';
import OddLesson from '../lesson/OddLesson';
import SecondaryLesson from '../lesson/SecondaryLesson';
import SoftLesson from '../lesson/SoftLesson';
import { PACES } from '../lesson/staff';
import { mod } from '../music';
import {
  all,
  allRight,
  audio,
  choices,
  choose,
  chord,
  click,
  column,
  copy,
  finish,
  heading,
  heard,
  opener,
  perform,
  press,
  ready,
  reset,
  sounded,
  speaksPlainly,
  toPress,
} from './helpers/lessonDriver';

const SCREENS = {
  soft: SoftLesson,
  away: AwayLesson,
  secondary: SecondaryLesson,
  odd: OddLesson,
  colours: ColoursLesson,
  form: FormLesson,
};
const open = opener(SCREENS);
reset();

describe('Two softer sevenths', () => {
  it('are a chord with one more note on top', async () => {
    open('soft', 'add');
    expect(heading()).toBe('Add B on top');
    await press(70);
    expect(heading()).toMatch(/^✗/);
    await press(71);
    expect([heading(), copy()]).toEqual(['✓Cmaj7', 'A major chord with a major 7th.']);
    await click('Another chord');
    await press(60 + B.ADDED[1].root + B.SEVENTH[B.ADDED[1].kind][3]);
    expect(heading()).toMatch(/^✓/);
  });
  it('are told from the dominant, by sight and by ear', async () => {
    open('soft', 'look');
    expect(choices()).toEqual(['Cmaj74+3+4', 'Cm73+4+3', 'C74+3+3']);
    await choose(0);
    expect(heading()).toBe('✓Yes, Cmaj7');
    cleanup();
    open('soft', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 64, 67, 71]);
    await finish();
    await choose(2);
    expect(heading()).toBe('✗No, major 7th');
  });
  it('rock under Satie’s melody', async () => {
    open('soft', 'play');
    await press(...toPress(B.SATIE));
    expect([heading(), copy()]).toEqual(['✓Now with its two chords', 'Fmaj7, Cmaj7.']);
    cleanup();
    open('soft', 'time');
    await perform('Start', B.SATIE, B.SATIE_PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓Two chords, and it floats']);
  });
});

describe('Changing key', () => {
  it('is heard, told by ear, and by the note that is new', async () => {
    open('away', 'hear');
    for (const name of [/^First line/, /^Third line/]) {
      await click(name);
      await finish();
    }
    expect([heading(), copy()]).toEqual(['The third line changes key', 'The new note is the clue: F♯.']);
    cleanup();
    open('away', 'ear');
    await click('Listen');
    await finish();
    expect([heading(), ...choices()]).toEqual(['Does it change key?', 'Same key', 'New key']);
    await choose(B.GOINGS[0].to ? 1 : 0);
    expect(heading()).toMatch(/^✓/);
    cleanup();
    open('away', 'tap');
    expect(all('.ft-column')).toHaveLength(4);
    await column(B.stranger(B.LEAVING[0]) - 3);
    expect(heading()).toMatch(/^✓Yes, (F♯|B♭)$/);
  });
  it('and where it ends up is told by that note', async () => {
    open('away', 'key');
    expect([heading(), ...choices()]).toEqual(['Where does it end up?', 'F', 'C', 'G']);
    await choose(B.HOMES.indexOf(B.GOINGS[2].to));
    expect(heading()).toMatch(/^✓Yes, . major$/);
  });
  it('is played, away and back', async () => {
    open('away', 'read');
    await press(...toPress(B.HALLS[2]));
    expect(heading()).toBe('✓And you are in G major');
    cleanup();
    open('away', 'time');
    await perform('Start', B.HALLS_TUNE, B.HALLS_PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓There and back again']);
  });
});

describe('The fifth of the fifth', () => {
  it('is built, and goes where it points', async () => {
    open('secondary', 'raise');
    expect([heading(), copy()]).toEqual(['Now play F♯', 'D–F–A, but major.']);
    await press(65);
    expect(heading()).toMatch(/^✗/);
    await press(66);
    expect([heading(), copy()]).toEqual(['✓D major', 'F♯ is not in the key of C.']);
    await click('The next step');
    await press(72);
    expect(heading()).toBe('✓D7');
    await click('The next step');
    await press(67, 71);
    expect([heading(), ready()]).toEqual(['✓G major', true]);
  });
  it('is told by ear among four chords', async () => {
    open('secondary', 'ear');
    await click('Listen');
    expect(heard().map(mod)).toContain(6);
    await finish();
    expect(choices()).toEqual(['D7', 'F', 'Am']);
    await choose(0);
    expect(heading()).toBe('✓Yes, D7');
    await click('Another one');
    await finish();
    await choose(0);
    expect(heading()).toBe('✗No, F');
  });
  it('falls by fifths to home, and is in a song everyone knows', async () => {
    open('secondary', 'line');
    await chord(...B.FALLING.chords);
    expect(heading()).toBe('✓Three fifths, down to home');
    cleanup();
    open('secondary', 'hand');
    expect(copy()).toBe('C · F · D7 · G7 · C. Two notes of each.');
    await press(...toPress(SLEIGH.once.piano.tune, 48));
    expect(heading()).toBe('✓Four chords, one hand');
    cleanup();
    open('secondary', 'song');
    await perform('Start', SLEIGH.whole.piano.tune, PACES[0], { low: 48 });
    expect([heading(), copy()]).toEqual(['✓You played the whole refrain', 'Jingle Bells']);
  });
});

describe('Five and seven', () => {
  it('are heard, counted, and read from their signature', async () => {
    open('odd', 'hear');
    for (const name of [/^Four/, /^Five/, /^Seven/]) {
      await click(name);
      await finish();
    }
    expect(heading()).toBe('Bars of five, and of seven');
    cleanup();
    open('odd', 'ear');
    await click('Listen');
    await finish();
    expect(choices()).toEqual(['4', '5']);
    await choose(1);
    expect(heading()).toBe('✓Yes, 5 beats');
    cleanup();
    open('odd', 'sign');
    expect(choices()).toEqual(B.SIGNED_AS);
    await choose(B.SIGNED_AS.indexOf('5/4'));
    expect(heading()).toBe('✓Yes, 5/4');
  });
  it('are tapped and played', async () => {
    open('odd', 'tap');
    await perform('Start', B.ODD_TAPS[0], PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓3 + 2']);
    cleanup();
    open('odd', 'play');
    await press(...toPress(B.LIMPING_TUNE));
    expect(heading()).toBe('✓Two, then three: it limps');
    cleanup();
    open('odd', 'time');
    await perform('Start', B.LIMPING_TUNE, PACES[0]);
    expect(allRight()).toBe(true);
    await perform('Another piece', B.PROMENADE, PACES[0]);
    expect([allRight(), heading(), ready()]).toEqual([true, '✓Five, then six: a walk', true]);
  });
});

describe('Two more modes', () => {
  it('one is brighter than major, one darker than minor', async () => {
    open('colours', 'lydian');
    await click(/^Major/);
    expect(heard()).toContain(70);
    await finish();
    await click(/^Lydian/);
    expect(heard()).toContain(71);
    await finish();
    expect(heading()).toBe('Lydian: brighter than major');
    cleanup();
    open('colours', 'phrygian');
    await click(/^Minor/);
    await finish();
    await click(/^Phrygian/);
    await finish();
    expect([heading(), copy()]).toEqual(['Phrygian: darker than minor', 'The white keys, from E.']);
  });
  it('are told by where they end, and by ear', async () => {
    open('colours', 'look');
    expect(choices()).toEqual(['DorianD', 'PhrygianE', 'LydianF', 'MixolydianG']);
    await choose(2);
    expect(heading()).toBe('✓Yes, Lydian');
    cleanup();
    open('colours', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 62, 64, 66, 67, 69, 71, 72]);
    await finish();
    expect(choices()).toHaveLength(3);
    await choose(B.COLOURS.indexOf('phrygian'));
    expect(heading()).toBe('✗No, Lydian');
  });
  it('each has its tune', async () => {
    open('colours', 'read');
    await press(...toPress(B.FLOATING_TUNE));
    expect(heading()).toBe('✓Films love this sound');
    cleanup();
    open('colours', 'time');
    await perform('Start', B.BURNING, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓And flamenco loves this one']);
  });
});

describe('The shape of a piece', () => {
  it('is heard: one, another, and the first again', async () => {
    open('form', 'hear');
    const names = all('.ft-choices button, .ft-ways button').map((x) => x.textContent!);
    expect(names).toHaveLength(3);
    cleanup();
    open('form', 'ear');
    await click('Listen');
    await finish();
    expect([heading(), ...choices()]).toEqual(['Same or different?', 'Same', 'Different']);
    await choose(1);
    expect(heading()).toBe('✓Yes, it is a new one');
    await click('Two more');
    await finish();
    await choose(1);
    expect(heading()).toBe('✗No, it came back');
  });
  it('is spelt in letters, by ear', async () => {
    open('form', 'letter');
    await click('Listen');
    const { length } = audio.phrases.at(-1)!;
    expect(length).toBe(B.SHAPES[0].lines.flatMap((l) => l.notes).length);
    await finish();
    expect([heading(), ...choices()]).toEqual(['Which letter is hidden?', 'A', 'B']);
    await choose(0);
    expect(heading()).toBe('✓Yes, A B A');
  });
  it('and a whole song is most of it one line', async () => {
    open('form', 'read');
    await press(...toPress(B.JOY_SHAPE[2]));
    expect(heading()).toBe('✓That was the B');
    cleanup();
    open('form', 'time');
    await perform('Start', B.SUSANNA_WHOLE, PACES[0]);
    expect([allRight(), heading(), copy()]).toEqual([true, '✓A A B A, all of it', 'Oh! Susanna']);
    expect(sounded().length).toBeGreaterThan(0);
  });
});

it('in Portuguese the notes, the chords and the keys have their names', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('soft', 'add');
  expect(heading()).toBe('Junta o Si por cima');
  await press(71);
  expect(heading()).toBe('✓Dómaj7');
  cleanup();
  open('colours', 'look');
  expect(choices()).toEqual(['DóricoRé', 'FrígioMi', 'LídioFá', 'MixolídioSol']);
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
