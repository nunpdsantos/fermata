/**
 * What stands at the right of the top bar, by width and by view. Search and
 * the microphone (brief U2: a note played can be used in Explore and in a
 * check answered on the instrument) are each reachable exactly once, in the
 * bar or in "⋯", at every width:
 *   below 360 px     Search in "⋯"
 *   360–639 px       Search in the bar; where the microphone is listening, or
 *                    a check is open, its switch takes Search's place and
 *                    Search goes into "⋯"; before that it is turned on from "⋯"
 *   from 640 px      both in the bar
 * Where no microphone can work: no switch and no menu row. The same in every
 * language. jsdom lays nothing out: the widths are given through matchMedia;
 * the browser half is e2e/design-mic-switch.spec.ts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import i18n from '../../../i18n';
import { installFakeMic, type FakeMic } from '../../../services/microphone/__tests__/fakeMic';
import { micOff, setMic, useMic } from '../../../services/microphone/micSwitch';
import { useAppStore } from '../../../state/store';
import { TopBar } from '../TopBar';

vi.mock('../../tuner/hearString.ts', () => ({ REFERENCE_SECONDS: 2.5, prepareGuitarStrings: () => undefined, playGuitarString: () => undefined }));

/** A matchMedia that answers width queries for a window `width` px wide (anything else: no match). */
function windowWidth(width: number) {
  const part = (p: string) => {
    const m = /\((max|min)-width:\s*(\d+)px\)/.exec(p);
    if (!m || p.replace(m[0], '').trim()) return false;
    return m[1] === 'max' ? width <= Number(m[2]) : width >= Number(m[2]);
  };
  const matches = (q: string) => q.split(',').some((alt) => alt.split(/\s+and\s+/).every((p) => part(p.trim())));
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: matches(q), media: q, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}

const VIEWS = ['explore', 'learn', 'drill', 'check'] as const;
type Where = (typeof VIEWS)[number];
function go(where: Where) {
  useAppStore.setState({ view: where === 'check' ? 'learn' : where });
  useMic.setState({ check: where === 'check' });
}

const WORDS = {
  en: { search: 'Search', searchButton: 'Quick search, Command+K', more: 'More', mic: 'Microphone' },
  pt: { search: 'Pesquisar', searchButton: 'Pesquisa rápida, Command+K', more: 'Mais', mic: 'Microfone' },
  es: { search: 'Buscar', searchButton: 'Búsqueda rápida, Command+K', more: 'Más', mic: 'Micrófono' },
} as const;
type Lang = keyof typeof WORDS;

/** Where Search and the microphone are: in the bar, and among the rows of "⋯". */
function read(lang: Lang = 'en') {
  const w = WORDS[lang];
  const bar = {
    search: screen.queryAllByRole('button', { name: w.searchButton }).length,
    mic: screen.queryAllByTestId('mic-switch').length,
  };
  fireEvent.click(screen.getByRole('button', { name: w.more }));
  const rows = screen.getAllByRole('menuitem').map((m) => m.textContent);
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
  return { bar, menu: { search: rows.filter((r) => r === w.search).length, mic: rows.filter((r) => r === w.mic).length } };
}
const inBar = { bar: 1, menu: 0 }, inMenu = { bar: 0, menu: 1 }, nowhere = { bar: 0, menu: 0 };
/** Read once for each: Search here, the microphone there. */
function expectAt(what: string, got: ReturnType<typeof read>, search: typeof inBar, mic: typeof inBar) {
  expect({ search: { bar: got.bar.search, menu: got.menu.search }, mic: { bar: got.bar.mic, menu: got.menu.mic } }, what).toEqual({ search, mic });
}

let mic: FakeMic;
beforeEach(() => {
  mic = installFakeMic();
  micOff();
  useMic.setState({ check: false });
  useAppStore.setState({ view: 'explore', language: 'en' });
});
afterEach(async () => {
  cleanup();
  micOff();
  useMic.setState({ check: false });
  mic.restore();
  vi.unstubAllGlobals();
  await act(() => i18n.changeLanguage('en'));
});

const WIDTHS = [280, 320, 344, 359, 360, 390, 404, 405, 430, 639, 640, 768, 1023, 1024, 1200, 1440];

describe('Search and the microphone, by width', () => {
  for (const width of WIDTHS) {
    it(`${width} px: Explore, Learn, the Quiz and a check`, () => {
      windowWidth(width);
      for (const where of VIEWS) {
        go(where);
        const { unmount } = render(<TopBar />);
        const phone = width < 640;
        const micAt = where === 'check' || (where === 'explore' && !phone) ? inBar : where === 'explore' ? inMenu : nowhere;
        expectAt(`${width} px, ${where}`, read(), width < 360 || (phone && micAt === inBar) ? inMenu : inBar, micAt);
        unmount();
      }
    });
  }

  it('a phone: listening, asking, or with a problem, the switch stands in the bar and Search in "⋯"', () => {
    windowWidth(390);
    render(<TopBar />);
    for (const s of [{ kind: 'on', heard: null }, { kind: 'problem', problem: 'missing' }, { kind: 'asking', step: 'explain' }] as const) {
      act(() => setMic(s));
      expectAt(s.kind, read(), inMenu, inBar);
    }
    act(() => setMic({ kind: 'off' }));
    expectAt('off again', read(), inBar, inMenu);
  });
});

describe('where no microphone can work: no switch, no row', () => {
  it.each(WIDTHS)('%i px', (width) => {
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined });
    windowWidth(width);
    for (const where of VIEWS) {
      go(where);
      const { unmount } = render(<TopBar />);
      expectAt(`${width} px, ${where}`, read(), width < 360 ? inMenu : inBar, nowhere);
      unmount();
    }
  });
});

describe('Portuguese and Spanish: no threshold of their own', () => {
  it.each(['pt', 'es'] as const)('%s', async (lang) => {
    await act(() => i18n.changeLanguage(lang));
    useAppStore.setState({ language: lang });
    for (const width of [344, 360, 390, 404, 768]) {
      windowWidth(width);
      const { unmount } = render(<TopBar />);
      expectAt(`${lang} ${width} px`, read(lang), width < 360 ? inMenu : inBar, width < 640 ? inMenu : inBar);
      unmount();
    }
  });
});
