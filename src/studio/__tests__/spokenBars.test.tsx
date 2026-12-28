import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DUETS } from '../front/duets';
import { SONGS, whole } from '../front/tunes';
import { wholeOf } from '../lesson/duet';
import { Score } from '../lesson/Score';
import { Sheet } from '../lesson/Sheet';
import { write } from '../lesson/spelling';

afterEach(cleanup);
const said = () => screen.getAllByRole('listitem').map((x) => x.textContent!);
describe('a long score, for whoever hears it', () => {
  it('is a list of its bars, every note in one of them', () => {
    const tune = whole(SONGS.find((s) => s.id === 'joy')!);
    render(<Score notes={write(tune)} bar={tune.bar} meter />);
    expect(screen.getByRole('group', { name: /^Staff: treble clef\. 4\/4\. \d+ bars$/ })).toBeTruthy();
    expect(said()[0]).toMatch(/^Bar 1: .*quarter note/);
    expect(said().flatMap((x) => x.split(', ')).length).toBe(tune.notes.length);
  });
  it('of two hands has both in each bar', () => {
    const duet = wholeOf(DUETS.find((d) => d.id === 'hands-minuet')!.lines);
    render(<Sheet duet={duet} meter />);
    expect(said().length).toBeGreaterThan(4);
    for (const bar of said()) expect(bar).toMatch(/Right hand: .*\. Left hand: ./);
  });
});
