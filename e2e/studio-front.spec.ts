import { test, expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';
import { allTools, exploreDoor } from './helpers/studioLessons';

/**
 * Studio's way in (for everybody since 24 December 2026, release 24): a first
 * tune, home, the map of the course, and an Explore with two things in it. What it says about
 * music is checked in src/studio/__tests__/front.test.tsx.
 */
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2];
async function visit(
  browser: Browser,
  opts: { lang?: Lang; w?: number; h?: number; url?: string; guitar?: boolean; night?: boolean } = {},
) {
  const w = opts.w ?? 390;
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    locale: LOCALE[opts.lang ?? 'en'],
    viewport: { width: w, height: opts.h ?? 664 },
    isMobile: w < 1000,
    hasTouch: w < 1000,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    colorScheme: opts.night ? 'dark' : 'light',
  });
  if (opts.guitar || opts.night)
    await context.addInitScript(
      ([guitar, night]) => {
        if (localStorage.getItem('music-theory-app')) return;
        localStorage.setItem(
          'music-theory-app',
          JSON.stringify({
            state: {
              instrument: guitar ? 'guitar' : 'piano',
              lastView: 'explore',
              ...(night ? { themeMode: 'fermata-night' } : {}),
            },
            version: 6,
          }),
        );
        // Chosen on an earlier visit that went no further: still a newcomer.
        localStorage.setItem('fermata-welcome-v1', 'pending');
      },
      [opts.guitar, opts.night],
    );
  const page = await context.newPage();
  await page.goto(opts.url ?? '/');
  await expect(page.locator('.ft-frame').first()).toBeVisible();
  return { context, page };
}
const step = (page: Page, name: string) =>
  expect(page.locator('.ft-front')).toHaveAttribute('data-step', name);
const title = (page: Page) => page.locator('.ft-frame h1');
const main = (page: Page) => page.locator('.ft-actions [data-main]');
const topic = (page: Page, i: number) => page.locator('.ft-topics button').nth(i);
/** From home to the map of the course. */
const course = async (page: Page) => {
  await page.locator('.ft-more button').first().click();
  await step(page, 'path');
};
/** Home's doors, and what is behind the last of them. */
const more = (page: Page, name: string) =>
  page.locator('.ft-more').getByRole('button', { name: new RegExp(`^${name}`) });
/** The lit key or fret, whichever it is. */
const tapLit = (page: Page) => page.locator('.ft-board [data-target]').first().click();
async function playTune(page: Page) {
  for (let i = 0; i < ODE.length; i++) {
    await tapLit(page);
    await expect(page.locator('.ft-tally')).toHaveText(`${i + 1} / 15`);
  }
}

const SCREENS = [
  ['en', 390, 664],
  ['pt', 390, 664],
  ['es', 390, 664],
  ['es', 320, 568],
  ['pt', 320, 568],
  ['pt', 844, 390],
  ['es', 667, 375],
  ['en', 1440, 900],
  ['en', 390, 664, 'guitar'],
  ['pt', 320, 568, 'guitar'],
  ['en', 390, 664, 'night'],
  ['pt', 1440, 900, 'guitar'],
  ['pt', 768, 720],
  ['es', 691, 600],
] as const;
for (const [lang, w, h, how] of SCREENS) {
  test(`the way in fits and reads well: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { context, page } = await visit(browser, {
      lang,
      w,
      h,
      guitar: how === 'guitar',
      night: how === 'night',
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const look = async (name: string, scrolls = false) => {
      const audit = await auditPage(page, {
        minFontPx: 12,
        minTapPx: w < 1000 ? 43.5 : 36,
      });
      expect.soft(audit.fontViolations, name).toEqual([]);
      expect.soft(audit.contrastViolations, name).toEqual([]);
      expect.soft(audit.clipViolations, name).toEqual([]);
      expect.soft(audit.tapViolations, name).toEqual([]);
      expect.soft(audit.hScroll.scrollWidth, name).toBeLessThanOrEqual(audit.hScroll.clientWidth);
      // The page itself does not grow when a column runs off it: this does.
      expect
        .soft(
          await page.locator('.ft-scroll').evaluate((e) => e.scrollWidth - e.clientWidth),
          `${name}: nothing past the right edge`,
        )
        .toBeLessThanOrEqual(1);
      // What to press is on screen before any scrolling.
      const floor = await page.locator('.ft-scroll').evaluate((e) => e.getBoundingClientRect().bottom);
      for (const box of await page.locator('.ft-scroll button[data-call]').all()) {
        const b = (await box.boundingBox())!;
        expect.soft(b.y + b.height, name).toBeLessThanOrEqual(floor + 0.5);
      }
      if ((w === 390 && !scrolls) || name === 'home')
        expect
          .soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), name)
          .toBeLessThanOrEqual(1);
    };
    await step(page, 'first');
    await look('first');
    // An open string is there to be played: each has its ring beside the neck.
    if (how === 'guitar') {
      const rings = await page.locator('.ft-fret[data-open]').evaluateAll((all) =>
        all.map((e) => {
          const s = getComputedStyle(e, '::before');
          return s.content === 'none' ? 0 : parseFloat(s.width);
        }),
      );
      expect(rings).toHaveLength(6);
      expect(rings.filter((r) => r >= 14).length).toBeGreaterThanOrEqual(5);
    }
    await tapLit(page);
    await page
      .locator(`.ft-board [data-midi="${how === 'guitar' ? 59 : 71}"]`)
      .first()
      .click();
    await expect(page.locator('.ft-board [data-mark="wrong"]').first()).toBeVisible();
    await look('a wrong note');
    for (let i = 1; i < ODE.length; i++) await tapLit(page);
    await expect(title(page)).toHaveAttribute('data-verdict', 'right');
    await look('played');
    await page.locator('.ft-foot [data-ready]').click();
    await step(page, 'home');
    await look('home');
    await expect(page.locator('.ft-more button')).toHaveCount(4);
    await page.locator('.ft-more button').nth(1).click();
    await step(page, 'drills');
    await expect(page.locator('.ft-line')).toHaveCount(6);
    await look('the exercises', true);
    await page.locator('.ft-foot button').first().click();
    await step(page, 'home');
    await course(page);
    await look('the map', true);
    // Every lesson of the grade is there, each with room for a finger; the other grade is a tap away.
    await expect(page.locator('.ft-climb button')).toHaveCount(24);
    await page.locator('.ft-grades button').nth(1).click();
    await expect(page.locator('.ft-climb button')).toHaveCount(18);
    await look('the map of grade 2', true);
    await page.locator('.ft-grades button').first().click();
    await page.locator('.ft-climb button').last().click();
    await expect(page.locator('.ft-go')).toBeEnabled();
    // Wherever the map has been moved to, the lesson's name and its button are in sight.
    await expect(page.locator('.ft-go')).toBeInViewport({ ratio: 1 });
    await look('the map, a later lesson', true);
    await page.locator('.ft-tonames').click();
    await step(page, 'names');
    await expect(page.locator('.ft-names button')).toHaveCount(78);
    await look('the list', true);
    await page.locator('#tab-explore').click();
    await step(page, 'explore');
    await look('explore', true);
    await exploreDoor(page, 'band').click();
    await step(page, 'along');
    await look('along');
    await main(page).click();
    await expect(page.locator('.ft-song [data-on]')).toBeVisible({ timeout: 10_000 });
    await look('along, playing');
    await topic(page, 1).click();
    await step(page, 'chords');
    await look('chords');
    for (let i = 0; i < 4; i++) await page.locator('.ft-song button').nth(i).click();
    await expect(page.locator('.ft-mine li').last()).toHaveText('D');
    await look('chords, a song');
    expect(errors).toEqual([]);
    await context.close();
  });
}

test('a first visit plays a tune, takes a lesson and comes back to the next one', async ({ browser }) => {
  test.setTimeout(60_000);
  const { context, page } = await visit(browser);
  expect(new URL(page.url()).search).toBe('');
  await expect(title(page)).toHaveText('Tap the green key');
  await playTune(page);
  await page.locator('.ft-foot [data-ready]').click();
  await expect(title(page)).toHaveText('Low and high');
  // Home remembers, in this tab and after a reload.
  await page.reload();
  await step(page, 'home');
  await page.locator('.ft-go').click();
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-lesson', 'high');
  await page.locator('.ft-foot button').last().click();
  // A phone's Back closes the lesson, not the site, and its place is kept.
  await page.goBack();
  await expect(page.locator('.ft-go')).toHaveText('Carry on · 2 / 6');
  await page.locator('.ft-go').click();
  for (let i = 0; i < 5; i++) await page.locator('.ft-foot button').last().click();
  await step(page, 'home');
  // Every screen gone past: the way on is the next lesson, and this one's note is still empty.
  await expect(title(page)).toHaveText('The beat');
  await course(page);
  await expect(page.locator('.ft-tally')).toHaveText('1 of 24 done');
  await page.getByRole('button', { name: 'Low and high' }).click();
  await page.locator('.ft-go').click();
  // One screen played, the others gone past: still not done.
  for (const i of [0, 1]) await page.locator('.ft-ear button').nth(i).click();
  await expect(page.locator('.ft-foot [data-ready]')).toBeVisible();
  for (let i = 0; i < 6; i++) await page.locator('.ft-foot button').last().click();
  await step(page, 'home');
  await expect(title(page)).toHaveText('The beat');
  await expect(page.locator('.ft-climb [data-done]')).toHaveCount(1);
  // Most of it played, and the last screen gone past: it is filled.
  await page.evaluate(() => {
    const key = 'fermatina.studio.lesson.v1';
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.at.high = { step: 5, runs: 2, did: true, screens: 0b1111 };
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await course(page);
  await page.getByRole('button', { name: 'Low and high' }).click();
  await page.locator('.ft-go').click();
  await page.locator('.ft-foot button').last().click();
  await step(page, 'home');
  await expect(title(page)).toHaveText('The beat');
  // Something has been done now: today's things are there, and that one has its tick.
  await expect(page.locator('.ft-today [data-done]')).toContainText('Low and high');
  await course(page);
  await expect(page.locator('.ft-tally')).toHaveText('2 of 24 done');
  // The tune again, and Back: to the map it was opened from, and from there home.
  await page.locator('.ft-climb button').first().click();
  await page.locator('.ft-go').click();
  await step(page, 'first');
  await page.goBack();
  await step(page, 'path');
  await page.goBack();
  await step(page, 'home');
  await context.close();
});

test('every tool is one tap away, and Back or the tab returns to the first page of Explore', async ({ browser }) => {
  const { context, page } = await visit(browser);
  for (const tool of ['notes', 'intervals', 'chords', 'scales', 'keys', 'progressions'] as const) {
    await allTools(page, tool);
    await expect(page.locator('.ft-frame')).toHaveAttribute('data-topic', tool);
    await page.goBack();
    await step(page, 'explore');
  }
  await allTools(page);
  await page.locator('#tab-explore').click();
  await step(page, 'explore');
  // Something looked for opens where it can be seen.
  const search = async (words: string, found: string) => {
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill(words);
    await expect(page.getByRole('option').first()).toContainText(found);
    await page.keyboard.press('Enter');
  };
  await search('F#m7', 'F♯');
  await expect(page.getByTestId('studio-title')).toContainText('F♯m7');
  await page.locator('#tab-home').click();
  await step(page, 'home');
  await search('g d em c', 'Progression');
  await expect(page.locator('.ft-song')).toContainText('GDEmC');
  await context.close();
});

const USED = {
  'music-theory-app': JSON.stringify({ state: { instrument: 'piano', lastView: 'explore' }, version: 6 }),
  'fermata-welcome-v1': 'seen',
};
async function returning(browser: Browser, saved: Record<string, string>, url = '/') {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    locale: LOCALE.en,
    viewport: { width: 390, height: 664 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await context.addInitScript((saved) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
  }, saved);
  const page = await context.newPage();
  await page.goto(url);
  await expect(page.locator('.ft-frame, #learn-panel h1').first()).toBeVisible();
  return { context, page };
}

test('someone who has used the app is not greeted as new, and a reload in Explore stays where it was', async ({
  browser,
}) => {
  const nav = {
    'fermatina.studio.navigation.v1': JSON.stringify({
      topic: 'chords',
      path: 'learn',
      symbol: 'Em',
      index: 0,
    }),
  };
  for (const saved of [USED, { ...USED, ...nav }]) {
    const { context, page } = await returning(browser, saved);
    await step(page, 'home');
    await expect(title(page)).toHaveText('Your first tune');
    await allTools(page);
    await page.reload();
    await expect(page.getByTestId('studio-title')).toBeVisible();
    // The tab is always the first page, from inside Explore and from home.
    await page.locator('#tab-explore').click();
    await step(page, 'explore');
    await page.locator('#tab-home').click();
    await step(page, 'home');
    await page.locator('#tab-explore').click();
    await step(page, 'explore');
    await page.reload();
    await step(page, 'explore');
    await context.close();
  }
});

test('a lesson is found by its name: Back goes to the list, then home', async ({ browser }) => {
  const at = Object.fromEntries(
    ['high', 'beat', 'long', 'names', 'ear', 'staff', 'guide', 'five', 'skip', 'time', 'page', 'eighth'].map(
      (id) => [id, { step: 0, runs: 1, done: true }],
    ),
  );
  const { context, page } = await returning(browser, {
    ...USED,
    'fermatina.studio.navigation.v1': '{"path":"learn","tools":false}',
    'fermatina.studio.front.v1': '{"played":true,"level":2}',
    'fermatina.studio.lesson.v1': JSON.stringify({ open: null, at }),
  });
  await page.locator('.ft-tonames').click();
  await step(page, 'names');
  // It opens at the level they are in, under the title, which stays in sight.
  await expect(page.locator('[data-here]')).toContainText('Silences');
  await expect(page.locator('[data-here]')).toBeInViewport({ ratio: 1 });
  await expect(title(page)).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Two guide notes, done' }).click();
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-lesson', 'guide');
  await page.goBack();
  await step(page, 'names');
  await page.goBack();
  await step(page, 'home');
  // From the map of the course the list leads back there, on screen and with a phone's Back.
  await course(page);
  for (const back of [() => page.goBack(), () => page.locator('.ft-foot button').first().click()]) {
    await page.locator('.ft-tonames').click();
    await step(page, 'names');
    await back();
    await step(page, 'path');
  }
  // "Home" in a lesson opened from the list is home, and "Lessons" is the map.
  await page.locator('.ft-tonames').click();
  await page.getByRole('button', { name: 'Silences' }).click();
  await expect(page.locator('.ft-where')).toHaveText('Grade 1 · Keeping time');
  await page.locator('#tab-lessons').click();
  await step(page, 'path');
  await page.locator('#tab-home').click();
  await step(page, 'home');
  await context.close();
});

test('the older lessons are in Explore, the one left open first', async ({ browser }) => {
  const { context, page } = await returning(browser, USED, '/?lesson=l1u1m1');
  const name = (await page.locator('#learn-panel h1').first().textContent())!;
  await page.locator('#tab-home').click();
  await step(page, 'home');
  await more(page, 'Explore').click();
  await exploreDoor(page, 'theory').click();
  await expect(page.getByTestId('continue-learning')).toContainText(name);
  await page.getByTestId('continue-learning').click();
  await expect(page.locator('#learn-panel h1').first()).toHaveText(name);
  await context.close();
});

test('home opens everything, and Back or "Home" returns to it from everywhere', async ({ browser }) => {
  test.setTimeout(60_000);
  const { context, page } = await returning(browser, {
    ...USED,
    'fermatina.studio.navigation.v1': '{"path":"learn","tools":false}',
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const home = page.locator('#tab-home');
  const places = page.locator('.ft-paths button');
  const at = (await home.boundingBox())!;
  await step(page, 'home');
  const marked = async (place: string, name: string) => {
    // The three places stand where they always do, with the one this belongs to marked.
    await expect(places).toHaveText(['Home', 'Lessons', 'Explore']);
    await expect(page.locator('.ft-paths [aria-current="page"]')).toHaveText(place);
    expect((await home.boundingBox())!.x, name).toBeCloseTo(at.x, 0);
  };
  for (const [name, there, place] of [
    ['Lessons', '.ft-front[data-step="path"]', 'Lessons'],
    ['Exercises', '.ft-front[data-step="drills"]', 'Home'],
    ['Songs', '.ft-front[data-step="songs"]', 'Home'],
    ['Explore', '.ft-front[data-step="explore"]', 'Explore'],
  ] as const) {
    await more(page, name).click();
    await expect(page.locator(there)).toBeVisible();
    await page.goBack();
    await step(page, 'home');
    await more(page, name).click();
    await expect(page.locator(there)).toBeVisible();
    await marked(place, name);
    await home.click();
    await step(page, 'home');
  }
  // What is behind Explore, and back one screen at a time.
  await more(page, 'Explore').click();
  for (const [name, there] of [
    ['band', '.ft-front[data-step="along"]'],
    ['song', '.ft-front[data-step="chords"]'],
    ['theory', '#learn-panel'],
    ['quiz', '#drill-panel'],
    ['chords', '[data-testid="studio-title"]'],
  ] as const) {
    await exploreDoor(page, name).click();
    await expect(page.locator(there)).toBeVisible();
    await marked('Explore', name);
    await page.goBack();
    await step(page, 'explore');
  }
  await page.goBack();
  await step(page, 'home');
  // A skill's steps go back to the exercises, and those to home.
  await more(page, 'Exercises').click();
  await page.locator('.ft-line').nth(2).click();
  await step(page, 'skill');
  await page.goBack();
  await step(page, 'drills');
  await page.goBack();
  await step(page, 'home');
  // A lesson far ahead, left half-way: home says that is where they are, after a reload too.
  await course(page);
  await page.locator('.ft-grades button').nth(1).click();
  await page.getByRole('button', { name: 'Wide jumps' }).click();
  await expect(page.locator('.ft-overline')).toHaveText('Later');
  await page.locator('.ft-go').click();
  await page.locator('.ft-foot button').last().click();
  await home.click();
  for (const again of [false, true]) {
    if (again) await page.reload();
    await expect(page.locator('.ft-overline')).toHaveText('Intervals');
    await expect(page.locator('.ft-grades [aria-pressed="true"]')).toHaveText('2');
    await expect(title(page)).toHaveText('Wide jumps');
    await expect(page.locator('.ft-go')).toHaveText('Carry on · 2 / 4');
  }
  expect(errors).toEqual([]);
  await context.close();
});

for (const [w, h, lang] of [
  [320, 568, 'pt'],
  [381, 667, 'pt'],
  [390, 664, 'en'],
  [1366, 660, 'es'],
] as const)
  test(`home, the lessons and Explore have room in the header, in a lesson too: ${lang} ${w}×${h}`, async ({
    browser,
  }) => {
    // A newcomer has the same header, in each language: over the first tune, over home, in a lesson and in the Quiz.
    const { context, page } = await visit(browser, { lang, w, h });
    const names = {
      en: ['Home', 'Lessons', 'Explore'],
      pt: ['Início', 'Aulas', 'Explorar'],
      es: ['Inicio', 'Lecciones', 'Explorar'],
    }[lang];
    const back = page.locator('#tab-home');
    const fits = async (where: string) => {
      await expect(page.locator('.ft-paths button')).toHaveText(names);
      const boxes = await page.locator('.app-topbar button:visible').evaluateAll((all) =>
        all
          .map((x) => x.getBoundingClientRect())
          .map(({ left, right, height }) => ({ left, right, height }))
          .sort((a, b) => a.left - b.left),
      );
      for (const [i, box] of boxes.entries())
        if (i) expect(box.left, where).toBeGreaterThanOrEqual(boxes[i - 1].right - 0.5);
      expect(boxes[0].left, where).toBeGreaterThanOrEqual(0);
      expect(boxes.at(-1)!.right, where).toBeLessThanOrEqual(w);
      expect((await back.boundingBox())!.height, where).toBeGreaterThanOrEqual(43.5);
    };
    await step(page, 'first');
    await fits('the first tune');
    await back.click();
    await step(page, 'home');
    await fits('home');
    await more(page, names[2]).click();
    await step(page, 'explore');
    await fits('Explore');
    await exploreDoor(page, 'quiz').click();
    await expect(page.locator('#drill-panel')).toBeVisible();
    await fits('the Quiz');
    await page.goto('/?try=beat');
    await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', 'make');
    await fits('a lesson');
    await back.click();
    await step(page, 'home');
    await context.close();
  });

test('the first screen is there even where no animation ever starts', async ({ browser }) => {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    viewport: { width: 402, height: 714 },
    serviceWorkers: 'block',
  });
  await context.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    Element.prototype.animate = () =>
      ({
        cancel() {},
        finish() {},
        play() {},
        pause() {},
        finished: new Promise(() => {}),
      }) as unknown as Animation;
  });
  const page = await context.newPage();
  for (const [url, view] of [
    ['/', 'explore'],
    ['/?view=drill', 'drill'],
    ['/?view=learn', 'learn'],
  ]) {
    await page.goto(url);
    const panel = page.locator(`#${view}-panel`);
    await expect(panel.locator('h1').first()).toBeAttached();
    await expect(panel).toHaveCSS('opacity', '1');
    expect(await panel.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  }
  await context.close();
});

test('"Home" shows home to a newcomer too, from Explore and from the first tune', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await step(page, 'first');
  await page.locator('#tab-explore').click();
  await page.locator('#tab-home').click();
  await step(page, 'home');
  await expect(title(page)).toHaveText('Your first tune');
  await page.locator('.ft-go').click();
  await step(page, 'first');
  await page.locator('#tab-home').click();
  await step(page, 'home');
  await context.close();
});

test('a newcomer has no offer to install over the tune: it is at home', async ({
  browser,
}) => {
  const { context, page } = await visit(browser);
  await page.evaluate(() => {
    const offer = Object.assign(new Event('beforeinstallprompt'), {
      prompt: async () => void ((window as never as { asked: boolean }).asked = true),
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    window.dispatchEvent(offer);
  });
  await step(page, 'first');
  await expect(page.getByTestId('pwa-toast-stack')).toHaveCount(0);
  await playTune(page);
  await page.locator('.ft-foot [data-ready]').click();
  await expect(page.getByTestId('pwa-toast-stack')).toHaveCount(0);
  await expect(more(page, 'Explore')).toBeVisible();
  const install = page.locator('.ft-more button', { hasText: 'Install Fermatina' });
  // With one more thing to offer, home still fits the phone.
  await expect(install).toBeInViewport({ ratio: 1 });
  expect(
    await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight),
  ).toBeLessThanOrEqual(1);
  await install.click();
  await expect(install).toHaveCount(0);
  expect(await page.evaluate(() => (window as never as { asked: boolean }).asked)).toBe(true);
  await context.close();
});

test("the testers' link and a public page's door still open the app", async ({ browser }) => {
  const tester = await visit(browser, { url: '/?try=start' });
  await step(tester.page, 'first');
  expect(new URL(tester.page.url()).search).toBe('');
  await tester.context.close();
  const { context, page } = await visit(browser, { url: '/?start=theory&lang=en' });
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await context.close();
});

test('somebody who already plays is told what the chords are before they open', async ({ browser }) => {
  const { context, page } = await visit(browser);
  const foot = page.locator('.ft-foot button');
  const byEar = async () => {
    await foot.first().click();
    await step(page, 'place');
    await page.locator('.ft-ways button').nth(1).click();
    await step(page, 'home');
  };
  await byEar();
  await expect(title(page)).toHaveText('Why chords fit together');
  await expect(page.locator('.ft-front .ft-copy')).toContainText('On piano or guitar');
  await foot.first().click();
  await expect(title(page)).toHaveText('Your first tune');
  await byEar();
  await page.locator('.ft-go').click();
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-lesson', 'key');
  await context.close();
});

test('"Next" is there once a screen is done; until then there is only a quiet way past it', async ({
  browser,
}) => {
  const { context, page } = await visit(browser, { url: '/?try=high' });
  const foot = page.locator('.ft-foot button').last();
  await expect(foot).toHaveText(/^(Next|Done)/);
  await page.locator('.ft-ear button').first().click();
  await expect(title(page)).toHaveText('Now tap “High”');
  await expect(foot).toHaveText(/^(Next|Done)/);
  await page.locator('.ft-ear button').last().click();
  await expect(foot).toHaveText('Next ›');
  await foot.click();
  await expect(title(page)).toHaveText('Listen to two notes');
  await expect(foot).toHaveText(/^(Next|Done)/);
  await context.close();
});

test('the keyboard alone can play it', async ({ browser }) => {
  const { context, page } = await visit(browser, { w: 1366, h: 768 });
  for (const n of ODE) await page.locator(`.ft-board [data-midi="${60 + n}"]`).press('Enter');
  await expect(title(page)).toHaveText('✓You played it!');
  // The button pressed is gone each time: the keyboard goes on from the new screen's title.
  await page.locator('.ft-foot [data-ready]').press('Enter');
  await step(page, 'home');
  await expect(title(page)).toBeFocused();
  await page.locator('.ft-go').press('Enter');
  await expect(title(page)).toHaveText('Tap “Low”');
  await expect(title(page)).toBeFocused();
  await context.close();
});
