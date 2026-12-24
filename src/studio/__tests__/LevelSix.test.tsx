import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import ChangeLesson from '../lesson/ChangeLesson';
import { ALL_THREE, FIRST_CHANGE, MARCH, PARTY, SONG, STEADY, THERE_AND_BACK } from '../lesson/chords';
import HomeLesson from '../lesson/HomeLesson';
import MoodLesson from '../lesson/MoodLesson';
import SongLesson from '../lesson/SongLesson';
import { PACES } from '../lesson/staff';
import TriadLesson from '../lesson/TriadLesson';
import UnderLesson from '../lesson/UnderLesson';
import { midi, mod } from '../music';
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
  triad: TriadLesson,
  mood: MoodLesson,
  home: HomeLesson,
  change: ChangeLesson,
  under: UnderLesson,
  song: SongLesson,
};
const open = opener(SCREENS);
reset();
const chart = () => all('.ft-chart span').map((x) => x.textContent);
const boxes = () => all('.ft-chart span').map((x) => x.dataset.look);
const pads = () => all('.ft-pads button').map((x) => x.textContent);
/** The last notes that sounded at one moment. */
const together = () => {
  const chord = audio.phrases.filter((p) => p.length > 1).at(-1)!;
  expect(new Set(chord.map((n) => n.at)).size).toBe(1);
  return chord.map((n) => midi(n.note));
};
const staff = () => screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label')!;

describe('Three at once', () => {
  it('is built from any of its notes, says what was wrong, and then sounds as one', async () => {
    open('triad', 'stack');
    expect(heading()).toBe('Play C, E and G');
    await press(62);
    expect(heading()).toBe('✗Play C, E and G');
    expect(copy()).toBe('That was D.');
    await press(67, 67, 60);
    expect(ready()).toBe(false);
    await press(64);
    expect(heading()).toBe('✓The C chord');
    expect(copy()).toBe('C · E · G');
    // All three at the same moment, over the last one played.
    expect(together()).toEqual([60, 64, 67]);
    await click('Another chord');
    expect(heading()).toBe('Now a chord from F');
    await press(65, 69, 72);
    await click('Another chord');
    await press(67, 71, 74);
    expect(ready()).toBe(true);
  });
  it('shows the note that is missing after three misses, and not before', async () => {
    open('triad', 'stack');
    await press(60, 62, 65);
    expect(all('[data-target]')).toHaveLength(0);
    await press(69);
    expect(all('[data-target]')).toHaveLength(1);
    expect(all('[data-target]')[0].dataset.midi).toBe('64');
  });
  it('is read on the staff, all three notes said', async () => {
    open('triad', 'look');
    expect(staff()).toContain(' + ');
    expect(all('.ft-score ellipse')).toHaveLength(3);
    await click('C');
    expect(heading()).toBe('✗No, this is F');
  });
  it('is counted by ear, and never shown before the answer', async () => {
    open('triad', 'ear');
    await click('Listen');
    expect(heard()).toHaveLength(3);
    expect(all('.ft-score ellipse')).toHaveLength(0);
    await finish();
    await choose(2);
    expect(heading()).toBe('✓Yes, three notes');
    expect(all('.ft-score ellipse')).toHaveLength(3);
  });
  it('is one press from then on', async () => {
    open('triad', 'press');
    expect(chart()).toEqual(['C', 'F', 'C', 'F', 'C']);
    await chord(4);
    expect(heading()).toBe('✗Press C');
    expect(copy()).toBe('That was F.');
    expect(all('.ft-pads [data-verdict="wrong"]').map((x) => x.textContent)).toEqual(['F']);
    await chord(...FIRST_CHANGE);
    expect(boxes()).toEqual(['have', 'have', 'have', 'have', 'on']);
    expect(heading()).toBe('✓You changed chords');
    expect(ready()).toBe(true);
  });
});

describe('Bright or dark', () => {
  it('turns on the middle note', async () => {
    open('mood', 'turn');
    expect(heading()).toBe('Lower the middle note');
    expect(copy()).toBe('From E, a half step down.');
    await press(63);
    expect(heading()).toBe('✓C minor');
    expect(together()).toEqual([60, 63, 67]);
    expect(staff()).toMatch(/flat/);
    await click('Another chord');
    expect(copy()).toBe('From F, a half step up.');
    await press(66);
    expect(heading()).toBe('✓D major');
    await click('Another chord');
    await press(70);
    expect(heading()).toBe('✓G minor');
    expect(ready()).toBe(true);
  });
  it('is told by ear', async () => {
    open('mood', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 63, 67]);
    await finish();
    await click('Major');
    expect(heading()).toBe('✗No, minor');
  });
  it('is written with a small m', async () => {
    open('mood', 'press');
    expect(chart()).toEqual(['C', 'Am', 'F', 'C']);
    await chord(1, 6, 4, 1);
    expect(heading()).toBe('✓One dark, two bright');
  });
});

describe('The way home', () => {
  it('is heard, with a word for each chord', async () => {
    open('home', 'hear');
    await click('Listen');
    expect(heading()).toBe('Hear the music come home');
    const { on } = audio;
    const { act } = await import('@testing-library/react');
    const said = [];
    for (let i = 0; i < audio.phrases.at(-1)!.length; i += 3) {
      await act(async () => on!.onNotePlay(i));
      said.push([heading(), copy()]);
    }
    expect(said).toEqual([
      ['Home', 'C'],
      ['Out for a walk', 'F'],
      ['It wants to go home', 'G'],
      ['Home again', 'C'],
    ]);
    await finish();
    expect(heading()).toBe('G leads back to C');
    expect(ready()).toBe(true);
  });
  it('is asked for by ear, and its chords are not named before the answer', async () => {
    open('home', 'end');
    expect(chart()).toEqual(['C', '?', '?', '?']);
    await click('Listen');
    await finish();
    await click('Home');
    expect(heading()).toBe('✓Yes, home');
    expect(chart()).toEqual(['C', 'F', 'G', 'C']);
  });
  it('is played on the guitar in its own key', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('home', 'press');
    expect(pads()).toEqual(['G', 'C', 'D']);
    await chord(...THERE_AND_BACK);
    expect(heading()).toBe('✓There and back');
    // One stroke across six strings.
    const at = audio.phrases.at(-1)!.map((n) => n.at);
    expect(at).toHaveLength(6);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(new Set(at).size).toBe(6);
  });
});

describe('Change in time', () => {
  it('is right when each chord is pressed on its beat', async () => {
    open('change', 'one');
    expect(all('.ft-scroll [data-call]').map((x) => x.textContent)).toEqual(['▶Start']);
    await strum('Start', STEADY, PACES[0]);
    expect(boxes()).toEqual(['right', 'right', 'right', 'right']);
    expect(heading()).toBe('✓Right on the beat');
    expect(ready()).toBe(true);
  });
  it('when too many are missed, says which, and goes slower the next time', async () => {
    open('change', 'three');
    await strum('Start', ALL_THREE, PACES[0], (i) => i % 2 === 1);
    expect(heading()).toBe('✗Nearly. Once more');
    expect(boxes().filter((x) => x === 'wrong')).toHaveLength(4);
    expect(ready()).toBe(false);
    await strum('Again, slower', ALL_THREE, PACES[1]);
    expect(heading()).toBe('✓All three, in time');
  });
  it('another chord on the beat does not count', async () => {
    open('change', 'three');
    await strum('Start', { ...ALL_THREE, chords: ALL_THREE.chords.map((p) => (p === 1 ? 4 : 1)) }, PACES[0]);
    expect(heading()).toBe('✗Nearly. Once more');
  });
  it('a press without the beat sounds, and nothing more', async () => {
    open('change', 'one');
    const before = audio.phrases.length;
    await chord(1);
    expect(audio.phrases).toHaveLength(before + 1);
    expect(heading()).toBe('Press C on every 1');
  });
});

describe('Chords for a tune', () => {
  it('fits where it has the notes: each chord says its own', async () => {
    open('under', 'match');
    expect(all('.ft-choices button').map((x) => x.textContent)).toEqual(['CC E G', 'FF A C', 'GG B D']);
    await choose(1);
    expect(heading()).toBe('✓Yes, F');
    // The answer is heard: the chord under the two notes.
    expect(new Set(heard().map(mod))).toEqual(new Set([5, 9, 0]));
  });
  it('fits or clashes, by ear', async () => {
    open('under', 'ear');
    await click('Listen');
    await finish();
    await click('It clashes');
    expect(heading()).toBe('✗No, it fits');
  });
  it('goes under a tune in three, which begins before the first bar', async () => {
    open('under', 'party');
    await strum('Start', PARTY, PACES[0]);
    expect(heading()).toBe('✓What a party!');
    const sung = audio.phrases.find((p) => p.length > 20)!.filter((n) => n.duration > 0.1);
    expect(sung.length).toBeGreaterThanOrEqual(PARTY.tune!.notes.length);
  });
});

describe('A whole song', () => {
  it('goes on a bar with each right chord', async () => {
    open('song', 'slow');
    expect(chart()).toHaveLength(8);
    await chord(1);
    // The chord, and the first three notes over it.
    expect(audio.phrases.at(-1)!.filter((n) => n.volume)).toHaveLength(6);
    await chord(...MARCH.chords.slice(1));
    expect(heading()).toBe('✓Those are its chords');
    expect(copy()).toBe('When the Saints Go Marching In');
    expect(ready()).toBe(true);
  });
  it('is played in time, two rows of chords at a time', async () => {
    open('song', 'chords');
    await strum('Start', MARCH, PACES[0]);
    expect(heading()).toBe('✓You played the song');
  });
  it('is read, and then played with a band', async () => {
    open('song', 'line');
    const notes = SONG.notes.filter((n) => n !== null);
    await press(...up(notes));
    expect(heading()).toBe('✓That is the tune');
    await click(/Next/);
    expect(heading()).toBe('Play it with the band');
    await perform('Start', SONG, PACES[0]);
    expect(heading()).toBe('✓You can play a song');
    expect(copy()).toBe('When the Saints Go Marching In');
    expect(ready()).toBe(true);
  });
});

it('in Portuguese the chords have their names, and the letters songbooks use', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('mood', 'press');
  expect(pads()).toEqual(['DóC', 'FáF', 'LámAm']);
  expect(chart()).toEqual(['Dó', 'Lám', 'Fá', 'Dó']);
  // A key says the name written on it, and then the letter.
  expect(document.querySelector('.ft-board [data-midi="60"]')!.getAttribute('aria-label')).toBe('Dó · C4');
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
