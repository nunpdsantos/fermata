/**
 * The boot address and a first visit.
 *
 * A19 (audit, 18 November 2026) — a door chosen on a public page
 * (`?start=<door>`): on a first visit `applyStartLink` saves who they are and
 * opens the view asked for, or Explore; sanitised as a shared link's values
 * are; a bad value is a first visit like any other; saved data is never
 * re-profiled; a shared link in the same address wins (state/startGate.ts).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAppStore } from '../store';
import { WELCOME_KEY, bootWelcome, useWelcomeStore } from '../welcomeGate';
import { START_PARAM, applyShareLinkRule, startLinkPending } from '../startGate';
import { START_DOORS, applyStartLink, readStartDoor } from '../startLink';
import { noteBootAddress, cleanedAddress, MAX_SHARE_SEARCH_LENGTH, MAX_SHARE_VALUE_LENGTH } from '../shareParams';
import i18n from '../../i18n';

beforeEach(async () => {
  localStorage.clear();
  useAppStore.setState({
    view: 'explore', lastView: 'explore', instrument: 'piano', learnerProfile: null,
    showSolfege: false, language: 'en', selectedChord: null, pendingLearnTarget: null,
  });
  await i18n.changeLanguage('en');
  useWelcomeStore.setState({ open: false, shownThisPage: false });
  // Setting the store's state writes the settings save: a first visit starts from nothing.
  localStorage.clear();
});

/** Boot as main.tsx does, at this address: the gate, the shared-link rule, then the start link where the address holds one. */
function bootAt(search: string, pathname = '/', hash = '') {
  noteBootAddress(search, hash);
  bootWelcome(localStorage);
  applyShareLinkRule();
  const replaceState = vi.fn();
  const pending = startLinkPending(search);
  const door = pending ? applyStartLink({ pathname, search, hash }, { replaceState, state: null }) : null;
  return { door, pending, address: replaceState.mock.calls.at(-1)?.[2] as string | undefined, cleaned: replaceState.mock.calls.length };
}

/** The settings save as the persisted store writes it. */
const saved = () => JSON.parse(localStorage.getItem('music-theory-app') ?? '{}').state ?? {};

describe('readStartDoor (sanitised as a shared link\'s values)', () => {
  it.each([
    ['?start=player', 'player'], ['?start=theory', 'theory'],
    ['?lang=pt&start=theory', 'theory'], ['?start=%20Theory%20', 'theory'], ['?start=PLAYER', 'player'],
    ['?start=theory&start=player', 'theory'], // only the first value counts
    ['?start=', null], ['?start=expert', null], ['?start=players', null], ['?start=player%20door', null],
    ['?start=new', null], // published in November 2026: a newcomer gets the first tune, as on any first visit
    ['?lang=en', null], ['', null], ['?start', null],
    [`?start=${'n'.repeat(MAX_SHARE_VALUE_LENGTH + 1)}`, null],
    // A door padded past the length a value may have is no value of ours (trimmed, it would read as one).
    [`?start=${'%20'.repeat(MAX_SHARE_VALUE_LENGTH)}theory`, null],
    [`?start=${'%20'.repeat(MAX_SHARE_VALUE_LENGTH - 6)}theory`, 'theory'],
    [`?start=theory&x=${'a'.repeat(MAX_SHARE_SEARCH_LENGTH)}`, null], // a query this long is no link of ours
  ])('%s → %s', (search, door) => {
    expect(readStartDoor(search)).toBe(door);
  });

  it('the parameter is `start`; the doors are two', () => {
    expect(START_PARAM).toBe('start');
    expect([...START_DOORS]).toEqual(['player', 'theory']);
  });
});

describe('a door link on a first visit (A19)', () => {
  for (const door of START_DOORS) {
    for (const lang of ['en', 'pt', 'es'] as const) {
      it(`${door} in ${lang}: who they are saved, Explore open, the first visit settled, Dó-Ré-Mi on in PT and ES; the address cleaned`, () => {
        useAppStore.setState({ language: lang, view: 'learn' });
        localStorage.clear();
        const { door: taken, address } = bootAt(`?start=${door}&lang=${lang}`);
        expect(taken).toBe(door);
        expect(useWelcomeStore.getState().open).toBe(false);
        expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');
        expect(useAppStore.getState()).toMatchObject({ view: 'explore', learnerProfile: door, showSolfege: lang !== 'en' });
        expect(saved()).toMatchObject({ learnerProfile: door, lastView: 'explore' });
        // Written only where it is on.
        expect(saved().showSolfege).toBe(lang === 'en' ? undefined : true);
        // The address loses `start`, keeps the rest (App then cleans `lang` as before).
        expect(address).toBe(`/?lang=${lang}`);
        // The next boot is no first visit.
        expect(bootWelcome(localStorage)).toBe(false);
      });
    }
  }

  it.each([['drill', 'drill'], ['learn', 'learn'], ['settings', 'explore']] as const)('with ?view=%s: opens %s', (asked, view) => {
    expect(bootAt(`?start=theory&view=${asked}`).door).toBe('theory');
    expect(useAppStore.getState()).toMatchObject({ view, lastView: view, learnerProfile: 'theory', pendingLearnTarget: null });
  });

  it.each(['?start=new', '?start=expert', '?start=', `?start=${'x'.repeat(80)}`])('%s: nothing taken, a first visit like any other; the address cleaned', (search) => {
    const { door, address } = bootAt(search);
    expect(door).toBeNull();
    expect(useWelcomeStore.getState().open).toBe(true);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');
    expect(useAppStore.getState().learnerProfile).toBeNull();
    expect(address).toBe('/');
  });

  it('saved data (the owner\'s kind of save, no profile): never re-profiled; the save untouched; the address cleaned', () => {
    const settings = JSON.stringify({ state: { language: 'pt', lastView: 'learn', instrument: 'guitar' }, version: 6 });
    localStorage.setItem('music-theory-app', settings);
    for (const door of START_DOORS) {
      const { door: taken, address } = bootAt(`?start=${door}&view=drill`);
      expect(taken).toBeNull();
      expect(useAppStore.getState().learnerProfile).toBeNull();
      expect(localStorage.getItem('music-theory-app')).toBe(settings);
      expect(localStorage.getItem(WELCOME_KEY)).toBeNull();
      expect(address).toBe('/?view=drill');
    }
  });

  it('a flag already `seen`: the link changes nothing', () => {
    localStorage.setItem(WELCOME_KEY, 'seen');
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { learnerProfile: 'new', lastView: 'learn' }, version: 6 }));
    useAppStore.setState({ learnerProfile: 'new' });
    expect(bootAt('?start=theory').door).toBeNull();
    expect(useAppStore.getState().learnerProfile).toBe('new');
  });

  it('`pending` with learning data since (a returning learner): not profiled', () => {
    localStorage.setItem(WELCOME_KEY, 'pending');
    localStorage.setItem('music-theory-progress', JSON.stringify({ state: {}, version: 4 }));
    expect(bootAt('?start=player').door).toBeNull();
    expect(useAppStore.getState().learnerProfile).toBeNull();
    expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');
  });

  it('`pending` with only settings (nothing begun yet): the door is taken', () => {
    localStorage.setItem(WELCOME_KEY, 'pending');
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { language: 'en', lastView: 'explore' }, version: 6 }));
    expect(bootAt('?start=player').door).toBe('player');
    expect(useAppStore.getState().learnerProfile).toBe('player');
  });

  it('a shared link with a bare # and a door after it (`?chord=F#m7&start=theory`): the link wins, and the address App leaves holds no `start` — a reload takes no door (review of e92e44e)', () => {
    expect(bootAt('?chord=F', '/', '#m7&start=theory').door).toBeNull();
    expect(useAppStore.getState().learnerProfile).toBeNull();
    // What App writes into the address bar (state/shareParams.ts), then the reload from it.
    const left = cleanedAddress('/', '?chord=F', '#m7&start=theory');
    expect(left).toBe('/');
    expect(cleanedAddress('/', '?chord=F%23m7&start=theory&lang=pt&view=drill&foo=1')).toBe('/?foo=1');
    expect(bootAt(new URL(left, 'https://x').search).door).toBeNull();
    expect(useAppStore.getState().learnerProfile).toBeNull();
    expect(useWelcomeStore.getState().open).toBe(true); // the plain visit after a link is welcomed
  });

  it('a shared link in the same address wins: nothing taken, the flag stays pending', () => {
    expect(bootAt('?lesson=l1u3m1&start=theory').door).toBeNull();
    expect(useWelcomeStore.getState().open).toBe(false);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');
    expect(useAppStore.getState().learnerProfile).toBeNull();
  });

  it('only an address with `start` needs the lazy module, on any visit (so it leaves the address bar); others are left alone', () => {
    expect(bootAt('?view=drill&lang=pt', '/', '#x')).toMatchObject({ pending: false, cleaned: 0 });
    expect(bootAt('').pending).toBe(false);
    localStorage.setItem(WELCOME_KEY, 'seen');
    expect(bootAt('?start=new')).toMatchObject({ pending: true, cleaned: 1 });
    expect(applyStartLink({ pathname: '/', search: '?lang=pt', hash: '' }, { replaceState: vi.fn(), state: null })).toBeNull();
  });

  it('the rest of the address survives the cleaning: other parameters, the path, the fragment', () => {
    expect(bootAt('?foo=1&start=theory&view=drill', '/app/', '#k').address).toBe('/app/?foo=1&view=drill#k');
  });
});

describe('a shared link and the welcome (startGate)', () => {
  it('a shared link in the boot address wins: no welcome this visit, still owed (pending) for the next plain one', () => {
    bootAt('?key=D&scale=dorian');
    expect(useWelcomeStore.getState()).toMatchObject({ open: false, shownThisPage: false });
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');
    // Next plain visit: this visit saved settings, but the flag says it is owed.
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { lastView: 'explore' }, version: 6 }));
    bootAt('');
    expect(useWelcomeStore.getState().open).toBe(true);
  });

  it('a shared-link visitor who then really uses the app (progress saved) is a returning learner: the next plain visit has no welcome', () => {
    bootAt('?key=D&scale=dorian');
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { lastView: 'learn' }, version: 6 }));
    localStorage.setItem('music-theory-progress', JSON.stringify({ state: {}, version: 1 }));
    bootAt('');
    expect(useWelcomeStore.getState().open).toBe(false);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');
  });

  it.each(['', '?view=drill', '?foo=1'])('no shared link (%s): welcomed', (search) => {
    bootAt(search);
    expect(useWelcomeStore.getState().open).toBe(true);
  });

  it('with saved data a shared link changes nothing (no flag written)', () => {
    localStorage.setItem('music-theory-progress', '{}');
    bootAt('?chord=G');
    expect(useWelcomeStore.getState().open).toBe(false);
    expect(localStorage.getItem(WELCOME_KEY)).toBeNull();
  });
});
