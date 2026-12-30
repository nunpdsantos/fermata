/** The three sounds of an instrument, in the panel behind its picture in the top bar. */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cancelScheduledAudio, playTimedNotes } from '../../core/services/audio';
import * as guitarSampler from '../../services/guitarSampler';
import * as pianoSampler from '../../services/pianoSampler';
import { useAppStore } from '../../state/store';
import { SoundChoice } from '../SoundChoice';

vi.mock('../../core/services/audio', async (real) => ({
  ...(await real<object>()),
  resumeAudio: vi.fn(async () => undefined),
  setMasterVolume: vi.fn(),
  cancelScheduledAudio: vi.fn(),
  playTimedNotes: vi.fn(),
}));
vi.mock('../../services/pianoSampler', () => ({ choose: vi.fn(async () => true) }));
vi.mock('../../services/guitarSampler', () => ({ choose: vi.fn(async () => true) }));

const button = (name: RegExp) => screen.getByRole('button', { name });
const pressed = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent); // prettier-ignore
beforeEach(() => {
  vi.clearAllMocks();
  act(() => useAppStore.setState({ instrument: 'guitar', pianoSound: undefined, guitarSound: undefined }));
});
afterEach(cleanup);

it('begins with the warm one; another is heard as soon as it is chosen, and kept', async () => {
  render(<SoundChoice />);
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Clear', 'Warm', 'Deep']);
  expect(pressed()).toEqual(['Warm']);
  fireEvent.click(button(/Clear/));
  await waitFor(() => expect(pressed()).toEqual(['Clear']));
  expect(guitarSampler.choose).toHaveBeenCalledWith('clear');
  expect(cancelScheduledAudio).toHaveBeenCalled();
  // One note on each string, from the lowest.
  expect(vi.mocked(playTimedNotes).mock.calls[0][0].map((n) => n.string)).toEqual([0, 1, 2, 3, 4, 5]);
  expect(useAppStore.getState().guitarSound).toBe('clear');
  expect(useAppStore.getState().pianoSound).toBeUndefined();
});
it('the piano has its own three', async () => {
  act(() => useAppStore.setState({ instrument: 'piano' }));
  render(<SoundChoice />);
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Clear', 'Warm', 'Upright']);
  fireEvent.click(button(/Upright/));
  await waitFor(() => expect(pressed()).toEqual(['Upright']));
  expect(pianoSampler.choose).toHaveBeenCalledWith('upright');
});
it('one that does not come leaves things as they were, and says so', async () => {
  vi.mocked(guitarSampler.choose).mockResolvedValueOnce(false);
  render(<SoundChoice />);
  fireEvent.click(button(/Deep/));
  await screen.findByText('That sound did not arrive. Check your connection and try again.');
  expect(pressed()).toEqual(['Warm']);
  expect(playTimedNotes).not.toHaveBeenCalled();
  expect(useAppStore.getState().guitarSound).toBeUndefined();
  fireEvent.click(button(/Deep/));
  await waitFor(() => expect(pressed()).toEqual(['Deep']));
  expect(screen.queryByRole('status')).toBeNull();
});
it('of two pressed one after the other the last is taken', async () => {
  let first = (_: boolean) => {};
  vi.mocked(guitarSampler.choose).mockImplementationOnce(() => new Promise((done) => (first = done)));
  render(<SoundChoice />);
  fireEvent.click(button(/Clear/));
  expect(button(/Clear/).getAttribute('aria-busy')).toBe('true');
  fireEvent.click(button(/Deep/));
  await waitFor(() => expect(pressed()).toEqual(['Deep']));
  await act(async () => first(false));
  expect(pressed()).toEqual(['Deep']);
  expect(screen.queryByRole('status')).toBeNull();
});
