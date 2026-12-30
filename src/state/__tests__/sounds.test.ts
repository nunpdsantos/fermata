/** The sound of each instrument (release 48): saved only once one was chosen, and guarded on the way in. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { buildBackup, validateBackup } from '../../utils/backupHelpers';
import { GUITAR_SOUNDS, PIANO_SOUNDS, USUAL_SOUND } from '../sounds';
import { sanitizePersistedAppState, useAppStore } from '../store';
import { sinceClassic } from './fixtures/sinceClassic';

const FROZEN = sinceClassic(readFileSync(join(__dirname, 'fixtures', 'settings-v6-before-start.json'), 'utf8'));
const KEY = 'music-theory-app';
const state = () => (JSON.parse(localStorage.getItem(KEY)!) as { state: Record<string, unknown> }).state;
beforeEach(() => localStorage.clear());
afterEach(() => {
  localStorage.clear();
  useAppStore.setState({ pianoSound: undefined, guitarSound: undefined });
});

it('a save from before it is written back byte for byte, and says nothing of a sound', async () => {
  localStorage.setItem(KEY, FROZEN);
  await useAppStore.persist.rehydrate();
  expect(useAppStore.getState().pianoSound).toBeUndefined();
  expect(useAppStore.getState().guitarSound).toBeUndefined();
  useAppStore.setState({ volume: useAppStore.getState().volume });
  expect(localStorage.getItem(KEY)).toBe(JSON.stringify(JSON.parse(FROZEN)));
});
it('is kept, in a copy of the progress too; the one it begins with as well, once it was chosen', async () => {
  useAppStore.getState().setPianoSound('upright');
  useAppStore.getState().setGuitarSound('deep');
  expect(state()).toMatchObject({ pianoSound: 'upright', guitarSound: 'deep' });
  expect(validateBackup(JSON.parse(JSON.stringify(buildBackup(localStorage))))).toBeTruthy();
  await useAppStore.persist.rehydrate();
  expect(useAppStore.getState()).toMatchObject({ pianoSound: 'upright', guitarSound: 'deep' });
  useAppStore.getState().setPianoSound(USUAL_SOUND);
  useAppStore.getState().setGuitarSound('clear');
  expect(state()).toMatchObject({ pianoSound: USUAL_SOUND, guitarSound: 'clear' });
  await useAppStore.persist.rehydrate();
  expect(useAppStore.getState()).toMatchObject({ pianoSound: USUAL_SOUND, guitarSound: 'clear' });
});
it('both begin with a sound they have', () => {
  expect(PIANO_SOUNDS).toContain(USUAL_SOUND);
  expect(GUITAR_SOUNDS).toContain(USUAL_SOUND);
});
it('a sound nobody has made is not taken from a save', () => {
  const clean = sanitizePersistedAppState({ pianoSound: 'deep', guitarSound: 'banjo', volume: 0.5 });
  expect(clean).not.toHaveProperty('pianoSound');
  expect(clean).not.toHaveProperty('guitarSound');
});
