import { beforeEach, describe, expect, it, vi } from 'vitest';
import { brokenTry, pickBootView, songIn } from '../../state/bootView';
import { FRONT_KEY } from '../courseSave';

/** The course as it opens at an address, with what was saved before. */
async function openAt(url: string, saved?: object) {
  localStorage.clear();
  if (saved) localStorage.setItem(FRONT_KEY, JSON.stringify(saved));
  history.replaceState(null, '', url);
  vi.resetModules();
  const { useFront } = await import('../front/front');
  return useFront.getState();
}
beforeEach(() => localStorage.clear());

describe("a song's own address", () => {
  it('opens Studio on that song, for a newcomer too, and changes nothing of theirs', async () => {
    expect(songIn('?song=twinkle')).toBe('twinkle');
    expect(pickBootView('?song=twinkle', 'drill', { v: 'learn' })).toBe('explore');
    const { EARNED } = await import('../front/course');
    const id = Object.keys(EARNED)[0];
    expect(await openAt(`/?song=${id}&utm=x`)).toMatchObject({
      song: id,
      tune: false,
      played: false,
    });
    // It is said once: a reload is not sent there again.
    expect(location.search).toBe('?utm=x');
    // But it is still open, and nothing else is written down.
    const kept = () => JSON.parse(localStorage.getItem(FRONT_KEY)!);
    expect(kept()).toMatchObject({ played: false, song: id });
    expect(await openAt('/', kept())).toMatchObject({ song: id, tune: false, played: false });
    const saved = { played: true, level: 2, steps: { 'read.five': 1 } };
    expect(await openAt(`/?song=${id}`, saved)).toMatchObject({ song: id, played: true, level: 2 });
    expect(kept()).toMatchObject({ ...saved, song: id });
  });
  it('of a piece for one instrument opens on that one, and of a tune on whichever they have', async () => {
    const at = async (id: string) => {
      await openAt('/?song=' + id);
      return (await import('../../state/store')).useAppStore.getState().instrument;
    };
    expect(await at('hands-mary')).toBe('piano');
    expect(await at('joy')).toBe('piano');
    expect(await at('thumb-mary')).toBe('guitar');
  });
  it('that is not one of ours opens the list, which says so; opened from there, it says it no more', async () => {
    expect(await openAt('/?song=toString')).toMatchObject({ song: 'list', tune: false, lost: true });
    expect(location.search).toBe('');
    expect(await openAt('/?song=%3Cb%3E', { played: true })).toMatchObject({ song: 'list', lost: true });
    const { showSong, useFront } = await import('../front/front');
    showSong('joy');
    showSong('list');
    expect(useFront.getState().lost).toBe(false);
  });
  it('of something to try that is not here is known for what it is', () => {
    expect(['?try=removed', '?try='].map(brokenTry)).toEqual([true, true]);
    expect(['', '?try=start', '?try=tune', '?try=level', '?try=lead', '?song=x'].map(brokenTry)).toEqual(
      Array(6).fill(false),
    );
  });
});

describe('the address of "Find my level"', () => {
  it('asks at once, a newcomer too, and leaves what was open where it was', async () => {
    expect(pickBootView('?try=level', 'learn')).toBe('explore');
    expect(await openAt('/?try=level&lang=en')).toMatchObject({ placing: true, tune: false, song: null });
    expect(location.search).toBe('?lang=en');
    expect(await openAt('/?try=level', { played: true, song: 'joy' })).toMatchObject({
      placing: true,
      song: null,
    });
  });
});

describe('"Find my level", left for something else', () => {
  it('does not come back over what was asked for after it', async () => {
    const { placeAt, placedAt } = await import('../front/front');
    for (const url of ['/?song=joy', '/?try=tune', '/?try=start', '/?try=five']) {
      placeAt({ grade: 2, read: null });
      expect((await openAt(url)).placing, url).toBe(false);
      expect(placedAt(), url).toBeNull();
    }
    placeAt({ grade: 2, read: null });
    expect((await openAt('/')).placing).toBe(true);
    placeAt(null);
  });
});

describe('two tabs of the course', () => {
  const day = [{ slot: 'warm', id: 'hand.sit' }, { slot: 'lesson' }] as const;
  /** This tab, and what another writes after it was opened. */
  async function beside(mine: object, theirs: object) {
    const { dayOf } = await import('../front/dayPlan');
    const today = dayOf();
    await openAt('/', { played: true, today: { day: today, of: { 1: day } }, ...mine });
    const other = {
      played: true,
      today: { day: today, of: { 1: [{ ...day[0], done: true }, day[1]] } },
      ...theirs,
    };
    localStorage.setItem(FRONT_KEY, JSON.stringify(other));
    return {
      ...(await import('../front/front')),
      today,
      kept: () => JSON.parse(localStorage.getItem(FRONT_KEY)!),
    };
  }
  it('what was done today in one stays done when the other opens a song', async () => {
    const { showSong, useFront, kept } = await beside({}, {});
    showSong('joy');
    expect(kept().today.of[1][0]).toMatchObject({ id: 'hand.sit', done: true });
    expect(useFront.getState().today!.of[1]![0]).toMatchObject({ done: true });
  });
  it('a tab left open overnight takes the day the other has made', async () => {
    const { openToday, today, kept, useFront } = await beside({}, {});
    useFront.setState({ today: { day: today - 1, of: { 1: day } } });
    openToday();
    expect(useFront.getState().today).toMatchObject({ day: today, of: { 1: [{ done: true }, {}] } });
    expect(kept().today.of[1][0].done).toBe(true);
  });
  it('come back to, it knows what was done meanwhile, and writes nothing', async () => {
    const theirs = {
      steps: { 'read.five': 2 },
      known: ['joy'],
      timed: ['joy'],
      passed: ['read.octave'],
      song: 'star',
    };
    const { useFront } = await beside({ steps: { 'read.five': 1 } }, theirs);
    const { LESSON_KEY } = await import('../courseSave');
    const { useLesson } = await import('../lesson/place');
    const lessons = JSON.stringify({ open: 'key', at: { five: { step: 0, runs: 1, done: true } } });
    localStorage.setItem(LESSON_KEY, lessons);
    const before = localStorage.getItem(FRONT_KEY);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(useFront.getState()).toMatchObject({
      steps: { 'read.five': 2 },
      known: ['joy'],
      passed: ['read.octave'],
      song: null,
    });
    expect(useLesson.getState().at.five.done).toBe(true);
    expect([localStorage.getItem(LESSON_KEY), localStorage.getItem(FRONT_KEY)]).toEqual([lessons, before]);
  });
  it('a save that cannot be read stops nothing: what is done from now on is kept', async () => {
    localStorage.setItem(FRONT_KEY, '{"played":tr');
    history.replaceState(null, '', '/');
    vi.resetModules();
    const { finishTune } = await import('../front/front');
    finishTune();
    expect(JSON.parse(localStorage.getItem(FRONT_KEY)!)).toMatchObject({ played: true });
  });
});

describe('what was saved by an earlier release', () => {
  it('loads unchanged, with no day and nothing said of when', async () => {
    const saved = { played: true, level: 1, steps: { 'read.five': 2 }, passed: ['read.octave'] };
    expect(await openAt('/', saved)).toMatchObject({ steps: { 'read.five': 2 }, when: {}, today: null });
    expect(await openAt('/', { ...saved, when: 'x', today: [1] })).toMatchObject({ when: {}, today: null });
  });
});
