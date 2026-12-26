import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import AugLesson from '../lesson/AugLesson';
import GroundLesson from '../lesson/GroundLesson';
import MelodicLesson from '../lesson/MelodicLesson';
import PulseLesson from '../lesson/PulseLesson';
import { FEELS, starts } from '../lesson/pulse';
import SeventhLesson from '../lesson/SeventhLesson';
import {
  BASS_A,
  BOURREE_BASS,
  BOURREE_LINE,
  CANON,
  CANON_BASS,
  ELISE_LINE,
  HABANERA,
  LINE,
  TAPS,
  THERE_AND_BACK,
} from '../lesson/sounds';
import { leadIn, PACES } from '../lesson/staff';
import TonesLesson from '../lesson/TonesLesson';
import { midi } from '../music';
import {
  all,
  audio,
  choose,
  click,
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
  melodic: MelodicLesson,
  tones: TonesLesson,
  aug: AugLesson,
  seventh: SeventhLesson,
  pulse: PulseLesson,
  ground: GroundLesson,
};
const open = opener(SCREENS);
reset();
const choices = () => all('.ft-choices button').map((x) => x.textContent);
/** Seconds to a quarter note, where `unit` is the beat. */
const pace = (unit: keyof typeof FEELS) => PACES[0] * FEELS[unit].pace;
const steps = async (from: number, by: readonly number[]) => {
  for (const d of by) await press((from += d));
};
/** What sounds beside the learner's own line, once it has begun: `low` and what is over it. */
const sounding = () => audio.phrases.at(-1)!.map((n) => ({ n: midi(n.note), at: n.at }));

describe('Melodic minor', () => {
  it('goes up one way and comes down another', async () => {
    open('melodic', 'up');
    expect([heading(), copy()]).toEqual(['Go up a whole step', 'Starting on E.']);
    await press(67);
    expect(heading()).toMatch(/^✗/);
    await press(66, 68);
    expect(heading()).toBe('Go up a half step');
    await press(69);
    expect([heading(), copy()]).toEqual(['✓Up: F♯ and G♯', 'Two notes are raised.']);
    cleanup();
    open('melodic', 'down');
    await press(67, 65);
    expect(heading()).toBe('Go down a half step');
    await press(64);
    expect(heading()).toBe('✓Down: G and F');
    expect(ready()).toBe(true);
  });
  it('is told from the other two by how it ends, not named before the answer', async () => {
    open('melodic', 'ear');
    expect(heading()).toBe('Listen to how it ends');
    await click('Listen');
    expect(heard()).toEqual([64, 66, 68, 69]);
    expect(all('.ft-score .ft-head')).toHaveLength(0);
    await finish();
    expect([heading(), ...choices()]).toEqual(['Which minor scale?', 'Natural', 'Harmonic', 'Melodic']);
    await click('Melodic');
    expect(heading()).toBe('✓Yes, melodic');
    expect(all('.ft-score .ft-head')).toHaveLength(4);
  });
  it('is read up and down, and then Bach', async () => {
    open('melodic', 'play');
    await press(...up(THERE_AND_BACK));
    expect(heading()).toBe('✓A melodic minor');
    await click(/Next/);
    expect(heading()).toBe('Play Bach’s Bourrée');
    await press(...up(BOURREE_LINE.notes));
    expect([heading(), copy()]).toEqual(['✓You played Bach!', 'Bourrée BWV 996']);
  });
});

describe('Two strange scales', () => {
  it('one of half steps, one of whole steps', async () => {
    open('tones', 'half');
    await steps(60, [1, 1, 1, 1, 1]);
    expect([heading(), copy()]).toEqual(['✓The chromatic scale', 'All half steps: twelve to an octave.']);
    await click(/Next/);
    await press(63);
    expect(heading()).toMatch(/^✗/);
    await steps(60, [2, 2, 2, 2, 2, 2]);
    expect(heading()).toBe('✓The whole-tone scale');
  });
  it('are told by ear from one another and from major', async () => {
    open('tones', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 62, 64, 66, 68, 70, 72]);
    await finish();
    await click('Major');
    expect(heading()).toBe('✗No, whole-tone');
    await click('Another one');
    await finish();
    expect(heard()).toHaveLength(13);
    await click('Chromatic');
    expect(heading()).toBe('✓Yes, chromatic');
  });
  it('slide down as Carmen does', async () => {
    open('tones', 'carmen');
    await press(...up(HABANERA.notes));
    expect([heading(), copy()]).toEqual(['✓A chromatic tune', 'Habanera, Bizet']);
  });
});

describe('Four kinds of chord', () => {
  it('major turns augmented with its top note, spelt with a sharp', async () => {
    open('aug', 'raise');
    expect([heading(), copy()]).toEqual(['Raise the top note', 'From G, a half step up.']);
    await press(68);
    expect(heading()).toBe('✓C augmented');
    await click('Another chord');
    await press(73);
    expect(heading()).toBe('✓F augmented');
    await click('Another chord');
    await press(75);
    expect(ready()).toBe(true);
  });
  it('four answers, by sight and by ear', async () => {
    open('aug', 'look');
    expect(choices()).toEqual(['Major', 'Minor', 'Diminished', 'Augmented']);
    await choose(3);
    expect(heading()).toBe('✓Yes, augmented');
    cleanup();
    open('aug', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 64, 68]);
  });
  it('the augmented one goes home when two notes go up', async () => {
    open('aug', 'home');
    expect([heading(), copy()]).toEqual(['Now play F and A', 'E → F, G♯ → A: a half step each.']);
    await press(65, 69);
    expect(heading()).toBe('✓Home: F major');
  });
});

describe('Sevenths and the tritone', () => {
  it('are heard beside the octave', async () => {
    open('seventh', 'two');
    await click(/Minor 7th/);
    expect(heard().slice(0, 3)).toEqual([60, 70, 72]);
    await finish();
    await click(/Major 7th/);
    await finish();
    expect([heading(), copy()]).toEqual(['Two kinds of 7th', 'C–B♭, C–B']);
  });
  it('six half steps are half an octave', async () => {
    open('seventh', 'tritone');
    expect(heading()).toBe('Go up six half steps');
    await press(71, 66, 68);
    expect([heading(), copy()]).toEqual(['✓A tritone', 'Exactly half an octave.']);
  });
  it('are told by ear, and by how much is missing to the octave', async () => {
    open('seventh', 'ear');
    await click('Listen');
    // One, the other, and both.
    expect(heard()).toEqual([65, 71, 65, 71]);
    await finish();
    await choose(0);
    expect(heading()).toBe('✓Yes, tritone');
    cleanup();
    open('seventh', 'look');
    expect(choices()).toHaveLength(2);
    await choose(1);
    expect(heading()).toBe('✓Yes, major 7th');
  });
  it('a tritone closes in, or opens, and is home', async () => {
    open('seventh', 'home');
    expect([heading(), copy()]).toEqual(['Now play E and C', 'F → E, B → C: a half step each.']);
    await press(64, 72);
    expect(heading()).toBe('✓Home at last');
    await click('Another one');
    await press(67, 71);
    expect(ready()).toBe(true);
  });
});

describe('Which note is the beat', () => {
  it('one tune is written three ways, and sounds the same each time', async () => {
    open('pulse', 'ways');
    const at: number[][] = [];
    for (const name of [/^3\/4/, /^3\/2/, /^3\/8/]) {
      await click(name);
      at.push(sounding().map((x) => Math.round(x.at * 1000)));
      await finish();
    }
    expect(at[1]).toEqual(at[0]);
    expect(at[2]).toEqual(at[0]);
    expect(copy()).toBe('The lower number says which note is the beat.');
  });
  it('is read from the lower number, and the time signature from the notes', async () => {
    open('pulse', 'lower');
    await choose(1);
    expect(heading()).toBe('✓Yes, the half note');
    cleanup();
    open('pulse', 'sign');
    expect(choices()).toEqual(['3/4', '3/2', '3/8']);
    await choose(0);
    expect(heading()).toBe('✗No, the half note is the beat');
  });
  it.each([0, 1, 2])('is tapped, rhythm %i', async (i) => {
    open('pulse', 'tap');
    for (const [k, tune] of TAPS.slice(0, i + 1).entries())
      await perform(k ? 'Another rhythm' : 'Start', tune, pace(tune.unit as 2));
    expect(heading()).toBe('✓' + ['2/2!', '3/2!', '3/8!'][i]);
    expect(ready()).toBe(i === 2);
  });
  it('carries Bach, over his own bass, and Beethoven', async () => {
    open('pulse', 'bach');
    await perform('Start', BOURREE_LINE, pace(2));
    expect(looks().every((x) => x === 'right')).toBe(true);
    const from = leadIn(BOURREE_LINE);
    const bass = audio.phrases
      .flat()
      .filter((n) => midi(n.note) < 60 && n.at >= from * pace(2) - 0.01)
      .map((n) => midi(n.note));
    for (const n of BOURREE_BASS.notes) expect(bass).toContain(BASS_A + n);
    expect(copy()).toBe('Bourrée, Bach');
    await click(/Next/);
    expect(copy()).toBe('Press Start, count to 2 and play.');
    await perform('Start', ELISE_LINE, pace(0.5));
    expect(copy()).toBe('Für Elise, Beethoven');
    expect(ready()).toBe(true);
  });
});

describe('The bass line', () => {
  it('jumps or walks under the same chords, on the lower staff', async () => {
    open('ground', 'two');
    await click(/^It jumps/);
    await finish();
    await click(/^Step by step/);
    const low = sounding().filter((x) => x.n < 60);
    expect(low.map((x) => x.n)).toEqual(expect.arrayContaining([48, 47, 52, 53, 55]));
    await finish();
    expect(copy()).toBe('The chords are the same.');
  });
  it('is followed by ear, and shown with the answer', async () => {
    open('ground', 'ear');
    expect(heading()).toBe('Listen to the lowest notes');
    await click('Listen');
    await finish();
    expect([heading(), ...choices()]).toEqual(['How does the bass go?', 'It jumps', 'Step by step']);
    await choose(0);
    expect(heading()).toBe('✓Yes, it jumps');
    expect(all('.ft-score .ft-head')).toHaveLength(4);
  });
  it('carries a chord: its own note, or its third', async () => {
    open('ground', 'carry');
    expect(choices()).toEqual(['CC E G', 'FF A C', 'GG B D']);
    await choose(1);
    expect(heading()).toBe('✓Yes, F major');
    await click('Another bass note');
    // E under C major.
    await choose(1);
    expect(heading()).toBe('✗No, this is C major');
  });
  it('is read, played in time under chords, and holds up a canon', async () => {
    open('ground', 'play');
    await press(...up(LINE.tune.notes, 48));
    expect(heading()).toBe('✓A bass line');
    cleanup();
    open('ground', 'canon');
    await low('Start', CANON_BASS);
    expect([heading(), copy()]).toEqual(['✓You held it all up!', 'Canon, Pachelbel']);
    const violin = CANON.flatMap((l) => l.notes).map((n) => 60 + n);
    const all = audio.phrases.flat().map((n) => midi(n.note));
    for (const n of violin) expect(all).toContain(n);
  });
});
/** In time on the lower keys: `perform` plays from middle C. */
const low = async (button: string, tune: typeof CANON_BASS) =>
  perform(button, { ...tune, notes: tune.notes.map((n) => n - 12) }, PACES[0]);

it('a beat of any length is counted in before the first note, as many as there are in a bar', () => {
  for (const tune of TAPS) expect(leadIn(tune) % tune.bar!).toBe(0);
  expect(starts(ELISE_LINE.beats)[2]).toBe(ELISE_LINE.up);
});

it('in Portuguese the notes and the chords have their names', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('ground', 'carry');
  expect(choices()).toEqual(['DóDó Mi Sol', 'FáFá Lá Dó', 'SolSol Si Ré']);
  cleanup();
  open('aug', 'home');
  expect(copy()).toBe('Mi → Fá, Sol♯ → Lá: meio-tom cada.');
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
