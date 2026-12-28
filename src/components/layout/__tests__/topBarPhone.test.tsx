/**
 * Studio's bar on a phone: what has no room in it stands in "⋯".
 *   below 640 px   the microphone, until it listens (Codex F06)
 *   below 320 px   the instrument too (Codex D031)
 * What fits is measured in a browser (e2e/studio-tools.spec.ts).
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { installFakeMic, type FakeMic } from '../../../services/microphone/__tests__/fakeMic';
import { micOff, useMic } from '../../../services/microphone/micSwitch';
import { useAppStore } from '../../../state/store';
import { useStudio } from '../../../studio/session';
import { TopBar } from '../TopBar';

// The unit tests' setup chooses Classic; this file is about Studio's bar.
vi.mock('../../../studio/session', async (real) => ({ ...(await real<object>()), studio: true }));
vi.mock('../../tuner/hearString.ts', () => ({
  REFERENCE_SECONDS: 2.5,
  prepareGuitarStrings: () => undefined,
  playGuitarString: () => undefined,
}));

/** A window `width` px wide, for the widths the bar asks about. */
function windowWidth(width: number) {
  const matches = (q: string) =>
    [...q.matchAll(/\((max|min)-width:\s*(\d+)px\)/g)].every(([, edge, px]) =>
      edge === 'max' ? width <= Number(px) : width >= Number(px),
    ) && q.includes('width');
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: matches(q),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

let mic: FakeMic;
beforeEach(() => {
  mic = installFakeMic();
  micOff();
  useMic.setState({ check: false });
  useAppStore.setState({ view: 'explore', language: 'en', instrument: 'guitar' });
});
afterEach(() => {
  cleanup();
  micOff();
  mic.restore();
  vi.unstubAllGlobals();
});

const items = () => {
  fireEvent.click(screen.getByRole('button', { name: 'More' }));
  return screen.getAllByRole('menuitem').map((x) => x.textContent);
};

it('an upright phone: no switch in the bar, and "⋯" turns the microphone on', () => {
  windowWidth(390);
  render(<TopBar />);
  expect(screen.queryByTestId('mic-switch')).toBeNull();
  expect(items()).toContain('Microphone');
  fireEvent.click(screen.getByRole('menuitem', { name: 'Microphone' }));
  expect(useMic.getState().state.kind).not.toBe('off');
  expect(screen.getByTestId('mic-switch')).toBeTruthy();
  expect(items()).not.toContain('Microphone');
});

it('with room for the switch, "⋯" does not repeat it', () => {
  windowWidth(1280);
  render(<TopBar />);
  expect(screen.getByTestId('mic-switch')).toBeTruthy();
  expect(items()).not.toContain('Microphone');
});

it('on the narrowest screen the instrument is chosen from "⋯"', () => {
  windowWidth(280);
  render(<TopBar />);
  expect(document.querySelector('.ft-voice')).toBeNull();
  expect(items()[0]).toBe('Instrument: Guitar');
  fireEvent.click(screen.getByRole('menuitem', { name: 'Instrument: Guitar' }));
  expect(useStudio.getState().panel).toBe('instrument');
});
