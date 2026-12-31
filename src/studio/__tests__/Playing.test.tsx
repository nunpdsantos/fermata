import { act, cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { WALKING } from '../lesson/accompany';
import BluesLesson from '../lesson/BluesLesson';
import BrokenLesson from '../lesson/BrokenLesson';
import { joined } from '../lesson/pieces';
import PentaLesson from '../lesson/PentaLesson';
import * as P from '../lesson/playing';
import RoundLesson from '../lesson/RoundLesson';
import ShiftLesson from '../lesson/ShiftLesson';
import { linesOf, played } from '../lesson/duet';
import { PACES } from '../lesson/staff';
import TouchLesson from '../lesson/TouchLesson';
import { sum } from './helpers/facts';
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
  performTwo,
  press,
  ready,
  reset,
  sounded,
  speaksPlainly,
  toPress,
} from './helpers/lessonDriver';

const SCREENS = {
  touch: TouchLesson,
  shift: ShiftLesson,
  broken: BrokenLesson,
  round: RoundLesson,
  penta: PentaLesson,
  blues: BluesLesson,
};
const open = opener(SCREENS);
reset();
const volumes = () => audio.phrases.at(-1)!.map((n) => n.volume!);

describe('Loud and soft', () => {
  it('is heard as it is written', async () => {
    open('touch', 'loud');
    await click(/^Loud/);
    const loud = volumes()[0];
    await finish();
    await click(/^Soft/);
    expect(volumes()[0]).toBeLessThan(loud / 2);
    await finish();
    expect(ready()).toBe(true);
    // The sign is written, and said: f, then p.
    expect(
      document.querySelector('.ft-score [role="img"], .ft-score[role="img"]')?.getAttribute('aria-label'),
    ).toMatch(/ · soft/);
  });
  it('is told by its sign and by ear', async () => {
    open('touch', 'look');
    expect([heading(), ...choices()]).toEqual(['How do you play these?', 'Very soft', 'Soft', 'Loud', 'Very loud']); // prettier-ignore
    await choose(1);
    expect(heading()).toBe('✓Yes, soft');
    await click('Another one');
    expect(choices()).toEqual(['Short', 'Joined']);
    await choose(1);
    expect(heading()).toBe('✗No, short');
    cleanup();
    open('touch', 'ear');
    await click('Listen');
    const [first, last] = [volumes()[0], volumes().at(-1)!];
    expect(last).toBeGreaterThan(first * 2);
    await finish();
    expect(choices()).toEqual(['Louder', 'Softer']);
    await choose(0);
    expect(heading()).toBe('✓Yes, louder');
  });
  it('makes Haydn’s surprise: soft, softer, and then a chord', async () => {
    open('touch', 'play');
    await press(...toPress(joined(P.TIPTOE)));
    expect(heading()).toBe('✓You have the notes');
    cleanup();
    audio.phrases = [];
    open('touch', 'time');
    await perform('Start', P.SOFTER, 60 / 58, { rings: 1 });
    expect([allRight(), heading()]).toEqual([true, '✓Surprise!']);
    expect(sounded()).toEqual(expect.arrayContaining([...P.CHORD].map((n) => (n < 40 ? n + 60 : n))));
  });
});

describe('Move a tune', () => {
  it('from C to D by ear, and it is Beethoven’s own key', async () => {
    open('shift', 'one');
    expect(heading()).toBe('Play it in C major');
    await press(...toPress(P.JOY_C));
    expect(heading()).toBe('✓Now let us move it');
    cleanup();
    open('shift', 'two');
    expect(heading()).toBe('The same tune, from F♯');
    await press(65);
    expect(heading()).toBe('↑Go higher');
    await press(...toPress(P.JOY_D));
    expect([heading(), copy()]).toEqual(['✓The same tune, higher', 'Beethoven wrote it in D major.']);
  });
  it('the signs are counted, and go beside the clef', async () => {
    open('shift', 'key');
    expect([heading(), ...choices()]).toEqual(['How many sharps or flats?', '1♯', '2♯', '3♯']);
    await choose(1);
    expect(heading()).toBe('✓Yes, D major');
    await click('Another key');
    await choose(1);
    expect(heading()).toBe('✗No, 1♭: F major');
    cleanup();
    open('shift', 'three');
    expect(heading()).toBe('Now in E♭ major');
    await press(...toPress(P.JOY_E_FLAT));
    expect(heading()).toBe('✓You moved a tune');
    cleanup();
    open('shift', 'time');
    await perform('Start', P.JOY_A, PACES[0]);
    expect([allRight(), copy()]).toEqual([true, 'One tune, four keys.']);
  });
});

describe('Broken chords', () => {
  it('are the same notes one by one, and name their chord', async () => {
    open('broken', 'hear');
    const [together, one] = all('.ft-choices button, .ft-two button').map((x) => x.textContent!);
    expect([together, one].every(Boolean)).toBe(true);
    cleanup();
    open('broken', 'look');
    expect(choices()).toEqual(['CC E G', 'FF A C', 'GG B D']);
    await choose(0);
    expect(heading()).toMatch(/^✓/);
    await click('Another chord');
    await choose(0);
    expect(heading()).toMatch(/^✗/);
  });
  it('are Mozart’s left hand, under his tune', async () => {
    open('broken', 'left');
    await press(...toPress(joined(P.LEFT)));
    expect(heading()).toBe('✓Low, high, middle, high');
    cleanup();
    open('broken', 'right');
    await press(...toPress(P.RIGHT));
    expect(heading()).toBe('✓That is Mozart’s melody');
    cleanup();
    audio.phrases = [];
    open('broken', 'time');
    const sonata = linesOf([{ right: played(P.RIGHT), left: played(joined(P.LEFT)) }], 'piano')[0];
    await performTwo('Start', sonata, PACES[0] * 1.5);
    expect([ready(), heading()]).toEqual([true, '✓Mozart, with both hands']);
    cleanup();
    // On the guitar the tune, over Mozart's left hand.
    useAppStore.setState({ instrument: 'guitar' });
    audio.phrases = [];
    open('broken', 'time');
    await perform('Start', P.RIGHT, PACES[0], { low: 48 });
    expect([allRight(), heading()]).toEqual([true, '✓You played Mozart’s tune']);
    for (const n of joined(P.LEFT).notes) expect(sounded()).toContain(48 + n!);
  });
});

describe('Two voices', () => {
  it('one follows the other, and two are told from one', async () => {
    open('round', 'tune');
    await press(...toPress(joined(P.ROUND)));
    expect(heading()).toBe('✓This one is a round');
    cleanup();
    open('round', 'ear');
    await click('Listen');
    await finish();
    expect([heading(), ...choices()]).toEqual(['How many voices?', 'One', 'Two']);
    await choose(0);
    expect(heading()).toBe('✓Yes, one');
    await click('Another one');
    const one = heard().length;
    expect(one).toBeGreaterThan(8);
    await finish();
    await choose(0);
    expect(heading()).toBe('✗No, two');
  });
  it('goes on without you when you began it, and says so', async () => {
    const tune = joined(P.ROUND);
    open('round', 'first');
    await click('Start');
    // The last thing told to the screen: that the tune is over, and its follower is not.
    const end = (4 + sum(tune.beats)) * PACES[0];
    const last = audio.phrases
      .at(-1)!
      .map((n) => n.volume === 0 && Math.abs(n.at - end) < 1e-6)
      .lastIndexOf(true);
    expect(last).toBeGreaterThan(0);
    await act(async () => audio.on!.onNotePlay(last));
    expect(heading()).toBe('Now listen to the end');
  });
  it('is played first, and then second', async () => {
    const tune = joined(P.ROUND);
    open('round', 'first');
    await perform('Start', tune, PACES[0], { rings: P.APART });
    expect([allRight(), heading()]).toEqual([true, '✓You led the round']);
    cleanup();
    open('round', 'second');
    expect(heading()).toBe('Wait 2 bars, then play');
    await perform('Start', P.SECOND, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓Two voices, and one is you']);
  });
});

describe('The five-note scale', () => {
  it('is climbed, its wide steps too', async () => {
    open('penta', 'climb');
    expect([heading(), copy()]).toEqual(['Go up a whole step', 'Starting on C.']);
    await press(63);
    expect(heading()).toMatch(/^✗/);
    await press(62, 64);
    expect(heading()).toBe('Go up three half steps');
    await press(67, 69, 72);
    expect([heading(), copy()]).toEqual(['✓Five notes, then home', 'That is the pentatonic scale.']);
  });
  it('leaves two notes out, and is told by ear', async () => {
    open('penta', 'look');
    expect(copy()).toBe('The scale: C D E G A.');
    await column(3);
    expect(heading()).toBe('✓Yes, F');
    await click('Another bar');
    await column(0);
    expect(heading()).toBe('✗No, it is B');
    cleanup();
    open('penta', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 62, 64, 67, 69, 72]);
    await finish();
    expect(choices()).toHaveLength(3);
    await choose(2);
    expect(heading()).toMatch(/^✓/);
  });
  it('is all that "Amazing Grace" needs, over a drone', async () => {
    open('penta', 'play');
    await press(...toPress(joined(P.GRACE.slice(0, 2))));
    expect(heading()).toBe('✓Only those five notes');
    cleanup();
    open('penta', 'time');
    await perform('Start', P.GRACE_TUNE, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓The whole verse!']);
    expect(sounded()).toEqual(expect.arrayContaining([48, 55]));
  });
});

describe('Twelve bars of blues', () => {
  it('has its own scale', async () => {
    open('blues', 'climb');
    expect(heading()).toBe('Go up three half steps');
    await press(63, 65, 66, 67, 70, 72);
    expect(heading()).toBe('✓The blues scale');
    cleanup();
    open('blues', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 63, 65, 66, 67, 70, 72]);
    await finish();
    expect(choices()).toHaveLength(3);
  });
  it('goes round twelve bars, all of them in view', async () => {
    open('blues', 'bars');
    expect(all('.ft-chart span')).toHaveLength(12);
    await chord(...P.TWELVE.chords);
    expect(heading()).toBe('✓That is a blues');
    cleanup();
    open('blues', 'walk');
    expect(copy()).toBe('C · F · G · C, each with its sixth.');
    await press(...toPress(WALKING.once.piano.tune, 48));
    expect(heading()).toBe('✓The bass walks');
    cleanup();
    open('blues', 'time');
    await perform('Start', WALKING.whole.piano.tune, PACES[0], { low: 48 });
    expect([allRight(), heading()]).toEqual([true, '✓Twelve bars, all in time']);
    // The tune goes along, an octave over the note it is written on.
    expect(sounded()).toEqual(expect.arrayContaining([72, 75, 77, 78]));
  });
  it('has its bass on the guitar too, under the three chords of G', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('blues', 'time');
    expect(document.body.textContent).toContain('It begins and ends on G.');
    await perform('Start', WALKING.whole.guitar.tune, PACES[0], { low: 48 });
    expect(heading()).toBe('✓Twelve bars, all in time');
  });
  it('is said twice, answered, and played over its chords', async () => {
    open('blues', 'read');
    await press(...toPress(P.BLUES[0]));
    expect(heading()).toBe('✓Now it wants an answer');
    cleanup();
    open('blues', 'solo');
    await perform('Start', P.BLUES_TUNE, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓You played the blues!']);
  });
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
