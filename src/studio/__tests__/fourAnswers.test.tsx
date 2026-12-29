import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LESSON_KEY } from '../courseSave';

vi.mock('../../components/drill/answerAudio', () => ({ playAnswerAudio: vi.fn() }));
const NAVIGATION = 'fermatina.studio.navigation.v1';
const EDITION = 'fermatina.edition';
const WELCOME = 'fermata-welcome-v1';

/** The app as a browser with this in it opens it: Studio, and the welcome judged before anything is written. */
async function boot(saved: Record<string, string> = {}) {
  localStorage.clear();
  for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
  return reload();
}
async function reload() {
  vi.resetModules();
  (await import('../../state/welcomeGate')).bootWelcome();
  const session = await import('../session');
  // As main.tsx does; it is also what writes the session down.
  session.setStudio({ welcome: false });
  return session;
}
const kept = () => JSON.parse(localStorage.getItem(NAVIGATION)!);

beforeEach(() => localStorage.clear());
afterEach(async () => {
  cleanup();
  localStorage.clear();
  localStorage.setItem(EDITION, 'classic-kept');
  vi.resetModules();
});

describe('who is offered Classic', () => {
  it('nobody who came straight to the new version, not even once they have used the Quiz', async () => {
    expect((await boot()).useStudio.getState().classic).toBe(false);
    expect(kept().classic).toBe(false);
    localStorage.setItem('fermata-drill-v1', '{"state":{"introDone":true},"version":3}');
    expect((await reload()).useStudio.getState().classic).toBe(false);
    // The welcome is settled by now, which would say "used before" to a session that had not been told.
    expect(localStorage.getItem(WELCOME)).toBe('seen');
  });
  it('whoever used the app before the new version, or has switched between the two', async () => {
    const used = { 'music-theory-app': '{"state":{"instrument":"guitar"},"version":6}' };
    expect((await boot(used)).useStudio.getState().classic).toBe(true);
    expect(
      (await boot({ ...used, [WELCOME]: 'seen', [NAVIGATION]: '{"path":"learn"}' })).useStudio.getState()
        .classic,
    ).toBe(true);
    expect(
      (await boot({ [EDITION]: 'studio', [NAVIGATION]: '{"classic":false}' })).useStudio.getState().classic,
    ).toBe(true);
  });
  it('not a newcomer of the last releases, whose session says nothing of it yet', async () => {
    const saved = {
      [WELCOME]: 'pending',
      [NAVIGATION]: '{"path":"learn"}',
      'music-theory-app': '{"state":{},"version":6}',
    };
    expect((await boot(saved)).useStudio.getState().classic).toBe(false);
  });
});

describe('the neck, chosen by looking', () => {
  const open = async () => {
    const { Voice } = await import('../lesson/parts');
    const { usePlayer } = await import('../lesson/usePlayer');
    const { setStudio } = await import('../session');
    const Panel = () => <Voice player={usePlayer()} />;
    render(<Panel />);
    act(() => setStudio({ panel: 'instrument' }));
  };
  const button = (name: string | RegExp) => screen.getByRole('button', { name });
  it('is asked the first time the guitar is taken, and only that; the default stays as it was', async () => {
    await boot();
    const { useAppStore } = await import('../../state/store');
    const { useStudio, setStudio } = await import('../session');
    act(() => useAppStore.getState().setInstrument('piano'));
    await open();
    expect(screen.queryByText('How do you see the neck?')).toBeNull();
    fireEvent.click(button('Guitar'));
    expect(useAppStore.getState()).toMatchObject({
      instrument: 'guitar',
      neckNutSide: 'right',
      neckTopString: 'low',
    });
    expect(button('Facing you').getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText('Nut position')).toBeNull();
    fireEvent.click(button('As in guitar books'));
    expect(useAppStore.getState()).toMatchObject({ neckNutSide: 'left', neckTopString: 'high' });
    expect(useStudio.getState().panel).toBeNull();
    expect(kept().neck).toBe(true);
    // From then on the guitar is taken with one press, and the panel has the pictures over the rest.
    act(() => setStudio({ panel: 'instrument' }));
    screen.getByText('Nut position');
    expect(button('As in guitar books').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(button('Piano'));
    act(() => setStudio({ panel: 'instrument' }));
    fireEvent.click(button('Guitar'));
    expect(useStudio.getState().panel).toBeNull();
    expect(useAppStore.getState()).toMatchObject({
      instrument: 'guitar',
      neckNutSide: 'left',
      neckTopString: 'high',
    });
  });
});

describe('the Quiz of the new course', () => {
  const done = (...ids: string[]) =>
    JSON.stringify({
      open: null,
      at: Object.fromEntries(ids.map((id) => [id, { step: 0, runs: 1, done: true }])),
    });
  const quiz = async (saved: Record<string, string>) => {
    await boot(saved);
    const { DrillView } = await import('../../views/DrillView');
    const { useDrillStore } = await import('../../state/drillStore');
    const { useAppStore } = await import('../../state/store');
    act(() => useAppStore.setState({ instrument: 'piano', view: 'drill' }));
    render(<DrillView />);
    return { useDrillStore, useAppStore };
  };
  it('has nothing to ask before the lessons have taught it, says when, and goes on with them', async () => {
    const { useAppStore } = await quiz({ [LESSON_KEY]: done('high', 'five') });
    expect(screen.getByTestId('drill-follow-empty').textContent).toMatch(
      /^Nothing to ask yet\. The first questions come with the lesson “The major scale”\. It is lesson \d+ of \d+ in grade 1\. Open it now →$/,
    );
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Go on with the lessons' }));
    await vi.waitFor(() => expect(useAppStore.getState().view).not.toBe('drill'));
  });
  it('asks what they have taught and nothing else', async () => {
    const { useDrillStore } = await quiz({ [LESSON_KEY]: done('scale', 'sign') });
    expect(screen.getByTestId('drill-follow-summary').textContent).toContain('Scales · So far: C, F, G');
    expect(screen.getByTestId('drill-follow-next').textContent).toContain('How far apart');
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    const { generateDrillBank } = await import('../../core/utils/drillBank');
    const { withCourse } = await import('../../data/courseUnlocks');
    const { isItemUnlocked, unlockedFor } = await import('../../data/drillUnlocks');
    const open = withCourse(unlockedFor([]), ['scale', 'sign'], new Set());
    const queue = useDrillStore.getState().activeSession!.queue;
    expect(queue.length).toBeGreaterThan(3);
    const bank = new Map(generateDrillBank().map((x) => [x.id, x]));
    expect(queue.filter((id) => !isItemUnlocked(open, bank.get(id)!))).toEqual([]);
  });
  it('is as it was for whoever has used it already', async () => {
    const { useDrillStore } = await quiz({
      'fermata-drill-v1': JSON.stringify({
        state: { introDone: true, settings: { length: 24, newPerSession: 4, families: {} } },
        version: 3,
      }),
    });
    expect(screen.queryByTestId('drill-follow-summary')).toBeNull();
    expect(useDrillStore.getState().activeSession).not.toBeNull();
  });
});
