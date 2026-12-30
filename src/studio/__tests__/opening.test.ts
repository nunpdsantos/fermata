/**
 * What Studio opens on (release 24): the course for everybody, the first tune
 * for a newcomer only, and Explore on its first page.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FRONT_KEY } from '../courseSave';

const NAV = 'fermatina.studio.navigation.v1';
/** The app as a page load finds it, in main.tsx's order: the first-visit gate, the session, then the course. */
async function open(address = '/') {
  vi.resetModules();
  history.replaceState(null, '', address);
  const { bootWelcome, useWelcomeStore } = await import('../../state/welcomeGate');
  bootWelcome();
  const session = await import('../session');
  session.setStudio({ welcome: useWelcomeStore.getState().open });
  const { openCourse, openHome, useFront } = await import('../front/front');
  const { useAppStore } = await import('../../state/store');
  return { ...session, at: () => session.useStudio.getState(), openCourse, openHome, front: useFront.getState(), app: useAppStore };
}
const saved = () => JSON.parse(localStorage.getItem(NAV)!);
const used = () => {
  localStorage.setItem('music-theory-app', '{"state":{},"version":6}');
  localStorage.setItem('fermata-welcome-v1', 'seen');
};

beforeEach(() => localStorage.clear());

describe('what opens', () => {
  it('a newcomer: the first tune, and the simple Explore', async () => {
    const { at, front } = await open();
    expect(at()).toMatchObject({ path: 'learn', tools: false, kept: false, welcome: true });
    expect(front).toMatchObject({ tune: true, past: false });
  });
  it('a newcomer who went no further comes back to the first tune', async () => {
    await open();
    localStorage.setItem('music-theory-app', '{"state":{},"version":6}');
    expect((await open()).front.tune).toBe(true);
  });
  it('whoever has used the app: the path, and every tool, with nothing written about the tune', async () => {
    used();
    for (const nav of [null, '{"topic":"scales","path":"learn"}']) {
      if (nav) localStorage.setItem(NAV, nav);
      const { at, front } = await open();
      expect(at()).toMatchObject({ path: 'learn', tools: true, kept: true });
      expect(front).toMatchObject({ tune: false, past: true, played: false });
      expect(localStorage.getItem(FRONT_KEY)).toBeNull();
    }
  });
  it("the testers' link opens Learn, wherever the learner was", async () => {
    used();
    localStorage.setItem(NAV, '{"topic":"scales","path":"explore","tools":true}');
    expect((await open('/?try=start')).at().path).toBe('learn');
    expect(location.search).toBe('');
  });
  it('whoever says they play: home, with every tool in Explore (main.tsx offers their lesson)', async () => {
    expect((await open('/?start=player')).at()).toMatchObject({ path: 'learn', tools: true, kept: true });
  });
  it.each(['/?chord=Em', '/?key=D&scale=major', '/?prog=G,D', '/?start=theory'])(
    '%s opens every tool, for a newcomer too',
    async (address) => {
      expect((await open(address)).at()).toMatchObject({ path: 'explore', tools: true, kept: true });
    },
  );
});

describe('Lessons', () => {
  it('brings back the lesson left for Explore or the Quiz, and there goes to the map', async () => {
    used();
    const { at, app, openCourse, openExplore } = await open('/?try=beat');
    const { useLesson } = await import('../lesson/place');
    const { useFront } = await import('../front/front');
    const now = () => [app.getState().view, at().path, useLesson.getState().open, useFront.getState().course];
    openExplore();
    openCourse();
    expect(now()).toEqual(['explore', 'learn', 'beat', false]);
    app.getState().setView('drill');
    openCourse();
    expect(now()).toEqual(['explore', 'learn', 'beat', false]);
    openCourse();
    expect(now()).toEqual(['explore', 'learn', null, true]);
    openExplore();
    openCourse();
    expect(now()).toEqual(['explore', 'learn', null, true]);
  });
});

describe('Explore', () => {
  it('opens on its first page from anywhere; a reload stays on the tool that was open', async () => {
    const { at, openHome, openExplore, setStudio } = await open();
    openExplore();
    expect(at()).toMatchObject({ path: 'explore', tools: false, free: null, map: true });
    setStudio({ tools: true });
    expect(saved().tools).toBe(true);
    openHome();
    openExplore();
    expect(at()).toMatchObject({ path: 'explore', tools: false, free: null });
    openExplore('along');
    expect(at()).toMatchObject({ tools: false, free: 'along' });
    openExplore();
    expect(at().free).toBeNull();
    expect((await open()).at()).toMatchObject({ path: 'explore', tools: false, free: null, map: false });
    setStudio({ tools: true });
    // What each page load keeps is what was last saved.
    localStorage.setItem(NAV, JSON.stringify({ ...saved(), path: 'explore', tools: true }));
    expect((await open()).at()).toMatchObject({ path: 'explore', tools: true, kept: true });
  });
  it('a save left on the old "Explain this" opens the tool it was about', async () => {
    used();
    localStorage.setItem(NAV, '{"topic":"scales","path":"explain"}');
    expect((await open()).at()).toMatchObject({ topic: 'scales', path: 'explore', tools: true });
  });
  it('knows where Back goes: to Learn from its own screen, not from a theory lesson', async () => {
    used();
    const { at, app, openExplore, showInExplore, showPath } = await open();
    openExplore();
    expect(at().map).toBe(true);
    showPath('learn');
    expect(at().map).toBe(false);
    app.getState().setView('learn');
    openExplore();
    expect(at()).toMatchObject({ path: 'explore', map: false });
    expect(app.getState().view).toBe('explore');
    showPath('learn');
    app.getState().setView('learn');
    showInExplore('keys');
    expect(at()).toMatchObject({ topic: 'keys', tools: true, map: false });
  });
  it('keeps "Try it" over a reload, and home leaves it', async () => {
    used();
    const { showPath } = await open();
    showPath('try');
    const { at, openHome } = await open();
    expect(at().path).toBe('try');
    openHome();
    expect(at().path).toBe('learn');
  });
});
