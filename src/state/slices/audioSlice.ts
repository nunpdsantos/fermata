import type { StateCreator } from 'zustand';
import type { AppState, AudioSlice } from '../storeTypes.ts';
import { GUITAR_SOUNDS, PIANO_SOUNDS } from '../sounds.ts';

export const createAudioSlice: StateCreator<AppState, [], [], AudioSlice> = (set) => ({
  synthPreset: 'piano',
  volume: 0.7,
  setVolume: (volume) => set({ volume, preferencesUpdatedAt: Date.now() }),
  // The first of them is what a save that says nothing means.
  setPianoSound: (sound) => set({ pianoSound: sound === PIANO_SOUNDS[0] ? undefined : sound, preferencesUpdatedAt: Date.now() }),
  setGuitarSound: (sound) => set({ guitarSound: sound === GUITAR_SOUNDS[0] ? undefined : sound, preferencesUpdatedAt: Date.now() }),
});
