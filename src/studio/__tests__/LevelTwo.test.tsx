import type { ComponentType } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import type { TimedNote } from '../../core/services/audio';
import { useAppStore } from '../../state/store';
import { midi } from '../music';

/** What reached the speakers, and the clock everything is timed by. */
const audio = vi.hoisted(() => ({
  phrases: [] as TimedNote[][],
  on: null as null | { onNotePlay: (i: number) => void; onComplete: () => void },
  now: 0,
}));
vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  startSustainedNote: () => undefined,
  stopSustainedNote: () => undefined,
  playTimedNotes: (notes: TimedNote[], _config: unknown, on?: typeof audio.on) => {
    audio.phrases.push(notes);
    if (on) audio.on = on;
  },
}));

import { ODE } from '../front/ode';
import FiveLesson from '../lesson/FiveLesson';
import GuideLesson from '../lesson/GuideLesson';
import PageLesson from '../lesson/PageLesson';
import { goToStep, LESSONS, unplayed, useLesson, type LessonId } from '../lesson/place';
import { starts } from '../lesson/pulse';
import SkipLesson from '../lesson/SkipLesson';
import {
  CLAIR,
  FILL,
  FIVE,
  FOLLOW,
  HANS,
  HEARD,
  HIGHER,
  PACES,
  WHERE,
  WHOLE,
  type Tune,
} from '../lesson/staff';
import StaffLesson from '../lesson/StaffLesson';
import TimeLesson from '../lesson/TimeLesson';

const SCREENS = {
  staff: StaffLesson,
  guide: GuideLesson,
  five: FiveLesson,
  skip: SkipLesson,
  time: TimeLesson,
  page: PageLesson,
} satisfies Partial<Record<LessonId, ComponentType>>;
class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
function open<L extends keyof typeof SCREENS>(id: L, step: (typeof LESSONS)[L][number], runs = 0) {
  useLesson.setState({ open: id, at: { ...unplayed(), [id]: { step: 0, runs } } });
  goToStep((LESSONS[id] as readonly string[]).indexOf(step));
  const Screen: ComponentType = SCREENS[id];
  render(<Screen />);
}
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
/** Keys or frets, one after another. */
const press = async (...notes: number[]) => {
  for (const n of notes)
    await act(async () => {
      fireEvent.click(document.querySelector(`.ft-board [data-midi="${n}"]`)!, { detail: 0 });
    });
};
const up = (notes: readonly number[], low = 60) => notes.map((n) => low + n);
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const column = async (i: number) => {
  await act(async () => {
    fireEvent.click(all('.ft-column')[i]);
  });
};
/** How each note on the staff looks. */
const looks = () => all('.ft-head').map((x) => x.dataset.look);
const next = () => all('.ft-here[data-look="next"]').length;
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const copy = () => document.querySelector('.ft-copy')!.textContent;
const ready = () => document.querySelector('.ft-foot [data-ready]') !== null;
const heard = () => audio.phrases.at(-1)!.map((n) => midi(n.note));
const finish = async () => {
  await act(async () => {
    audio.now += 60_000;
    audio.on!.onComplete();
  });
};
/** Starts a tune, plays each note at its beat, `wrong` ones a step off, and lets it go by. */
const perform = async (
  button: string,
  tune: Tune,
  gap: number,
  wrong: (i: number) => boolean = () => false,
) => {
  audio.now += 1000;
  const from = audio.now;
  await click(button);
  const { on } = audio;
  for (const [i, beat] of starts(tune.beats).entries()) {
    audio.now = from + (4 + beat) * gap * 1000;
    const drum = document.querySelector('.ft-drum');
    if (!drum) await press(60 + tune.notes[i] + (wrong(i) ? 1 : 0));
    else if (!wrong(i))
      await act(async () => {
        fireEvent.keyDown(drum, { key: ' ' });
        fireEvent.keyUp(drum, { key: ' ' });
      });
  }
  await act(async () => {
    audio.now = from + 20 * gap * 1000;
    on!.onComplete();
  });
};

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  audio.now = 1e7;
  vi.spyOn(performance, 'now').mockImplementation(() => audio.now);
  audio.phrases = [];
  localStorage.clear();
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano' });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('The staff', () => {
  it('writes down what is played, and only that', async () => {
    open('staff', 'write');
    expect(heading()).toBe('Tap the green key');
    expect(all('.ft-unknown')).toHaveLength(5);
    await press(60, 65);
    expect(heading()).toBe('✗Tap the green key');
    expect(all('.ft-head')).toHaveLength(1);
    await press(62, 64, 65, 67);
    expect(all('.ft-unknown')).toHaveLength(0);
    expect(heading()).toBe('✓Higher sound, higher place');
    expect(ready()).toBe(true);
    await click('Hear them all');
    expect(heard()).toEqual(up(FIVE));
  });
  it('asks which is higher, and shows it on the note that was tapped', async () => {
    open('staff', 'higher');
    const right = HIGHER.slice(0, 4).map(([a, b]) => (b > a ? 1 : 0));
    await column(right[0]);
    expect(heading()).toBe('✓Yes, it stands higher');
    expect(all('.ft-column')[right[0]].dataset.verdict).toBe('right');
    expect(heard()).toEqual(up(HIGHER[0]));
    await click('Two more');
    await column(1 - right[1]);
    expect(heading()).toBe('✗No, the other one');
    expect(all('.ft-column').map((x) => x.dataset.verdict)[1 - right[1]]).toBe('wrong');
    // Another tap changes nothing.
    await column(right[1]);
    expect(heading()).toBe('✗No, the other one');
    for (const r of right.slice(2)) {
      expect(ready()).toBe(false);
      await click('Two more');
      await column(r);
    }
    expect(ready()).toBe(true);
  });
  it('points the way from a wrong note, and shows the right one after three', async () => {
    open('staff', 'follow');
    await press(60, 67);
    expect(heading()).toBe('↓Lower');
    await press(60);
    expect(heading()).toBe('↑Higher');
    expect(all('.ft-board [data-target]')).toHaveLength(0);
    await press(65);
    expect(all('.ft-board [data-target]').map((x) => x.dataset.midi)).toEqual(['62']);
    await press(...up(FOLLOW.slice(1)));
    expect(heading()).toBe('✓You followed the staff');
    expect(looks().every((x) => x === 'have')).toBe(true);
  });
  it('asks other questions the second time through', () => {
    open('staff', 'line');
    const first = screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label');
    cleanup();
    open('staff', 'line', 1);
    expect(screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label')).not.toBe(first);
  });
});

describe('Two guide notes', () => {
  it('are met one at a time, and a wrong note says its name', async () => {
    open('guide', 'meet');
    expect(heading()).toBe('This is C. Play it');
    await press(60);
    expect(heading()).toBe('This is G. Play it');
    await press(65);
    expect(copy()).toBe('That was F.');
    await press(67);
    expect(heading()).toBe('✓Your two guides');
    expect(ready()).toBe(true);
  });
  it('says so when it is the right name in the wrong octave', async () => {
    open('guide', 'play');
    await press(72);
    expect(copy()).toBe('That is another C. This one is lower.');
  });
  it('lead to the three between them', async () => {
    open('guide', 'beside');
    expect(heading()).toBe('One step above C');
    await press(62);
    expect(heading()).toBe('One step below G');
    await press(65);
    expect(heading()).toBe('One step below F');
    await press(64);
    expect(heading()).toBe('✓Now you have five notes');
    expect(all('.ft-head text').map((x) => x.textContent)).toEqual(['C', 'D', 'E', 'F', 'G']);
  });
});

describe('Five notes', () => {
  it('are each heard and named when tapped', async () => {
    open('five', 'row');
    for (const i of [0, 1, 2, 3]) await column(i);
    expect(heading()).toBe('F');
    expect(heard()).toEqual([65]);
    expect(ready()).toBe(false);
    await column(4);
    expect(ready()).toBe(true);
  });
  it('are found by name', async () => {
    open('five', 'where');
    expect(heading()).toBe('Tap E');
    await column(WHERE[0].from.findIndex((n) => n !== 4));
    expect(heading()).toBe('✗No, E is here');
    expect(all('.ft-column[data-verdict="right"]')).toHaveLength(1);
    expect(heard()).toEqual([64]);
  });
  it('are enough for a first tune, waited for note by note', async () => {
    open('five', 'tune');
    await press(...up(ODE.slice(0, 5)));
    expect(looks().slice(0, 6)).toEqual([...Array(5).fill('have'), 'next']);
    await press(...up(ODE.slice(5)));
    expect(heading()).toBe('✓Your first tune, read');
    await click('Hear it');
    expect(heard()).toEqual(up(ODE));
  });
});

describe('Steps and skips', () => {
  it('by ear: the notes sound first, and the second is seen only once answered', async () => {
    open('skip', 'hear');
    expect(heading()).toBe('Listen first');
    expect(screen.getByRole('button', { name: 'Skip' }).hasAttribute('disabled')).toBe(true);
    await click('Listen');
    expect(heard()).toEqual(up(HEARD[0]));
    expect(all('.ft-unknown')).toHaveLength(1);
    expect(screen.getByRole('img', { name: /Staff/ }).getAttribute('aria-label')).toContain('?');
    await finish();
    await click('Skip');
    expect(heading()).toBe('✓Yes, a skip');
    expect(all('.ft-unknown')).toHaveLength(0);
  });
});

describe('Notes in time', () => {
  it('a bar is filled by the one length that makes four', async () => {
    open('time', 'bar');
    await click('Quarter note, 1 beat');
    expect(heading()).toBe('✗No, count to four');
    expect(all('.ft-choices button').map((x) => x.hasAttribute('data-answer'))).toEqual([false, true, false]);
    const gaps = audio.phrases.at(-1)!.map((n) => n.at);
    expect(gaps.map((t) => Math.round(t / gaps[1]))).toEqual(starts(FILL[0].bar));
  });
  it('is tapped on a drum that plays the tune', async () => {
    open('time', 'tap');
    await perform('Start', CLAIR, PACES[0]);
    expect(heading()).toBe('✓You tapped it in time');
    expect(heard()).toEqual([60 + CLAIR.notes.at(-1)!]);
    expect(ready()).toBe(true);
  });
  it('is played with the beat; a miss shows where, and the next try is slower', async () => {
    open('time', 'play');
    await perform('Start', CLAIR, PACES[0], (i) => i % 2 === 1);
    expect(heading()).toBe('✗Nearly. Once more');
    expect(looks()).toEqual(CLAIR.notes.map((_, i) => (i % 2 ? 'wrong' : 'right')));
    expect(ready()).toBe(false);
    const first = audio.phrases.find((p) => p.length > 1)!;
    await perform('Again, slower', CLAIR, PACES[1]);
    expect(heading()).toBe('✓You read it in time');
    const second = audio.phrases.filter((p) => p.length > 1).at(-1)!;
    expect(second[1].at).toBeGreaterThan(first[1].at);
    expect(ready()).toBe(true);
  });
  it('a note over the beat does not stop the beat', async () => {
    open('time', 'play');
    await click('Start');
    await press(60);
    expect(screen.getByRole('button', { name: 'Stop' })).toBeTruthy();
  });
});

describe('A whole page', () => {
  it('goes line by line, and ends as a page', async () => {
    open('page', 'whole');
    const [one] = HANS;
    await press(...up(one.notes.slice(0, -1)));
    expect(all('.ft-head')).toHaveLength(one.notes.length);
    await press(60 + one.notes.at(-1)!);
    expect(all('.ft-head')).toHaveLength(HANS[1].notes.length);
    expect(next()).toBe(1);
    await press(...up(WHOLE.notes.slice(one.notes.length)));
    expect(heading()).toBe('✓You read a whole tune');
    expect(all('.ft-whole .ft-paper')).toHaveLength(4);
    expect(all('.ft-head')).toHaveLength(WHOLE.notes.length);
    // Only the last line ends in a double bar.
    expect(all('.ft-thick')).toHaveLength(1);
    await click('Hear it');
    expect(heard()).toEqual(up(WHOLE.notes));
  });
});

describe('on the guitar', () => {
  const eight = () => document.querySelector('.ft-clef text')?.textContent;
  it('reads the same notes an octave lower, and the clef says so', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    open('five', 'tune');
    expect(eight()).toBe('8');
    await press(...up(ODE, 48));
    expect(heading()).toBe('✓Your first tune, read');
  });
  it('has no 8 when a capo has put its C where the piano’s is', () => {
    useAppStore.setState({ instrument: 'guitar', capoFret: 9 });
    open('five', 'tune');
    expect(eight()).toBeUndefined();
    cleanup();
    useAppStore.setState({ instrument: 'piano', capoFret: 0 });
    open('five', 'tune');
    expect(eight()).toBeUndefined();
  });
});

describe.each(['en', 'pt', 'es'])('every screen in %s', (lang) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });
  it('says one thing to do and marks what to press', () => {
    const titles: string[] = [];
    for (const id of Object.keys(SCREENS) as (keyof typeof SCREENS)[])
      for (const step of LESSONS[id]) {
        open(id, step as never);
        const title = heading()!;
        expect(title.length, id + step).toBeGreaterThan(3);
        expect(title.length, title).toBeLessThan(28);
        expect(all('.ft-scroll [data-call]').length, id + step).toBeGreaterThan(0);
        expect(ready(), id + step).toBe(false);
        titles.push(title);
        cleanup();
      }
    expect(titles).toHaveLength(25);
  });
});
