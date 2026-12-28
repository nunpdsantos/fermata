import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pickBootView, songIn } from '../../state/bootView';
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
    expect(localStorage.getItem(FRONT_KEY)).toBeNull();
    const saved = { played: true, level: 2, steps: { 'read.five': 1 } };
    expect(await openAt(`/?song=${id}`, saved)).toMatchObject({ song: id, played: true, level: 2 });
    expect(JSON.parse(localStorage.getItem(FRONT_KEY)!)).toEqual(saved);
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
  it('that is not one of ours opens the app as always', async () => {
    expect(await openAt('/?song=toString')).toMatchObject({ song: null });
    expect(await openAt('/?song=%3Cb%3E', { played: true })).toMatchObject({ song: null, tune: false });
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

describe('what was saved by an earlier release', () => {
  it('loads unchanged, with no day and nothing said of when', async () => {
    const saved = { played: true, level: 1, steps: { 'read.five': 2 }, passed: ['read.octave'] };
    expect(await openAt('/', saved)).toMatchObject({ steps: { 'read.five': 2 }, when: {}, today: null });
    expect(await openAt('/', { ...saved, when: 'x', today: [1] })).toMatchObject({ when: {}, today: null });
  });
});
