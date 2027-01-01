import { expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './designAudit';

/** What every spec of the Studio's lessons does: opens one as somebody new would, looks at a screen, answers, plays. */
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
export interface Opts { lang?: Lang; w?: number; h?: number; how?: string }
export async function visit(browser: Browser, url: string, { lang = 'en', w = 390, h = 664, how }: Opts = {}) {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] }, locale: LOCALE[lang],
    viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000,
    reducedMotion: 'reduce', serviceWorkers: 'block', colorScheme: how === 'night' ? 'dark' : 'light',
  });
  if (how)
    await context.addInitScript((how) => {
      if (localStorage.getItem('music-theory-app')) return;
      localStorage.setItem('music-theory-app', JSON.stringify({
        state: { instrument: how === 'guitar' ? 'guitar' : 'piano', lastView: 'explore', ...(how === 'night' ? { themeMode: 'fermata-night' } : {}) }, version: 6,
      }));
      localStorage.setItem('fermata-welcome-v1', 'seen');
    }, how);
  const page = await context.newPage();
  const errors: string[] = [];
  // Safari's engine calls a sound that was still coming when the page was left an error; it is none.
  page.on('pageerror', (e) => e.message.endsWith('due to access control checks.') || errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('.ft-frame').first()).toBeVisible();
  /** `scrolls`: a list, which may go on below the foot. */
  const look = async (name: string, scrolls = false) => {
    // The browser itself has been seen to stop pretending to be a phone half-way: said, or its small buttons look like the app's fault.
    if (w < 1000) expect.soft(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), `${name}: the browser still has a finger for a pointer`).toBe(true);
    const audit = await auditPage(page, { minFontPx: 12, minTapPx: w < 1000 ? 43.5 : 36, tapExempt: '[data-midi]' });
    expect.soft(audit.fontViolations, name).toEqual([]);
    expect.soft(audit.contrastViolations, name).toEqual([]);
    expect.soft(audit.clipViolations, name).toEqual([]);
    expect.soft(audit.tapViolations, name).toEqual([]);
    expect.soft(audit.hScroll.scrollWidth, name).toBeLessThanOrEqual(audit.hScroll.clientWidth);
    // The page itself does not grow when a column runs off it: this does.
    expect.soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollWidth - e.clientWidth), `${name}: nothing past the right edge`).toBeLessThanOrEqual(1);
    // A name under a note is inside the drawing, not cut off below it.
    expect.soft(await page.locator('.ft-score svg').evaluateAll((all) => all.flatMap((svg) => {
      const box = svg.getBoundingClientRect();
      return Array.from(svg.querySelectorAll('text')).filter((t) => {
        // The letters themselves, not the room the font keeps above and below them.
        const b = t.getBoundingClientRect();
        const middle = (b.top + b.bottom) / 2;
        return b.height > 0 && (middle > box.bottom - b.height * 0.2 || middle < box.top + b.height * 0.2);
      }).map((t) => t.textContent);
    })), `${name}: every word on the staff is inside it`).toEqual([]);
    // The dots at the foot stand clear of the buttons beside them.
    expect.soft(await page.locator('.ft-foot').evaluateAll((all) => all.flatMap((foot) => {
      const dots = Array.from(foot.querySelectorAll('.ft-dots i')).map((i) => i.getBoundingClientRect());
      if (!dots.length) return [];
      return Array.from(foot.querySelectorAll('button')).filter((button) => {
        const words = document.createRange();
        words.selectNodeContents(button);
        const { left, right } = words.getBoundingClientRect();
        return right > dots[0].left - 3 && left < dots[dots.length - 1].right + 3;
      }).map((button) => button.textContent);
    })), `${name}: the dots touch no button`).toEqual([]);
    // What to press is on screen before any scrolling.
    const floor = await page.locator('.ft-scroll').evaluate((e) => e.getBoundingClientRect().bottom);
    for (const button of await page.locator('.ft-scroll button[data-call]').all()) {
      const box = (await button.boundingBox())!;
      expect.soft(box.y + box.height, name).toBeLessThanOrEqual(floor + 0.5);
    }
    if (w === 390 && !scrolls)
      expect.soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), name).toBeLessThanOrEqual(1);
  };
  return { context, page, look, errors, low: how === 'guitar' ? 48 : 60 };
}
/** The doors of Explore's first page (src/studio/front/Everything.tsx), in order. */
export const DOORS = ['band', 'song', 'notes', 'intervals', 'chords', 'scales', 'keys', 'progressions', 'theory', 'quiz', 'tuner', 'metronome'] as const;
export const exploreDoor = (page: Page, name: (typeof DOORS)[number]) => page.locator('.ft-doors button').nth(DOORS.indexOf(name));
/** One of Explore's tools, from any screen: its tab always opens the first page. */
export async function allTools(page: Page, tool: 'notes' | 'intervals' | 'chords' | 'scales' | 'keys' | 'progressions' = 'chords') {
  await page.locator('#tab-explore').click();
  await exploreDoor(page, tool).click();
  await expect(page.getByTestId('studio-title')).toBeVisible();
}
/** "Explain this", on any page of Explore. */
export const explain = (page: Page) => page.locator('.ft-context .ft-link').last();
/** The question about what is on the instrument: "Explain this", then the question. */
export async function tryIt(page: Page) {
  await allTools(page);
  await explain(page).click();
  await page.getByTestId('studio-explain').getByRole('button', { name: /question|pergunta|pregunta/ }).click();
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-path', 'try');
}
/** From the chord on the instrument to it and its minor, side by side. */
export async function compareIt(page: Page) {
  await allTools(page);
  await explain(page).click();
  await page.getByTestId('studio-explain').getByRole('button', { name: /^Compar/ }).click();
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-path', 'try');
}
export type Visit = Awaited<ReturnType<typeof visit>>;
export const main = (page: Page) => page.locator('.ft-actions [data-main]');
export const next = (page: Page) => page.locator('.ft-foot button').last();
/** What sounds is heard to its end before a screen is done: a whole song along with the app takes a while. */
export const ready = (page: Page) => expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
export const on = (page: Page, step: string) => expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', step);
export const press = async ({ page, low }: Visit, ...notes: number[]) => {
  for (const n of notes) await page.locator(`.ft-board [data-midi="${low + n}"]`).first().click();
};
/**
 * Answers every question of a quiz, the first of its answers to the first and
 * `then` to the others, right or wrong as it comes. What was missed comes back
 * after the rest, in the same order: by then it is known. `seen` is told of each.
 */
export async function answerAll(page: Page, answers: string, { then = 0, seen }: { then?: number; seen?: (round: number) => Promise<void> } = {}) {
  const right = `${answers}[data-answer], ${answers}[data-verdict="right"]`;
  const count = Number(/\/\s(\d+)/.exec(await page.locator('.ft-overline').innerText())![1]);
  const missed: number[] = [];
  for (let round = 0; round < count || missed.length; round++) {
    if (round) await main(page).click();
    const answer = page.locator(answers).nth(round < count ? (round ? then : 0) : missed.shift()!);
    await expect(answer).toHaveAttribute('data-call', 'true', { timeout: 25_000 });
    await answer.click();
    await expect(answer).toHaveAttribute('data-verdict', /right|wrong/);
    // Right or wrong, one answer is marked as the right one.
    await expect(page.locator(right)).toHaveCount(1);
    // The title says it for as long as it is there: a note that sounds is lit instead of marked.
    if ((await page.locator('.ft-frame h1').getAttribute('data-verdict')) === 'wrong')
      missed.push(await page.locator(answers).evaluateAll((all) => all.findIndex((x) => x.matches('[data-answer], [data-verdict="right"]'))));
    await seen?.(round);
  }
  await ready(page);
}
/** The questions of one screen; the looks are taken on the way. */
export async function quiz({ page, look }: Visit, name: string, answers: string) {
  await expect(page.locator(answers).first()).toHaveAttribute('data-call', 'true', { timeout: 25_000 });
  await look(name);
  await answerAll(page, answers, { then: 1, seen: async (round) => (round ? undefined : look(name + ', answered')) });
  await look(name + ', done');
}
export const CHOICES = '.ft-choices button';
export const COLUMNS = '.ft-column';
/** Plays each note as its turn lights, in the page itself: a test's own clicks arrive too unevenly to be judged. */
export const perform = (page: Page, notes: readonly (number | null)[]) =>
  page.evaluate((notes) => {
    const w = window as typeof window & { stopPlaying?: () => void };
    w.stopPlaying?.();
    let last: string | null = null;
    let i = 0;
    const watch = new MutationObserver(() => {
      const at = document.querySelector('.ft-here[data-look="on"]')?.getAttribute('x');
      if (!at || at === last) return;
      last = at;
      const note = notes[i++];
      if (note === null) return;
      const drum = document.querySelector('.ft-drum');
      drum?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      drum?.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
      if (!drum) document.querySelector<HTMLElement>(`.ft-board [data-midi="${note}"]`)!.click();
    });
    watch.observe(document.querySelector('.ft-page')!, { subtree: true, attributes: true, childList: true });
    w.stopPlaying = () => watch.disconnect();
  }, notes);


/** A key, or several at once, at a beat. */
export type Moment = readonly number[];
/** The same by the clock, from the moment the first note lights: at each moment its keys, or a tap on the drum. */
export const playAt = (page: Page, moments: readonly Moment[], gap: number) =>
  page.evaluate(([moments, gap]) => {
    const w = window as typeof window & { stopPlaying?: () => void };
    w.stopPlaying?.();
    const due: number[] = [];
    const watch = new MutationObserver(() => {
      if (!document.querySelector('.ft-here[data-look="on"]')) return;
      watch.disconnect();
      const from = performance.now();
      for (const [at, ...notes] of moments)
        due.push(window.setTimeout(() => {
          const drum = document.querySelector('.ft-drum');
          for (const type of drum ? ['keydown', 'keyup'] : []) drum!.dispatchEvent(new KeyboardEvent(type, { key: ' ', bubbles: true }));
          if (!drum) for (const note of notes) document.querySelector<HTMLElement>(`.ft-board [data-midi="${note}"]`)!.click();
        }, at * gap - (performance.now() - from)));
    });
    watch.observe(document.querySelector('.ft-page')!, { subtree: true, attributes: true, childList: true });
    w.stopPlaying = () => {
      watch.disconnect();
      due.forEach((t) => clearTimeout(t));
    };
  }, [moments, gap] as const);
/** One line of notes, for those too short to be waited for one by one. */
export const playByClock = (page: Page, notes: readonly (number | null)[], beats: readonly number[], gap: number) => {
  let at = 0;
  return playAt(page, notes.flatMap((n, i) => {
    const from = at;
    at += beats[i];
    return n === null ? [] : [[from, n]];
  }), gap);
};
/** Takes the hands off a line that is left halfway: what was still to come would be played into the next screen. */
export const handsOff = (page: Page) =>
  page.evaluate(() => (window as typeof window & { stopPlaying?: () => void }).stopPlaying?.());

/** Presses each chord as its box lights. */
export const strum = (page: Page, chords: readonly number[]) =>
  page.evaluate((chords) => {
    let last: Element | null = null;
    let i = 0;
    const watch = new MutationObserver(() => {
      const at = document.querySelector('.ft-chart [data-look="on"]');
      if (!at || at === last) return;
      last = at;
      const pad = document.querySelector(`.ft-pads [data-chord="${chords[i++]}"]`);
      if (i === chords.length) watch.disconnect();
      pad!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    });
    watch.observe(document.querySelector('.ft-page')!, { subtree: true, attributes: true, childList: true });
  }, chords);

/** Beats of a rhythm; a rest is below nought. */
export type Beats = readonly number[];
/** Taps a rhythm back by the clock, from the moment it is the learner's turn. */
const tapBack = (page: Page, beats: Beats, gap: number) =>
  page.evaluate(async ([beats, gap]) => {
    await new Promise<void>((ok) => {
      const wait = () => (document.querySelector('.ft-drum[data-call]') ? ok() : requestAnimationFrame(wait));
      wait();
    });
    const from = performance.now();
    let at = 0;
    for (const b of beats) {
      if (b > 0)
        setTimeout(() => {
          const drum = document.querySelector('.ft-drum')!;
          for (const type of ['keydown', 'keyup']) drum.dispatchEvent(new KeyboardEvent(type, { key: ' ', bubbles: true }));
        }, at * gap - (performance.now() - from));
      at += Math.abs(b);
    }
  }, [beats, gap] as const);

/** What the tests need to know of a tune, as the lessons keep it. */
export interface Timed { notes: readonly (number | null)[]; beats: readonly number[]; pace?: number }
/** One screen of a lesson, by what is done on it. */
export type Step =
  /** Something to listen to. */
  | ['watch']
  /** Four questions; by ear, each is heard first. */
  | ['quiz', { ear?: boolean; columns?: boolean }?]
  /** A line to play at one's own pace; rests are `null`. */
  | ['read', readonly (number | null)[]]
  /** One thing in two ways, or in three, each to be heard. */
  | ['both']
  /** Notes to hear and then find, one round after another. */
  | ['hunt', ...(readonly number[])[]]
  /** A line that goes by, or several, one after another. */
  | ['time', ...(readonly (number | null)[])[]]
  /** A line that goes by, with very short notes: how many beats each lasts, and how long a beat is in milliseconds. */
  | ['clock', readonly (number | null)[], readonly number[], number]
  /** Lines that go by, one after another, played or tapped, and how long a beat is at each go, in seconds. */
  | ['tunes', readonly Timed[], (readonly number[])?]
  /** Two hands, at one's own pace: the keys of each moment. */
  | ['hands', readonly Moment[]]
  /** The same as it goes by, and how much slower than other lines. */
  | ['duet', readonly Moment[], number]
  /** Rhythms to tap back, and at how many beats a minute at each go. */
  | ['echo', readonly Beats[], (readonly number[])?]
  /** Notes one by one until they make a chord, one round after another. */
  | ['stack', ...(readonly number[])[]]
  /** A line of chords, one press each. */
  | ['pads', readonly number[]]
  /** The same as it goes by. */
  | ['strum', readonly number[]]
  /** Anything else. */
  | ['do', (v: Visit) => Promise<void>];
const sounded = (notes: readonly (number | null)[]) => notes.filter((n) => n !== null);
/** Goes through a lesson from its first screen to its last. `brief`: a line that goes by is begun, looked at and left. */
export async function walk(v: Visit, steps: readonly Step[], brief = false) {
  const { page, look, low } = v;
  for (const [i, step] of steps.entries()) {
    if (i) {
      await handsOff(page);
      await next(page).click();
    }
    const name = (await page.locator('.ft-lesson').getAttribute('data-step'))!;
    let done = true;
    if (step[0] !== 'quiz' || step[1]?.ear) await look(name);
    if (step[0] === 'watch') {
      await main(page).click();
      await expect(page.locator('.ft-here[data-look="on"]')).toBeVisible({ timeout: 10_000 });
      await look(name + ', watching');
      await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 25_000 });
      await look(name + ', watched');
    } else if (step[0] === 'quiz') {
      if (step[1]?.ear) await main(page).click();
      await quiz(v, name, step[1]?.columns ? COLUMNS : CHOICES);
    } else if (step[0] === 'read') {
      const notes = sounded(step[1]);
      await press(v, ...notes.slice(0, 3));
      await look(name + ', begun');
      await press(v, ...notes.slice(3));
    } else if (step[0] === 'hunt') {
      const [, ...rounds] = step;
      for (const [r, notes] of rounds.entries()) {
        await page.locator('.ft-actions button').last().click();
        await press(v, notes[0], notes[1] === 11 ? 9 : 11);
        if (!r) await look(name + ', a miss');
        await press(v, notes[1] === 11 ? 9 : 11);
        if (!r) await look(name + ', the jump told');
        await press(v, ...notes.slice(1));
        await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
        if (r < rounds.length - 1) await page.locator('.ft-actions button').first().click();
      }
    } else if (step[0] === 'both') {
      const ways = await page.locator(CHOICES).count();
      for (let way = 0; way < ways; way++) {
        await page.locator(CHOICES).nth(way).click();
        await expect(page.locator('.ft-here[data-look="on"]')).toBeVisible({ timeout: 10_000 });
        await look(name + ', way ' + (way + 1));
        await expect(page.locator(CHOICES + '[data-on]')).toHaveCount(0, { timeout: 25_000 });
      }
    } else if (step[0] === 'time') {
      const [, ...lines] = step;
      for (const line of lines) {
        await main(page).click();
        await perform(page, line.map((n) => (n === null ? null : low + n)));
        await expect(page.locator('.ft-score .ft-head[data-look="right"]').nth(1)).toBeVisible({ timeout: 20_000 });
        await look(name + ', going by');
        done = !brief;
        if (!done) break;
        await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 60_000 });
      }
    } else if (step[0] === 'clock') {
      const [, notes, beats, gap] = step;
      await playByClock(page, notes.map((n) => (n === null ? null : low + n)), beats, gap);
      await main(page).click();
      await expect(page.locator('.ft-score .ft-head[data-look="right"]').nth(1)).toBeVisible({ timeout: 20_000 });
      await look(name + ', going by');
      done = !brief;
      if (done) await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 60_000 });
    } else if (step[0] === 'tunes') {
      const [, tunes, paces = [60 / 72, 1, 60 / 50]] = step;
      for (const { notes, beats, pace: feel = 1 } of tunes) {
        // The machine may stumble where a hand would not: three goes, each slower, as anybody has.
        for (const pace of paces) {
          await playByClock(page, notes.map((n) => (n === null ? null : low + n)), beats, pace * feel * 1000);
          await main(page).click();
          await expect(page.locator('.ft-score .ft-head[data-look="right"]').nth(1)).toBeVisible({ timeout: 20_000 });
          if (pace === paces[0]) await look(name + ', going by');
          done = !brief;
          if (!done) break;
          await expect(page.locator('h1[data-verdict]')).toBeVisible({ timeout: 90_000 });
          if ((await page.locator('h1[data-verdict]').getAttribute('data-verdict')) === 'right') break;
        }
        if (!done) break;
        await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
      }
    } else if (step[0] === 'hands') {
      for (const [i, [, ...notes]] of step[1].entries()) {
        for (const n of notes) await page.locator(`.ft-board [data-midi="${n}"]`).first().click();
        if (i === 1) await look(name + ', begun');
      }
    } else if (step[0] === 'duet') {
      const [, moments, slow] = step;
      // With a mouse one hand is asked for at first (BothHands.tsx): here the machine has both.
      const whose = page.locator('.ft-whose button');
      if (await whose.count()) await whose.nth(1).click();
      // The machine may stumble where a hand would not: three goes, each slower, as anybody has.
      for (const pace of [60 / 72, 1, 60 / 50]) {
        await playAt(page, moments, pace * slow * 1000);
        await main(page).click();
        await expect(page.locator('.ft-score .ft-head[data-look="right"]').nth(1)).toBeVisible({ timeout: 30_000 });
        if (pace < 1) await look(name + ', going by');
        done = !brief;
        if (!done) break;
        await expect(page.locator('h1[data-verdict]')).toBeVisible({ timeout: 120_000 });
        if ((await page.locator('h1[data-verdict]').getAttribute('data-verdict')) === 'right') break;
      }
      if (done) await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
    } else if (step[0] === 'stack') {
      const [, ...rounds] = step;
      for (const [r, notes] of rounds.entries()) {
        await press(v, notes.includes(1) ? 0 : 1);
        if (!r) await look(name + ', a miss');
        await press(v, ...notes);
        await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
        if (!r) await look(name + ', a chord');
        if (r < rounds.length - 1) await main(page).click();
      }
    } else if (step[0] === 'pads') {
      const pad = (chord: number) => page.locator(`.ft-pads [data-chord="${chord}"]`);
      const [first, ...rest] = step[1];
      await pad(rest.find((c) => c !== first)!).click();
      await expect(page.locator('h1[data-verdict="wrong"]')).toBeVisible();
      await look(name + ', a miss');
      await pad(first).click();
      await look(name + ', begun');
      for (const chord of rest) await pad(chord).click();
      await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
    } else if (step[0] === 'strum') {
      await strum(page, step[1]);
      await main(page).click();
      await expect(page.locator('.ft-chart [data-look="right"]').nth(1)).toBeVisible({ timeout: 20_000 });
      await look(name + ', going by');
      done = !brief;
      if (done) await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 80_000 });
    } else if (step[0] === 'echo') {
      const [, rhythms, goes = [72, 60, 50]] = step;
      for (const [r, beats] of rhythms.entries()) {
        if (brief && r) break;
        // The machine may stumble where a hand would not: three goes, each slower, as anybody has.
        for (const bpm of goes) {
          const taps = tapBack(page, beats, 60_000 / bpm);
          await main(page).click();
          await taps;
          if (!r && bpm === goes[0]) await look(name + ', their turn');
          await expect(page.locator('h1[data-verdict]')).toBeVisible({ timeout: 25_000 });
          if ((await page.locator('h1[data-verdict]').getAttribute('data-verdict')) === 'right') break;
        }
        await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
      }
      done = !brief;
    } else await step[1](v);
    if (!done) continue;
    await ready(page);
    await look(name + ', done');
  }
}

/** Home's four doors: the lessons, the exercises, the songs, Explore. */
export const door = (page: Page, i: 0 | 1 | 2 | 3) => page.locator('.ft-more button').nth(i);
/** From home to the map of the course. */
export async function course(page: Page) {
  await door(page, 0).click();
  await on(page, 'path');
}
/** From home to the steps of a skill, the first of them nought. */
export async function skill(page: Page, i: number) {
  await door(page, 1).click();
  await on(page, 'drills');
  await page.locator('.ft-line').nth(i).click();
  await on(page, 'skill');
}
