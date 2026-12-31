import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lessonsIn } from '../front/course';
import { practise, showSong, songPlayed, useFront } from '../front/front';
import { ticked, type Thing } from '../front/dayPlan';
import { learner } from '../front/front';
import { PieceForTwo } from '../front/PieceForTwo';
import { DUETS } from '../front/duets';
import Songs from '../front/Songs';
import { momentsOf, pressesOf, wholeOf } from '../lesson/duet';
import { unplayed, useLesson } from '../lesson/place';
import { PRACTICES } from '../practice/skills';
import { heading, press, reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
reset();
/** All of grade 1 has been done: what is left is the piece it ends with. */
beforeEach(() => {
  const done = Object.fromEntries(lessonsIn(1).map((l) => [l.open, { step: 0, runs: 1, done: true }]));
  useLesson.setState({ open: null, at: { ...unplayed(), ...done } });
  useFront.setState({
    played: true,
    tune: false,
    level: 0,
    settled: 0,
    song: 'list',
    shelf: null,
    known: [],
    timed: [],
    places: {},
    concerts: {},
    today: null,
    steps: Object.fromEntries(PRACTICES.filter((s) => s.grade === 1).map((s) => [s.id, 1])),
  });
});
describe('the piece a grade ends with', () => {
  it('is asked for by its name, and said to be it before it is played with the beat', async () => {
    render(<Songs />);
    expect(heading()).toBe('Choose a concert piece');
    act(() => showSong('buns'));
    for (const el = () => document.querySelector<HTMLElement>('[data-look="next"]'); el();) {
      const { SONGS, whole } = await import('../front/tunes');
      for (const n of whole(SONGS.find((s) => s.id === 'buns')!).notes) if (n !== null) await press(60 + n);
    }
    expect(screen.getByText('With the beat, it is your concert.')).toBeTruthy();
    expect(useFront.getState().concerts).toEqual({});
  });
  it('says which lesson a song still needs before it can be the one', () => {
    const done = Object.fromEntries(lessonsIn(2).map((l) => [l.open, { step: 0, runs: 1, done: true }]));
    useLesson.setState({ open: null, at: { ...unplayed(), ...done } });
    useFront.setState({
      level: 1,
      shelf: 2,
      steps: Object.fromEntries(PRACTICES.filter((s) => s.grade <= 2).map((s) => [s.id, 1])),
    });
    render(<Songs />);
    expect(heading()).toBe('Choose a concert piece');
    const row = () => document.querySelector('[data-song="birthday"] small')?.textContent ?? '';
    expect(row()).toContain('Lesson: Four to a beat');
    act(() => useLesson.setState(({ at }) => ({ at: { ...at, gallop: { step: 0, runs: 1, done: true } } })));
    expect(row()).not.toContain('Lesson:');
  });
  it('stays the one it was, whatever is played after it', async () => {
    const { performed } = await import('../front/front');
    performed('buns');
    performed('mary');
    expect(useFront.getState().concerts).toEqual({ 1: 'buns' });
  });
});
describe('a piece for two hands', () => {
  it('played whole at one’s own pace is known, and still to play with the beat', async () => {
    const piece = DUETS.find((d) => d.id === 'hands-mary')!;
    useFront.setState({ places: { 'hands-mary': { step: 2, note: 0 } } });
    render(<PieceForTwo piece={piece} shelf={['hands-mary']} />);
    for (const { notes } of momentsOf(pressesOf(wholeOf(piece.lines))))
      await press(...notes.map((n) => 60 + n));
    expect(useFront.getState()).toMatchObject({ known: ['hands-mary'], timed: [] });
    act(() => songPlayed('hands-mary', true));
    expect(useFront.getState().timed).toEqual(['hands-mary']);
  });
});
describe('a lesson', () => {
  it('is no day’s lesson of another grade', () => {
    const things: Thing[] = [{ slot: 'lesson' }, { slot: 'again', id: 'read.five' }];
    expect(ticked(things, 'lesson', 'tune', learner(), false)).toEqual(things);
    expect(ticked(things, 'practice', 'read.five', learner(), false)[1]).toMatchObject({ done: true });
    expect(ticked(things, 'lesson', 'tune', learner())[0]).toMatchObject({ id: 'tune', done: true });
    act(() => practise('read.five'));
  });
});
