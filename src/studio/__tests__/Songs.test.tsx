import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emitExternalNote } from '../../services/externalNotes';
import { useAppStore } from '../../state/store';
import { EARNED, gradeOf, type SongId } from '../front/course';
import { openHome, showGrade, showSong, useFront } from '../front/front';
import Songs from '../front/Songs';
import { dayOf } from '../front/dayPlan';
import { DUETS } from '../front/duets';
import { lineOf } from '../front/excerpt';
import { SONGS, whole } from '../front/tunes';
import { unplayed, useLesson } from '../lesson/place';
import { FEELS } from '../lesson/pulse';
import { forget } from '../lesson/stay';
import { PACES } from '../lesson/staff';
import { setStudio, useStudio } from '../session';
import { midi } from '../music';
import {
  all,
  audio,
  click,
  copy,
  heading,
  heard,
  looks,
  perform,
  press,
  reset,
  up,
} from './helpers/lessonDriver';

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
  useFront.setState({
    played: true,
    tune: false,
    level: 0,
    song: 'list',
    shelf: null,
    known: [],
    places: {},
  });
  learned(...(Object.keys(EARNED) as SongId[]));
});

const hands = DUETS.filter((d) => d.for === 'piano');
describe('the list', () => {
  const rows = () => all('.ft-levels button');
  const grades = () => all('.ft-grades button');
  it('has every song of a grade open, and says which lesson teaches the others', async () => {
    learned('hans', 'buns');
    useFront.setState({ known: ['hans', 'romance'], timed: ['hans', 'romance'] });
    render(<Songs />);
    expect(heading()).toBe('Pick a song');
    expect(screen.getByText(`2 of ${60 + hands.length} played`)).toBeTruthy();
    expect(rows().map((b) => b.querySelector('small')?.textContent ?? null)).toEqual([
      null,
      // The easiest of those that can be played whole.
      'Next for you',
      null,
      'First half · Lesson: The dot',
      // Of this one the app has the refrain, and says so.
      'Refrain · Lesson: The dot',
      'Lesson: A little dance',
      ...Array(2).fill('Lesson: Three more notes'),
      ...Array(2).fill('Lesson: Two keys'),
      'Lesson: Two keys · Wide leaps',
      ...Array(2).fill('Lesson: Two keys'),
    ]);
    // Its notes at any pace are one thing: what is still to do is said, and it counts as played.
    act(() => useFront.setState({ timed: ['romance'] }));
    expect(rows()[0].querySelector('small')!.textContent).toBe('Now with the beat');
    expect(screen.getByText(`2 of ${60 + hands.length} played`)).toBeTruthy();
    await click(/Hot Cross Buns/);
    expect(heading()).toBe('Read and play');
    expect(screen.getByText('Hot Cross Buns')).toBeTruthy();
  });
  it('is split by grade: all the songs are there, each grade says how many of them were played', async () => {
    useFront.setState({ known: ['hans', 'romance'] });
    render(<Songs />);
    const titles: string[] = [];
    for (const [i, count] of ['1 of 13', '0 of 19', '1 of 23', '0 of 14', '0 of 12'].entries()) {
      expect(grades()[i].getAttribute('aria-label')).toBe(`Grade ${i + 1}, ${count}`);
      await act(async () => grades()[i].click());
      expect(grades().map((b) => b.getAttribute('aria-pressed'))).toEqual(
        grades().map((_, k) => String(k === i)),
      );
      titles.push(...rows().map((b) => b.querySelector('cite')!.textContent!));
    }
    // The pieces for both hands first, wherever a grade has any.
    const all = ([1, 2, 3, 4, 5] as const).flatMap((g) =>
      [...hands, ...SONGS].filter((s) => gradeOf(s.id) === g),
    );
    expect(titles).toEqual(all.map(({ name }) => (typeof name === 'string' ? name : name[0])));
  });
  it('begins with the grade the learner is in, and after a song with the grade of that song', async () => {
    showGrade(2);
    useFront.setState({ song: 'list' });
    render(<Songs />);
    expect(grades()[1].getAttribute('aria-pressed')).toBe('true');
    await act(async () => showSong('elise'));
    await click(/^Songs$/);
    expect(grades()[gradeOf('elise') - 1].getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByText('Für Elise (Beethoven)')).toHaveLength(2);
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
  it('shows the next key or does not, as whoever plays it likes, and with the beat too', async () => {
    const lit = () => all('[data-target]').length;
    const { rerender } = (showSong('hans'), render(<Songs />));
    expect(lit()).toBe(0);
    await click('Show me');
    expect(lit()).toBe(1);
    expect(heading()).toBe('Tap the green key');
    await click('With the beat');
    expect(screen.queryByRole('button', { name: 'Show me' })).toBeNull();
    await click('Back');
    await click('Show me');
    expect(lit()).toBe(0);
    // One that cannot be read yet begins with it, and it can be switched off.
    learned();
    act(() => showSong('romance'));
    rerender(<Songs />);
    expect(screen.getByRole('button', { name: 'Show me' }).getAttribute('aria-pressed')).toBe('true');
    await click('Show me');
    expect(lit()).toBe(0);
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
      // The way on is lit: with the beat, or the next song where a song has no beat to keep.
      const on = document.querySelector('.ft-foot [data-ready]')!.textContent;
      expect(on).toBe('With the beat ›');
    },
  );
  it.each(SONGS.filter((s) => s.id !== 'saints').map((s) => s.id))(
    '%s is played with the beat, and wears its mark from then on',
    async (id) => {
      open(id);
      await click(/With the beat/);
      expect(heading()).toMatch(/^(Count (to \d|two bars), then play|(Count )?(\d )*\d, play on “[&\d]”)$/);
      const { unit = 1, slow = 1 } = find(id);
      await perform('Start', song(id), PACES[0] * FEELS[unit].pace * slow);
      expect(heading()).toBe('✓You played it!');
      expect(new Set(looks().filter((_, i) => song(id).notes[i] !== null))).toEqual(new Set(['right']));
      expect(JSON.parse(localStorage.getItem(SAVED)!).known).toEqual([id]);
      // On to one not played yet, never the same again.
      await click(/Next song/);
      expect(gradeOf(useFront.getState().song as SongId)).toBe(gradeOf(id));
      expect(useFront.getState().song).not.toBe(id);
      expect(heading()).toBe('Read and play');
      await click(/^Songs$/);
      expect(screen.getByLabelText(', played whole')).toBeTruthy();
    },
    // The longest song takes GitHub's machine five seconds.
    20_000,
  );
  it('a miss with the beat leads to the line it is in: slowly, with the beat, and back to the whole song', async () => {
    open('star');
    await click(/With the beat/);
    const pace = PACES[0] * FEELS[1].pace;
    // Wrong in the second line only.
    const first = find('star').lines[0].notes.length;
    await perform('Start', song('star'), pace, { wrong: (i) => i >= first && i < first * 2 });
    expect(heading()).not.toBe('✓You played it!');
    await click(/Just this line/);
    expect(screen.getByRole<HTMLSelectElement>('combobox').selectedOptions[0].textContent).toBe('Line 2');
    expect(screen.getByText(/^At your pace/)).toBeTruthy();
    const line = whole(lineOf(find('star'), 1));
    await press(...up(line.notes as number[]));
    expect(heading()).toBe('✓That line is yours');
    await click(/With the beat/);
    await perform('Start', line, pace);
    expect(heading()).toBe('✓That line is yours');
    // A line is not the song: nothing is marked yet.
    expect(useFront.getState().known).toEqual([]);
    await click(/Whole song/);
    await perform('Start', song('star'), pace);
    expect(heading()).toBe('✓You played it!');
    expect(useFront.getState().known).toEqual(['star']);
  });
  it('one with notes shorter than those met so far has no lengths to read yet, and says when it will', async () => {
    learned('hans', 'birthday');
    open('birthday');
    expect(document.querySelector('.ft-score [data-stem], .ft-foot .ft-dots')).toBeNull();
    await press(...toPlay('birthday'));
    expect(screen.getByText('Its own rhythm comes with “Four to a beat”, grade 3.')).toBeTruthy();
    expect(document.querySelector('.ft-foot [data-ready]')!.textContent).toBe('Next song ›');
  });
  it('one whose rhythm has a lesson still to come leads to the next song, and with the beat whoever can play it', async () => {
    learned('hans', 'london');
    open('london');
    await press(...toPlay('london'));
    expect(heading()).toBe('✓You played it!');
    expect(copy()).toBe('Its own rhythm comes with “Four to a beat”, grade 3. Try it now');
    expect(document.querySelector('.ft-foot .ft-dots')).toBeNull();
    expect(document.querySelector('.ft-foot [data-ready]')!.textContent).toBe('Next song ›');
    await click('Try it now');
    await perform('Start', song('london'), PACES[0]);
    expect(heading()).toBe('✓You played it!');
    expect(useFront.getState().timed).toContain('london');
    await click(/^Next song/);
    expect(useFront.getState().song).not.toBe('london');
  });
  it('a line of it leads back to all of it', async () => {
    learned('hans', 'london');
    open('london');
    const pick = screen.getByRole<HTMLSelectElement>('combobox');
    await act(async () => void fireEvent.change(pick, { target: { value: '0' } }));
    await press(...up(whole(lineOf(find('london'), 0)).notes.filter((n): n is number => n !== null)));
    expect(heading()).toBe('✓That line is yours');
    await click(/^Whole song/);
    expect(screen.getByRole<HTMLSelectElement>('combobox').selectedOptions[0].textContent).toBe('All of it');
    expect(screen.getByText(/^At your pace/)).toBeTruthy();
  });
  it('left half-way, it goes on from its line, also after the page was loaded again; played whole, it begins anew', async () => {
    open('star');
    const notes = toPlay('star');
    const line = find('star').lines[0].notes.length;
    await press(...notes.slice(0, line + 3));
    const kept = () => JSON.parse(localStorage.getItem(SAVED)!);
    expect(kept()).toMatchObject({ song: 'star', songs: { star: { step: 0, note: line } } });
    cleanup();
    forget();
    open('star');
    expect(document.querySelector('.ft-overline')!.textContent!.replace(/\s/g, ' ')).toBe(
      `At your pace · ${line} / ${notes.length}`,
    );
    await press(...notes.slice(line));
    await click(/With the beat/);
    expect(kept().songs).toEqual({ star: { step: 1, note: 0 } });
    cleanup();
    open('star');
    expect(document.querySelector('.ft-overline')!.textContent).toBe('With the beat');
    await perform('Start', song('star'), PACES[0]);
    expect(kept().songs).toBeUndefined();
  });
  it('known and not yet played with the beat, it opens there; one of today’s leads home when it is done', async () => {
    localStorage.clear();
    const today = { day: dayOf(), of: { 1: [{ slot: 'song', id: 'star' }] } } as const;
    useFront.setState({ known: ['star'], timed: [], today });
    open('star');
    expect(document.querySelector('.ft-overline')!.textContent).toBe('With the beat');
    await perform('Start', song('star'), PACES[0]);
    await click('Done');
    expect(useFront.getState().song).toBeNull();
    act(() => useFront.setState({ today: null }));
  });
  it('good enough with a note missed, it says how many were right', async () => {
    open('star');
    await click(/With the beat/);
    await perform('Start', song('star'), PACES[0], { wrong: (i) => i === 3 });
    expect(heading()).toBe('✓You played it!');
    const all = toPlay('star').length;
    expect(copy()).toBe(`${all - 1} of ${all} notes right.`);
  });
  it('the list asks for the instrument at once, not on the next screen', async () => {
    render(<Songs />);
    act(() => setStudio({ panel: 'instrument' }));
    expect(await screen.findByRole('dialog')).toBeTruthy();
    act(() => setStudio({ panel: null }));
  });
  it('after the last of a grade the way on is the list', async () => {
    useFront.setState({ known: SONGS.filter((s) => s.id !== 'elise').map((s) => s.id) });
    open('elise');
    await press(...toPlay('elise'));
    await click(/With the beat/);
    await click(/^Songs$/);
    expect(heading()).toBe('Pick a song');
  });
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
