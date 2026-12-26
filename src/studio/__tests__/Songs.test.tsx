import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emitExternalNote } from '../../services/externalNotes';
import { useAppStore } from '../../state/store';
import { EARNED, type SongId } from '../front/course';
import { useFront } from '../front/front';
import Songs from '../front/Songs';
import { SONGS, whole } from '../front/tunes';
import { unplayed, useLesson } from '../lesson/place';
import { FEELS } from '../lesson/pulse';
import { PACES } from '../lesson/staff';
import { openLearn, useStudio } from '../session';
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
const song = (id: SongId) => whole(SONGS.find((s) => s.id === id)!);
const open = (id: SongId) => {
  useFront.setState({ song: id });
  render(<Songs />);
};
beforeEach(() => {
  useFront.setState({ played: true, tune: false, level: 0, song: 'list', known: [] });
  learned(...(Object.keys(EARNED) as SongId[]));
});

describe('the list', () => {
  it('has every song open, and says where the lessons for the others are', async () => {
    learned('hans', 'buns');
    useFront.setState({ known: ['hans'] });
    render(<Songs />);
    expect(heading()).toBe('Pick a song');
    expect(screen.getByText('1 / 20')).toBeTruthy();
    const rows = all('.ft-levels button');
    expect(rows).toHaveLength(SONGS.length);
    expect(rows.map((b) => b.querySelector('small')?.textContent ?? null)).toEqual([
      ...Array(2).fill(null),
      ...Array(2).fill('Grade 1 · Keeping time'),
      ...Array(3).fill('Grade 1 · Scales and keys'),
      'Grade 2 · Intervals',
      'Grade 2 · Chords',
      ...Array(3).fill('Grade 3 · Minor keys'),
      ...Array(3).fill('Grade 4 · New sounds'),
      ...Array(5).fill('Grade 5 · Real pieces'),
    ]);
    await click(/Hot Cross Buns/);
    expect(heading()).toBe('Read and play');
    expect(screen.getByText('Hot Cross Buns')).toBeTruthy();
  });
  it('one that cannot be read yet is played by the green key, to its end', async () => {
    learned();
    open('birthday');
    expect(heading()).toBe('Tap the green key');
    for (const n of up(song('birthday').notes.filter((n) => n !== null))) {
      expect(document.querySelector<HTMLElement>('[data-target]')!.dataset.midi).toBe(String(n));
      await press(n);
    }
    expect(heading()).toBe('✓You played it!');
    expect(useFront.getState().known).toEqual(['birthday']);
  });
  it('is left by the Learn tab, for the path', () => {
    useStudio.setState({ path: 'learn', lesson: false });
    open('joy');
    act(() => openLearn());
    expect(useFront.getState().song).toBeNull();
  });
});

describe('a song', () => {
  it.each(SONGS.filter((s) => s.id !== 'saints').map((s) => s.id))(
    '%s is heard as it is written, and played to its end',
    async (id) => {
      open(id);
      const { notes } = song(id);
      await click('Hear it');
      const tune = up(notes.filter((n) => n !== null));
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
      expect(heading()).toBe('Play it in time');
      await perform('Start', song(id), PACES[0] * FEELS[song(id).unit ?? 1].pace);
      expect(heading()).toBe('✓You played it!');
      expect(new Set(looks().filter((_, i) => song(id).notes[i] !== null))).toEqual(new Set(['right']));
      expect(JSON.parse(localStorage.getItem(SAVED)!).known).toEqual([id]);
      await click(/Songs/);
      expect(screen.getByLabelText(', played whole')).toBeTruthy();
    },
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
    for (const n of up(song('buns').notes.filter((n) => n !== null))) {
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
