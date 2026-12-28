import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import ClefsLesson from '../lesson/ClefsLesson';
import GallopLesson from '../lesson/GallopLesson';
import GrandLesson from '../lesson/GrandLesson';
import OffLesson from '../lesson/OffLesson';
import { joined } from '../lesson/pieces';
import * as R from '../lesson/readings';
import SixthLesson from '../lesson/SixthLesson';
import { PACES } from '../lesson/staff';
import TrioLesson from '../lesson/TrioLesson';
import {
  all,
  allRight,
  choices,
  choose,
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
  grand: GrandLesson,
  clefs: ClefsLesson,
  sixth: SixthLesson,
  gallop: GallopLesson,
  trio: TrioLesson,
  off: OffLesson,
};
const open = opener(SCREENS);
reset();

describe('Two staves', () => {
  it('has three notes to count from', async () => {
    open('grand', 'meet');
    expect([heading(), copy()]).toEqual(['This is F. Play it', 'The bass clef’s two dots hold it.']);
    await press(55);
    expect(heading()).toMatch(/^✗/);
    await press(53);
    expect(heading()).toBe('This is C. Play it');
    await press(60);
    await press(67);
    expect([heading(), ready()]).toEqual(['✓Three notes to count from', true]);
  });
  it('asks which staff it is on, and then its name', async () => {
    open('grand', 'clef');
    expect([heading(), ...choices()]).toEqual(['In which clef is it?', 'Treble', 'Bass']);
    await choose(1);
    expect(heading()).toBe('✗No, the upper staff');
    await click('Another note');
    await choose(1);
    expect(heading()).toBe('✓Bass: F');
    cleanup();
    open('grand', 'name');
    expect(choices()).toEqual(['E', 'F', 'G']);
    await choose(1);
    expect(heading()).toBe('✓Yes, F');
  });
  it('is read across, and a tune is answered an octave lower', async () => {
    open('grand', 'play');
    await press(...toPress({ notes: R.ACROSS }));
    expect(heading()).toBe('✓From one staff to the other');
    cleanup();
    open('grand', 'time');
    const tune = joined(R.ANSWERED);
    await perform('Start', { ...tune }, PACES[0]);
    expect([allRight(), ready()]).toEqual([true, true]);
  });
});

describe('The C clef', () => {
  it('points at middle C, wherever it stands', async () => {
    open('clefs', 'meet');
    await press(60, 62, 59);
    expect(heading()).toBe('✓This is the C clef');
    cleanup();
    open('clefs', 'find');
    expect(heading()).toBe('Tap C');
    await column(1);
    expect(heading()).toBe('✓Yes, where it points');
    await click('Another note');
    await column(0);
    expect(heading()).toBe('✗No, C is here');
  });
  it('is read by the viola and by a high cello', async () => {
    open('clefs', 'name');
    await choose(1);
    expect(heading()).toBe('✓Yes, D');
    cleanup();
    open('clefs', 'play');
    await press(...toPress({ notes: R.ALTO_LINE }, 48));
    expect(heading()).toBe('✓You read like a viola player');
    cleanup();
    open('clefs', 'time');
    await perform('Start', R.TENOR_STAR, PACES[0], { low: 48 });
    expect([allRight(), copy()]).toEqual([true, 'A cello reads its high notes so.']);
  });
});

describe('Sixths', () => {
  it('are thirds turned over', async () => {
    open('sixth', 'turn');
    expect([heading(), copy()]).toEqual(['Play C above E', 'C–E: a major third.']);
    await press(60);
    expect(heading()).toMatch(/^✗/);
    await press(72);
    expect([heading(), copy()]).toEqual(['✓A minor sixth', 'It was a major third, turned over.']);
    await click('Another third');
    await press(76);
    expect(heading()).toBe('✓A major sixth');
    await click('Another third');
    await press(77);
    expect(ready()).toBe(true);
  });
  it('are told by ear and by sight', async () => {
    open('sixth', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 69]);
    await finish();
    await choose(1);
    expect(heading()).toBe('✓Yes, major 6th');
    cleanup();
    open('sixth', 'look');
    expect(copy()).toBe('No ♯ or ♭: E–F and B–C inside, minor.');
    await choose(0);
    expect(heading()).toBe('✗No, major 6th');
  });
  it('begin a song from Scotland', async () => {
    open('sixth', 'play');
    await press(...toPress({ ...joined(R.BONNIE.slice(0, 2)), ties: R.tiesOf(R.BONNIE.slice(0, 2)) }));
    expect(heading()).toBe('✓My Bonnie, over the ocean');
    cleanup();
    open('sixth', 'time');
    await perform('Start', { ...joined(R.BONNIE), ties: R.tiesOf(R.BONNIE), bar: 3, up: 1 }, PACES[0]);
    expect([allRight(), copy()]).toEqual([true, 'My Bonnie']);
  });
});

describe('Four to a beat', () => {
  it('is heard beside one and two, and leaning beside even', async () => {
    open('gallop', 'hear');
    await click('Listen');
    await finish();
    expect([heading(), ready()]).toEqual(['Four sixteenth notes: one beat', true]);
    cleanup();
    open('gallop', 'lean');
    for (const name of [/^Even/, /^Leaning/]) {
      await click(name);
      await finish();
    }
    expect(heading()).toBe('The dot makes it gallop');
  });
  it('is told by ear, and a hidden beat is found', async () => {
    open('gallop', 'ear');
    await click('Listen');
    await finish();
    await choose(R.GALLOPS[0].right);
    expect([heading()!.slice(0, 1), choices().length]).toEqual(['✓', 2]);
    cleanup();
    open('gallop', 'gap');
    await click('Listen');
    await finish();
    expect([heading(), choices().length]).toEqual(['What is hidden?', 3]);
    await choose(0);
    expect(heading()).toMatch(/^✗/);
    await click('Another one');
    await finish();
    await choose(2);
    expect(heading()).toMatch(/^✓/);
  });
  it('is tapped, late ones told, and makes Susanna gallop', async () => {
    open('gallop', 'tap');
    await perform('Start', R.QUICK_TAPS[0], PACES[0], { wrong: (i) => i === 2 });
    expect(allRight()).toBe(false);
    cleanup();
    open('gallop', 'tap');
    await perform('Start', R.QUICK_TAPS[0], PACES[0]);
    expect(allRight()).toBe(true);
    cleanup();
    open('gallop', 'play');
    await press(...toPress(joined(R.SUSANNA)));
    expect(copy()).toBe('Now with its gallop.');
    cleanup();
    open('gallop', 'time');
    await perform('Start', { ...joined(R.SUSANNA), ...R.SUSANNA_BAR }, PACES[0]);
    expect([allRight(), copy()]).toEqual([true, 'The whole song is in Songs.']);
  });
});

describe('Three to a beat', () => {
  it('is heard between two and four', async () => {
    open('trio', 'hear');
    for (const name of [/^Two/, /^Three/, /^Four/]) {
      expect(ready()).toBe(false);
      await click(name);
      await finish();
    }
    expect([heading(), copy(), ready()]).toEqual(['Three in the time of two', 'That is a triplet.', true]);
  });
  it('is told by ear, and found where it is hidden', async () => {
    open('trio', 'ear');
    await click('Listen');
    await finish();
    await choose(1 - R.TRIPLETS[0].right);
    expect(heading()).toMatch(/^✗/);
    cleanup();
    open('trio', 'gap');
    await click('Listen');
    await finish();
    await choose(1);
    expect(heading()).toMatch(/^✓/);
  });
  it('is tapped, and played by moonlight over Beethoven’s bass', async () => {
    open('trio', 'tap');
    await perform('Start', R.THREE_TAPS[0], PACES[0]);
    expect(allRight()).toBe(true);
    cleanup();
    open('trio', 'time');
    await perform('Start', joined(R.MOONLIGHT), R.MOON_PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓The moon is out']);
    expect(sounded()).toEqual(expect.arrayContaining([40, 52, 38, 50]));
  });
});

describe('Off the beat', () => {
  it('is heard, told by ear, and seen', async () => {
    open('off', 'hear');
    for (const name of [/^On the beat/, /^Off the beat/]) {
      await click(name);
      await finish();
    }
    expect(heading()).toBe('That is syncopation');
    cleanup();
    open('off', 'ear');
    await click('Listen');
    await finish();
    expect(heading()).toBe('On the beat or off it?');
    await choose(1);
    expect(heading()).toBe('✓Yes, off the beat');
    cleanup();
    open('off', 'look');
    expect(heading()).toBe('Does a note begin on 2?');
    await choose(1);
    expect(heading()).toBe('✓Right, one goes on over it');
    await click('Another bar');
    await choose(1);
    expect(heading()).toBe('✗No, one does begin there');
  });
  it('is tapped, a tied note left alone, and played as Joplin does, with the left hand', async () => {
    open('off', 'tap', 0);
    await perform('Start', R.OFF_TAPS[0], PACES[0]);
    expect(allRight()).toBe(true);
    cleanup();
    open('off', 'play');
    await press(...toPress(R.RAGTIME_TUNE));
    expect(heading()).toBe('✓Hear how it pulls');
    cleanup();
    open('off', 'time');
    await perform('Start', R.RAGTIME_TUNE, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓That is ragtime!']);
    expect(sounded()).toEqual(expect.arrayContaining(R.STRIDE.flat()));
  });
});

it('in Portuguese the notes and the clefs have their names', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('clefs', 'find');
  expect(heading()).toBe('Carrega no Dó');
  cleanup();
  open('sixth', 'turn');
  expect([heading(), copy()]).toEqual(['Toca o Dó acima do Mi', 'Dó–Mi: uma terceira maior.']);
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
  expect(all('.ft-board').length).toBe(1);
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
