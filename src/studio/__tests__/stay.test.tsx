import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  playTimedNotes: () => undefined,
}));
const KEY = 'fermatina.studio.line.v1';
class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
/** The page thrown away and loaded again. */
async function reload() {
  cleanup();
  vi.resetModules();
  (await import('../session')).setStudio({ welcome: true });
  return {
    front: await import('../front/front'),
    Songs: (await import('../front/Songs')).default,
    Lead: (await import('../lesson/LeadLesson')).default,
    place: await import('../lesson/place'),
  };
}
const key = (midi: number) =>
  act(
    async () =>
      void fireEvent.click(document.querySelector(`.ft-board [data-midi="${midi}"]`)!, { detail: 0 }),
  );

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.resetModules();
});

describe('a line half played, when the page is loaded again', () => {
  it('goes on from the same note of a song', async () => {
    let app = await reload();
    act(() => app.front.showSong('joy'));
    render(<app.Songs />);
    for (const n of [64, 64, 65]) await key(n);
    expect(screen.getByText(/ 3 \/ 30/)).toBeTruthy();

    app = await reload();
    act(() => app.front.showSong('joy'));
    render(<app.Songs />);
    expect(screen.getByText(/ 3 \/ 30/)).toBeTruthy();
    await key(67);
    expect(screen.getByText(/ 4 \/ 30/)).toBeTruthy();
  });
  it('waits while something found by the search is looked at', async () => {
    const app = await reload();
    act(() => app.front.showSong('joy'));
    render(<app.Songs />);
    for (const n of [64, 64, 65]) await key(n);
    cleanup();
    act(() => app.front.openDetour());
    act(() => app.front.showSkill('rhythm'));
    act(() => app.front.backFromDetour());
    expect(app.front.useFront.getState()).toMatchObject({ song: 'joy', skill: null, detour: null });
    render(<app.Songs />);
    expect(screen.getByText(/ 3 \/ 30/)).toBeTruthy();
  });
  it('and still does when the page is loaded again over what was looked at', async () => {
    let app = await reload();
    act(() => app.front.showSong('joy'));
    render(<app.Songs />);
    for (const n of [64, 64, 65]) await key(n);
    cleanup();
    act(() => app.front.openDetour());
    act(() => app.front.showSkill('rhythm'));
    app = await reload();
    expect(app.front.useFront.getState()).toMatchObject({ skill: 'rhythm', song: null, tune: false });
    act(() => app.front.backFromDetour());
    render(<app.Songs />);
    expect(screen.getByText(/ 3 \/ 30/)).toBeTruthy();
    // Back there, nothing waits any more; and what makes no sense is not read.
    for (const kept of [
      '{}',
      '[]',
      '{"detour":7}',
      '{"detour":{"lesson":"x","song":"y"},"over":{"skill":"z"}}',
    ]) {
      if (kept !== '{}') sessionStorage.setItem('fermatina.studio.detour.v1', kept);
      app = await reload();
      expect(app.front.useFront.getState()).toMatchObject({ skill: null });
    }
  });
  it('goes on in a lesson left for home and opened again next, and begins again after another one', async () => {
    const app = await reload();
    const { useLesson, openLesson } = app.place;
    const kept = () => sessionStorage.getItem(KEY);
    act(() => openLesson('lead'));
    sessionStorage.setItem(KEY, JSON.stringify({ x: 3 }));
    act(() => app.front.openHome());
    expect(useLesson.getState().open).toBeNull();
    act(() => openLesson('lead'));
    expect(kept()).not.toBeNull();
    act(() => app.front.openHome());
    act(() => openLesson('sign'));
    expect(kept()).toBeNull();
  });
  it('begins again when it was left with a button, or when what is kept makes no sense', async () => {
    let app = await reload();
    act(() => app.front.showSong('joy'));
    render(<app.Songs />);
    for (const n of [64, 64, 65]) await key(n);
    const [[line]] = Object.entries(JSON.parse(sessionStorage.getItem(KEY)!));
    act(() => app.front.showSong('list'));
    expect(sessionStorage.getItem(KEY)).toBeNull();
    for (const no of [30, 31, -1, 1.5, '3', null]) {
      sessionStorage.setItem(KEY, JSON.stringify({ [line]: no }));
      app = await reload();
      act(() => app.front.showSong('joy'));
      render(<app.Songs />);
      expect(screen.getByText(/ 0 \/ 30/)).toBeTruthy();
    }
    for (const no of ['[]', 'null', '{']) {
      sessionStorage.setItem(KEY, no);
      app = await reload();
      act(() => app.front.showSong('joy'));
      render(<app.Songs />);
      expect(screen.getByText(/ 0 \/ 30/)).toBeTruthy();
    }
  });
  it('goes on with a scale half built', async () => {
    let app = await reload();
    act(() => app.place.openLesson('lead'));
    render(<app.Lead />);
    for (const n of [59, 60, 62]) await key(n);
    expect(screen.getByText(/ 3 \/ 7/)).toBeTruthy();
    app = await reload();
    act(() => app.place.openLesson('lead'));
    render(<app.Lead />);
    expect(screen.getByText(/ 3 \/ 7/)).toBeTruthy();
  });
});

describe('a song on paper', () => {
  it('has all its lines, whichever is on the screen, and only while it prints', async () => {
    const app = await reload();
    act(() => app.front.showSong('star'));
    render(<app.Songs />);
    expect(document.querySelector('.ft-onpaper')).toBeNull();
    act(() => void dispatchEvent(new Event('beforeprint')));
    expect(document.querySelectorAll('.ft-onpaper .ft-paper')).toHaveLength(3);
    expect(document.querySelector('.ft-onpaper h1')!.textContent).toContain('Twinkle');
    act(() => void dispatchEvent(new Event('afterprint')));
    expect(document.querySelector('.ft-onpaper')).toBeNull();
  });
});
