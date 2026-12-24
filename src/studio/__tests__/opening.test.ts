/**
 * What Studio opens on (release 24): the course for everybody, the first tune
 * for a newcomer only, and Explore as each learner had it.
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
  const { useFront } = await import('../front/front');
  const { useAppStore } = await import('../../state/store');
  return { ...session, at: () => session.useStudio.getState(), front: useFront.getState(), app: useAppStore };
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
  it.each(['/?chord=Em', '/?key=D&scale=major', '/?prog=G,D', '/?start=theory', '/?start=player'])(
    '%s opens every tool, for a newcomer too',
    async (address) => {
      expect((await open(address)).at()).toMatchObject({ path: 'explore', tools: true, kept: true });
    },
  );
});

describe('Explore', () => {
  it('opens as it was left; its own tab, tapped there, goes to the simple one', async () => {
    const { at, openExplore, openLearn, setStudio } = await open();
    openExplore();
    expect(at()).toMatchObject({ path: 'explore', tools: false });
    setStudio({ tools: true });
    openLearn();
    openExplore();
    expect(at()).toMatchObject({ path: 'explore', tools: true });
    expect(saved().tools).toBe(true);
    openExplore();
    expect(at().tools).toBe(false);
    expect((await open()).at()).toMatchObject({ path: 'explore', tools: false });
  });
  it('keeps "Try it" over a reload, and the Learn tab leaves it for the path', async () => {
    used();
    const { showPath } = await open();
    showPath('try');
    const { at, openLearn } = await open();
    expect(at().path).toBe('try');
    openLearn();
    expect(at().path).toBe('learn');
  });
});
