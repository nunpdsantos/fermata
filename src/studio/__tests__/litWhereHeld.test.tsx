import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { Instrument } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { useOctave } from '../lesson/useOctave';
import { all, reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
reset();
/** D7 as the lesson has it: D and C are on the neck twice, and are held once. */
function Seventh() {
  const player = usePlayer();
  const octave = useOctave(player, { over: 14 });
  const notes = [2, 6, 9, 12].map(octave.at);
  return <Instrument player={player} hold={octave.hold} grip={octave.grip(notes)} lit={notes} />;
}
describe('a chord that sounds', () => {
  it('is lit where the hand holds it, and nowhere else on the neck', () => {
    useAppStore.setState({ instrument: 'guitar' });
    render(<Seventh />);
    expect(all('[data-on]')).toHaveLength(4);
    expect(all('[data-on][data-chosen]')).toHaveLength(4);
  });
  it('is lit on the keys it is made of', () => {
    useAppStore.setState({ instrument: 'piano' });
    render(<Seventh />);
    expect(all('[data-on]')).toHaveLength(4);
  });
});
