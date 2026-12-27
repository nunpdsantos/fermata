import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emitExternalNote } from '../../services/externalNotes';
import { useAppStore } from '../../state/store';
import { EARNED, gradeOf, type SongId } from '../front/course';
import { openHome, showGrade, showSong, useFront } from '../front/front';
import Songs from '../front/Songs';
import { SONGS, whole } from '../front/tunes';
import { unplayed, useLesson } from '../lesson/place';
import { FEELS } from '../lesson/pulse';
import { PACES } from '../lesson/staff';
import { useStudio } from '../session';
import { midi } from '../music';
import { all, audio, click, heading, heard, looks, perform, press, reset, up } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
reset();
const SAVED = 'fermatina.studio.front.v1';
const learned = (...ids: SongId[]) =>
  useLesson.setState({
    open: null,
    at: {
      ...unplayed(),
      ...Object.fromEntries(ids.map((id) => [EARNED[id], { step: 0, runs: 1, done: true }])),
    },
  });
const find = (id: SongId) => SONGS.find((s) => s.id === id)!;
const song = (id: SongId) => whole(find(id));
/** What there is to press: not the rests, nor a note that only goes on. */
const toPlay = (id: SongId) => {
  const { notes, ties } = song(id);
  return up(notes.filter((n, i): n is number => n !== null && !ties?.includes(i)));
};
const open = (id: SongId) => {
  showSong(id);
  render(<Songs />);
};
beforeEach(() => {
  useFront.setState({ played: true, tune: false, level: 0, song: 'list', shelf: null, known: [] });
  learned(...(Object.keys(EARNED) as SongId[]));
});

describe('the list', () => {
  const rows = () => all('.ft-levels button');
  const grades = () => all('.ft-grades button');
  it('has every song of a grade open, and says which lesson teaches the others', async () => {
    learned('hans', 'buns');
    useFront.setState({ known: ['hans', 'romance'] });
    render(<Songs />);
    expect(heading()).toBe('Pick a song');
    expect(screen.getByText('2 / 60')).toBeTruthy();
    expect(rows().map((b) => b.querySelector('small')?.textContent ?? null)).toEqual([
      ...Array(3).fill(null),
      ...Array(2).fill('Lesson: The dot'),
      'Lesson: A little dance',
      ...Array(2).fill('Lesson: Three more notes'),
      ...Array(5).fill('Lesson: Two keys'),
    ]);
    await click(/Hot Cross Buns/);
    expect(heading()).toBe('Read and play');
    expect(screen.getByText('Hot Cross Buns')).toBeTruthy();
  });
  it('is split by grade: all the songs are there, each grade says how many of them were played', async () => {
    useFront.setState({ known: ['hans', 'romance'] });
    render(<Songs />);
    const titles: string[] = [];
    for (const [i, count] of ['1 of 13', '0 of 14', '1 of 15', '0 of 9', '0 of 9'].entries()) {
      expect(grades()[i].getAttribute('aria-label')).toBe(`Grade ${i + 1}, ${count}`);
      await act(async () => grades()[i].click());
      expect(grades().map((b) => b.getAttribute('aria-pressed'))).toEqual(
        grades().map((_, k) => String(k === i)),
      );
      titles.push(...rows().map((b) => b.querySelector('cite')!.textContent!));
    }
    expect(titles).toEqual(SONGS.map(({ name }) => (typeof name === 'string' ? name : name[0])));
  });
  it('begins with the grade the learner is in, and after a song with the grade of that song', async () => {
    showGrade(2);
    useFront.setState({ song: 'list' });
    render(<Songs />);
    expect(grades()[1].getAttribute('aria-pressed')).toBe('true');
    await act(async () => showSong('elise'));
    await click(/^Songs$/);
    expect(grades()[gradeOf('elise') - 1].getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Für Elise (Beethoven)')).toBeTruthy();
    // It is a shelf, not the grade the learner is in.
    await act(async () => openHome());
    expect(useFront.getState()).toMatchObject({ shelf: null, level: useFront.getState().level });
  });
  it('one that cannot be read yet is played by the green key, to its end', async () => {
    learned();
    open('birthday');
    expect(heading()).toBe('Tap the green key');
    for (const n of toPlay('birthday')) {
      expect(document.querySelector<HTMLElement>('[data-target]')!.dataset.midi).toBe(String(n));
      await press(n);
    }
    expect(heading()).toBe('✓You played it!');
    expect(useFront.getState().known).toEqual(['birthday']);
  });
  it('is left for home by the bar', () => {
    useStudio.setState({ path: 'learn' });
    open('joy');
    act(() => openHome());
    expect(useFront.getState().song).toBeNull();
  });
});

describe('a song', () => {
  it.each(SONGS.filter((s) => s.id !== 'saints').map((s) => s.id))(
    '%s is heard as it is written, and played to its end',
    async (id) => {
      open(id);
      await click('Hear it');
      const tune = toPlay(id);
      // A rest is handed over too, at no volume.
      expect(
        audio.phrases
          .at(-1)!
          .filter((n) => n.volume !== 0)
          .map((n) => midi(n.note)),
      ).toEqual(tune);
      await press(...tune);
      expect(heading()).toBe('✓You played it!');
      expect(useFront.getState().known).toEqual([id]);
      expect(all('.ft-foot button').length).toBe(id === 'birthday' ? 1 : 2);
    },
  );
  it.each(SONGS.filter((s) => !['saints', 'birthday'].includes(s.id)).map((s) => s.id))(
    '%s is played with the beat, and wears its mark from then on',
    async (id) => {
      open(id);
      await click(/With the beat/);
      expect(heading()).toMatch(/^Count (to \d|two bars), then play$/);
      const { unit = 1, slow = 1 } = find(id);
      await perform('Start', song(id), PACES[0] * FEELS[unit].pace * slow);
      expect(heading()).toBe('✓You played it!');
      expect(new Set(looks().filter((_, i) => song(id).notes[i] !== null))).toEqual(new Set(['right']));
      expect(JSON.parse(localStorage.getItem(SAVED)!).known).toEqual([id]);
      await click(/Songs/);
      expect(screen.getByLabelText(', played whole')).toBeTruthy();
    },
    // The longest song takes GitHub's machine five seconds.
    20_000,
  );
  it('"When the Saints" stands where the guitar has its chords, and a band plays along', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('saints');
    const { notes } = song('saints');
    await press(...notes.filter((n) => n !== null).map((n) => 48 + 7 + n));
    expect(heading()).toBe('✓You played it!');
    await click(/With the beat/);
    await click('Start');
    // Low notes of the band under the clicks.
    expect(Math.min(...heard())).toBeLessThan(48);
  });
});

describe('a real instrument', () => {
  const play = (n: number, on = true) => act(() => emitExternalNote({ midi: n, on, source: 'midi' }));
  it('plays the song as the keys on the screen do; letting a key go is no answer', () => {
    open('buns');
    for (const n of toPlay('buns')) {
      play(n);
      play(n, false);
    }
    expect(document.querySelector('h1')!.dataset.verdict).toBe('right');
  });
  it('is not heard behind a sheet that is open', () => {
    open('buns');
    const sheet = document.createElement('div');
    sheet.setAttribute('role', 'dialog');
    document.body.append(sheet);
    play(61);
    expect(document.querySelector('h1')!.dataset.verdict).toBeUndefined();
    sheet.remove();
    play(61);
    expect(document.querySelector('h1')!.dataset.verdict).toBe('wrong');
  });
});
