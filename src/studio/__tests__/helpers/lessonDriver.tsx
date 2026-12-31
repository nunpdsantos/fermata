import { forget } from '../../lesson/stay';
import type { ComponentType } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { TimedNote } from '../../../core/services/audio';
import i18n from '../../../i18n';
import { useAppStore } from '../../../state/store';
import { lengthOf as longOf, leadOf, pressesOf, type Duet, type Hand, type Press } from '../../lesson/duet';
import { goToStep, LESSONS, unplayed, useLesson, type LessonId } from '../../lesson/place';
import { starts } from '../../lesson/pulse';
import { leadIn, lengthOf, type Sound, type Tune } from '../../lesson/staff';
import { midi } from '../../music';

/**
 * Drives a lesson as a learner does, with the clock and the speakers in hand.
 * A test file puts the speakers in place itself, above its imports:
 *
 *   vi.mock('../../core/services/audio', async (original) =>
 *     (await import('./helpers/lessonDriver')).quiet(await original()));
 */
export const audio = {
  /** What reached the speakers. */
  phrases: [] as TimedNote[][],
  on: null as null | { onNotePlay: (i: number) => void; onComplete: () => void },
  now: 0,
};
export const quiet = (real: object) => ({
  ...real,
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  startSustainedNote: () => undefined,
  stopSustainedNote: () => undefined,
  playTimedNotes: (notes: TimedNote[], _config: unknown, on?: typeof audio.on) => {
    audio.phrases.push(notes);
    if (on) audio.on = on;
  },
});
class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
export function reset() {
  forget();
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', Still);
    audio.now = 1e7;
    // Not a spy: React reads the clock a thousand times for one key, and a spy keeps every answer until memory runs out.
    Object.defineProperty(performance, 'now', { configurable: true, value: () => audio.now });
    audio.phrases = [];
    localStorage.clear();
    useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano' });
  });
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(performance, 'now');
    vi.restoreAllMocks();
  });
}
export const opener =
  <K extends LessonId>(screens: Record<K, ComponentType>) =>
  <L extends K>(id: L, step: (typeof LESSONS)[L][number], runs = 0) => {
    useLesson.setState({ open: id, at: { ...unplayed(), [id]: { step: 0, runs } } });
    goToStep((LESSONS[id] as readonly string[]).indexOf(step));
    const Screen: ComponentType = screens[id];
    render(<Screen />);
  };
export const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
/** Keys or frets, one after another. */
/** Where it is asked for, if it is; else the first place that has it. */
export const press = async (...notes: number[]) => {
  for (const n of notes)
    await act(async () => {
      const key = `.ft-board [data-midi="${n}"]`;
      fireEvent.click(document.querySelector(`${key}[data-target]`) ?? document.querySelector(key)!, {
        detail: 0,
      });
    });
};
export const up = (notes: readonly number[], low = 60) => notes.map((n) => low + n);
export const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
export const column = async (i: number) => {
  await act(async () => {
    fireEvent.click(all('.ft-column')[i]);
  });
};
export const choose = async (i: number) => {
  await act(async () => {
    fireEvent.click(all('.ft-choices button')[i]);
  });
};
/** How each note on the staff looks. */
export const looks = () => all('.ft-score .ft-head').map((x) => x.dataset.look);
export const next = () => all('.ft-here[data-look="next"]').length;
export const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
export const copy = () => document.querySelector('.ft-copy')!.textContent;
/**
 * What a screen asks for. Its title is all that most people read (release 35):
 * one line, or two where nothing follows it; and what cannot be done without,
 * how far to count or how much a bar holds, is never only in the line below.
 */
export const asksOneThing = (at: string) => {
  const [title, second] = [heading()!, copy()!];
  expect(title.length, at).toBeGreaterThan(3);
  expect(title.length, title).toBeLessThan(second ? 28 : 36);
  if (!document.querySelector('.ft-copy small')) expect(second.length, second).toBeLessThan(46);
  expect(second, at).not.toMatch(
    /count to \d|conta até \d|cuenta (hasta )?\d|(four|three|quatro|três|cuatro|tres) (beats|tempos|tiempos)/i,
  );
};
export const ready = () => document.querySelector('.ft-foot [data-ready]') !== null;
export const heard = () => audio.phrases.at(-1)!.map((n) => midi(n.note));
/** Every note that sounded, whoever played it. */
export const sounded = () => audio.phrases.flat().map((n) => midi(n.note));
export const choices = () => all('.ft-choices button').map((x) => x.textContent);
/** Whether every note that was judged was right, and some were. */
export const allRight = () => {
  const judged = looks().filter(Boolean);
  return judged.length > 0 && judged.every((x) => x === 'right');
};
/** The keys a written line asks for: not its rests, nor a tied note, which only goes on. */
export const toPress = ({ notes, ties = [] }: Pick<Tune<Sound>, 'notes' | 'ties'>, low = 60) =>
  notes.flatMap((n, i) => (n === null || ties.includes(i) ? [] : [low + n]));
/** What was begun is heard to its last note, and no longer. */
export const finish = async () => {
  await act(async () => {
    audio.now += Math.max(...audio.phrases.at(-1)!.map((n) => n.at + n.duration)) * 1000;
    audio.on!.onComplete();
  });
};
interface Going {
  wrong?: (i: number) => boolean;
  /** Beats before the first note is due. */
  lead?: number;
  /** The key its C is on. */
  low?: number;
  /** Beats that go on without the learner, after the last note. */
  rings?: number;
}
/** Starts a tune, plays each note at its beat, `wrong` ones a step off, and lets it go by. */
export const perform = async (
  button: string,
  tune: Tune<Sound>,
  gap: number,
  { wrong = () => false, lead = leadIn(tune), low = 60, rings = 0 }: Going = {},
) => {
  audio.now += 1000;
  const from = audio.now;
  await click(button);
  const { on } = audio;
  for (const [i, beat] of starts(tune.beats).entries()) {
    const n = tune.notes[i];
    // A rest, or a note that only goes on: nothing to press.
    if (n === null || tune.ties?.includes(i)) continue;
    audio.now = from + (lead + beat) * gap * 1000;
    const drum = document.querySelector('.ft-drum');
    if (!drum) await press(low + n + (wrong(i) ? 1 : 0));
    else if (!wrong(i))
      await act(async () => {
        fireEvent.keyDown(drum, { key: ' ' });
        fireEvent.keyUp(drum, { key: ' ' });
      });
  }
  await act(async () => {
    audio.now = from + (lead + lengthOf(tune) + rings) * gap * 1000;
    on!.onComplete();
  });
};
/** The same with two hands: each key at its beat, those `wrong` a step off; both, or only the hands named. */
export const performTwo = async (
  button: string | RegExp,
  duet: Duet,
  gap: number,
  {
    hands = ['right', 'left'],
    wrong = () => false,
    low = 60,
  }: { hands?: readonly Hand[]; wrong?: (p: Press) => boolean; low?: number } = {},
) => {
  audio.now += 1000;
  const from = audio.now;
  const lead = leadOf(duet);
  await click(button);
  const { on } = audio;
  for (const p of pressesOf(duet, hands)) {
    audio.now = from + (lead + p.at) * gap * 1000;
    await press(low + p.n + (wrong(p) ? 1 : 0));
  }
  await act(async () => {
    audio.now = from + (lead + longOf(duet.parts[0].events)) * gap * 1000;
    on!.onComplete();
  });
};
/** The buttons with a chord each, one after another. */
export const chord = async (...places: number[]) => {
  for (const p of places)
    await act(async () => {
      fireEvent.click(document.querySelector(`.ft-pads [data-chord="${p}"]`)!, { detail: 0 });
    });
};
/** Starts a line of chords, presses each at its beat, those in `wrong` late by a beat, and lets it go by. */
export const strum = async (
  button: string,
  { chords, beats, bar = 4 }: { chords: readonly number[]; beats: readonly number[]; bar?: number },
  gap: number,
  wrong: (i: number) => boolean = () => false,
) => {
  audio.now += 1000;
  const from = audio.now;
  await click(button);
  const { on } = audio;
  for (const [i, beat] of starts(beats).entries()) {
    if (wrong(i)) continue;
    audio.now = from + (bar + beat) * gap * 1000;
    await act(async () => {
      fireEvent.keyDown(document.querySelector(`.ft-pads [data-chord="${chords[i]}"]`)!, { key: ' ' });
    });
  }
  await act(async () => {
    audio.now = from + (bar + beats.reduce((a, b) => a + b, 0)) * gap * 1000;
    on!.onComplete();
  });
};
/** What the way on is called, in each language. */
export const ONWARD: Record<string, RegExp> = {
  en: /^(Next|Done)/,
  pt: /^(Seguinte|Concluir)/,
  es: /^(Siguiente|Terminar)/,
};
/** What every screen owes, whatever it teaches: call it inside `describe.each` over the languages. */
export function speaksPlainly<K extends LessonId>(screens: Record<K, ComponentType>, lang: string) {
  const open = opener(screens);
  beforeEach(async () => {
    await i18n.changeLanguage(lang);
  });
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });
  it('says one thing to do and marks what to press', () => {
    let count = 0;
    for (const id of Object.keys(screens) as K[])
      for (const step of LESSONS[id]) {
        open(id, step as never);
        asksOneThing(id + step);
        expect(all('.ft-scroll [data-call]').length, id + step).toBeGreaterThan(0);
        expect(ready(), id + step).toBe(false);
        // The way on is always called the same, and does not ask to be pressed yet (`ready`).
        expect(all('.ft-foot button').at(-1)!.textContent, id + step).toMatch(ONWARD[lang]);
        count++;
        cleanup();
      }
    expect(count).toBeGreaterThan(0);
  });
  // Its chords are others there: one without a shape would leave the button dead.
  it.runIf(lang === 'en')('every button to begin with sounds on the guitar too', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    for (const id of Object.keys(screens) as K[])
      for (const step of LESSONS[id]) {
        audio.phrases = [];
        open(id, step as never);
        const begin = document.querySelector('.ft-actions [data-main]:not([disabled])');
        if (begin) {
          await act(async () => {
            fireEvent.click(begin);
          });
          expect(audio.phrases.length, id + step).toBeGreaterThan(0);
        }
        cleanup();
      }
  });
}
