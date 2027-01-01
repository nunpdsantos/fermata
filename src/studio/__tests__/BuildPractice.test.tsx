import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import { useAppStore } from '../../state/store';
import { openPractice, useFront } from '../front/front';
import { sizeIn } from '../lesson/intervals';
import { spell } from '../lesson/spelling';
import { PACES } from '../lesson/staff';
import BuildPractice from '../practice/BuildPractice';
import { seeded } from '../practice/make';
import { BUILT, type Chord, type Exercise, type ScaleKind } from '../practice/makeBuilt';
import type { BuildStep } from '../practice/skills';
import {
  all,
  allRight,
  asksOneThing,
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
  perform,
  press,
  ready,
  reset,
  strum,
  up,
} from './helpers/lessonDriver';
import { drawAgain } from '../practice/seeds';

const STEPS = Object.keys(BUILT) as BuildStep[];
/** What is drawn at random is drawn from this. */
let seed = 0.5;
const drawn = (step: BuildStep) => {
  drawAgain();
  return Object.entries(BUILT[step](seeded(seed * 2 ** 32)));
};
const open = async (step: BuildStep, screens = 0, skip = /^(Next|Done)/) => {
  act(() => openPractice(`build.${step}`));
  render(<BuildPractice step={step} />);
  for (let i = 0; i < screens; i++) await click(skip);
};
reset();
beforeEach(() => {
  seed = 0.5;
  useFront.setState(useFront.getInitialState(), true);
  vi.spyOn(Math, 'random').mockImplementation(() => seed);
});

const name = (n: number, flats: readonly number[] = []) => {
  const { natural, accidental } = spell(n, flats);
  return natural + { '': '', '#': '♯', b: '♭' }[accidental as '' | '#' | 'b'];
};
const SCALES: Record<ScaleKind, string> = {
  major: 'Major',
  minor: 'Natural minor',
  harmonic: 'Harmonic minor',
  melodic: 'Melodic minor',
  penta: 'Pentatonic',
  pentaMinor: 'Minor pentatonic',
  blues: 'Blues',
  fiveMajor: 'Major',
  fiveMinor: 'Minor',
  dorian: 'Dorian',
  mixolydian: 'Mixolydian',
  lydian: 'Lydian',
  phrygian: 'Phrygian',
};
const WIDE: Record<number, string> = { 1: 'Minor 2nd', 2: 'Major 2nd', 3: 'Minor 3rd', 4: 'Major 3rd' };
const SIZE = ['2nd', '3rd', '4th', '5th', '6th', '7th', 'Octave'];
const MAJOR = 'D♭ A♭ E♭ B♭ F C G D A E B'.split(' ');
const MINOR = 'B♭ F C G D A E B F♯ C♯ G♯'.split(' ').map((x) => x + 'm');
const SIGNS: Record<number, string> = { 1: 'F♯', 2: 'F♯ C♯', [-1]: 'B♭', [-2]: 'B♭ E♭' };
const ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const POSITION = ['Rootposition', '1stinversion', '2ndinversion'];
const ENDS = { authentic: 'Authentic', plagal: 'Plagal', half: 'Half', deceptive: 'Deceptive' };
/** On the piano, in C. */
const PADS: Record<number, string> = { 1: 'C', 2: 'D7', 4: 'F', 5: 'G', 6: 'Am', 7: 'G7' };
const KIND = { major: 'major', minor: 'minor', dim: 'diminished', aug: 'augmented', major7: 'maj7', minor7: 'm7', dominant: '7' }; // prettier-ignore
const chordName = ({ root, flats, kind }: Chord) => name(root, flats) + KIND[kind];

/** The answer to each question, in words, worked out here and not read off the screen; a number is a note to touch. */
function answers(x: Exercise): (string | number)[] {
  switch (x.is) {
    case 'pairs':
      return x.cards.map(({ pair, flats }) => {
        const wide = pair[1] - pair[0];
        if (x.ask === 'size') return SIZE[sizeIn(pair, flats) - 2];
        return x.ask === 'step' ? ['Half', 'Whole'][wide - 1] : WIDE[wide];
      });
    case 'wrong':
    case 'tells':
    case 'needs':
      return x.cards.map((c) => c.right);
    case 'scales':
      return x.cards.map((c) => SCALES[c.kind]);
    case 'keys':
      return x.cards.map((c) => (x.minor ? MINOR : MAJOR)[c.signature + 5]);
    case 'signs':
      return x.cards.map((c) => SIGNS[c.signature]);
    case 'chords':
      return x.cards.map((c) => chordName(c.chord));
    case 'kinds':
      return x.cards.map((c) => KIND[c.kind].replace(/^./, (l) => l.toUpperCase()));
    case 'positions':
      return x.cards.map((c) => POSITION[c.position]);
    case 'degrees':
      return x.cards.map((c) => (x.back ? ROMAN[c.degree - 1] : chordName(c.chord)));
    case 'tops':
      return x.cards.map((c) => name(c.chord.notes[3], c.chord.flats));
    case 'cadences':
      return x.cards.map((c) => ENDS[c.kind]);
    case 'endings':
      return x.cards.map((c) => PADS[c.chords[c.hidden]]);
    default:
      return [];
  }
}
/** Does a whole screen, as asked; with `slip`, wrong once first. */
async function solve(x: Exercise, slip = false) {
  switch (x.is) {
    case 'moves':
    case 'walk':
    case 'climb': {
      const line =
        x.is === 'moves' ? x.asks.map(([, to]) => to) : (x.is === 'walk' ? x.line : x.scale.notes).slice(1);
      if (slip) {
        // The far end of what is in view is never the first of them.
        const keys = all('.ft-board [data-midi]').map((k) => Number(k.dataset.midi) - 60);
        const from = x.is === 'moves' ? x.asks[0][0] : (x.is === 'walk' ? x.line : x.scale.notes)[0];
        const wrong = keys.find((k) => k !== from && k !== line[0] && Math.abs(k - from) > 4)!;
        await press(60 + wrong);
        expect(heading()).toMatch(/^✗/);
        expect(copy()).toMatch(/^That (was|is another) /);
      }
      return press(...up(line));
    }
    case 'stack':
      for (const [i, { chord: c, given = 0 }] of x.rounds.entries()) {
        if (i) await click('Another chord');
        const want = c.notes.slice(given);
        // From the top down: any order will do.
        await press(...up([...want].reverse()));
        expect(heading()).toMatch(/^✓/);
        expect(heading()!.replace(/[✓ ]/g, '')).toBe(chordName(c));
        expect(copy()).toBe(c.notes.map((n) => name(n, c.flats)).join(' '));
        expect(heard()).toEqual(up(c.notes));
      }
      return;
    case 'pads':
      if (x.timed) {
        await strum('Start', x.line, PACES[0]);
        expect(heading()).toMatch(/^✓Eight bars/);
      } else {
        await chord(...x.line.chords);
        expect(heading()).toBe('✓Home again');
      }
      return;
    case 'time':
      for (const [i, tune] of x.tunes.entries()) {
        await perform(i ? (x.scales ? 'Another scale' : 'Another tune') : 'Start', tune, 1);
        expect(allRight(), heading()!).toBe(true);
      }
      return;
    default:
      // The one missed at first is asked again at the end.
      for (const [i, right] of [...answers(x), ...(slip ? [answers(x)[0]] : [])].entries()) {
        if (i) await click(/^(Another|Two more)/);
        const wrong = slip && !i;
        if (typeof right === 'number') await column(wrong ? (right ? 0 : 1) : right);
        else {
          expect(choices(), right).toContain(right);
          expect(new Set(choices()).size).toBe(choices().length);
          const at = choices().indexOf(right);
          await choose(wrong ? (at ? 0 : 1) : at);
        }
        expect(heading(), `${x.is} ${right}`).toMatch(wrong ? /^✗/ : /^✓/);
        // Asked for the one that does not belong: another that is pressed is right where it is, and has no cross.
        if (wrong && (x.is === 'wrong' || x.is === 'tells')) {
          expect(copy()).toMatch(/^[A-G][♯♭]? belongs here\. It comes back at the end\.$/);
          expect(document.querySelectorAll('.ft-column[data-verdict="wrong"]')).toHaveLength(0);
          expect(document.querySelectorAll('.ft-column[data-verdict="right"]')).toHaveLength(1);
        }
        // It is heard once it is answered.
        expect(heard().length).toBeGreaterThan(0);
        await finish();
      }
  }
}

describe.each(STEPS)('%s', (step) => {
  it('is done from beginning to end, each answer the right one, and counted once', async () => {
    await open(step);
    const screens = drawn(step);
    for (const [i, [id, x]] of screens.entries()) {
      expect(document.querySelector('.ft-lesson')!.getAttribute('data-step')).toBe(id);
      expect(ready()).toBe(false);
      await solve(x);
      expect(ready(), id).toBe(true);
      expect(useFront.getState().steps).toEqual(i < screens.length - 1 ? {} : { [`build.${step}`]: 1 });
      if (i < screens.length - 1) await click(/Next/);
    }
  });
  it('says so when something is wrong, and goes on', async () => {
    seed = 0.3;
    for (const [i, [id, x]] of drawn(step).entries()) {
      if (x.is === 'stack' || x.is === 'pads' || x.is === 'time') continue;
      await open(step, i);
      await solve(x, true);
      expect(ready(), id).toBe(true);
      cleanup();
      act(() => useFront.setState(useFront.getInitialState(), true));
    }
  });
});

const SKIP = { en: /^(Next|Done)/, pt: /^(Seguinte|Concluir)/, es: /^(Siguiente|Terminar)/ };
describe.each([
  ['en', false],
  ['pt', false],
  ['es', false],
  ['pt', true],
  ['es', true],
] as const)('in %s, Dó Ré Mi: %s', (lang, solfege) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
    useAppStore.setState({ showSolfege: solfege });
  });
  afterEach(async () => {
    await i18n.changeLanguage('en');
    useAppStore.setState({ showSolfege: false });
  });
  it('every screen says one thing to do and marks what to press', async () => {
    for (seed of [0.11, 0.52, 0.87])
      for (const step of STEPS)
        for (const [i, [id]] of drawn(step).entries()) {
          act(() => useFront.setState({ left: { [`build.${step}`]: i } }));
          await open(step);
          expect(document.querySelector('.ft-lesson')!.getAttribute('data-step')).toBe(id);
          asksOneThing(step + id);
          expect(all('.ft-scroll [data-call]').length, step + id).toBeGreaterThan(0);
          expect(all('.ft-foot button').at(-1)!.textContent).toMatch(SKIP[lang]);
          cleanup();
        }
  });
});

it('on the guitar every note asked for is within reach, and the chords sound', async () => {
  useAppStore.setState({ instrument: 'guitar' });
  for (seed of [0.2, 0.6, 0.9])
    for (const step of STEPS)
      for (const [i, [id, x]] of drawn(step).entries()) {
        const frets = () => new Set(all('.ft-board [data-midi]').map((f) => Number(f.dataset.midi) - 48));
        const wants =
          x.is === 'moves'
            ? x.asks.flat()
            : x.is === 'walk'
              ? x.line
              : x.is === 'climb'
                ? x.scale.notes
                : x.is === 'stack'
                  ? x.rounds.flatMap((r) => r.chord.notes)
                  : x.is === 'time'
                    ? x.tunes[0].notes
                    : [];
        if (!wants.length && x.is !== 'pads') continue;
        act(() => useFront.setState({ left: { [`build.${step}`]: i } }));
        audio.phrases = [];
        await open(step);
        for (const n of wants) expect(frets().has(n), `${step} ${id} ${n}`).toBe(true);
        if (x.is === 'pads' && !x.timed) {
          await chord(...x.line.chords);
          expect(audio.phrases).toHaveLength(8);
          expect(ready()).toBe(true);
        }
        cleanup();
      }
});
