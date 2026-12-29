import type { StateCreator } from 'zustand';
import type { AppState, AudioSlice } from '../storeTypes.ts';

export const createAudioSlice: StateCreator<AppState, [], [], AudioSlice> = (set) => ({
  synthPreset: 'piano',
  volume: 0.7,
  setVolume: (volume) => set({ volume, preferencesUpdatedAt: Date.now() }),
  // The one it begins with too: a choice made stays, whatever everybody else begins with one day.
  setPianoSound: (sound) => set({ pianoSound: sound, preferencesUpdatedAt: Date.now() }),
  setGuitarSound: (sound) => set({ guitarSound: sound, preferencesUpdatedAt: Date.now() }),
});
