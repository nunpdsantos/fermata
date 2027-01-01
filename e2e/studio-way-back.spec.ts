import { expect, test, type Page } from '@playwright/test';
import { DOORS, explain, exploreDoor, visit } from './helpers/studioLessons';

/**
 * The owner, 29 December 2026: "there is no easy way to go back if we choose
 * whatever it is, and if we click to explain this, there is no way to go back
 * to where it was". Every screen but home has a way back in sight, and a
 * phone's own Back goes to the same place.
 */
const back = (page: Page) => page.locator('.ft-back');
const foot = (page: Page) => page.locator('.ft-foot button').first();
const step = (page: Page, name: string) => expect(page.locator('.ft-front')).toHaveAttribute('data-step', name);
const why = (page: Page) => page.getByTestId('studio-explain');
/** By the button on screen, and by the phone's own. */
const WAYS = { button: (page: Page) => back(page).click(), phone: (page: Page) => page.goBack() } as const;

for (const [way, goBack] of Object.entries(WAYS) as [keyof typeof WAYS, (page: Page) => Promise<unknown>][])
  test(`all that Explore opens comes back to its first page, and that to home: ${way}`, async ({ browser }) => {
    const { context, page, errors } = await visit(browser, '/', { how: 'piano' });
    await page.locator('.ft-more button').last().click();
    await step(page, 'explore');
    await expect(page.locator('.ft-doors button')).toHaveCount(DOORS.length);
    for (const name of DOORS.slice(0, 10)) {
      await exploreDoor(page, name).click();
      await expect(page.locator('.ft-doors')).toHaveCount(0);
      await expect(back(page), name).toBeInViewport({ ratio: 1 });
      await goBack(page);
      await step(page, 'explore');
    }
    for (const name of ['tuner', 'metronome'] as const) {
      await exploreDoor(page, name).click();
      const opened = name === 'tuner' ? page.getByRole('dialog') : page.getByTestId('metronome');
      await expect(opened).toBeVisible();
      await (name === 'tuner' ? page.keyboard.press('Escape') : page.getByTestId('metronome-close').click());
      await expect(opened).toHaveCount(0);
      await step(page, 'explore');
    }
    await (way === 'phone' ? page.goBack() : foot(page).click());
    await step(page, 'home');
    expect(errors).toEqual([]);
    await context.close();
  });

test('"Explain this" is on every page of Explore, says something of its own, and goes back to it as it was', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.locator('#tab-explore').click();
  const said = new Set<string>();
  for (const name of DOORS.slice(0, 8)) {
    await exploreDoor(page, name).click();
    await expect(page.locator('.ft-board')).toBeVisible();
    // The words, without the staff's own signs, which are drawn a moment later, and with no finger on the circle of keys.
    const shows = async () => {
      await page.mouse.move(1, 1);
      return (await page.locator('.ft-page').innerText()).replace(/[\s\uE000-\uF8FF]+/g, ' ');
    };
    const before = await shows();
    for (const close of [() => why(page).getByRole('button', { name: 'Back' }).click(), () => page.goBack()]) {
      await explain(page).click();
      const words = await why(page).locator('p').allInnerTexts();
      expect(words.length, name).toBeGreaterThanOrEqual(2);
      said.add(words.join(' '));
      await close();
      await expect(why(page)).toHaveCount(0);
      await expect.poll(shows, name).toBe(before);
    }
    await back(page).click();
    await step(page, 'explore');
  }
  expect(said.size).toBe(8);
  await context.close();
});

test('from the explanation to a question about it and back; the question is not answered by its own explanation', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.locator('#tab-explore').click();
  await exploreDoor(page, 'progressions').click();
  await explain(page).click();
  await expect(why(page)).toContainText('I · V · vi · IV');
  await why(page).getByRole('button', { name: /question/ }).click();
  const asks = page.locator('.ft-question');
  await expect(asks).toHaveText('Which note feels like home?');
  await explain(page).click();
  await expect(why(page)).not.toContainText('C major');
  await why(page).getByRole('button', { name: 'Back' }).click();
  await expect(asks).toBeVisible();
  // Another subject from inside the question keeps asking, and Back is to what is on the instrument.
  await page.locator('.ft-topics button', { hasText: 'Scales' }).click();
  await expect(asks).toHaveText('Find the smallest step');
  await back(page).click();
  await expect(page.getByTestId('studio-title')).toContainText('C major');
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-topic', 'scales');
  await page.goBack();
  await step(page, 'explore');
  await context.close();
});

test('the first screen of a lesson and of an exercise goes back to where it was opened from', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'guitar' });
  await page.locator('.ft-go').click();
  // Whoever has used the app before begins with the first tune, which has its own ways out.
  await page.locator('#tab-home').click();
  await page.locator('.ft-tonames').click();
  await page.locator('.ft-names button').nth(1).click();
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', 'hear');
  await foot(page).click();
  await step(page, 'names');
  await foot(page).click();
  await step(page, 'home');
  await page.locator('.ft-more button').nth(1).click();
  await page.locator('.ft-line').first().click();
  await step(page, 'skill');
  await page.locator('.ft-go').click();
  await expect(page.locator('.ft-lesson:not(.ft-front)')).toBeVisible();
  await foot(page).click();
  await step(page, 'skill');
  await context.close();
});

test('Explore opened from a lesson goes back to the lesson, and the lesson to home, by either Back', async ({ browser }) => {
  for (const phone of [true, false]) {
    const { context, page } = await visit(browser, '/', { how: 'piano' });
    await page.locator('.ft-tonames').click();
    await page.locator('.ft-names button').nth(1).click();
    await page.locator('.ft-foot button').last().click();
    const lesson = page.locator('.ft-lesson[data-lesson]');
    const at = await lesson.getAttribute('data-step');
    await page.locator('#tab-explore').click();
    await exploreDoor(page, 'chords').click();
    await (phone ? page.goBack() : back(page).click());
    await step(page, 'explore');
    await (phone ? page.goBack() : foot(page).click());
    await expect(lesson).toHaveAttribute('data-step', at!);
    // The lesson is still a step above the list, and the list above home.
    await page.goBack();
    await step(page, 'names');
    await page.goBack();
    await step(page, 'home');
    await context.close();
  }
});

test('the theory lessons opened by their own address lead to Explore, and Explore home: no going round', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.goto('/?view=learn');
  await expect(page.locator('#learn-panel h1').first()).toBeVisible();
  await back(page).click();
  await step(page, 'explore');
  await foot(page).click();
  await step(page, 'home');
  // From the menu, over home: back to home.
  await page.getByTestId('app-menu').locator('button').first().click();
  await page.getByRole('menuitem', { name: 'Quiz' }).click();
  await expect(page.locator('#drill-panel')).toBeVisible();
  await back(page).click();
  await step(page, 'home');
  await context.close();
});

test('a save from before, left on the old "Explain this", opens what it was about', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.evaluate(() => {
    const key = 'fermatina.studio.navigation.v1';
    localStorage.setItem(key, JSON.stringify({ topic: 'scales', path: 'explain' }));
  });
  // The page writes its place as it goes: the old save is put there before the next one starts.
  await context.addInitScript(() => localStorage.setItem('fermatina.studio.navigation.v1', JSON.stringify({ topic: 'scales', path: 'explain' })));
  await page.reload();
  await expect(page.getByTestId('studio-title')).toContainText('C major');
  await back(page).click();
  await step(page, 'explore');
  await context.close();
});

for (const [lang, w, h, how] of [['en', 390, 780, 'piano'], ['pt', 320, 568, 'guitar'], ['es', 360, 640, 'night'], ['pt', 844, 390, 'piano'], ['es', 1280, 800, 'guitar'], ['en', 820, 1180, 'piano']] as const)
  test(`Explore's first page and its explanations read well: ${lang} ${w}×${h}`, async ({ browser }) => {
    const { context, page, look, errors } = await visit(browser, '/', { lang, w, h, how });
    await look('home');
    expect(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), 'home fits').toBeLessThanOrEqual(1);
    await page.locator('#tab-explore').click();
    await step(page, 'explore');
    await look('explore', true);
    for (const name of ['band', 'keys', 'progressions'] as const) {
      await exploreDoor(page, name).click();
      // The tools' own staff has the small places it always had: the look is at what is new.
      if (name === 'band') await look(name);
      await explain(page).click();
      await expect(why(page)).toBeVisible();
      if (name === 'band') await look(`${name}, explained`);
      await expect(why(page).locator('.ft-understood')).toBeInViewport({ ratio: 1 });
      expect(await why(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
      await why(page).locator('.ft-understood').click();
      await back(page).click();
      await step(page, 'explore');
    }
    expect(errors).toEqual([]);
    await context.close();
  });

test('a panel gives the focus back to the button that opened it, and slides only up and down', async ({ browser }) => {
  const { context, page, errors } = await visit(browser, '/?key=C&scale=major', { w: 1440, h: 900, how: 'piano' });
  const title = page.getByTestId('studio-title');
  await title.click();
  const sheet = page.getByTestId('studio-sheet');
  await sheet.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(title).toBeFocused();
  await page.locator('.ft-topics button', { hasText: 'Chords' }).click();
  await title.click();
  await sheet.getByRole('button', { name: /Identify a chord from notes/ }).click();
  await expect(sheet.getByTestId('builder-readout')).toBeVisible();
  // The row of notes slides by itself; the panel around it had a bar of its own, for four pixels.
  expect(await sheet.locator('.sheet-body').evaluate((el) => getComputedStyle(el).overflowX)).toBe('hidden');
  expect(errors).toEqual([]);
  await context.close();
});

for (const [w, h, how] of [[1280, 640, 'piano'], [1366, 657, 'guitar']] as const)
  test(`in a low window every subject of Explore ends above the foot, but for Keys: ${w}×${h}, ${how}`, async ({ browser }) => {
    const { context, page } = await visit(browser, '/?key=C&scale=major', { w, h, how });
    for (const topic of ['Notes', 'Intervals', 'Chords', 'Scales', 'Progressions']) {
      await page.locator('.ft-topics button', { hasText: topic }).click();
      await expect(page.locator('.ft-links')).toBeVisible();
      expect(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), topic).toBeLessThanOrEqual(1);
    }
    await context.close();
  });

test('the Tab key goes round inside a panel, and stops at every control of it', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?key=C&scale=major', { w: 1280, h: 800, how: 'guitar' });
  const title = page.getByTestId('studio-title');
  await title.click();
  const sheet = page.getByTestId('studio-sheet');
  const at = () => sheet.evaluate((el) => (el.contains(document.activeElement) ? document.activeElement!.tagName + (document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent) : 'the page behind'));
  const first = await at();
  const stops = [first];
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press('Tab');
    const now = await at();
    expect(now).not.toBe('the page behind');
    if (now === first) break;
    stops.push(now);
  }
  // Safari, as it comes, would pass over every button.
  expect(stops.filter((s) => s.startsWith('BUTTON')).length).toBeGreaterThan(4);
  expect(stops.length, 'round again').toBeLessThan(90);
  await page.keyboard.press('Shift+Tab');
  expect(await at()).toBe(stops[stops.length - 1]);
  await context.close();
});

test('in a low window a lesson on two staves keeps its buttons above the foot', async ({ browser }) => {
  for (const lang of ['en', 'pt', 'es'] as const) {
    const { context, page } = await visit(browser, '/?try=waltz', { w: 1366, h: 657, how: 'piano', lang });
    await expect(page.locator('.ft-controls button').last()).toBeInViewport({ ratio: 1 });
    expect(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), lang).toBeLessThanOrEqual(1);
    await context.close();
  }
});

test('a phone set to a wide letter keeps the whole bar, the foot and the map on its screen', async ({ browser }) => {
  for (const [w, lang] of [[320, 'es'], [360, 'es'], [320, 'en'], [375, 'pt']] as const) {
    const { context, page } = await visit(browser, '/?try=waltz', { w, h: 640, how: 'piano', lang });
    await page.evaluate(() => document.documentElement.style.setProperty('--ft-sans', "'Fermata Accidentals', Verdana, 'DejaVu Sans'"));
    /** What runs off the screen or into the one before it, by its letters. */
    const runs = (of: string) => page.locator(of).evaluate((el) => {
      const all = Array.from(el.querySelectorAll('button, .ft-dots')).filter((e) => e.checkVisibility()).map((e) => {
        const ink = document.createRange();
        ink.selectNodeContents(e);
        const { left, right } = ink.getBoundingClientRect();
        return { name: e.getAttribute('aria-label') ?? e.textContent, left, right };
      });
      return all.filter((x, i) => x.right > document.documentElement.clientWidth || (i > 0 && x.left < all[i - 1].right + 1)).map((x) => x.name);
    });
    expect(await runs('.app-topbar'), `${lang} ${w}: the bar`).toEqual([]);
    expect(await runs('.ft-foot'), `${lang} ${w}: the foot`).toEqual([]);
    await page.locator('#tab-lessons').click();
    await expect(page.locator('.ft-grades')).toBeVisible();
    for (const box of ['.ft-scroll', 'html']) expect(await page.locator(box).evaluate((e) => e.scrollWidth - e.clientWidth), `${lang} ${w}: ${box}`).toBeLessThanOrEqual(1);
    await context.close();
  }
});

/** What a page shows of the size of its window: the name in the bar, and where its parts stand. */
const parts = (page: Page) =>
  page.locator('.app-topbar :is(.app-brand, .ft-paths), .ft-page, .ft-controls, .ft-foot').evaluateAll((all) =>
    all.map((e) => {
      const { left, top, width, height } = e.getBoundingClientRect();
      return [e.className.split(' ')[0], ...[left, top, width, height].map(Math.round)].join(' ');
    }),
  );
for (const [name, path] of [['home', '/'], ['a lesson', '/?try=high']] as const)
  for (const [from, to] of [[[700, 800], [800, 800]], [[800, 800], [700, 800]], [[1000, 600], [1000, 800]]] as const)
    test(`${name} at rest looks the same when its window goes from ${from.join('×')} to ${to.join('×')} as when it opens so`, async ({ browser }) => {
      const [was, is] = await Promise.all([from, to].map(([w, h]) => visit(browser, path, { w, h, how: 'piano' })));
      // Safari's engine missed the change only once the button that calls had pulsed three times.
      await was.page.waitForFunction(() => document.getAnimations().length === 0, null, { timeout: 20_000 });
      await was.page.setViewportSize({ width: to[0], height: to[1] });
      await expect.poll(async () => (await parts(was.page)).join('\n')).toBe((await parts(is.page)).join('\n'));
      for (const { context, errors } of [was, is]) {
        expect(errors).toEqual([]);
        await context.close();
      }
    });

test('a page loaded again over a lesson, or over Explore opened from it: Back still goes one step at a time', async ({ browser }) => {
  const { page, context, errors } = await visit(browser, '/?try=sign');
  const lesson = page.locator('[data-lesson="sign"]');
  await expect(lesson).toBeVisible();
  // Nothing has been pressed since it was loaded, so the lesson has no step of its own yet.
  await page.reload();
  await expect(lesson).toBeVisible();
  await page.locator('#tab-explore').click();
  await exploreDoor(page, 'keys').click();
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await page.getByRole('button', { name: /^Explain this/ }).click();
  await page.reload();
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.ft-doors').first()).toBeVisible();
  await page.goBack();
  await expect(lesson).toBeVisible();
  await page.goBack();
  await expect(page.locator('main h1')).toHaveText('Tap the green key');
  expect(errors).toEqual([]);
  await context.close();
});

test('the screen is kept on from the first touch, and again after the page was away', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await context.addInitScript(() => {
    const asked: string[] = [];
    Object.assign(window, { asked });
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async (what: string) => {
      asked.push(what);
      const lock = new EventTarget();
      return Object.assign(lock, { release: async () => lock.dispatchEvent(new Event('release')) });
    } } });
  });
  const page = await context.newPage();
  const asked = () => page.evaluate(() => (window as unknown as { asked: string[] }).asked);
  await page.goto('/?try=sign');
  await expect(page.locator('[data-lesson="sign"]')).toBeVisible();
  expect(await asked()).toEqual([]);
  await page.locator('#tab-explore').click();
  await page.locator('#tab-explore').click();
  expect(await asked()).toEqual(['screen']);
  await context.close();
});
