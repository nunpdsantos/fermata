import { expect, test, type Browser } from '@playwright/test';
import { course, main, next, on, visit } from './helpers/studioLessons';

/**
 * What a cold review of the whole course found (23 December 2026), each held
 * by the way it was found: with a finger, on a phone.
 */
const KEY = 'fermatina.studio.lesson.v1';
const saved = (page: import('@playwright/test').Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), KEY);
/** Opens a lesson at one of its screens, on the guitar if asked, in another tuning if asked. */
async function lesson(browser: Browser, id: string, step: number, how = 'piano', tuning?: string, size = {}) {
  const v = await visit(browser, '/?try=start', { how, ...size });
  await v.page.evaluate(
    ([key, id, step, tuning]) => {
      localStorage.setItem(key as string, JSON.stringify({ open: null, at: { [id as string]: { step, runs: 0 } } }));
      if (!tuning) return;
      const app = JSON.parse(localStorage.getItem('music-theory-app')!);
      app.state.guitarTuningId = tuning;
      localStorage.setItem('music-theory-app', JSON.stringify(app));
    },
    [KEY, id, step, tuning] as const,
  );
  await v.page.goto('/?try=' + id);
  await expect(v.page.locator('.ft-lesson')).toHaveAttribute('data-lesson', id);
  return v;
}
const middle = async (at: import('@playwright/test').Locator) => {
  const box = (await at.boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};

test.describe('the course, after the review', () => {
  for (const [id, step, by] of [
    ['half', 0, 1],
    ['half', 1, 2],
    ['third', 0, 4],
    ['third', 1, 3],
  ] as const)
    test(`guitar, ${id} ${step + 1}: the frets to count are on the neck`, async ({ browser }) => {
      const { context, page } = await lesson(browser, id, step, 'guitar');
      const left = /\/\s(\d)/.exec(await page.locator('.ft-overline').innerText())![1];
      for (let i = 0; i < Number(left); i++) {
        const from = page.locator('.ft-board [data-chosen]').first();
        const n = Number(await from.getAttribute('data-midi'));
        const [, string, fret] = /string (\d) · (?:fret (\d+)|.*)/.exec((await from.getAttribute('aria-label'))!)!;
        const label = `string ${string} · fret ${Number(fret ?? 0) + by}`;
        const goal = page.locator(`.ft-board [aria-label*="${label}"]`);
        await expect(goal).toHaveAttribute('data-midi', String(n + by));
        // The fret passed on the way is counted, not marked wrong.
        if (by > 1) {
          await page.locator(`.ft-board [data-midi="${n + 1}"]`).first().click();
          await expect(page.locator('.ft-copy')).toHaveText('That is 1. Keep going.');
          await expect(page.locator('.ft-question')).not.toHaveAttribute('data-verdict', 'wrong');
        }
        await goal.click();
        await expect(page.locator('.ft-overline')).toContainText(`${i + 1} / ${left}`);
      }
      await context.close();
    });

  for (const tuning of ['standard', 'drop-d', 'dadgad', 'open-d', 'd-g'])
    test(`guitar in ${tuning}: the low note of the tune is on the neck`, async ({ browser }) => {
      const { context, page } = await lesson(browser, 'ear', 4, 'guitar', tuning);
      await expect(page.locator('.ft-board [data-midi="43"]').first()).toBeVisible();
      await context.close();
    });

  test('the right name in the wrong octave is said to be that', async ({ browser }) => {
    const { context, page } = await lesson(browser, 'guide', 0);
    await page.locator('[data-midi="72"]').click();
    await expect(page.locator('.ft-copy')).toHaveText('That is another C. This one is lower.');
    await context.close();
  });

  test('a finger that rolls on to the next key has answered once', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'a real touch is sent through Chromium\'s own tools');
    const { context, page } = await lesson(browser, 'five', 3);
    const cdp = await context.newCDPSession(page);
    const label = await page.locator('.ft-overline').innerText();
    const [x, y] = await middle(page.locator('[data-midi="64"]'));
    const [to] = await middle(page.locator('[data-midi="65"]'));
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [{ x: at, y: y + 60 }] });
    await touch('touchStart', x);
    await expect(page.locator('[data-midi="64"]')).toHaveAttribute('data-mark', /right|wrong/);
    const after = await page.locator('.ft-question').innerText();
    await touch('touchMove', to - 4);
    await touch('touchMove', to);
    await page.waitForTimeout(150);
    await touch('touchEnd');
    expect(await page.locator('.ft-question').innerText()).toBe(after);
    await expect(page.locator('[data-midi="65"]')).not.toHaveAttribute('data-mark', /./);
    expect(label).toMatch(/0\s\//);
    await context.close();
  });

  test('a double tap on Next is one step, and on Start does not stop it', async ({ browser }) => {
    const { context, page } = await lesson(browser, 'beat', 0);
    const at = await middle(next(page));
    await page.waitForTimeout(500);
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(150);
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(500);
    await on(page, 'follow');
    const start = await middle(main(page));
    await page.touchscreen.tap(...start);
    await page.waitForTimeout(150);
    await page.touchscreen.tap(...start);
    await page.waitForTimeout(300);
    await expect(main(page)).toContainText('Stop');
    // Meant, it stops.
    await page.waitForTimeout(300);
    await page.touchscreen.tap(...start);
    await expect(main(page)).not.toContainText('Stop');
    await context.close();
  });

  test('Done twice, on the smallest phone, stays at home', async ({ browser }) => {
    const { context, page } = await visit(browser, '/?try=start', { w: 320, h: 568 });
    await page.evaluate(
      (key) => {
        localStorage.setItem(key, JSON.stringify({ open: null, at: { beat: { step: 4, runs: 0 } } }));
        localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true }));
      },
      KEY,
    );
    await page.reload();
    await course(page);
    await page.locator('.ft-climb button').nth(2).click();
    await page.locator('.ft-go').click();
    await on(page, 'under');
    const at = await middle(next(page));
    await page.waitForTimeout(500);
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(150);
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(600);
    await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', 'home');
    expect((await saved(page)).at.beat).toMatchObject({ done: true, runs: 1 });
    await context.close();
  });

  test('a lesson played to its end counts, however it is left; and the Learn tab leaves one', async ({ browser }) => {
    const { context, page } = await lesson(browser, 'high', 5);
    for (const n of [60, 60, 67, 67, 69, 69, 67]) await page.locator(`[data-midi="${n}"]`).click();
    expect((await saved(page)).at.high.done).toBe(true);
    await page.getByRole('button', { name: /Explore on your own/ }).click();
    expect(await saved(page)).toMatchObject({ open: null, at: { high: { done: true, step: 0, runs: 1 } } });
    await page.goto('/?try=beat');
    await on(page, 'make');
    await page.locator('#tab-home').click();
    await expect(page.locator('[data-lesson]')).toHaveCount(0);
    await context.close();
  });

  test('two tabs do not undo each other', async ({ browser }) => {
    const { context, page } = await lesson(browser, 'beat', 4);
    const other = await context.newPage();
    await other.goto('/?try=long');
    await on(other, 'hear');
    await next(page).click();
    await expect.poll(async () => (await saved(page)).at.beat.done).toBe(true);
    await next(other).click();
    await on(other, 'hold');
    expect((await saved(page)).at).toMatchObject({ beat: { done: true, runs: 1 }, long: { step: 1 } });
    await context.close();
  });

  test('when no sound comes it says so, and the next one that does takes it away', async ({ browser }) => {
    const { context, page } = await visit(browser, '/?try=start');
    await context.addInitScript(() => {
      const resume = AudioContext.prototype.resume;
      Object.defineProperty(AudioContext.prototype, 'state', { get: () => ((window as never)['deaf'] ? 'suspended' : 'running') });
      AudioContext.prototype.resume = function () {
        return (window as never)['deaf'] ? new Promise(() => {}) : resume.call(this);
      };
      (window as never as { deaf: boolean }).deaf = true;
    });
    await page.goto('/?try=skip');
    await next(page).click();
    await on(page, 'hear');
    await main(page).click();
    await expect(page.locator('.ft-mute')).toHaveText('The sound did not start. Tap again.', { timeout: 6000 });
    await page.evaluate(() => ((window as never as { deaf: boolean }).deaf = false));
    await main(page).click();
    await expect(page.locator('.ft-mute')).toHaveCount(0);
    await context.close();
  });
});
