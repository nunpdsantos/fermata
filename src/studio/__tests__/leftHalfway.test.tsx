import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  playTimedNotes: () => undefined,
}));
const FRONT = 'fermatina.studio.front.v1';
const LESSON = 'fermatina.studio.lesson.v1';
const saved = () => JSON.parse(localStorage.getItem(FRONT) ?? '{}');
class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
/** The page loaded again: every store reads what the browser kept. */
async function reload() {
  cleanup();
  vi.resetModules();
  // A first visit, not over yet, as main.tsx tells the session.
  (await import('../session')).setStudio({ welcome: true });
  return {
    ...(await import('../front/front')),
    FirstTune: (await import('../front/FirstTune')).default,
    Home: (await import('../front/Home')).default,
    Practice: (await import('../practice/Practice')).Practice,
  };
}
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const click = (name: string | RegExp) =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name })));
const target = () => document.querySelector<HTMLElement>('.ft-board [data-target]')!;

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  localStorage.setItem('fermatina.edition', 'classic-kept');
  vi.resetModules();
});

describe('the first tune, left half-way', () => {
  it('goes on from the same note, and home says so; played to its end, it begins again', async () => {
    let { FirstTune, ...front } = await reload();
    render(<FirstTune />);
    for (let i = 0; i < 7; i++) await act(async () => void fireEvent.click(target(), { detail: 0 }));
    expect(saved().note).toBe(7);

    ({ FirstTune, ...front } = await reload());
    render(<FirstTune />);
    expect(screen.getByText('7 / 15', { selector: '.ft-tally' })).toBeTruthy();
    act(() => front.openHome());
    cleanup();
    render(<front.Home />);
    expect(heading()).toBe('Your first tune');
    await click('Carry on · 7 / 15');
    cleanup();
    render(<FirstTune />);
    for (let i = 7; i < 15; i++) await act(async () => void fireEvent.click(target(), { detail: 0 }));
    expect(heading()).toBe('✓You played it!');
    expect(saved()).toMatchObject({ played: true });
    expect(saved().note).toBeUndefined();
  });
  it('reads no note there is not', async () => {
    for (const note of [15, -1, 2.5, '7', null]) {
      localStorage.setItem(FRONT, JSON.stringify({ note }));
      expect((await reload()).useFront.getState().note).toBe(0);
    }
  });
  it('says which key is next to whoever cannot see it lit', async () => {
    const { FirstTune } = await reload();
    render(<FirstTune />);
    const said = () => document.querySelector('.ft-board [aria-live]')!.textContent;
    expect(said()).toBe('Next: ' + target().getAttribute('aria-label'));
    const first = said();
    for (let i = 0; i < 2; i++) await act(async () => void fireEvent.click(target(), { detail: 0 }));
    expect(said()).toBe('Next: ' + target().getAttribute('aria-label'));
    expect(said()).not.toBe(first);
  });
});

describe('an exercise, left half-way', () => {
  const screens = Object.fromEntries(
    ['one', 'two', 'three'].map((name) => [
      name,
      ({ done }: { done: () => void }) => (
        <button onClick={done}>
          <h1>{name}</h1>
        </button>
      ),
    ]),
  );
  const player = { stop: () => undefined } as never;
  it('opens again at the same screen after a reload, and from home', async () => {
    let app = await reload();
    act(() => app.useFront.setState({ past: true, tune: false }));
    act(() => app.openPractice('read.bass'));
    render(<app.Practice id="read.bass" player={player} screens={screens} />);
    await click(/^(Next|Done)/);
    expect(heading()).toBe('two');
    expect(saved()).toMatchObject({ practice: 'read.bass', left: { 'read.bass': 1 } });

    app = await reload();
    expect(app.useFront.getState().practice).toBe('read.bass');
    render(<app.Practice id="read.bass" player={player} screens={screens} />);
    expect(heading()).toBe('two');
    // Home, and home is where the next visit opens; the exercise keeps its place.
    act(() => app.openHome());
    expect(saved().practice).toBeUndefined();
    app = await reload();
    expect(app.useFront.getState()).toMatchObject({ practice: null, left: { 'read.bass': 1 } });

    // Done, its place is forgotten: the next time is a new one, from the beginning.
    render(<app.Practice id="read.bass" player={player} screens={screens} />);
    await click(/^(Next|Done)/);
    await click('three');
    expect(app.useFront.getState()).toMatchObject({ left: {}, steps: { 'read.bass': 1 } });
    await click(/Back/);
    expect(app.useFront.getState().left).toEqual({});
  });
  it('what goes wrong once it has been done is not of the next time', async () => {
    const app = await reload();
    const { Slips } = await import('../lesson/place');
    const { useContext } = await import('react');
    const One = ({ done }: { done: () => void }) => {
      const slip = useContext(Slips);
      return (
        <>
          <h1>one</h1>
          <button onClick={slip}>wrong</button>
          <button onClick={done}>right</button>
        </>
      );
    };
    const go = () => render(<app.Practice id="read.bass" player={player} screens={{ one: One }} />);
    const { dayOf } = await import('../front/dayPlan');
    go();
    for (let i = 0; i < 4; i++) await click('wrong');
    await click('right');
    await click('wrong');
    cleanup();
    act(() => app.useFront.setState({ when: { 'read.bass': [dayOf() - 3, 1] } }));
    localStorage.clear();
    go();
    await click('right');
    // Without a fault it waits longer than last time.
    expect(app.useFront.getState().when['read.bass']).toEqual([dayOf(), 2]);
  });
  it('gone past to its end begins again; one that has fewer screens now opens at its last', async () => {
    const app = await reload();
    render(<app.Practice id="read.bass" player={player} screens={screens} />);
    for (let i = 0; i < 3; i++) await click(/^(Next|Done)/);
    expect(app.useFront.getState()).toMatchObject({ left: {}, passed: ['read.bass'], practice: null });
    cleanup();
    act(() => app.useFront.setState({ left: { 'read.bass': 9 } }));
    render(<app.Practice id="read.bass" player={player} screens={screens} />);
    expect(heading()).toBe('three');
  });
  it('waits behind an open lesson, and what cannot be read is left out', async () => {
    localStorage.setItem(FRONT, JSON.stringify({ practice: 'read.bass', left: { 'read.bass': 'x', no: 2 } }));
    expect((await reload()).useFront.getState()).toMatchObject({ practice: 'read.bass', left: {} });
    localStorage.setItem(FRONT, JSON.stringify({ practice: 'read.bass' }));
    localStorage.setItem(LESSON, JSON.stringify({ open: 'high', at: {} }));
    expect((await reload()).useFront.getState().practice).toBeNull();
  });
});
