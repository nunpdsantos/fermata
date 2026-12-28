import { act, fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openPractice, useFront } from '../front/front';
import { FEELS, starts } from '../lesson/pulse';
import { lengthOf } from '../lesson/staff';
import { usePlayer } from '../lesson/usePlayer';
import { midi } from '../music';
import { seeded, twoHands, type Hands } from '../practice/make';
import RhythmPractice from '../practice/RhythmPractice';
import SingPractice from '../practice/SingPractice';
import { TwoHands } from '../practice/TwoHands';
import { all, audio, click, copy, finish, heading, ready, reset } from './helpers/lessonDriver';

const SEED = 0.5;
/** Seconds to a beat at the pace two hands begin with. */
const PACE = 60 / 60;
type Hand = keyof Hands;
reset();
beforeEach(() => {
  useFront.setState(useFront.getInitialState(), true);
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
});
const SCREENS = {
  'rhythm.hands': <RhythmPractice step="hands" />,
  'rhythm.both': <RhythmPractice step="both" />,
  'sing.two': <SingPractice step="two" />,
};
const open = (id: keyof typeof SCREENS) => {
  act(() => openPractice(id));
  render(SCREENS[id]);
};
const rhythms = () => twoHands(seeded(SEED * 2 ** 32));
const drum = (hand: Hand) => all(`.ft-drums [data-hand="${hand}"] button`)[0];
const byFinger = (hand: Hand) => {
  fireEvent.keyDown(drum(hand), { key: ' ' });
  fireEvent.keyUp(drum(hand), { key: ' ' });
};
const byKey = (hand: Hand) => {
  const code = hand === 'low' ? 'KeyF' : 'KeyJ';
  fireEvent.keyDown(window, { code });
  fireEvent.keyUp(window, { code });
};
/** Both lines from the start, each hand on its own notes but for the ones left out. */
const play = async (
  button: string,
  duet: Hands,
  { hit = byFinger, miss = () => false }: { hit?: (h: Hand) => void; miss?: (h: Hand) => boolean } = {},
  hands: readonly Hand[] = ['low', 'high'],
) => {
  audio.now += 1000;
  const from = audio.now;
  await click(button);
  const { on } = audio;
  const lead = duet.high.bar!;
  const pace = PACE * FEELS[duet.high.unit ?? 1].pace;
  const due = hands
    .flatMap((hand) =>
      starts(duet[hand].beats).flatMap((b, i) => (duet[hand].notes[i] === null ? [] : [{ hand, b }])),
    )
    .sort((a, b) => a.b - b.b);
  for (const { hand, b } of due) {
    if (miss(hand)) continue;
    audio.now = from + (lead + b) * pace * 1000;
    await act(async () => hit(hand));
  }
  await act(async () => {
    audio.now = from + (lead + lengthOf(duet.high)) * pace * 1000;
    on!.onComplete();
  });
};

describe('two hands', () => {
  const to = async (screens: number) => {
    open('rhythm.hands');
    for (let i = 0; i < screens; i++) await click(/^(Next|Done)/);
  };
  it('are first only heard, both lines at once', async () => {
    await to(0);
    expect(all('.ft-drums')).toHaveLength(0);
    await click('Listen');
    const sounding = new Set(audio.phrases.at(-1)!.map((n) => midi(n.note)));
    expect([sounding.has(72), sounding.has(48)]).toEqual([true, true]);
    await finish();
    expect(ready()).toBe(true);
  });
  it('one hand is tapped while the other line sounds', async () => {
    await to(1);
    const [a, b] = rhythms();
    expect(all('.ft-drums button')).toHaveLength(1);
    await play('Start', a, {}, ['low']);
    // Its own line is left to the learner.
    const pitches = audio.phrases.find((p) => p.length > 4)!.map((n) => midi(n.note));
    expect(pitches).toContain(72);
    expect(heading()).toMatch(/^✓/);
    await play('Another rhythm', b, {}, ['low']);
    expect(ready()).toBe(true);
  });
  it('both are tapped, with two fingers or with F and J, and then the step has been done', async () => {
    await to(3);
    const made = rhythms();
    await play('Start', made[0]);
    expect(heading()).toMatch(/^✓/);
    await play('Another rhythm', made[1], { hit: byKey });
    expect(heading()).toMatch(/^✓/);
    expect(ready()).toBe(false);
    await play('Another rhythm', made[2]);
    expect(ready()).toBe(true);
    expect(useFront.getState().steps).toEqual({ 'rhythm.hands': 1 });
  });
  it('when one hand goes wrong it says which', async () => {
    await to(3);
    const [a] = rhythms();
    await play('Start', a, { miss: (h) => h === 'low' });
    expect(heading()).toBe('✗Nearly. Once more');
    expect(copy()).toBe('Look at the left hand.');
    expect(ready()).toBe(false);
    expect(all('.ft-actions [data-main]')[0].textContent).toContain('Again, slower');
  });
});

describe('two hands that both have more to do', () => {
  it('are tapped in 4/4 and then in 6/8, and the step has been done', async () => {
    open('rhythm.both');
    for (let i = 0; i < 3; i++) await click(/^(Next|Done)/);
    expect(all('.ft-drums button')).toHaveLength(2);
    const made = twoHands(seeded(SEED * 2 ** 32), 3, 'both');
    for (const [i, duet] of made.entries()) {
      expect(useFront.getState().steps).toEqual({});
      await play(i ? 'Another rhythm' : 'Start', duet, { hit: i % 2 ? byKey : byFinger });
      expect(heading(), String(i)).toMatch(/^✓/);
    }
    expect(useFront.getState().steps).toEqual({ 'rhythm.both': 1 });
  });
});

describe('singing one line and tapping the other', () => {
  it('has one drum, gives the first note alone when sung without help, and keeps the tune to itself', async () => {
    open('sing.two');
    for (let i = 0; i < 3; i++) await click(/^(Next|Done)/);
    expect(all('.ft-drums button')).toHaveLength(1);
    expect(copy()).toBe('Only the first note is given.');
    await click('Start');
    // What sounds of the tune: one note, at the very start. The rest is the beat, high and dry.
    const tuned = audio.phrases.at(-1)!.filter((n) => n.duration > 1);
    expect(tuned.map((n) => n.at)).toEqual([0]);
  });
  it('has not been sung because the rhythm was right: the tune is heard, and the learner says', async () => {
    const done = vi.fn();
    const duets = rhythms().slice(0, 2);
    const Alone = () => (
      <TwoHands
        player={usePlayer()}
        done={done}
        label="Sing and tap"
        ask="Now sing it alone"
        won="Two lines, on your own!"
        more="Another tune"
        duets={duets}
        paces={[PACE]}
        taps={['low']}
        give
        staff
      />
    );
    render(<Alone />);
    for (const [i, duet] of duets.entries()) {
      await play(i ? 'Another tune' : 'Start', duet, {}, ['low']);
      expect(heading()).toBe('✓The rhythm held');
      await click('Hear the tune');
      expect(heading()).toBe('✓Listen');
      await finish();
      expect(heading()).toBe('✓Was it the same?');
      if (!i) {
        // Not yet: heard again, to be sung again.
        await click('Not yet');
        await finish();
        expect(heading()).toBe('Sing it once more');
        expect(all('.ft-actions [data-call]').map((b) => b.textContent)).toEqual(['▶Again']);
      }
      expect(done).not.toHaveBeenCalled();
      await click('Yes');
      expect(heading()).toBe('✓Two lines, on your own!');
    }
    expect(done).toHaveBeenCalledTimes(1);
  });
});
