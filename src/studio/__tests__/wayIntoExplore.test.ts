import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'fermatina.studio.explore.v1';
/** The page loaded again, on an entry of ours or on none. */
async function load(ours: boolean) {
  vi.resetModules();
  history.replaceState(ours ? { fm: 1, i: 3, v: 'explore', l: 0 } : null, '');
  const session = await import('../session');
  return { ...session, now: session.useStudio.getState };
}
const clear = () => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, '', '/');
};
beforeEach(clear);
afterEach(clear);

describe('Explore, when the page is loaded again over it', () => {
  it('still has what it was opened from behind it: its first page, and the lesson', async () => {
    let app = await load(false);
    app.setStudio({ path: 'learn' });
    app.openExplore();
    app.showTopic('keys');
    app.setStudio({ tools: true });
    app = await load(true);
    expect(app.now()).toMatchObject({
      path: 'explore',
      topic: 'keys',
      tools: true,
      map: true,
      visit: false,
      kept: false,
    });
    app.toExplore();
    app.showPath('learn');
    expect(sessionStorage.getItem(KEY)).toBeNull();
  });
  it('goes back to the lesson a tool was opened from, and keeps what there is to play', async () => {
    let app = await load(false);
    app.setStudio({ path: 'learn' });
    app.showInExplore('chords');
    app = await load(true);
    expect(app.now()).toMatchObject({ tools: true, visit: true, kept: false });
    app.setStudio({ path: 'learn' });
    app.openExplore('along');
    app = await load(true);
    expect(app.now()).toMatchObject({ tools: false, free: 'along', visit: true, map: true });
  });
  it('an address typed anew, or a tab that kept nothing, has nothing behind it', async () => {
    let app = await load(false);
    app.setStudio({ path: 'learn' });
    app.showInExplore('chords');
    app = await load(false);
    expect(app.now()).toMatchObject({ path: 'explore', tools: true, map: false, visit: false, kept: true });
    sessionStorage.clear();
    app = await load(true);
    expect(app.now()).toMatchObject({ map: false, visit: false, kept: true });
  });
  it.each(['{', 'null', '7', '{"map":1,"visit":"yes","free":"drums"}'])(
    'what makes no sense is not read: %s',
    async (kept) => {
      const app = await load(false);
      app.setStudio({ path: 'explore', tools: true });
      sessionStorage.setItem(KEY, kept);
      const now = (await load(true)).now();
      expect(now).toMatchObject({ map: false, visit: false, free: null });
    },
  );
});
