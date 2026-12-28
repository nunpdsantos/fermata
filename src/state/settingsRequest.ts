/**
 * Asking the top bar to open Settings from elsewhere, at "Your data": the first
 * screen's "Already started? Bring your progress" (studio/front/FirstTune.tsx).
 * As metronomeRequest.ts: eager and tiny. `data` until Settings has gone there.
 */
import { create } from 'zustand';

export const useSettingsRequest = create(() => ({ asked: 0, data: false }));

export const requestYourData = () => useSettingsRequest.setState((s) => ({ asked: s.asked + 1, data: true }));
