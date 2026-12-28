import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openPractice, useFront } from '../front/front';
import { FEELS } from '../lesson/pulse';
import { sizeOf } from '../lesson/staff';
import { midi } from '../music';
import EarPractice from '../practice/EarPractice';
import {
  metered,
  onTwo,
  orders,
  page,
  linesOf,
  seeded,
  taps,
  tunes,
  values,
  HANDS_ON,
} from '../practice/make';
import { EVERY, scaleOf, type Scaled } from '../practice/makeHeard';
import ReadPractice from '../practice/ReadPractice';
import RhythmPractice from '../practice/RhythmPractice';
import SingPractice from '../practice/SingPractice';
import {
  all,
  audio,
  choose,
  click,
  finish,
  heading,
  heard,
  looks,
  perform,
  press,
  ready,
  reset,
  up,
} from './helpers/lessonDriver';

/** What is drawn at random is drawn from this. */
const SEED = 0.5;
/** Seconds to a beat, at the pace these begin with. */
const PACE = 1;
const dice = () => seeded(SEED * 2 ** 32);
const SCREENS = {
  'read.chords': <ReadPractice step="chords" />,
  'read.page': <ReadPractice step="page" />,
  'rhythm.ties': <RhythmPractice step="ties" />,
  'rhythm.beat': <RhythmPractice step="beat" />,
  'ear.every': <EarPractice step="every" />,
  'ear.dominant': <EarPractice step="dominant" />,
  'ear.scales': <EarPractice step="scales" />,
  'ear.duet': <EarPractice step="duet" />,
  'sing.free': <SingPractice step="free" />,
  'sing.all': <SingPractice step="all" />,
};
const open = async (id: keyof typeof SCREENS, screens = 0) => {
  act(() => openPractice(id));
  render(SCREENS[id]);
  for (let i = 0; i < screens; i++) await click(/^(Next|Done)/);
};
const steps = () => useFront.getState().steps;
const choices = () => all('.ft-choices button').map((x) => x.textContent!);
/** Presses the answer whose words are these, by hand and not by looking at what is right. */
const answer = (text: string) => choose(choices().indexOf(text));
const verdict = () => heading()!.slice(0, 1);
reset();
beforeEach(() => {
  useFront.setState(useFront.getInitialState(), true);
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
});

describe('by ear', () => {
  const SIZES = 'Minor 2nd,Major 2nd,Minor 3rd,Major 3rd,4th,Tritone,5th,Minor 6th,Major 6th,Minor 7th,Major 7th,Octave'.split(','); // prettier-ignore
  it.each([0, 1, 2, 3])('every interval, screen %i: what is heard is the answer', async (screen) => {
    await open('ear.every', screen);
    for (let i = 0; i < 4; i++) {
      // Every one after the first is heard at once.
      await click(i ? 'Two more' : 'Listen');
      const [a, b] = heard();
      await finish();
      // Going down on the third screen.
      if (screen === 2) expect(b).toBeLessThan(a);
      await answer(SIZES[Math.abs(b - a) - 1]);
      expect(verdict(), `${a} ${b} ${choices().join()}`).toBe('✓');
    }
  }); // prettier-ignore
  it('five kinds of chord, note by note and then all at once', async () => {
    await open('ear.dominant');
    const KIND: Record<string, string> = {
      '4,7': 'Major',
      '3,7': 'Minor',
      '3,6': 'Diminished',
      '4,8': 'Augmented',
      '4,7,10': 'Dominant 7th',
    };
    for (let i = 0; i < 6; i++) {
      await click(i ? 'Another chord' : 'Listen');
      const [root, ...rest] = [...heard()].sort((a, b) => a - b);
      await finish();
      expect(choices()).toHaveLength(4);
      await answer(KIND[rest.map((n) => n - root).join()]);
      expect(heading()).toMatch(/^✓Yes, /);
    }
    expect(ready()).toBe(true);
  });
  it.each([0, 1, 2, 4])('scales, screen %i: up or down, the one heard is the answer', async (screen) => {
    const NAME: Record<Scaled, string> = {
      major: 'Major',
      minor: screen === 1 ? 'Natural minor' : 'Minor',
      dorian: 'Dorian',
      mixolydian: 'Mixolydian',
      lydian: 'Lydian',
      phrygian: 'Phrygian',
      harmonic: 'Harmonic minor',
      melodic: 'Melodic minor',
      spanish: 'Spanish-Arab',
      hungarian: 'Hungarian',
      chromatic: 'Chromatic',
      whole: 'Whole-tone',
    };
    await open('ear.scales', screen);
    for (let i = 0; i < 4; i++) {
      await click(i ? 'Another scale' : 'Listen');
      const notes = [...heard()].sort((a, b) => a - b);
      await finish();
      const steps = notes.map((n) => n - notes[0]).join();
      const kind = (Object.keys(EVERY) as Scaled[]).find((k) => scaleOf(k, 0).notes.join() === steps)!;
      await answer(NAME[kind]);
      expect(verdict(), `${kind}: ${choices().join()}`).toBe('✓');
      expect(all('.ft-score .ft-head')).toHaveLength(notes.length);
    }
  });
  it('both of two voices are written down: the lower with nothing to go by, then the upper over it', async () => {
    await open('ear.duet', 2);
    expect(heading()).toBe('Listen to two voices');
    expect(all('.ft-score .ft-head')).toHaveLength(0);
    await click('Listen');
    const both = heard().length;
    await finish();
    expect(heading()).toBe('First the lower voice');
    const mine = async () => {
      // One after another, whatever is asked is one of the notes that sounded.
      const from = [...new Set(audio.phrases[0].map((n) => midi(n.note)))].sort((a, b) => a - b);
      for (let i = 0; i < 20 && verdict() !== '✓'; i++)
        for (const n of from) {
          if (verdict() === '✓') break;
          await press(n);
        }
    };
    await mine();
    const low = all('.ft-score .ft-head').length;
    expect(low).toBeGreaterThan(3);
    expect(low).toBeLessThan(both);
    await click('The next one');
    // The one that was found is there to go by.
    expect(all('.ft-score .ft-head')).toHaveLength(low);
  });
});

describe('reading', () => {
  it('a chord on two staves has one name, and its notes can be played in any order', async () => {
    await open('read.chords');
    const rnd = dice();
    const all5 = onTwo(rnd);
    const name = (root: number, minor: boolean) => 'C D EF G A'[root] + (minor ? 'm' : '');
    for (const [i, { hand }] of all5.entries()) {
      if (i) await click(/^Another/);
      const sounding = HANDS_ON.find((h) => h === hand)!;
      await answer(name(sounding.root, sounding.minor));
      expect(heading()).toMatch(/^✓/);
      await finish();
    }
    await click(/Next/);
    expect(heading()).toBe('Play all four notes');
    const [first] = tunes('chords', seeded(1));
    expect(first.notes).toHaveLength(16);
  });
  it('a page: half of it, all of it, and another one at sight', async () => {
    await open('read.page', 1);
    const it = page(dice());
    const half = linesOf(it, 0, 2);
    await perform('Start', half, PACE);
    expect(
      looks()
        .filter(Boolean)
        .every((x) => x === 'right'),
    ).toBe(true);
    await click(/Next/);
    await perform('Start', linesOf(it, 0, 4), PACE);
    expect(heading()).toBe('✓You read a whole page!');
    expect(steps()).toEqual({});
    // The last one has not been seen before.
    const rnd = dice();
    page(rnd);
    await click(/Next/);
    await perform('Start', page(rnd), PACE);
    expect(steps()).toEqual({ 'read.page': 1 });
  });
});

describe('rhythm', () => {
  it('a tied note is not tapped again, and its length is that of both', async () => {
    await open('rhythm.ties', 1);
    const labels = choices();
    expect(labels).toHaveLength(4);
    for (const { show } of values('ties', dice())) {
      const size = sizeOf(show.reduce((a, b) => a + b, 0));
      expect(size).not.toMatch(/\./);
    }
    for (const label of labels) expect(label).not.toMatch(/\./);
  });
  it('the metre of one bar is told by its beams, and of four by ear', async () => {
    await open('rhythm.beat', 1);
    expect(choices()).toEqual(['2/4', '3/4', '6/8']);
    expect(metered('beat', dice())).toHaveLength(5);
    await click(/^(Next|Done)/);
    expect(choices()).toEqual(['2/4 → 6/8', '6/8 → 2/4', '3/4 → 6/8']);
    expect(orders('beat', dice())).toHaveLength(4);
    expect(taps('beat', dice())[0].changes!.length).toBeGreaterThan(0);
    expect(FEELS[1.5]).toBeTruthy();
  });
});

describe('singing', () => {
  it('without a key: along with every half step, then by ear, then from the staff', async () => {
    await open('sing.free');
    await click('Listen');
    expect(heard()).toEqual(up([0, 1, 2, 3, 4, 3, 2, 1, 0]));
    await finish();
    expect(heading()).toBe('Now on your own');
    await click(/Next/);
    await click('Listen');
    expect(heard()).toHaveLength(3);
  });
  it('everything at first sight: the first note alone, in one key or clef after another', async () => {
    await open('sing.all', 1);
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      if (i) await click('Another one');
      const score = all('.ft-score')[0];
      seen.add(score.getAttribute('aria-label')!.split('.').slice(0, 2).join('.') + score.querySelectorAll('.ft-key').length);
      await click('Listen');
      expect(heard()).toHaveLength(1);
      await finish();
      await click('Compare');
      expect(heard().length).toBeGreaterThan(4);
      await finish();
      await click('Yes');
    }
    expect(ready()).toBe(true);
    expect(seen.size).toBeGreaterThan(1);
  }); // prettier-ignore
});
