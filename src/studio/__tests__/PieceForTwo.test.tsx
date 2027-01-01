import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { EARNED, type SongId } from '../front/course';
import { DUETS } from '../front/duets';
import { openHome, showSong, useFront } from '../front/front';
import Songs from '../front/Songs';
import { FEELS } from '../lesson/pulse';
import { momentsOf, pressesOf, wholeOf, type Duet, type Hand } from '../lesson/duet';
import { unplayed, useLesson } from '../lesson/place';
import { PACES } from '../lesson/staff';
import { forget } from '../lesson/stay';
import { all, click, copy, heading, performTwo, press, reset } from './helpers/lessonDriver';

reset();
const learned = (...ids: SongId[]) =>
  useLesson.setState({
    open: null,
    at: {
      ...unplayed(),
      ...Object.fromEntries(ids.map((id) => [EARNED[id], { step: 0, runs: 1, done: true }])),
    },
  });
beforeEach(() => {
  useFront.setState({
    played: true,
    tune: false,
    level: 0,
    song: 'list',
    shelf: null,
    known: [],
    places: {},
  });
  learned(...(Object.keys(EARNED) as SongId[]));
});
const low = (id: string) => (id.startsWith('hands') ? 60 : 48);
const piece = (id: string) => DUETS.find((d) => d.id === id)!;
const open = (id: SongId) => {
  useAppStore.setState({ instrument: id.startsWith('hands') ? 'piano' : 'guitar' });
  showSong(id);
  render(<Songs />);
};
const read = async (duet: Duet, hands: readonly Hand[], low: number) => {
  for (const { notes } of momentsOf(pressesOf(duet, hands))) await press(...notes.map((n) => n + low));
};
const pace = (id: string) => {
  const { slow = 1, lines } = piece(id);
  return PACES[0] * slow * FEELS[lines[0].unit ?? 1].pace;
};
const known = () => useFront.getState().known;
/** The menu that says which line is played. */
const line = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'What to practise' });

describe('a piece for two hands', () => {
  it('has a menu with its lines: a hard one is practised without failing first, one hand and then both', async () => {
    const { lines } = piece('hands-star');
    open('hands-star');
    const last = lines.length - 1;
    expect(line().options).toHaveLength(lines.length + 1);
    expect(line().selectedOptions[0].textContent).toBe('All of it');
    await act(async () => void fireEvent.change(line(), { target: { value: String(last) } }));
    for (const hands of [['right'], ['left'], ['right', 'left']] as Hand[][]) {
      expect(line().value).toBe(String(last));
      await read(lines[last], hands, 60);
      expect(heading()).toMatch(/^✓/);
      await act(async () => all('.ft-foot button').at(-1)!.click());
    }
    await performTwo('Start', lines[last], pace('hands-star'));
    expect(heading()).toBe('✓That line is yours');
    // A line is not the piece.
    expect(known()).toEqual([]);
    await click(/^Whole song/);
    expect(document.querySelector('.ft-lesson')!.getAttribute('data-step')).toBe('time');
  });
  it('of one line has no menu', () => {
    const short = DUETS.find((d) => d.lines.length === 1);
    if (!short) return;
    open(short.id);
    expect(screen.queryByRole('combobox')).toBeNull();
  });
  // The longest has some four hundred keys: three of each instrument by every step, and every one of them once below.
  it.each([
    'hands-mary',
    'hands-minuet',
    'hands-elise',
    'thumb-mary',
    'thumb-waltz',
    'thumb-allegretto',
  ] as SongId[])(
    '%s: right, left, both, with the beat, and on to the next',
    async (id) => {
      const whole = wholeOf(piece(id).lines);
      open(id);
      const names = id.startsWith('hands')
        ? ['Left hand', 'Both hands', 'With the beat']
        : ['Thumb', 'Fingers and thumb', 'With the beat'];
      for (const [i, hands] of ([['right'], ['left'], ['right', 'left']] as Hand[][]).entries()) {
        expect(document.querySelector('.ft-foot [data-ready]')).toBeNull();
        await read(whole, hands, low(id));
        // The way on is lit and says where it goes.
        expect(document.querySelector('.ft-foot [data-ready]')!.textContent).toBe(`${names[i]} ›`);
        await click(new RegExp(`^${names[i]}`));
      }
      expect(heading()).toMatch(/^Count (to \d|two bars), then play$/);
      await performTwo('Start', whole, pace(id), { low: low(id) });
      expect(heading()).toBe('✓You played it!');
      expect(known()).toEqual([id]);
      await click(/^Next song/);
      const next = useFront.getState().song as SongId;
      expect(next).not.toBe(id);
      expect(next.slice(0, 5)).toBe(id.slice(0, 5));
    },
    30_000,
  );
  it.each(DUETS.map((d) => d.id))(
    '%s can be read to its end with both hands',
    async (id) => {
      open(id);
      const whole = wholeOf(piece(id).lines);
      for (let i = 0; i < 2; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
      // Every key it asks for is on the keyboard or the neck that is shown, and opens the way on.
      const keys = new Set(all('.ft-board [data-midi]').map((x) => Number(x.dataset.midi)));
      for (const { n } of pressesOf(whole)) expect(keys).toContain(n + low(id));
      const last = piece(id).lines.length > 3 && pressesOf(whole).length > 150;
      if (!last) {
        await read(whole, ['right', 'left'], low(id));
        expect(known()).toEqual([id]);
      }
    },
    30_000,
  );
  it.each(['hands-birthday', 'thumb-birthday'] as SongId[])(
    '%s waits with the beat for the lesson on its rhythm, and keeps nobody from it',
    async (id) => {
      learned('joy', id);
      open(id);
      const whole = wholeOf(piece(id).lines);
      for (let i = 0; i < 2; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
      await read(whole, ['right', 'left'], low(id));
      expect(known()).toEqual([id]);
      expect(copy()).toBe('Its own rhythm comes with “Four to a beat”, grade 3. Try it now');
      expect(document.querySelector('.ft-foot [data-ready]')!.textContent).not.toMatch(/With the beat/);
      await click('Try it now');
      expect(document.querySelector('.ft-lesson')!.getAttribute('data-step')).toBe('time');
      await performTwo('Start', whole, pace(id), { low: low(id) });
      expect(useFront.getState().timed).toContain(id);
    },
    30_000,
  );
  it('a hand alone does not make the piece known', async () => {
    open('hands-mary');
    await read(wholeOf(piece('hands-mary').lines), ['right'], 60);
    expect(heading()).toBe('✓That is the melody');
    expect(known()).toEqual([]);
  });
  it('a miss leads to its line: both hands slowly, with the beat, and the whole again; never to nowhere', async () => {
    const { lines } = piece('hands-star');
    const whole = wholeOf(lines);
    open('hands-star');
    for (let i = 0; i < 3; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
    await performTwo('Start', whole, pace('hands-star'), { wrong: (p) => p.at >= 16 && p.at < 32 });
    expect(heading()).toMatch(/^✗/);
    await click(/Just this line/);
    expect(line().selectedOptions[0].textContent).toBe('Line 2');
    await read(lines[1], ['right', 'left'], 60);
    await click(/^With the beat/);
    await performTwo('Start', lines[1], pace('hands-star'));
    expect(heading()).toBe('✓That line is yours');
    expect(known()).toEqual([]);
    await click(/^Whole song/);
    await performTwo('Start', whole, pace('hands-star'));
    expect([heading(), known()]).toEqual(['✓You played it!', ['hands-star']]);
  });
  it('is left by the way it came: a step at a time, to the list', async () => {
    open('hands-mary');
    await act(async () => all('.ft-foot button').at(-1)!.click());
    await click('Back');
    expect(document.querySelector('.ft-overline')!.textContent!.replace(/\s/g, ' ')).toMatch(/^Right hand/);
    await click('Songs');
    expect(heading()).toBe('Pick a song');
    expect(screen.getByRole('heading', { name: 'Both hands' })).toBeTruthy();
    act(() => openHome());
    expect(useFront.getState().song).toBeNull();
  });
  it('one whose lesson is to come is played by the green keys', async () => {
    learned();
    open('hands-minuet');
    expect(heading()).toBe('Tap what is green');
    expect(all('[data-target]').map((x) => x.dataset.midi)).toEqual(['74']);
    cleanup();
  });
  it('belongs to its instrument: another one has it as it is written there, or the tune alone, or not at all', async () => {
    const change = (instrument: 'piano' | 'guitar') => act(async () => useAppStore.setState({ instrument }));
    open('hands-minuet');
    await change('guitar');
    expect([
      useFront.getState().song,
      document.querySelector('.ft-overline')!.textContent!.replace(/\s/g, ' '),
    ]).toEqual(['thumb-minuet', 'Fingers · 0 / 64']);
    cleanup();
    open('hands-elise');
    await change('guitar');
    expect([useFront.getState().song, heading()]).toEqual(['elise', 'Read and play']);
    cleanup();
    open('hands-minor');
    await change('guitar');
    expect([useFront.getState().song, heading()]).toEqual(['list', 'Pick a song']);
    expect(screen.queryByText('Minuet in G minor (Petzold)')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Both hands' })).toBeNull();
  });
  it('says that it is written for standard tuning, and puts the guitar in it', async () => {
    useAppStore.setState({ guitarTuningId: 'open-g' });
    open('thumb-landler');
    expect(copy()).toContain('Written for standard tuning.');
    await click('Use it');
    expect(useAppStore.getState().guitarTuningId).toBe('standard');
    expect(copy()).not.toContain('standard');
  });
  it('one hand with the beat is said to be one, and does not make the piece known', async () => {
    const whole = wholeOf(piece('hands-mary').lines);
    open('hands-mary');
    for (let i = 0; i < 3; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
    await click('Left');
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['left'] });
    expect([heading(), known()]).toEqual(['✓One part, in time!', []]);
    // What is lit is what comes next in this piece, never the way out of it.
    expect(document.querySelector('.ft-foot [data-ready]')).toBeNull();
    const lit = () => document.querySelector('.ft-actions [data-call]')!.textContent;
    expect(lit()).toBe('Right hand');
    await click('Right hand');
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['right'] });
    expect([lit(), known()]).toEqual(['Both hands', []]);
    await click('Both hands');
    await performTwo('Start', whole, pace('hands-mary'));
    expect(known()).toEqual(['hands-mary']);
    cleanup();
  });
  it('with a mouse, where two keys cannot be pressed at once, one hand and then the other is the piece', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    const whole = wholeOf(piece('hands-mary').lines);
    open('hands-mary');
    for (let i = 0; i < 3; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['right'] });
    expect([copy(), known()]).toEqual(['Now the other one.', []]);
    await click('Left hand');
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['left'] });
    expect([heading(), known()]).toEqual(['✓You played it!', ['hands-mary']]);
    vi.unstubAllGlobals();
  });
  it('a hand played with the beat stays played, after Back or a reload', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    const whole = wholeOf(piece('hands-mary').lines);
    open('hands-mary');
    for (let i = 0; i < 3; i++) await act(async () => all('.ft-foot button').at(-1)!.click());
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['right'] });
    await click('Back');
    await act(async () => all('.ft-foot button').at(-1)!.click());
    expect(document.querySelector('.ft-whose [aria-pressed="true"]')!.textContent).toBe('Left');
    await performTwo('Start', whole, pace('hands-mary'), { hands: ['left'] });
    expect([heading(), known()]).toEqual(['✓You played it!', ['hands-mary']]);
    // All of it played, it begins anew.
    expect(sessionStorage.getItem('fermatina.studio.hands.v1')).toBe('{}');
    vi.unstubAllGlobals();
  });
  it('says that a right note was not where its finger is for, and only where it has one', async () => {
    const other = 'Right, but the finger is for another string.';
    /** How many of the places of its first note that is on the neck twice, with a finger or without, are said to be others. */
    const others = async (id: SongId, fingered: boolean) => {
      const presses = pressesOf(wholeOf(piece(id).lines), ['right']);
      const begin = async (to: number) => {
        cleanup();
        forget();
        useFront.setState({ places: {} });
        open(id);
        await press(...presses.slice(0, to).map((p) => p.n + low(id)));
      };
      const places = (i: number) => all(`.ft-board [data-midi="${presses[i].n + low(id)}"]`);
      await begin(0);
      let at = 0;
      while (!!presses[at].finger !== fingered || places(at).length < 2)
        await press(presses[at++].n + low(id));
      const count = places(at).length;
      let said = 0;
      for (let i = 0; i < count; i++) {
        await begin(at);
        await act(async () => void fireEvent.click(places(at)[i], { detail: 0 }));
        if (copy() === other) said++;
      }
      return [said, count];
    };
    for (const id of ['thumb-landler', 'thumb-carcassi'] as SongId[]) {
      const [said, count] = await others(id, true);
      expect(said, id).toBe(count - 1);
    }
    expect((await others('thumb-star', false))[0]).toBe(0);
  });
  it('left half-way, it goes on from the line and the way of playing it was left in', async () => {
    const { lines } = piece('hands-star');
    open('hands-star');
    await act(async () => all('.ft-foot button').at(-1)!.click());
    // The first line of the left hand, and two notes of the second.
    const left = momentsOf(pressesOf(wholeOf(lines), ['left']));
    const first = momentsOf(pressesOf(lines[0], ['left'])).length;
    for (const { notes } of left.slice(0, first + 2)) await press(...notes.map((n) => n + 60));
    await click('Back');
    expect(useFront.getState().places['hands-star']).toBeUndefined();
    // Back there, it goes on from that line.
    await act(async () => all('.ft-foot button').at(-1)!.click());
    expect(useFront.getState().places['hands-star']).toEqual({ step: 1, note: first });
    for (const { notes } of left.slice(first, first + 2)) await press(...notes.map((n) => n + 60));
    cleanup();
    forget();
    open('hands-star');
    expect(document.querySelector('.ft-overline')!.textContent!.replace(/\s/g, ' ')).toBe(
      `Left hand · ${first} / ${left.length}`,
    );
  });
});
