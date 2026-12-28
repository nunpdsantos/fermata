/**
 * The first-visit gate (state/welcomeGate.ts) — since wave 1 it opens the
 * start screen instead of the welcome sheet; the flag and its three states
 * are unchanged: shown only to a browser with nothing saved, until it is
 * acted on; never again.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  WELCOME_KEY, APP_KEY_PREFIXES, LEARN_SESSION_STORE_KEY, hasSavedAppData, hasLearningData, shouldShowWelcome, bootWelcome, closeWelcome, useWelcomeStore,
} from '../welcomeGate';
import { DRILL_STORE_KEY } from '../drillStore';
import { FINGERING_STORE_KEY } from '../fingeringStore';
import { LEARN_SESSION_KEY } from '../learnSessionPersistence';
import { BACKUP_KEYS } from '../../utils/backupHelpers';
import { isCourseKey } from '../../studio/courseSave';
import { SHEET_STORAGE_KEY } from '../../site/testSheet/model';

beforeEach(() => {
  localStorage.clear();
  useWelcomeStore.setState({ open: false, shownThisPage: false });
});

/** Every persisted store, by the key it writes. */
const STORE_KEYS = ['music-theory-app', 'music-theory-progress', DRILL_STORE_KEY, FINGERING_STORE_KEY, LEARN_SESSION_KEY,
  'music-theory-gamification', 'music-theory-concept-tracking'];

describe('who sees the welcome', () => {
  it('an empty browser does', () => {
    expect(shouldShowWelcome(localStorage)).toBe(true);
  });

  it.each(STORE_KEYS)('anyone with %s saved never does', (key) => {
    localStorage.setItem(key, '{}');
    expect(hasSavedAppData(localStorage)).toBe(true);
    expect(shouldShowWelcome(localStorage)).toBe(false);
  });

  it('unrelated keys (another app on the origin) do not count as saved data', () => {
    localStorage.setItem('i18nextLng', 'en');
    localStorage.setItem('something-else', '1');
    expect(shouldShowWelcome(localStorage)).toBe(true);
  });

  it('"seen" never shows; "pending" (shown, not yet acted on) shows again even after boot saved settings', () => {
    localStorage.setItem(WELCOME_KEY, 'seen');
    expect(shouldShowWelcome(localStorage)).toBe(false);
    localStorage.setItem(WELCOME_KEY, 'pending');
    localStorage.setItem('music-theory-app', '{"state":{"lastView":"explore"},"version":6}');
    expect(shouldShowWelcome(localStorage)).toBe(true);
  });

  it.each(STORE_KEYS.filter((k) => k !== 'music-theory-app'))(
    '"pending" but %s saved since (learning data: the visitor has been using the app): never again, settled "seen"',
    (key) => {
      localStorage.setItem(WELCOME_KEY, 'pending');
      localStorage.setItem('music-theory-app', '{"state":{"lastView":"explore"},"version":6}');
      localStorage.setItem(key, '{}');
      expect(hasLearningData(localStorage)).toBe(true);
      expect(shouldShowWelcome(localStorage)).toBe(false);
      expect(bootWelcome(localStorage)).toBe(false);
      expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');
    },
  );

  it('settings alone are not learning data (boot writes them on every first load)', () => {
    localStorage.setItem('music-theory-app', '{}');
    localStorage.setItem(WELCOME_KEY, 'pending');
    expect(hasLearningData(localStorage)).toBe(false);
  });

  // Final review (2026-11-10): Learn saves this empty record just by being
  // opened (LearnView's "no lesson open"), so a visitor who came by a shared
  // link and only looked at the Learn tab must still get the start screen.
  it('the empty "no lesson open" record Learn writes on opening is not learning data; an open lesson is', () => {
    expect(LEARN_SESSION_STORE_KEY).toBe(LEARN_SESSION_KEY);
    localStorage.setItem(WELCOME_KEY, 'pending');
    localStorage.setItem('music-theory-app', '{"state":{"lastView":"learn"},"version":6}');
    localStorage.setItem(LEARN_SESSION_KEY, JSON.stringify({ state: { screen: null, check: null }, version: 1 }));
    expect(hasLearningData(localStorage)).toBe(false);
    expect(shouldShowWelcome(localStorage)).toBe(true);
    expect(bootWelcome(localStorage)).toBe(true);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');

    localStorage.setItem(LEARN_SESSION_KEY, JSON.stringify({
      state: { screen: { type: 'module', levelId: 'l1', unitId: 'u1', moduleId: 'l1u1m1', section: null, at: 1 }, check: null }, version: 1,
    }));
    expect(hasLearningData(localStorage)).toBe(true);
    expect(bootWelcome(localStorage)).toBe(false);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');
  });

  it('the welcome flag alone is not "saved data"', () => {
    localStorage.setItem(WELCOME_KEY, 'something-unknown');
    expect(hasSavedAppData(localStorage)).toBe(false);
  });
});

describe('boot and close', () => {
  it('boot on an empty browser opens it and marks it pending; closing marks it seen for good', () => {
    expect(bootWelcome(localStorage)).toBe(true);
    expect(useWelcomeStore.getState()).toEqual({ open: true, shownThisPage: true });
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');

    closeWelcome(localStorage);
    expect(useWelcomeStore.getState()).toEqual({ open: false, shownThisPage: true });
    expect(localStorage.getItem(WELCOME_KEY)).toBe('seen');

    // The next load (boot has saved settings by now): nothing.
    localStorage.setItem('music-theory-app', '{}');
    useWelcomeStore.setState({ open: false, shownThisPage: false });
    expect(bootWelcome(localStorage)).toBe(false);
    expect(useWelcomeStore.getState()).toEqual({ open: false, shownThisPage: false });
  });

  it('boot with saved data writes nothing', () => {
    localStorage.setItem('fermata-drill-v1', '{}');
    expect(bootWelcome(localStorage)).toBe(false);
    expect(localStorage.getItem(WELCOME_KEY)).toBeNull();
  });

  it('a shared link in the address is not the gate\'s to judge: it decides from storage alone (the link rule reads openedFromShareLink, state/startGate.ts)', () => {
    window.history.replaceState(null, '', '/?key=G&scale=major');
    expect(bootWelcome(localStorage)).toBe(true);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');
    expect(useWelcomeStore.getState()).toEqual({ open: true, shownThisPage: true });
    window.history.replaceState(null, '', '/');
  });

  it('storage that throws: no welcome (it could never remember being closed)', () => {
    const broken = {
      get length() { throw new Error('denied'); },
      key: () => { throw new Error('denied'); },
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;
    expect(bootWelcome(broken)).toBe(false);
    expect(() => closeWelcome(broken)).not.toThrow();
  });
});

describe('the test sheet\'s key (/test/, 2026-11-14) is never app data', () => {
  // The sheet lives on the app's own address and saves its answers under
  // SHEET_STORAGE_KEY. A tester who opens /test/ first must still get the
  // start screen when they open the app.
  it('its name starts with neither prefix (fermatina-, not fermata-)', () => {
    expect(SHEET_STORAGE_KEY).toBe('fermatina-test-sheet-v2');
    expect(APP_KEY_PREFIXES.some((p) => SHEET_STORAGE_KEY.startsWith(p))).toBe(false);
  });

  it('a browser holding only the sheet\'s answers has saved nothing of the app: the start screen shows, and the gate goes to pending', () => {
    localStorage.setItem(SHEET_STORAGE_KEY, JSON.stringify({ lang: 'pt', a: { n1: { r: 'ok', note: '', hint: false } }, q: {} }));
    expect(hasSavedAppData(localStorage)).toBe(false);
    expect(hasLearningData(localStorage)).toBe(false);
    expect(shouldShowWelcome(localStorage)).toBe(true);
    expect(bootWelcome(localStorage)).toBe(true);
    expect(localStorage.getItem(WELCOME_KEY)).toBe('pending');
    // Pending and the sheet's answers (no learning data): still shown on the next visit.
    expect(shouldShowWelcome(localStorage)).toBe(true);
    // The answers are left exactly as they were.
    expect(JSON.parse(localStorage.getItem(SHEET_STORAGE_KEY)!).a.n1.r).toBe('ok');
  });

  it('known positive: under the sheet\'s OLD name (fermata-test-sheet-v1, the private page\'s) the same answers WOULD have hidden the start screen', () => {
    localStorage.setItem('fermata-test-sheet-v1', '{}');
    expect(hasSavedAppData(localStorage)).toBe(true);
    expect(shouldShowWelcome(localStorage)).toBe(false);
  });
});

describe('the prefixes cover every persisted store', () => {
  it('every zustand persist name and every backup key in src/ starts with an app prefix, but for the course', () => {
    const src = join(__dirname, '..', '..');
    const names: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) {
          if (entry !== '__tests__' && entry !== 'node_modules') walk(path);
        } else if (/\.tsx?$/.test(entry)) {
          const text = readFileSync(path, 'utf8');
          if (!text.includes('persist(')) continue;
          for (const m of text.matchAll(/\bname:\s*([A-Z_]+|'[^']+')/g)) names.push(m[1]);
        }
      }
    };
    walk(src);
    const constants: Record<string, string> = { DRILL_STORE_KEY, FINGERING_STORE_KEY, LEARN_SESSION_KEY };
    const resolved = names.map((n) => (n.startsWith("'") ? n.slice(1, -1) : constants[n] ?? `unresolved ${n}`));
    // A known positive: the scan really finds the five stores.
    expect(new Set(resolved)).toEqual(new Set(['music-theory-app', 'music-theory-progress', DRILL_STORE_KEY, FINGERING_STORE_KEY, LEARN_SESSION_KEY]));
    // Studio's course does not count (as before it was in the backup): a visitor who has only tried it
    // is still new to the rest of the app. Bringing a file in settles the gate by itself (SettingsSheet).
    for (const key of [...resolved, ...BACKUP_KEYS.filter((k) => !isCourseKey(k))]) {
      expect(APP_KEY_PREFIXES.some((p) => key.startsWith(p)), key).toBe(true);
    }
  });
});

describe('boot order', () => {
  it('the gate imports nothing but zustand (no store can load before the check)', () => {
    const gate = readFileSync(join(__dirname, '..', 'welcomeGate.ts'), 'utf8');
    const imports = gate.split('\n').filter((l) => /^import\s/.test(l));
    expect(imports).toEqual(["import { create } from 'zustand';"]);
  });

  it('state/welcomeBoot.ts comes FIRST in main.tsx (before any store can write), after what stands in for a store that is refused', () => {
    const main = readFileSync(join(__dirname, '..', '..', 'main.tsx'), 'utf8');
    const imports = main.split('\n').filter((l) => /^import\s/.test(l));
    expect(imports.slice(0, 2)).toEqual(["import { lasting } from './state/storageBoot.ts'", "import './state/welcomeBoot.ts'"]);
    expect(readFileSync(join(__dirname, '..', 'storageBoot.ts'), 'utf8')).not.toMatch(/^import\s/m);
    expect(imports.length).toBeGreaterThan(3); // a known positive: the scan sees the other imports
  });
});
