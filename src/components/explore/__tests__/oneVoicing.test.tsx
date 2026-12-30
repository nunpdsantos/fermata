/// <reference types="node" />
/**
 * One voicing (audits M58 and M59, music audit 2, 18 November 2026), through
 * the real components and the real audio scheduler (a recording voice): what
 * the chord builder's ▶ sounds is what the piano lights, slash bass and
 * inversion included, at the piano's octave; the guitar sounds in its own
 * register whatever the piano's octave; the circle's key sounds at that
 * register too. The register itself: exploreRegister.test.ts.
 */
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChordBuilderPanel } from '../../theory/ChordBuilderPanel';
import { CircleOfFifths } from '../../theory/CircleOfFifths';
import { useAppStore } from '../../../state/store';
import { useKeyContext } from '../../../hooks/useKeyContext';
import { cancelScheduledAudio, setInstrumentVoice } from '../../../core/services/audio';
import { getMidiNumber } from '../../../core/utils/pianoLayout';
import { chordFromParsed, parseChordSymbol } from '../../../core/utils/chordParser';
import { inversionOfBass } from '../../../utils/chordSelection';
import { installMockAudioContext } from '../../../test/mockAudioContext';
import { stringToNote } from '../../../core/types/music';
import { exploreChordVoicing } from '../exploreRegister';

vi.mock('../../../hooks/useAudio', () => ({ useAudio: () => ({ noteOn: vi.fn().mockResolvedValue(60), noteOff: vi.fn() }) }));

const heard: { midi: number; when: number }[] = [];
const voice = {
  playNote: (midi: number, when: number) => { heard.push({ midi, when }); return true; },
  startNote: () => true, stopNote: () => {}, setVolume: () => {},
  resume: async () => {}, cancelScheduled: () => {},
};
const sorted = (xs: Iterable<number>) => [...xs].sort((a, b) => a - b);
const click = async (el: Element) => { await act(async () => { fireEvent.click(el); }); };
/** What was heard since the last call, low to high; all of it at one moment. */
function chordHeard(): number[] {
  expect(new Set(heard.map((h) => h.when)).size).toBeLessThanOrEqual(1);
  return sorted(heard.splice(0).map((h) => h.midi));
}
const lit = () => sorted(renderHook(() => useKeyContext()).result.current.chordVoicingMidi);
/** Presses the builder's blocks that stand `steps` above its root. */
async function build(...steps: number[]) {
  const blocks = screen.getByRole('group', { name: /Chromatic strip/ }).querySelectorAll('button');
  for (const s of steps) await click(blocks[s]);
}
const play = () => click(screen.getByRole('button', { name: 'Play' }));

beforeEach(() => {
  installMockAudioContext(1);
  setInstrumentVoice(voice);
  heard.length = 0;
  useAppStore.setState({
    selectedKey: stringToNote('C'), selectedScale: 'major', selectedChord: null, chordInversion: 0,
    instrument: 'piano', baseOctave: 4, view: 'explore', exerciseInputActive: false,
    guitarTuningId: 'standard', guitarScalePosition: 0, activeNotes: new Set(),
    highlightedNotes: [], language: 'en', themeMode: 'fermata', synthPreset: 'piano',
  });
});
afterEach(() => {
  cleanup();
  cancelScheduledAudio();
  setInstrumentVoice(null);
  vi.unstubAllGlobals();
});

describe('M58: the keys that light are the chord that sounds', () => {
  const SYMBOLS = ['C', 'Am', 'G7', 'Bdim7', 'F#m7b5', 'Dmaj9', 'C/E', 'C/D', 'C/Bb', 'Dm7/G'];
  for (const baseOctave of [3, 4, 5]) {
    it.each(SYMBOLS)(`piano at octave ${baseOctave}: %s, every inversion, no note twice`, (symbol) => {
      const chord = chordFromParsed(parseChordSymbol(symbol)!);
      for (let inversion = 0; inversion < chord.notes.length; inversion++) {
        useAppStore.setState({ baseOctave, selectedChord: chord, chordInversion: inversion });
        const { result } = renderHook(() => useKeyContext());
        const sounds = exploreChordVoicing('piano', baseOctave, chord, result.current.invertedNotes).map((n) => getMidiNumber(n, n.octave));
        expect(sorted(sounds), `inversion ${inversion}`).toEqual(sorted(result.current.chordVoicingMidi));
        expect(new Set(sounds).size).toBe(sounds.length);
        if (chord.bassNote) expect(getMidiNumber(chord.bassNote, 0) % 12, 'the bass is lowest').toBe(Math.min(...sounds) % 12);
      }
    });
  }

  it('a bass that is a chord tone is an inversion; another is not', () => {
    const of = (symbol: string) => inversionOfBass(chordFromParsed(parseChordSymbol(symbol)!));
    expect([of('C/E'), of('C/G'), of('G7/F'), of('C/D')]).toEqual([1, 2, 3, null]);
  });

  it('piano at C3, C major built and set to its first inversion: ▶ plays the lit keys', async () => {
    useAppStore.setState({ baseOctave: 3 });
    render(<ChordBuilderPanel />);
    await build(4, 7);
    act(() => useAppStore.setState({ chordInversion: 1 }));
    expect(lit()).toEqual([52, 60, 67]); // E3 C4 G4: the open voicing below C4, in first inversion
    await play();
    expect(chordHeard(), 'the builder\'s ▶ (it played C3 G3 E4, root position, at 153caab)').toEqual(lit());
  });
});

describe('the guitar sounds in its own register', () => {
  it('a chord built and inverted, whatever the piano\'s octave', async () => {
    useAppStore.setState({ instrument: 'guitar', baseOctave: 5 });
    render(<ChordBuilderPanel />);
    await build(4, 7);
    act(() => useAppStore.setState({ chordInversion: 1 }));
    await play();
    expect(chordHeard()).toEqual([52, 55, 60]);
  });

  it('a set of notes with no name', async () => {
    useAppStore.setState({ instrument: 'guitar', baseOctave: 5 });
    render(<ChordBuilderPanel />);
    await play();
    expect(chordHeard()).toEqual([48]);
  });

  // The piano at its octave (C2 here; it played C4 whatever the octave until audit M59).
  it.each([['piano', 36], ['guitar', 48]] as const)('the circle\'s key on the %s', async (instrument, midi) => {
    useAppStore.setState({ instrument, baseOctave: 2 });
    const { container } = render(<CircleOfFifths />);
    await click(container.querySelector('[data-key="C major"]')!);
    expect(chordHeard()).toEqual([midi]);
  });
});
