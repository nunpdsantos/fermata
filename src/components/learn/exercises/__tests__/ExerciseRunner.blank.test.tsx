/**
 * A chord a lesson showed on the piano stayed lit through its check, as if it
 * were the answer to "which chord do you hear?". While a question for the ear
 * waits, the instruments are blank; once answered, they show it again.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { ExerciseRunner } from '../ExerciseRunner';
import { buildChord } from '../../../../core/constants/chords';
import type { ExerciseDefinition } from '../../../../core/types/exercise';
import { useKeyContext } from '../../../../hooks/useKeyContext';
import { useAppStore } from '../../../../state/store';

vi.mock('../../../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  playPitchedNotes: vi.fn(),
  stopPlayback: vi.fn(),
}));
const choices = [
  { label: 'Major 7th', correct: true },
  { label: 'Minor 7th', correct: false },
];
const byEar: ExerciseDefinition = {
  id: 'blank-ear',
  type: 'ear_training',
  prompt: 'Which chord is it?',
  config: { type: 'ear_training', mode: 'chord', chordRoot: 'D', quality: 'major7', choices },
};
const byEye: ExerciseDefinition = {
  id: 'blank-eye',
  type: 'multiple_choice',
  prompt: 'Which chord has a major 7th?',
  config: { type: 'multiple_choice', choices },
};
const run = (exercise: ExerciseDefinition) =>
  render(<ExerciseRunner exercises={[exercise]} onRecordResult={vi.fn()} onComplete={vi.fn()} accentColor="#a65a2a" />);
const lit = () => {
  const { result, unmount } = renderHook(() => useKeyContext());
  const { chordPitchClasses, scaleMidiNumbers } = result.current;
  unmount();
  return [chordPitchClasses.size, scaleMidiNumbers.size];
};

beforeEach(() => {
  useAppStore.setState({ selectedChord: buildChord({ natural: 'C', accidental: '' }, 'major7'), view: 'learn' });
});
afterEach(() => {
  cleanup();
  useAppStore.setState({ selectedChord: null });
});

describe('the instruments under a check', () => {
  it('show nothing while a question for the ear waits, and what they had once it is answered', () => {
    expect(lit()[0]).toBe(4);
    const { unmount } = run(byEar);
    expect(lit()).toEqual([0, 0]);
    fireEvent.click(screen.getByText('Major 7th'));
    fireEvent.click(screen.getByText('Submit'));
    expect(lit()[0]).toBe(4);
    unmount();
    expect(useAppStore.getState().earQuestion).toBe(false);
  });
  it('are given back when the check is left before an answer, and are left alone by other questions', () => {
    run(byEar).unmount();
    expect(lit()[0]).toBe(4);
    run(byEye);
    expect(lit()[0]).toBe(4);
  });
});
