/**
 * The metronome's entry and bar (wave 3, stream M): "⋯" gains "Metronome"
 * after Settings and Show me around; the bar it opens (a lazy chunk) has
 * ▶ / ■, the count, the tempo (− / + / typed), Tap, the beats in a bar and
 * ✕ (which stops it); it is not shown in Drill or while the tour plays, and
 * leaving for either stops it. Its words come with its chunk, in EN/PT/ES.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, act, within } from '@testing-library/react';
import i18n from '../../../i18n';
import { useAppStore } from '../../../state/store';
import { useToastStore } from '../../../state/toastStore';
import { installMockAudioContext } from '../../../test/mockAudioContext';
import { TopBar } from '../../layout/TopBar';
import { isMetronomeRunning, stopMetronome, useMetronome } from '../../../services/metronome/metronome';
import { useLoopState } from '../../explore/progression/loopController';
import { playRhythm } from '../../../utils/rhythmPlayback';
import { _resetClicksForTesting } from '../../../services/metronome/clickVoice';
import { measureToastRoom, resetToastLayoutForTests } from '../../layout/toastLayout';
import { METRONOME_TEXT } from '../../../i18n/metronomeTool';
import { Sheet } from '../../ui/Sheet';
import { closeTuner, openTuner } from '../../tuner/tunerRequest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// From disk: i18next merges lazily added namespaces into the imported locale objects.
const locale = (lang: string) => JSON.parse(readFileSync(join(__dirname, '../../../i18n/locales', `${lang}.json`), 'utf8')) as Record<string, object>;
// "Feedback or a problem" (2026-11-12, "Report a problem" until 2026-11-14): the row after the metronome (where offered), read from the locale file.
const REPORT = (locale('en').report as { menuItem: string }).menuItem;

beforeEach(() => {
  installMockAudioContext(1);
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
  _resetClicksForTesting();
  // jsdom lays nothing out: give the bar a size so it is placed (and shown).
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(52);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(320);
  useAppStore.setState({ view: 'explore', language: 'en', metronome: undefined });
  useToastStore.setState({ toasts: [] });
  useMetronome.setState({ running: false, beat: null, lastStop: null, waiting: false });
});
afterEach(async () => {
  closeTuner();
  stopMetronome('closed');
  cleanup();
  useLoopState.setState({ playing: false, index: null, lastStop: null });
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  await i18n.changeLanguage('en');
  useAppStore.setState({ metronome: undefined, view: 'explore', language: 'en' });
});

async function openBar() {
  render(<TopBar />);
  fireEvent.click(screen.getByRole('button', { name: 'More' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Metronome' }));
  const bar = await screen.findByRole('region', { name: 'Metronome' });
  await waitFor(() => expect(bar.getAttribute('data-measured')).toBe('true'));
  return bar;
}

describe('the "⋯" menu', () => {
  it('shows the Classic menu with the Studio switch after Metronome', () => {
    render(<TopBar />);
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    // Wave 3 integration: the tuner (stream T) sits between Show me around and Metronome; since 2026-11-12 "Feedback or a problem" follows.
    expect(screen.getAllByRole('menuitem').map((m) => m.textContent)).toEqual(['Settings', 'Theory lessons', 'Quiz', 'Tuner', 'Metronome', REPORT]);
    // The bar is not there until it is chosen.
    expect(screen.queryByRole('region', { name: 'Metronome' })).toBeNull();
    expect(document.querySelector('[data-testid="metronome"]')).toBeNull();
  });
});

describe('the bar', () => {
  it('opens with focus on ▶; ▶ starts it, ■ stops it', async () => {
    const bar = await openBar();
    const play = within(bar).getByRole('button', { name: 'Start the metronome' });
    await waitFor(() => expect(document.activeElement).toBe(play));
    fireEvent.click(play);
    expect(isMetronomeRunning()).toBe(true);
    fireEvent.click(within(bar).getByRole('button', { name: 'Stop the metronome' }));
    expect(isMetronomeRunning()).toBe(false);
  });

  it('− / + and a typed number set the tempo (saved); Escape puts a half-typed one back', async () => {
    const bar = await openBar();
    const input = within(bar).getByRole('textbox', { name: 'Tempo, beats a minute' }) as HTMLInputElement;
    expect(input.value).toBe('80');
    fireEvent.click(within(bar).getByRole('button', { name: 'Faster' }));
    expect(useAppStore.getState().metronome).toEqual({ bpm: 81, beats: 4 });
    fireEvent.click(within(bar).getByRole('button', { name: 'Slower' }));
    fireEvent.click(within(bar).getByRole('button', { name: 'Slower' }));
    expect(useAppStore.getState().metronome?.bpm).toBe(79);
    fireEvent.change(input, { target: { value: '72' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(useAppStore.getState().metronome?.bpm).toBe(72);
    expect(input.value).toBe('72');
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input.value).toBe('72');
    fireEvent.change(input, { target: { value: '9x99' } });
    fireEvent.blur(input);
    expect(useAppStore.getState().metronome?.bpm).toBe(240);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(useAppStore.getState().metronome?.bpm).toBe(239);
    expect(within(bar).getByRole('button', { name: 'Faster' }).hasAttribute('disabled')).toBe(false);
  });

  it('Tap: five taps 833 ms apart set 72', async () => {
    const bar = await openBar();
    const tap = within(bar).getByRole('button', { name: 'Tap the tempo' });
    expect(tap.textContent).toBe('Tap');
    for (const ms of [1000, 1833, 2667, 3500, 4333]) {
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
      Object.defineProperty(ev, 'timeStamp', { value: ms });
      fireEvent(tap, ev);
    }
    expect(useAppStore.getState().metronome).toEqual({ bpm: 72, beats: 4 });
    expect((within(bar).getByRole('textbox') as HTMLInputElement).value).toBe('72');
  });

  it('the beats in a bar: 2, 3, 4 or 6; the count shows one number per beat', async () => {
    const bar = await openBar();
    const select = within(bar).getByRole('combobox', { name: 'Beats in a bar' }) as HTMLSelectElement;
    expect([...select.options].map((o) => o.textContent)).toEqual(['2 beats', '3 beats', '4 beats', '6 beats']);
    expect(within(bar).getByTestId('metronome-count').textContent).toBe('1234');
    fireEvent.change(select, { target: { value: '3' } });
    expect(useAppStore.getState().metronome).toEqual({ bpm: 80, beats: 3 });
    expect(within(bar).getByTestId('metronome-count').textContent).toBe('123');
    // The count is not read out on every beat.
    expect(within(bar).getByTestId('metronome-count').getAttribute('aria-hidden')).toBe('true');
  });

  it('the beat that sounded is marked', async () => {
    const bar = await openBar();
    act(() => useMetronome.setState({ running: true, beat: 3 }));
    const marked = within(bar).getByTestId('metronome-count').querySelectorAll('[data-current]');
    expect([...marked].map((m) => m.textContent)).toEqual(['3']);
  });

  it('✕ stops it, puts it away and gives focus back to "⋯"', async () => {
    const bar = await openBar();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    expect(isMetronomeRunning()).toBe(true);
    fireEvent.click(within(bar).getByRole('button', { name: 'Close the metronome' }));
    expect(isMetronomeRunning()).toBe(false);
    expect(screen.queryByRole('region', { name: 'Metronome' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'More' }));
    // Chosen again: back, stopped.
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Metronome' }));
    expect(await screen.findByRole('region', { name: 'Metronome' })).toBeTruthy();
    expect(isMetronomeRunning()).toBe(false);
  });

  it('not in Drill: going there stops it and hides the bar; back in Learn it shows again, stopped', async () => {
    const bar = await openBar();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    act(() => useAppStore.getState().setView('learn'));
    expect(isMetronomeRunning()).toBe(true); // Explore → Learn keeps time
    act(() => useAppStore.getState().setView('drill'));
    expect(isMetronomeRunning()).toBe(false);
    expect(screen.queryByRole('region', { name: 'Metronome' })).toBeNull();
    act(() => useAppStore.getState().setView('learn'));
    expect(await screen.findByRole('region', { name: 'Metronome' })).toBeTruthy();
    expect(isMetronomeRunning()).toBe(false);
  });

  it('the Progression loop: one line says why it stopped', async () => {
    const bar = await openBar();
    expect(within(bar).queryByTestId('metronome-loop-note')).toBeNull();
    act(() => useLoopState.setState({ playing: true }));
    expect(within(bar).getByTestId('metronome-loop-note').textContent).toBe('The Progression loop plays its own clicks to count you in, so the metronome stops when the loop starts.');
  });

  it('the loop\'s line is forgotten when the bar is put away: opened again later, it does not show', async () => {
    const bar = await openBar();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    act(() => useLoopState.setState({ playing: true }));
    expect(useMetronome.getState().lastStop).toBe('loop');
    act(() => useLoopState.setState({ playing: false }));
    // After the loop: still shown (true: the metronome stopped when the loop started).
    expect(within(bar).getByTestId('metronome-loop-note')).toBeTruthy();
    fireEvent.click(within(bar).getByRole('button', { name: 'Close the metronome' }));
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Metronome' }));
    const again = await screen.findByRole('region', { name: 'Metronome' });
    expect(within(again).queryByTestId('metronome-loop-note')).toBeNull();
    expect(useMetronome.getState().lastStop).toBeNull();
  });

  it('a rhythm starting: it stops, and one line says why, in EN, PT and ES; ▶ again takes the line away', async () => {
    const bar = await openBar();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    expect(isMetronomeRunning()).toBe(true);
    expect(within(bar).queryByTestId('metronome-rhythm-note')).toBeNull();
    await act(async () => { await playRhythm({ time: '4/4', notes: 'q q h' }); });
    expect(isMetronomeRunning()).toBe(false);
    expect(useMetronome.getState().lastStop).toBe('rhythm');
    expect(within(bar).getByRole('button', { name: 'Start the metronome' })).toBeTruthy();
    expect(within(bar).queryByTestId('metronome-loop-note')).toBeNull();
    expect(within(bar).getByTestId('metronome-rhythm-note').textContent).toBe('A rhythm plays its own clicks to count you in, so the metronome stops when a rhythm starts.');
    await act(() => i18n.changeLanguage('pt'));
    expect(within(bar).getByTestId('metronome-rhythm-note').textContent).toBe('Um ritmo tem a sua própria contagem inicial, por isso o metrónomo para quando um ritmo começa a tocar.');
    await act(() => i18n.changeLanguage('es'));
    expect(within(bar).getByTestId('metronome-rhythm-note').textContent).toBe('Un ritmo tiene su propia cuenta inicial, así que el metrónomo se para cuando un ritmo empieza a sonar.');
    await act(() => i18n.changeLanguage('en'));
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    expect(isMetronomeRunning()).toBe(true);
    expect(within(bar).queryByTestId('metronome-rhythm-note')).toBeNull();
  });

  it('a rhythm while it is stopped: no line (it did not stop for the rhythm)', async () => {
    const bar = await openBar();
    await act(async () => { await playRhythm({ time: '4/4', notes: 'q q h' }); });
    expect(within(bar).queryByTestId('metronome-rhythm-note')).toBeNull();
    expect(useMetronome.getState().lastStop).toBeNull();
  });

  it('a browser without Web Audio: one sentence says so, and ✕ still puts it away', async () => {
    vi.unstubAllGlobals();
    vi.stubGlobal('AudioContext', undefined);
    const bar = await openBar();
    expect(within(bar).getByTestId('metronome-unavailable').textContent).toBe('This browser cannot play the metronome\'s click.');
    expect(within(bar).queryByRole('button', { name: 'Start the metronome' })).toBeNull();
    fireEvent.click(within(bar).getByRole('button', { name: 'Close the metronome' }));
    expect(screen.queryByRole('region', { name: 'Metronome' })).toBeNull();
  });

  it('in Portuguese and Spanish (its words come with the chunk)', async () => {
    await act(() => i18n.changeLanguage('pt'));
    useAppStore.setState({ language: 'pt' });
    render(<TopBar />);
    fireEvent.click(screen.getByRole('button', { name: 'Mais' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Metrónomo' }));
    const bar = await screen.findByRole('region', { name: 'Metrónomo' });
    expect(within(bar).getByRole('button', { name: 'Iniciar o metrónomo' })).toBeTruthy();
    expect(within(bar).getByRole('button', { name: 'Marcar o andamento ao ritmo dos teus toques' }).textContent).toBe('Marcar');
    expect(within(bar).getByRole('combobox', { name: 'Pulsações por compasso' })).toBeTruthy();
    await act(() => i18n.changeLanguage('es'));
    expect(within(bar).getByRole('button', { name: 'Iniciar el metrónomo' })).toBeTruthy();
    expect(within(bar).getByRole('combobox', { name: 'Pulsos por compás' })).toBeTruthy();
    expect(within(bar).getByRole('button', { name: 'Marcar el tempo al ritmo de tus toques' }).textContent).toBe('Marcar');
  });

  it('toasts keep off it: the bar is registered with useToastAvoid', async () => {
    resetToastLayoutForTests();
    const bar = await openBar();
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({ top: 500, bottom: 552, left: 12, right: 332, width: 320, height: 52, x: 12, y: 500, toJSON: () => ({}) } as DOMRect);
    measureToastRoom();
    // The room ends 8 px above the bar (the top bar measures 0 in jsdom: toasts start at 8).
    expect(document.documentElement.style.getPropertyValue('--toast-room')).toBe(`${500 - 8 - 8}px`);
    resetToastLayoutForTests();
  });

  it('the "Tempo" word is a glossary button only where it shows (900 px and wider), never a hidden Tab stop', async () => {
    // Below 900 px (jsdom matches no media query): the label is hidden by metronome.css, so no button.
    let bar = await openBar();
    expect(within(bar).queryByRole('button', { name: /^Tempo/ })).toBeNull();
    expect(within(bar).getByRole('group', { name: 'Tempo' })).toBeTruthy();
    cleanup();
    act(() => stopMetronome('closed'));
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(min-width: 900px)', media: q, addEventListener: () => {}, removeEventListener: () => {} }));
    bar = await openBar();
    const word = within(bar).getByText('Tempo');
    expect(word.closest('button')).not.toBeNull();
    expect(word.closest('.metro-label')).not.toBeNull();
  });
});

describe('where the bar goes on the page (the wiring of placement.ts; jsdom lays nothing out, so the boxes are given)', () => {
  const box = (el: Element, top: number, bottom: number, left = 0, right = 1024) => {
    (el as HTMLElement).getBoundingClientRect = () => ({ top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
  };
  const placed = (bar: HTMLElement) => ({ top: parseFloat(bar.style.top), bottom: parseFloat(bar.style.top) + 52 });
  let extra: HTMLElement[] = [];
  const add = (testId: string, top: number, bottom: number) => {
    const el = document.createElement('div');
    el.setAttribute('data-testid', testId);
    document.body.appendChild(el);
    box(el, top, bottom);
    extra.push(el);
    return el;
  };
  afterEach(() => {
    for (const el of extra) el.remove();
    extra = [];
  });

  it('above the instrument: the floor is the TOP of the dock, not the window\'s foot or the dock\'s bottom', async () => {
    add('instrument-dock', 500, 768);
    const bar = await openBar();
    await waitFor(() => expect(placed(bar).bottom).toBeLessThanOrEqual(500));
    expect(placed(bar).top).toBeGreaterThanOrEqual(0);
  });

  it('never over a check\'s answers: above them when the place over the instrument would cover them', async () => {
    add('instrument-dock', 560, 768);
    add('check-answer-zone', 380, 540);
    const bar = await openBar();
    await waitFor(() => expect(placed(bar).bottom).toBeLessThanOrEqual(380));
  });

  it('with the guitar practice sheet open: the bar is inside the sheet (its companions slot), so ■ is above the scrim', async () => {
    render(<Sheet open onClose={() => {}} title="Practice" closeLabel="Close" companions><p>Practice</p></Sheet>);
    const slot = document.querySelector('[data-sheet-companions]');
    expect(slot).not.toBeNull();
    expect(slot!.closest('[aria-modal="true"]')).not.toBeNull();
    const bar = await openBar();
    await waitFor(() => expect(slot!.contains(bar)).toBe(true));
    expect(within(bar).getByRole('button', { name: 'Start the metronome' })).toBeTruthy();
  });

  it('a phone on its side with the practice sheet open (no room beside or above its panel): into the empty stretch of the sheet\'s heading, between its title and its ✕', async () => {
    const size = { w: window.innerWidth, h: window.innerHeight };
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 844 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 390 });
    try {
      render(<Sheet open onClose={() => {}} title="Practise on the guitar" closeLabel="Close" companions><p>Practice</p></Sheet>);
      const panel = document.querySelector('.sheet-panel')!;
      const heading = panel.querySelector(':scope > .sheet-heading')!;
      box(panel, 8, 382, 16, 828);
      box(heading, 20, 64, 34, 810);
      box(heading.querySelector('h2')!, 26, 58, 34, 230);
      box(heading.querySelector('button')!, 20, 64, 768, 812);
      box(heading.nextElementSibling!, 68, 382, 34, 810);
      const bar = await openBar();
      await waitFor(() => expect(bar.getAttribute('data-in-sheet-heading')).toBe('true'));
      // The stretch: 230–768 wide, from the panel's top (8) to where the body begins (68); the bar (320 × 52) centred in it.
      expect({ top: parseFloat(bar.style.top), left: parseFloat(bar.style.left) }).toEqual({ top: 12, left: Math.round(230 + (538 - 320) / 2) });
      expect(bar.getAttribute('data-compact')).toBe('true');
    } finally {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: size.w });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: size.h });
    }
  });

  it('✕ inside the sheet: focus stays in the sheet (not on "⋯" behind its scrim)', async () => {
    render(<Sheet open onClose={() => {}} title="Practice" closeLabel="Close" companions><p>Practice</p></Sheet>);
    const bar = await openBar();
    const dialog = document.querySelector('[data-sheet-companions]')!.closest<HTMLElement>('[aria-modal="true"]')!;
    await waitFor(() => expect(dialog.contains(bar)).toBe(true));
    fireEvent.click(within(bar).getByRole('button', { name: 'Close the metronome' }));
    expect(screen.queryByRole('region', { name: 'Metronome' })).toBeNull();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});

describe('where the bar is never shown, the menu does not offer it', () => {
  const items = () => {
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    const labels = screen.getAllByRole('menuitem').map((m) => m.textContent);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    return labels;
  };
  it('in Drill: keeps Tuner; back in Explore, Metronome again', () => {
    useAppStore.setState({ view: 'drill' });
    render(<TopBar />);
    expect(items()).toEqual(['Settings', 'Theory lessons', 'Quiz', 'Tuner', REPORT]);
    act(() => useAppStore.setState({ view: 'explore' }));
    expect(items()).toEqual(['Settings', 'Theory lessons', 'Quiz', 'Tuner', 'Metronome', REPORT]);
  });
});

describe('its words', () => {
  it('the same keys in EN, PT and ES, none empty; the entry carries only the menu item and the load failure', () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(METRONOME_TEXT.pt)).toEqual(keys(METRONOME_TEXT.en));
    expect(keys(METRONOME_TEXT.es)).toEqual(keys(METRONOME_TEXT.en));
    for (const lang of Object.values(METRONOME_TEXT)) for (const v of Object.values(lang)) expect(String(v).trim()).not.toBe('');
    for (const loc of ['en', 'pt', 'es'].map(locale)) {
      expect(keys(loc.metronomeToolEntry)).toEqual(['loadFailed', 'menuItem']);
      // The dead `metronome` namespace is gone (nothing read it).
      expect(loc).not.toHaveProperty('metronome');
      expect(loc).not.toHaveProperty('metronomeTool');
    }
  });
});

describe('under a sheet that covers the bar: its strip, in the sheet (release 60)', () => {
  const strip = () => screen.queryByTestId('metronome-strip');
  const sheet = (title: string, onClose = () => {}) => <Sheet open onClose={onClose} title={title} closeLabel={`Close ${title}`}><p>{title}</p></Sheet>;
  const sounding = async () => {
    const bar = await openBar();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    return bar;
  };

  it('the count, the tempo and ■, above the scrim; stopped, ▶ stays in its place until the sheet closes', async () => {
    const bar = await sounding();
    const words = render(sheet('Words'));
    await waitFor(() => expect(strip()).not.toBeNull());
    expect(strip()!.closest('[aria-modal="true"]')).not.toBeNull();
    expect(within(strip()!).getByRole('img', { name: '80 beats a minute' }).textContent).toBe('80');
    expect(strip()!.querySelectorAll('.metro-beat')).toHaveLength(4);
    // The sheet keeps its focus, and the bar stays where it was.
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close Words' }));
    expect(bar.closest('[aria-modal="true"]')).toBeNull();
    fireEvent.click(within(strip()!).getByRole('button', { name: 'Stop the metronome' }));
    expect(isMetronomeRunning()).toBe(false);
    fireEvent.click(within(strip()!).getByRole('button', { name: 'Start the metronome' }));
    expect(isMetronomeRunning()).toBe(true);
    words.unmount();
    await waitFor(() => expect(strip()).toBeNull());
    expect(isMetronomeRunning()).toBe(true);
  });

  it('nothing of it over a metronome that stands still, nor in the guitar practice sheet, which takes the whole bar', async () => {
    const bar = await openBar();
    const words = render(sheet('Words'));
    await act(async () => {});
    expect(strip()).toBeNull();
    expect(document.querySelector('[data-sheet-beat]')!.childElementCount).toBe(0);
    words.unmount();
    fireEvent.click(within(bar).getByRole('button', { name: 'Start the metronome' }));
    render(<Sheet open onClose={() => {}} title="Practice" closeLabel="Close" companions><p>Practice</p></Sheet>);
    await waitFor(() => expect(screen.getByRole('region', { name: 'Metronome' }).closest('[data-sheet-companions]')).not.toBeNull());
    expect(strip()).toBeNull();
  });

  it('two sheets: in the one on top', async () => {
    await sounding();
    render(sheet('Words'));
    const upper = render(sheet('More words'));
    await waitFor(() => expect(strip()?.closest('[role="dialog"]')?.textContent).toContain('More words'));
    expect(screen.getAllByTestId('metronome-strip')).toHaveLength(1);
    upper.unmount();
    await waitFor(() => expect(strip()?.closest('[role="dialog"]')?.textContent).not.toContain('More words'));
  });

  it('the tuner: one line says that it waits; stopped there, it does not go on', async () => {
    await sounding();
    const tuner = render(sheet('Tuner'));
    act(() => openTuner());
    await waitFor(() => expect(strip()?.textContent).toContain('The metronome waits while you tune.'));
    fireEvent.click(within(strip()!).getByRole('button', { name: 'Stop the metronome' }));
    expect(strip()!.textContent).not.toContain('waits');
    act(() => closeTuner());
    tuner.unmount();
    expect(isMetronomeRunning()).toBe(false);
  });
});
