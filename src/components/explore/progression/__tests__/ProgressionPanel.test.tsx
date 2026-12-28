/**
 * The Progression panel in the chords card (wave 2, stream S), in jsdom: the
 * button opens it in place of the tabs and back; adding the key's chords
 * numbers them; the key line; the chip menu; moving by half steps; the capo
 * lines on the guitar; the offer when a request brings other chords; Clear;
 * the empty state; and with the panel closed the card is as before.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act, within, waitFor } from '@testing-library/react';
import { useAppStore } from '../../../../state/store';
import { buildChord } from '../../../../core/constants/chords';
import { ChordsCard } from '../../ChordsCard';
import { ProgressionHost } from '../../ProgressionHost';
import { closeProgressionPanel, isProgressionPanelOpen, resetProgressionPanel } from '../../../../state/progressionPanel';
import { requestProgression } from '../../../../state/progressionRequest';
import { setCapoFret, getCapoFret } from '../../../../state/capo';
import { setLoopClock, stopLoop } from '../loopController';
import { playTimedNotes } from '../../../../core/services/audio';

// The hand's small differences have their own test (human.test.ts): here every note is on its beat.
vi.mock('../../../../services/sound/human', () => ({ byHand: <T,>(notes: T) => notes }));
vi.mock('../../../../core/services/audio', async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  resumeAudio: vi.fn(async () => {}),
  playTimedNotes: vi.fn(),
  cancelScheduledAudio: vi.fn(),
}));
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const MOTION_RE = /^(while|initial|animate|exit|transition|layout|variants|drag|onDrag)/;
  const make = (tag: string) => (props: Record<string, unknown>) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(props)) if (k === 'children' || !MOTION_RE.test(k)) clean[k] = v;
    return React.createElement(tag, clean);
  };
  const proxy = new Proxy({}, { get: (_t: unknown, prop: string) => make(prop) });
  return { motion: proxy, m: proxy, AnimatePresence: (p: { children: React.ReactNode }) => p.children, LazyMotion: (p: { children: React.ReactNode }) => p.children, domAnimation: {} };
});
vi.mock('../../../notation/StaffNotation.tsx', async () => {
  const React = await import('react');
  return { StaffNotation: () => React.createElement('div', { 'data-testid': 'staff' }) };
});

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
beforeEach(() => {
  resetProgressionPanel();
  setCapoFret(0);
  useAppStore.setState({
    selectedKey: { natural: 'G', accidental: '' }, selectedScale: 'major', selectedChord: null, chordInversion: 0,
    instrument: 'piano', view: 'explore', language: 'en', progression: undefined, exploreDetail: 'full',
  });
});
afterEach(() => {
  stopLoop('user');
  cleanup();
  resetProgressionPanel();
  useAppStore.setState({ progression: undefined });
});

async function openPanel() {
  render(<><ChordsCard /><ProgressionHost /></>);
  fireEvent.click(screen.getByTestId('progression-toggle'));
  return screen.findByTestId('progression-panel');
}
const add = (name: string) => fireEvent.click(screen.getByRole('button', { name: `Add ${name}`, exact: true } as never));
const chips = () => within(screen.getByTestId('progression-chips')).getAllByRole('button').map((b) => b.textContent);

describe('opening and closing', () => {
  it('closed: the card is as before (title, the three tabs, the chords in key), plus the one button', () => {
    render(<ChordsCard />);
    expect(screen.getByRole('heading', { name: 'Chords in G Major' })).toBeTruthy();
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['In key', 'All Chords', 'Build']);
    expect(screen.getByTestId('progression-toggle').textContent).toBe('Progression');
    expect(screen.queryByTestId('progression-panel')).toBeNull();
  });
  it('the button swaps the body (tabs included) for the panel and back, focus staying on it', async () => {
    await openPanel();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'Progression' })).toBeTruthy();
    const back = screen.getByTestId('progression-toggle');
    expect(back.getAttribute('aria-label')).toBe('Back to the chords');
    expect(back.textContent).toBe('‹ Chords');
    back.focus();
    fireEvent.click(back);
    expect(isProgressionPanelOpen()).toBe(false);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(document.activeElement).toBe(screen.getByTestId('progression-toggle'));
  });
  it('the tab the learner had comes back after the panel', async () => {
    render(<ChordsCard />);
    fireEvent.click(screen.getByRole('tab', { name: 'Build' }));
    fireEvent.click(screen.getByTestId('progression-toggle'));
    await screen.findByTestId('progression-panel');
    expect(screen.getByTestId('chords-card').getAttribute('data-chords-tab')).toBe('build');
    act(() => closeProgressionPanel());
    expect(screen.getByRole('tab', { name: 'Build' }).getAttribute('aria-selected')).toBe('true');
  });
  it('Simple view has the button too', async () => {
    useAppStore.setState({ exploreDetail: 'simple' });
    await openPanel();
    expect(screen.getByTestId('progression-panel')).toBeTruthy();
  });
});

describe('the journey: G D Em C', () => {
  it('empty: what it is for, the common progressions, the adding row', async () => {
    const panel = await openPanel();
    expect(panel.getAttribute('data-state')).toBe('empty');
    expect(panel.textContent).toContain('Put chords in the order you play them');
    expect(within(screen.getByTestId('progression-preset-list')).getAllByRole('button')).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'I–V–vi–IV: G D Em C' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'i–VII–VI–VII: Em D C D · in E minor' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Add a chord of G major' })).toBeTruthy();
  });
  it('adding the key\'s chords: chips with I V vi IV, "All four chords fit G major", saved', async () => {
    await openPanel();
    for (const c of ['G', 'D', 'Em', 'C']) add(c);
    expect(chips()).toEqual(['GI', 'DV', 'Emvi', 'CIV']);
    expect(screen.getByTestId('progression-fit').textContent).toBe('All four chords fit G major.');
    expect(screen.queryByTestId('progression-better')).toBeNull();
    expect(useAppStore.getState().progression).toEqual({ chords: ['G', 'D', 'Em', 'C'], bpm: 90, beats: 4 });
    expect(screen.getByRole('button', { name: 'G, I, chord 1 of 4' })).toBeTruthy();
  });
  it('a common progression fills it in one tap', async () => {
    await openPanel();
    fireEvent.click(screen.getByRole('button', { name: 'I–V–vi–IV: G D Em C' }));
    expect(chips()).toEqual(['GI', 'DV', 'Emvi', 'CIV']);
  });
  it('a chord from outside the key is marked and still numbered; a better key is offered and switches Explore', async () => {
    useAppStore.setState({ selectedKey: { natural: 'C', accidental: '' } });
    await openPanel();
    for (const c of ['C', 'F']) add(c);
    fireEvent.click(screen.getByTestId('progression-another'));
    const sheet = await screen.findByTestId('progression-another-sheet');
    fireEvent.click(within(sheet).getByRole('radio', { name: 'B♭' }));
    fireEvent.click(within(sheet).getByTestId('progression-another-add'));
    expect(chips()).toEqual(['CI', 'FIV', 'B♭♭VII']);
    const bb = screen.getByRole('button', { name: 'B♭, ♭VII, from outside C major, chord 3 of 3' });
    expect(bb.getAttribute('data-outside')).toBe('true');
    expect(screen.getByTestId('progression-fit').textContent).toBe('Two of three fit C major; B♭ does not.');
    expect(screen.getByTestId('progression-better').textContent).toContain('All three chords fit F major.');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to F major' }));
    expect(useAppStore.getState()).toMatchObject({ selectedKey: { natural: 'F', accidental: '' }, selectedScale: 'major' });
    expect(chips()).toEqual(['CV', 'FI', 'B♭IV']);
  });
  it('the chip menu: move left, move right, remove (focus follows)', async () => {
    await openPanel();
    for (const c of ['G', 'D', 'Em']) add(c);
    fireEvent.click(screen.getByRole('button', { name: 'D, V, chord 2 of 3' }));
    const menu = screen.getByRole('menu', { name: 'D: move or remove' });
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Move left' }));
    expect(chips()).toEqual(['DV', 'GI', 'Emvi']);
    expect(document.activeElement?.textContent).toBe('DV');
    fireEvent.click(screen.getByRole('button', { name: 'D, V, chord 1 of 3' }));
    expect(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Move left' }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Remove' }));
    expect(chips()).toEqual(['GI', 'Emvi']);
  });
  it('16 chords at most', async () => {
    await openPanel();
    for (let i = 0; i < 18; i++) add('G');
    expect(chips()).toHaveLength(16);
    expect(screen.getByRole('button', { name: 'Add G', exact: true } as never).hasAttribute('disabled')).toBe(true);
    expect(screen.getByText('16 chords is the most.')).toBeTruthy();
  });
  it('tempo − / +, 50–200; beats 4 or 2', async () => {
    await openPanel();
    add('G');
    fireEvent.click(screen.getByRole('button', { name: 'Faster' }));
    expect(useAppStore.getState().progression!.bpm).toBe(95);
    useAppStore.getState().setProgression({ ...useAppStore.getState().progression!, bpm: 200 });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Faster' }).hasAttribute('disabled')).toBe(true));
    fireEvent.click(screen.getByRole('radio', { name: '2' }));
    expect(useAppStore.getState().progression!.beats).toBe(2);
    expect(screen.getByTestId('progression-bpm').getAttribute('aria-label')).toBe('200 beats a minute');
  });
  it('move: − / + shift the key and every chord by a half step, with true names', async () => {
    await openPanel();
    for (const c of ['G', 'D', 'Em', 'C']) add(c);
    fireEvent.click(screen.getByTestId('progression-up'));
    expect(useAppStore.getState().selectedKey).toEqual({ natural: 'A', accidental: 'b' });
    expect(chips()).toEqual(['A♭I', 'E♭V', 'Fmvi', 'D♭IV']);
    expect(screen.getByTestId('progression-key').textContent).toBe('A♭ major');
    fireEvent.click(screen.getByTestId('progression-down'));
    fireEvent.click(screen.getByTestId('progression-down'));
    expect(chips()).toEqual(['F♯I', 'C♯V', 'D♯mvi', 'BIV']);
    expect(screen.getByTestId('progression-fit').textContent).toBe('All four chords fit F♯ major.');
  });
  it('▶ Loop / ■ Stop', async () => {
    await openPanel();
    add('G');
    fireEvent.click(screen.getByTestId('progression-play'));
    await waitFor(() => expect(screen.getByTestId('progression-play').textContent).toContain('Stop'));
    fireEvent.click(screen.getByTestId('progression-play'));
    expect(screen.getByTestId('progression-play').textContent).toContain('Loop');
  });
  it('the loop plays at the chosen tempo and beats, and a change while it plays reaches the next time round (final review of wave 2)', async () => {
    const timers: (() => void)[] = [];
    let now = 0;
    setLoopClock({ now: () => now, setTimeout: (fn) => { timers.push(fn); return 0 as never; }, clearTimeout: () => {} });
    try {
      useAppStore.setState({ progression: { chords: ['G', 'C'], bpm: 120, beats: 2 } });
      await openPanel();
      const calls = vi.mocked(playTimedNotes).mock.calls;
      const first = calls.length;
      fireEvent.click(screen.getByTestId('progression-play'));
      await waitFor(() => expect(calls.length).toBe(first + 1));
      const onsets = (i: number) => [...new Set((calls[i][0] as readonly { at: number }[]).map((n) => Math.round((n.at - (calls[i][0] as readonly { at: number }[])[0].at) * 1000)))];
      // Count-in of four at 0.5 s (120 a minute), then two beats each of G and C.
      expect(onsets(first)).toEqual([0, 500, 1000, 1500, 2000, 2500, 3000, 3500]);
      // The tempo alone: the next time round is at 115 a minute, still two beats a chord.
      fireEvent.click(screen.getByRole('button', { name: 'Slower' }));
      expect(useAppStore.getState().progression).toMatchObject({ bpm: 115, beats: 2 });
      now = 5;
      timers.shift()!();
      expect(calls.length).toBe(first + 2);
      expect(onsets(first + 1)).toEqual(Array.from({ length: 4 }, (_, i) => Math.round(i * 60000 / 115)));
      // Then the beats alone: four of each chord.
      fireEvent.click(screen.getByRole('radio', { name: '4' }));
      now = 10;
      timers.shift()!();
      expect(calls.length).toBe(first + 3);
      expect(onsets(first + 2)).toEqual(Array.from({ length: 8 }, (_, i) => Math.round(i * 60000 / 115)));
    } finally {
      setLoopClock();
    }
  });
  it('Clear empties it (and the save loses the field)', async () => {
    await openPanel();
    add('G');
    fireEvent.click(screen.getByTestId('progression-clear'));
    expect(screen.getByTestId('progression-panel').getAttribute('data-state')).toBe('empty');
    expect(useAppStore.getState().progression!.chords).toEqual([]);
  });
  it('a scale other than major / natural minor: the panel says which key it counts in', async () => {
    useAppStore.setState({ selectedKey: { natural: 'D', accidental: '' }, selectedScale: 'dorian' });
    await openPanel();
    expect(screen.getByTestId('progression-key-note').textContent).toBe('D Dorian: the numbers are counted in C major.');
  });
});

describe('the capo (guitar only)', () => {
  it('ideas from the engine, each sets the capo; the line says which shapes to play; No capo', async () => {
    useAppStore.setState({ instrument: 'guitar', selectedKey: { natural: 'E', accidental: 'b' } });
    await openPanel();
    for (const c of ['E♭', 'A♭', 'B♭']) add(c);
    const ideas = screen.getByRole('radiogroup', { name: 'Capo ideas, for shapes with open strings' });
    // Fret 3 (C, F, G) is no idea since audit Q11: F has no open shape.
    // Fret 8 (G, C, D) since the search reaches fret 9, the capo's last.
    expect(within(ideas).getAllByRole('radio').map((r) => r.textContent)).toEqual(['No capo', 'Fret 1: D, G, A', 'Fret 6: A, D, E', 'Fret 8: G, C, D']);
    fireEvent.click(within(ideas).getByRole('radio', { name: 'Fret 6: A, D, E' }));
    expect(getCapoFret()).toBe(6);
    expect(screen.getByTestId('progression-capo-now').textContent).toBe('Capo on fret 6: play A, D, E.');
    fireEvent.click(within(ideas).getByRole('radio', { name: 'No capo' }));
    expect(getCapoFret()).toBe(0);
    expect(screen.queryByTestId('progression-capo-now')).toBeNull();
  });
  it('a capo set elsewhere is described and offered; G D Em C already has open shapes', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    setCapoFret(2);
    await openPanel();
    for (const c of ['G', 'D', 'Em', 'C']) add(c);
    expect(screen.getByTestId('progression-capo-now').textContent).toBe('Capo on fret 2: play F, C, Dm, B♭.');
    act(() => setCapoFret(0));
    expect(screen.getByTestId('progression-capo-none').textContent).toBe('Without a capo, each of these chords already has a shape with open strings.');
  });
  it('another tuning: no capo ideas and no shapes to play (the shapes are for standard tuning only); No capo takes one off', async () => {
    useAppStore.setState({ instrument: 'guitar', selectedKey: { natural: 'E', accidental: 'b' }, guitarTuningId: 'half-step-down' });
    try {
      await openPanel();
      for (const c of ['E♭', 'A♭', 'B♭']) add(c);
      expect(screen.queryByRole('radiogroup', { name: 'Capo ideas, for shapes with open strings' })).toBeNull();
      expect(screen.queryByTestId('progression-capo-none')).toBeNull();
      expect(screen.getByTestId('progression-capo-standard').textContent).toBe("Capo ideas need standard tuning: Fermatina's chord shapes are for standard tuning only.");
      expect(screen.queryByRole('button', { name: 'No capo' })).toBeNull();
      act(() => setCapoFret(1));
      expect(screen.queryByTestId('progression-capo-now')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'No capo' }));
      expect(getCapoFret()).toBe(0);
    } finally {
      useAppStore.setState({ guitarTuningId: 'standard' });
    }
  });
  it('the piano shows no capo', async () => {
    await openPanel();
    add('G');
    expect(screen.queryByTestId('progression-capo')).toBeNull();
  });
});

describe('a saved symbol the parser does not read', () => {
  it('is left out of the chips, and the chip actions act on the chip the learner chose', async () => {
    useAppStore.getState().setProgression({ chords: ['Axyz', 'G', 'D', 'Em'], bpm: 90, beats: 4 });
    await openPanel();
    expect(chips()).toEqual(['GI', 'DV', 'Emvi']);
    fireEvent.click(screen.getByRole('button', { name: 'G, I, chord 1 of 3' }));
    fireEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Remove' }));
    expect(chips()).toEqual(['DV', 'Emvi']);
    expect(useAppStore.getState().progression!.chords).toEqual(['D', 'Em']);
    fireEvent.click(screen.getByRole('button', { name: 'Em, vi, chord 2 of 2' }));
    fireEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Move left' }));
    expect(chips()).toEqual(['Emvi', 'DV']);
  });
  it('none of them reads: the empty panel, and the first chord added replaces them', async () => {
    useAppStore.getState().setProgression({ chords: ['Axyz', 'Bqq'], bpm: 90, beats: 4 });
    const panel = await openPanel();
    expect(panel.getAttribute('data-state')).toBe('empty');
    add('G');
    expect(useAppStore.getState().progression!.chords).toEqual(['G']);
  });
});

describe('a request (a lesson, a link)', () => {
  it('with no progression: opens the panel and loads the chords', async () => {
    render(<><ChordsCard /><ProgressionHost /></>);
    act(() => requestProgression({ chords: ['A', 'E', 'F#m', 'D'] }));
    await screen.findByTestId('progression-chips');
    expect(chips()).toEqual(['AII', 'EVI', 'F♯mvii', 'DV']);
  });
  it('with chords of the learner\'s own: offers, "Use these" replaces, "Keep mine" keeps', async () => {
    useAppStore.getState().setProgression({ chords: ['G', 'C'], bpm: 90, beats: 4 });
    render(<><ChordsCard /><ProgressionHost /></>);
    act(() => requestProgression({ chords: ['Am', 'F'], bpm: 120 }));
    const offer = await screen.findByTestId('progression-offer');
    expect(offer.textContent).toContain('These chords are ready to use, at 120 beats a minute: Am, F.');
    expect(chips()).toEqual(['GI', 'CIV']);
    fireEvent.click(within(offer).getByRole('button', { name: 'Keep mine' }));
    expect(screen.queryByTestId('progression-offer')).toBeNull();
    expect(chips()).toEqual(['GI', 'CIV']);
    act(() => requestProgression({ chords: ['Am', 'F'], bpm: 120 }));
    fireEvent.click(within(await screen.findByTestId('progression-offer')).getByRole('button', { name: 'Use these' }));
    expect(chips()).toEqual(['Amii', 'F♭VII']);
    expect(useAppStore.getState().progression).toEqual({ chords: ['Am', 'F'], bpm: 120, beats: 4 });
  });
  it('the same chords at another tempo: the tempo is offered, not put in silently', async () => {
    useAppStore.getState().setProgression({ chords: ['G', 'C'], bpm: 70, beats: 4 });
    render(<><ChordsCard /><ProgressionHost /></>);
    act(() => requestProgression({ chords: ['G', 'C'], bpm: 96 }));
    const offer = await screen.findByTestId('progression-offer');
    expect(offer.textContent).toContain('These chords are ready to use, at 96 beats a minute: G, C.');
    expect(useAppStore.getState().progression!.bpm).toBe(70);
    fireEvent.click(within(offer).getByRole('button', { name: 'Use these' }));
    expect(useAppStore.getState().progression).toEqual({ chords: ['G', 'C'], bpm: 96, beats: 4 });
  });
  it('chords with no tempo: the offer names only the chords', async () => {
    useAppStore.getState().setProgression({ chords: ['G', 'C'], bpm: 70, beats: 4 });
    render(<><ChordsCard /><ProgressionHost /></>);
    act(() => requestProgression({ chords: ['Am', 'F'] }));
    expect((await screen.findByTestId('progression-offer')).textContent).toContain('These chords are ready to use: Am, F.');
  });
});

// Audit 2026-11-18, Q11: F B♭ C was offered "Fret 1: E, A, B" and "Fret 5:
// C, F, G" under "Capo ideas, for shapes with open strings". Frets 3 (D, G, A)
// and 8 (A, D, E) give all three an open shape. F C Dm B♭ has no such fret at
// all, up to the capo's 9: none is offered, and the line says so plainly.
describe('Q11: capo ideas only where every shape is open; none said plainly (EN / PT / ES)', () => {
  const words = {
    en: ['Capo ideas, for shapes with open strings', 'No capo', 'Fret 3: D, G, A', 'Fret 8: A, D, E', 'No capo gives every one of these chords a shape with open strings.'],
    pt: ['Ideias de capo, para formas com cordas soltas', 'Sem capo', 'Traste 3: D, G, A', 'Traste 8: A, D, E', 'Nenhum capo dá a todos estes acordes uma forma com cordas soltas.'],
    es: ['Ideas de capo, para formas con cuerdas al aire', 'Sin capo', 'Traste 3: D, G, A', 'Traste 8: A, D, E', 'Ningún capo da a todos estos acordes una forma con cuerdas al aire.'],
  } as const;
  for (const lang of ['en', 'pt', 'es'] as const) {
    it(lang, async () => {
      const { default: i18n } = await import('../../../../i18n');
      await i18n.changeLanguage(lang);
      const [group, none, fret3, fret8, plain] = words[lang];
      try {
        useAppStore.setState({ instrument: 'guitar', selectedKey: { natural: 'F', accidental: '' }, language: lang, progression: { chords: ['F', 'Bb', 'C'], bpm: 90, beats: 4 } });
        await openPanel();
        const ideas = screen.getByRole('radiogroup', { name: group });
        expect(within(ideas).getAllByRole('radio').map((r) => r.textContent)).toEqual([none, fret3, fret8]);
        cleanup();
        resetProgressionPanel();
        useAppStore.setState({ progression: { chords: ['F', 'C', 'Dm', 'Bb'], bpm: 90, beats: 4 } });
        await openPanel();
        expect(screen.queryByRole('radiogroup', { name: group })).toBeNull();
        expect(screen.getByTestId('progression-capo-none').textContent).toBe(plain);
      } finally {
        await i18n.changeLanguage('en');
      }
    });
  }
});

// Audit 2026-11-18, A7: in F natural minor the preset "ii–V–I: B♭m E♭ A♭ · in
// A♭ major" opened as iv–VII–III in F minor — the promised cadence was gone.
// Fix pass (item 3): moving Explore to A♭ major replaced the learner's key,
// scale, chord and comparison with no word. A preset shown in another key is
// NUMBERED in that key, the panel says which, and "Switch to" moves Explore
// only when the learner takes it.
describe('A7: a common progression is numbered in the key it names; nothing of the learner\'s moves', () => {
  const numerals = () => Array.from(screen.getByTestId('progression-chips').querySelectorAll('.prog-chip-numeral')).map((e) => e.textContent);
  const learner = () => {
    const s = useAppStore.getState();
    return JSON.stringify({ key: s.selectedKey, scale: s.selectedScale, chord: s.selectedChord, degree: s.selectedDegree, comparison: s.comparisonScale });
  };
  it('F natural minor → ii–V–I in A♭ major: B♭m ii, E♭ V, A♭ I; Explore stays in F minor until "Switch to A♭ major"', async () => {
    const chord = buildChord({ natural: 'F', accidental: '' }, 'minor');
    useAppStore.setState({ selectedKey: { natural: 'F', accidental: '' }, selectedScale: 'natural_minor', selectedChord: chord, selectedDegree: 3, comparisonScale: 'dorian' });
    const before = learner();
    await openPanel();
    fireEvent.click(screen.getByRole('button', { name: 'ii–V–I: B♭m E♭ A♭ · in A♭ major' }));
    expect(chips()).toEqual(['B♭mii', 'E♭V', 'A♭I']);
    expect(learner()).toBe(before);
    expect(screen.getByTestId('progression-preset-key').textContent).toContain('The numbers are counted in A♭ major, the key of this common progression.');
    fireEvent.click(within(screen.getByTestId('progression-preset-key')).getByRole('button', { name: 'Switch to A♭ major' }));
    expect(useAppStore.getState().selectedScale).toBe('major');
    expect(useAppStore.getState().selectedKey).toEqual({ natural: 'A', accidental: 'b' });
    expect(chips()).toEqual(['B♭mii', 'E♭V', 'A♭I']);
    expect(screen.queryByTestId('progression-preset-key')).toBeNull();
  });
  it('the line holds across a reload of the list and ends with the learner\'s first change', async () => {
    useAppStore.setState({ selectedKey: { natural: 'F', accidental: '' }, selectedScale: 'natural_minor', progression: { chords: ['Bbm', 'Eb', 'Ab'], bpm: 90, beats: 4 } });
    await openPanel();
    expect(chips()).toEqual(['B♭mii', 'E♭V', 'A♭I']);
    add('Fm');
    expect(screen.queryByTestId('progression-preset-key')).toBeNull();
    expect(numerals()).toEqual(['iv', 'VII', 'III', 'i']);
  });
  it('every preset from every picker scale (37) on four roots: the preset\'s own numerals, and the learner\'s key, scale, chord, degree and comparison untouched', async () => {
    const { SCALE_GROUPS } = await import('../../../navigation/keyChoice');
    const { preferredRootSpelling } = await import('../../../../core/utils/degreeSpelling');
    const { PROGRESSION_PRESETS } = await import('../../../../core/utils/progression');
    const types = SCALE_GROUPS.flatMap((g) => g.options);
    expect(types).toHaveLength(37);
    const wrong: string[] = [];
    let elsewhere = 0;
    let picks = 0;
    render(<><ChordsCard /><ProgressionHost /></>);
    fireEvent.click(screen.getByTestId('progression-toggle'));
    await screen.findByTestId('progression-panel');
    for (const type of types) {
      for (const pc of [0, 3, 6, 10]) {
        const root = preferredRootSpelling(pc, type);
        for (const preset of PROGRESSION_PRESETS) {
          act(() => useAppStore.setState({ selectedKey: root, selectedScale: type, selectedChord: buildChord(root, 'major'), selectedDegree: 2, comparisonScale: 'dorian', progression: undefined }));
          const before = learner();
          // By the exact id: jsdom matches [data-preset="i-iv-v"] to "I-IV-V" too.
          const button = Array.from(screen.getByTestId('progression-preset-list').querySelectorAll<HTMLButtonElement>('[data-preset]')).find((b) => b.dataset.preset === preset.id)!;
          const label = button.getAttribute('aria-label') ?? '';
          fireEvent.click(button);
          picks++;
          const got = numerals();
          const where = `${root.natural}${root.accidental} ${type} → "${label}"`;
          if (got.join(' ') !== preset.numerals.join(' ')) wrong.push(`${where}: ${got.join(' ')}`);
          if (learner() !== before) wrong.push(`${where}: the learner's key, scale, chord, degree or comparison changed`);
          if (label.includes(' · in ')) {
            elsewhere++;
            if (!screen.queryByTestId('progression-preset-key')) wrong.push(`${where}: no line naming the key`);
          }
        }
      }
    }
    expect(picks).toBe(37 * 4 * 8);
    expect(elsewhere).toBeGreaterThan(400);
    expect(wrong.slice(0, 10), `${wrong.length} wrong`).toEqual([]);
  }, 120_000);
});

// Fix pass (item 4b): the learner's own capo was added as a chip to the group
// named "Capo ideas, for shapes with open strings" even when it was none —
// F B♭ C with the capo on 1 listed "Fret 1: E, A, B", the audit's complaint.
describe('a capo that is no idea is named apart, never offered as one', () => {
  it('F B♭ C, the capo on 1: "Capo on fret 1: play E, A, B."; the ideas are frets 3 and 8, none checked', async () => {
    useAppStore.setState({ instrument: 'guitar', selectedKey: { natural: 'F', accidental: '' }, progression: { chords: ['F', 'Bb', 'C'], bpm: 90, beats: 4 } });
    setCapoFret(1);
    await openPanel();
    expect(screen.getByTestId('progression-capo-now').textContent).toBe('Capo on fret 1: play E, A, B.');
    const ideas = screen.getByRole('radiogroup', { name: 'Capo ideas, for shapes with open strings' });
    const radios = within(ideas).getAllByRole('radio');
    expect(radios.map((r) => r.textContent)).toEqual(['No capo', 'Fret 3: D, G, A', 'Fret 8: A, D, E']);
    expect(radios.filter((r) => r.getAttribute('aria-checked') === 'true')).toHaveLength(0);
    fireEvent.click(within(ideas).getByRole('radio', { name: 'No capo' }));
    expect(getCapoFret()).toBe(0);
  });
  it('G D Em C, the capo on 2: no idea, the capo named and "No capo" takes it off', async () => {
    useAppStore.setState({ instrument: 'guitar', progression: { chords: ['G', 'D', 'Em', 'C'], bpm: 90, beats: 4 } });
    setCapoFret(2);
    await openPanel();
    expect(screen.queryByRole('radiogroup', { name: 'Capo ideas, for shapes with open strings' })).toBeNull();
    expect(screen.getByTestId('progression-capo-now').textContent).toBe('Capo on fret 2: play F, C, Dm, B♭.');
    fireEvent.click(screen.getByRole('button', { name: 'No capo' }));
    expect(getCapoFret()).toBe(0);
  });
});

