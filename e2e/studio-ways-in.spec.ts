import { test, expect, type Page } from '@playwright/test';
import { door, next, on, visit } from './helpers/studioLessons';

/**
 * Release 43: Today at home, "Find my level", the way back for whoever has a
 * copy of their progress, and an address for a lesson and for a song. What the
 * plan of the day has in it is checked in src/studio/__tests__/dayPlan.test.ts,
 * and the levels in placement.test.tsx.
 */
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('fermatina.studio.front.v1') ?? 'null'));

for (const [lang, w, h, how] of [
  ['en', 360, 640, undefined], ['pt', 320, 568, 'guitar'], ['es', 844, 390, undefined], ['pt', 280, 653, undefined], ['en', 1440, 900, 'night'],
] as const)
  test(`today and Find my level fit and read well: ${lang} ${w}×${h}${how ? `, ${how}` : ''}`, async ({ browser }) => {
    test.setTimeout(60_000);
    const { context, page, look, errors } = await visit(browser, '/?try=start', { lang, w, h, how });
    await page.locator('.ft-foot button').first().click();
    await on(page, 'place');
    await look('how do you play');
    await page.locator('.ft-ways button').first().click();
    await expect(page.locator('.ft-board').first()).toBeVisible();
    await look('the first line');
    await page.locator('.ft-foot [data-skip]').click();
    await look('the level');
    // Back is to the question (release 54), and from there to where it was asked.
    await page.goBack();
    await expect(page.locator('.ft-ways')).toBeVisible();
    await page.locator('.ft-foot button').first().click();
    await page.evaluate(() => {
      const at = Object.fromEntries(['high', 'beat', 'long', 'names', 'ear'].map((id) => [id, { step: 0, runs: 1, done: true }]));
      localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at }));
      localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true, level: 1, last: 'ear', steps: { 'read.five': 1 } }));
    });
    await page.goto('/');
    await on(page, 'home');
    const rows = page.locator('.ft-today button');
    expect(await rows.count()).toBeGreaterThanOrEqual(3);
    await look('today');
    expect(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
    await door(page, 1).click();
    await on(page, 'drills');
    await look('the exercises');
    expect(errors).toEqual([]);
    await context.close();
  });

test('today is kept for the day, and what is done in it has its tick, after a reload too', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=start');
  await page.evaluate(() => {
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at: { high: { step: 0, runs: 1, done: true }, beat: { step: 0, runs: 0 } } }));
    localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true, last: 'high' }));
  });
  await page.goto('/');
  // Once it is there: read at once it is empty, and the page was loaded again while it still loaded.
  const names = async () => {
    await expect(page.locator('.ft-today button').first()).toBeVisible();
    return page.locator('.ft-today button span').allTextContents();
  };
  const before = await names();
  await page.reload();
  expect(await names()).toEqual(before);
  await page.evaluate(() => {
    const key = 'fermatina.studio.lesson.v1';
    const lessons = JSON.parse(localStorage.getItem(key)!);
    // All but its last screen played.
    lessons.at.beat = { step: 4, runs: 0, did: true, screens: 0b1111 };
    localStorage.setItem(key, JSON.stringify(lessons));
  });
  await page.reload();
  await page.locator('.ft-today button', { hasText: 'The beat' }).click();
  await next(page).click();
  await on(page, 'home');
  for (const again of [false, true]) {
    if (again) await page.reload();
    await expect(page.locator('.ft-today [data-done]')).toContainText('The beat');
  }
  expect((await saved(page)).today.day).toBeGreaterThan(20_000);
  await context.close();
});

test('whoever has a copy of their progress is taken to Import from the first screen', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=start', { w: 360, h: 640 });
  await page.getByRole('button', { name: 'Already started? Bring your progress' }).click();
  const bring = page.getByTestId('settings-sheet').getByRole('button', { name: /import/i });
  await expect(bring).toBeInViewport({ ratio: 1 });
  await expect(bring).toBeFocused();
  await context.close();
});

test('a lesson and a song have an address to give, which opens for anybody', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'the clipboard can be read in Chromium only');
  const { context, page } = await visit(browser, '/?try=high');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  // No share sheet here: the address is copied.
  await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }));
  const copy = async () => {
    await page.locator('.app-topbar button').last().click();
    await page.getByRole('menuitem', { name: 'Copy link' }).click();
    return page.evaluate(() => navigator.clipboard.readText());
  };
  expect(new URL(await copy()).search).toBe('?try=high');
  await page.locator('#tab-home').click();
  await on(page, 'home');
  await door(page, 2).click();
  await page.locator('.ft-shelf button').last().click();
  await expect(page.locator('.ft-shelf')).toHaveCount(0);
  const name = await page.locator('.ft-overline').first().textContent();
  const link = await copy();
  expect(new URL(link).search).toMatch(/^\?song=/);
  // On another phone, for somebody new.
  const other = await visit(browser, new URL(link).pathname + new URL(link).search);
  await expect(other.page.locator('.ft-overline').first()).toHaveText(name!);
  expect(new URL(other.page.url()).search).toBe('');
  expect((await saved(other.page))?.past ?? false).toBe(false);
  await other.context.close();
  await context.close();
});

// The smallest phone in use, with Safari's bars: 375×549.
test('the level it finds fits the smallest phones, also when slips ended the line', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const [w, h] of [[375, 549], [320, 568]] as const)
    for (const lang of ['en', 'pt', 'es'] as const) {
      const { page, context } = await visit(browser, '/?try=start', { lang, w, h });
      const tooTall = () => page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight);
      await page.locator('.ft-foot button').first().click();
      await on(page, 'place');
      await page.locator('.ft-ways button').first().click();
      await page.locator('.ft-foot [data-skip]').click();
      for (let grade = 0; grade < 5; grade++) {
        await page.locator('.ft-ends button').nth(grade).click();
        expect.soft(await tooTall(), `${w}×${h} ${lang}, grade ${grade + 1}`).toBeLessThanOrEqual(1);
      }
      // Two wrong notes end the line, and the page says so.
      await page.locator('.ft-retry').click();
      const keys = page.locator('.ft-board [data-midi]');
      for (let i = 0; i < 12 && !(await page.locator('.ft-ends').count()); i++) await keys.nth(i % 2 ? 1 : 3).click();
      await expect(page.locator('.ft-ends')).toBeVisible();
      expect.soft(await tooTall(), `${w}×${h} ${lang}, ended by slips`).toBeLessThanOrEqual(1);
      await page.screenshot({ path: test.info().outputPath(`${w}${lang}.png`) });
      await context.close();
    }
});
