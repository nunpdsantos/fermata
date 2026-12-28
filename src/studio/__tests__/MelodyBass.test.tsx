import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { DUETS } from '../front/duets';
import BassLesson from '../lesson/BassLesson';
import BothLesson from '../lesson/BothLesson';
import { momentsOf, pressesOf, wholeOf, type Duet, type Hand } from '../lesson/duet';
import PieceLesson from '../lesson/PieceLesson';
import { PACES } from '../lesson/staff';
import * as T from '../lesson/together';
import TurnsLesson from '../lesson/TurnsLesson';
import WalkLesson from '../lesson/WalkLesson';
import WaltzLesson from '../lesson/WaltzLesson';
import {
  all,
  audio,
  choices,
  choose,
  click,
  copy,
  finish,
  heading,
  opener,
  perform,
  performTwo,
  press,
  ready,
  reset,
  sounded,
  speaksPlainly,
  toPress,
} from './helpers/lessonDriver';

const SCREENS = {
  bass: BassLesson,
  turns: TurnsLesson,
  both: BothLesson,
  walk: WalkLesson,
  waltz: WaltzLesson,
  piece: PieceLesson,
};
const open = opener(SCREENS);
reset();
/** Each moment of a duet, the two hands in the order given. */
const read = async (duet: Duet, hands: readonly Hand[] = ['right', 'left'], low = 60, turned = false) => {
  for (const { notes } of momentsOf(pressesOf(duet, hands)))
    await press(...(turned ? [...notes].reverse() : notes).map((n) => n + low));
};
const cuckoo = DUETS.find((d) => d.id === 'hands-cuckoo')!;

describe('The low notes', () => {
  it('are met, named, read, and sing the Ode', async () => {
    open('bass', 'meet');
    await press(53);
    await press(48);
    await press(55);
    expect([heading(), ready()]).toEqual(['✓Three notes to count from', true]);
    cleanup();
    open('bass', 'name');
    const { note, from } = T.LOW.piano.name[0];
    await choose(from.indexOf(note));
    expect(heading()).toMatch(/^✓Yes, F/);
    cleanup();
    open('bass', 'play');
    await press(...toPress({ notes: T.LOW.piano.line }, 48));
    expect(heading()).toBe('✓Low notes, read');
    cleanup();
    open('bass', 'time');
    await perform('Start', T.LOW.piano.tune, PACES[0], { low: 48 });
    expect(ready()).toBe(true);
  });
  it('are the three low strings on the guitar', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('bass', 'meet');
    await press(50, 45, 40);
    expect([heading(), copy()]).toEqual(['✓Three notes to count from', 'Your thumb plays all three.']);
  });
});

describe('Taking turns', () => {
  it('shows whose each staff is, one after the other and then both', async () => {
    open('turns', 'hear');
    for (const name of ['Right hand', 'Left hand', 'Both hands']) {
      expect(ready()).toBe(false);
      await click(name);
      await finish();
    }
    expect([heading(), ready()]).toEqual(['Right above, left below', true]);
  });
  it('asks which hand plays a note, and says where it stands', async () => {
    open('turns', 'which');
    expect([heading(), ...choices()]).toEqual(['Which hand plays it?', 'Right hand', 'Left hand']);
    expect(all('.ft-ring')).toHaveLength(1);
    expect(document.querySelector('.ft-score')!.getAttribute('aria-label')).toContain('(this one)');
    await choose(1);
    expect(heading()).toBe('✓Yes, left hand');
    await click('Another note');
    await choose(1);
    expect(heading()).toBe('✗The upper staff');
  });
  it('is read and played, a bar for each hand', async () => {
    open('turns', 'play');
    await press(60);
    expect(heading()).toBe('✗Take turns');
    await read(T.BUNS.piano);
    expect(heading()).toBe('✓One hand, then the other');
    cleanup();
    open('turns', 'time');
    await performTwo('Start', T.JOY_TURNS.piano, PACES[0] * 1.2);
    expect(ready()).toBe(true);
  });
});

describe('Both together', () => {
  it('two notes at once are pressed in either order, and what is still to come is said', async () => {
    open('both', 'same');
    await press(64);
    expect([heading(), ready()]).toEqual(['Now the other one', false]);
    await press(48);
    expect(heading()).toBe('And the next');
    cleanup();
    for (const turned of [false, true]) {
      open('both', 'same');
      await read(T.SAME.piano, ['right', 'left'], 60, turned);
      expect([heading(), ready()], String(turned)).toEqual(['✓Two notes at once', true]);
      cleanup();
    }
  });
  it('a wrong key says which way to go, and after three the right ones are green', async () => {
    open('both', 'same');
    await press(60);
    expect(heading()).toMatch(/^✗/);
    expect(all('[data-target]')).toHaveLength(0);
    await press(65, 65);
    expect(all('[data-target]').map((x) => Number(x.dataset.midi))).toEqual([48, 64]);
  });
  it('with the beat a hand that did not come out is named, and the app can play one of the two', async () => {
    open('both', 'beat');
    await performTwo('Start', T.UNDER.piano, PACES[0] * 1.3, { wrong: (p) => p.hand === 'left' });
    expect([ready(), copy()!.startsWith('Left hand: ')]).toEqual([false, true]);
    await click('Left');
    expect(heading()).toMatch(/^Count to 4/);
    await performTwo('Start', T.UNDER.piano, PACES[0] * 1.3, { hands: ['left'] });
    // One part is praised as one: the screen asks for the two.
    expect([heading(), ready()]).toEqual(['✓One part, in time!', false]);
    // The right hand was heard, though nobody played it.
    expect(sounded()).toContain(64);
  });
  it('on the guitar they are the fingers and the thumb of one hand, on one staff', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('both', 'same');
    expect(copy()).toBe('Pinch: thumb and finger together.');
    expect(all('.ft-board')).toHaveLength(1);
    await read(T.SAME.guitar, ['right', 'left'], 48);
    expect(ready()).toBe(true);
    cleanup();
    open('both', 'time');
    await performTwo('Start', T.JOY.guitar, PACES[0] * 1.3, { low: 48 });
    expect(ready()).toBe(true);
  });
});

describe('The bass moves', () => {
  it('under the tune, and while the tune holds', async () => {
    open('walk', 'half');
    await read(T.HALVES.piano);
    expect(heading()).toBe('✓The bass goes along');
    cleanup();
    open('walk', 'swap');
    await performTwo('Start', T.ANSWERS.piano, PACES[0] * 1.2);
    expect(ready()).toBe(true);
  });
});

describe('Bass, then chord', () => {
  it('is heard, played with the left hand under a tune, and with both', async () => {
    open('waltz', 'left');
    audio.phrases = [];
    await read(T.WALTZ.piano, ['left']);
    expect(heading()).toBe('✓Your hand keeps the waltz');
    // The tune was heard over it.
    expect(sounded()).toContain(64);
    cleanup();
    open('waltz', 'time');
    await performTwo('Start', T.WALTZ.piano, PACES[0] * 1.2);
    expect(ready()).toBe(true);
  });
});

describe('Your first piece', () => {
  const whole = wholeOf(cuckoo.lines);
  it('is learnt a hand at a time, then with both, then with the beat', async () => {
    for (const [step, hands] of [
      ['right', ['right']],
      ['left', ['left']],
      ['both', ['right', 'left']],
    ] as const) {
      open('piece', step);
      await read(whole, hands);
      expect(ready(), step).toBe(true);
      cleanup();
    }
    open('piece', 'time');
    await performTwo('Start', whole, PACES[0] * cuckoo.slow!);
    expect([ready(), copy()]).toEqual([true, 'Kuckuck, Kuckuck']);
  });
  it('is the beginning of a waltz by Carulli on the guitar', () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('piece', 'both');
    expect(copy()).toBe('Waltz in C (Carulli)');
  });
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
describe.each(['en', 'pt', 'es'])('on the guitar, in %s', (lang) => {
  it('every screen says one thing, in one line or two', async () => {
    const { default: i18n } = await import('../../i18n');
    await i18n.changeLanguage(lang);
    useAppStore.setState({ instrument: 'guitar' });
    const { LESSONS } = await import('../lesson/place');
    const { asksOneThing } = await import('./helpers/lessonDriver');
    for (const id of Object.keys(SCREENS) as (keyof typeof SCREENS)[])
      for (const step of LESSONS[id]) {
        open(id, step as never);
        asksOneThing(id + step);
        cleanup();
      }
    await i18n.changeLanguage('en');
  });
});
