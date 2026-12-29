/** The sound of each instrument (release 48): saved only once another than the first was chosen, and guarded on the way in. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { buildBackup, validateBackup } from '../../utils/backupHelpers';
import { sanitizePersistedAppState, useAppStore } from '../store';

const FROZEN = readFileSync(join(__dirname, 'fixtures', 'settings-v6-before-start.json'), 'utf8');
const KEY = 'music-theory-app';
const state = () => (JSON.parse(localStorage.getItem(KEY)!) as { state: Record<string, unknown> }).state;
beforeEach(() => localStorage.clear());
afterEach(() => {
  localStorage.clear();
  useAppStore.setState({ pianoSound: undefined, guitarSound: undefined });
});

it('a save from before it is written back byte for byte, and both have their first sound', async () => {
  localStorage.setItem(KEY, FROZEN);
  await useAppStore.persist.rehydrate();
  expect(useAppStore.getState().pianoSound).toBeUndefined();
  expect(useAppStore.getState().guitarSound).toBeUndefined();
  useAppStore.setState({ volume: useAppStore.getState().volume });
  expect(localStorage.getItem(KEY)).toBe(JSON.stringify(JSON.parse(FROZEN)));
});
it('is kept, in a copy of the progress too; the first one again leaves nothing behind', async () => {
  useAppStore.getState().setPianoSound('upright');
  useAppStore.getState().setGuitarSound('deep');
  expect(state()).toMatchObject({ pianoSound: 'upright', guitarSound: 'deep' });
  expect(validateBackup(JSON.parse(JSON.stringify(buildBackup(localStorage))))).toBeTruthy();
  await useAppStore.persist.rehydrate();
  expect(useAppStore.getState()).toMatchObject({ pianoSound: 'upright', guitarSound: 'deep' });
  useAppStore.getState().setPianoSound('clear');
  expect(state()).not.toHaveProperty('pianoSound');
  expect(state()).toHaveProperty('guitarSound', 'deep');
});
it('a sound nobody has made is not taken from a save', () => {
  const clean = sanitizePersistedAppState({ pianoSound: 'deep', guitarSound: 'banjo', volume: 0.5 });
  expect(clean).not.toHaveProperty('pianoSound');
  expect(clean).not.toHaveProperty('guitarSound');
});
