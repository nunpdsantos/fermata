import { test, expect, type Page } from '@playwright/test';
import { allTools, on, ready, visit } from './helpers/studioLessons';
import { installFakeMidi, noteOff, noteOn, sendMidi } from './helpers/fakeMidi';
import { launchWithFakeMic, micContext, micFixture, turnOnMic } from './helpers/micFixtures';
import { ODE } from '../src/studio/front/ode';

/**
 * The tools in Studio (release 23): the metronome's bar has room of its own, the
 * microphone's switch does not push the name under the tabs, and a lesson hears
 * a real keyboard, and the microphone. The tools themselves are proved in metronome, tuner and midi.
 */
const BUNS = [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0];
const more = async (page: Page, item: string) => {
  await page.locator('[data-testid="app-menu"] button').first().click();
  await page.getByRole('menuitem', { name: item }).click();
};

for (const [w, h] of [[390, 664], [320, 568], [844, 390], [1440, 900]] as const)
  test(`the metronome covers nothing you press at ${w}×${h}`, async ({ browser }) => {
    const { page, context, errors } = await visit(browser, '/?view=explore', { w, h });
    await allTools(page);
    await more(page, 'Metronome');
    const bar = page.getByTestId('metronome');
    await expect(bar).toHaveAttribute('data-measured', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-metro-room', '');
    await expect.poll(async () => {
      const b = (await bar.boundingBox())!;
      const rows = await page.locator('.ft-topics button').all();
      const boxes = await Promise.all(rows.map((r) => r.boundingBox()));
      return boxes.every((t) => t!.y + t!.height <= b.y || t!.y >= b.y + b.height) && b.y + b.height <= h;
    }).toBe(true);
    // Its last line can still be scrolled to, above the bar.
    const gap = await page.locator('.ft-scroll').evaluate((e) => {
      e.scrollTop = e.scrollHeight;
      return document.querySelector('.metro-bar')!.getBoundingClientRect().top - e.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(-0.5);
    for (const topic of ['Scales', 'Progressions']) await page.locator('.ft-topics').getByRole('button', { name: topic, exact: true }).click();
    await page.getByTestId('metronome-close').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-metro-room', '');
    expect(errors).toEqual([]);
    await context.close();
  });

test('while the microphone listens, the name and the tabs keep apart on a phone', async ({ baseURL, browserName }) => {
  test.skip(browserName !== 'chromium', 'the microphone that plays a file is Chromium\'s own');
  const browser = await launchWithFakeMic(micFixture('studio-e', [{ midi: 64, seconds: 2 }]));
  for (const lang of ['en', 'pt', 'es'] as const)
    for (const w of [320, 390, 430]) {
      const { page, context } = await visit(browser, baseURL + '/?view=explore', { lang, w });
      await context.grantPermissions(['microphone']);
      // Where something is played: elsewhere the tuner leaves nothing listening behind it (release 54).
      await allTools(page);
      await more(page, { en: 'Tuner', pt: 'Afinador', es: 'Afinador' }[lang]);
      await turnOnMic(page.getByRole('dialog'));
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      const bar = page.locator('.app-topbar');
      await expect(bar.locator('.mic-switch')).toBeVisible();
      const [left, right] = await bar.evaluate((e) => {
        const tabs = e.querySelector('.ft-paths')!.getBoundingClientRect();
        const name = Array.from(e.querySelectorAll(':scope > div > :is(.app-mark, .app-brand)')).map((x) => x.getBoundingClientRect()).filter((r) => r.width > 2);
        return [Math.max(0, ...name.map((r) => r.right)) - tabs.left, tabs.right - e.querySelector('.ft-tools')!.getBoundingClientRect().left];
      });
      expect.soft(left, `${lang} ${w}: the name runs under the tabs`).toBeLessThanOrEqual(0.5);
      expect.soft(right, `${lang} ${w}: the tabs run under the buttons`).toBeLessThanOrEqual(0.5);
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${lang} ${w}`).toBeLessThanOrEqual(0);
      await context.close();
    }
  await browser.close();
});

test('the search box shows its whole example on a phone', async ({ browser }) => {
  for (const lang of ['en', 'pt', 'es'] as const)
    for (const w of [320, 390]) {
      const { page, context } = await visit(browser, '/?view=explore', { lang, w });
      // The smallest phones have it in the menu.
      if (w < 360) await more(page, { en: 'Search', pt: 'Pesquisar', es: 'Buscar' }[lang]);
      else await page.locator('.app-topbar').getByRole('button', { name: /K$/ }).click();
      const spare = await page.getByRole('combobox').evaluate((e: HTMLInputElement) => {
        const style = getComputedStyle(e);
        const pen = document.createElement('canvas').getContext('2d')!;
        pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        return e.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - pen.measureText(e.placeholder).width;
      });
      expect.soft(spare, `${lang} ${w}`).toBeGreaterThanOrEqual(0);
      await context.close();
    }
});

test('the first tune is played on a real instrument, heard by the microphone, its repeated notes too', async ({ baseURL, browserName }) => {
  test.skip(browserName !== 'chromium', 'the microphone that plays a file is Chromium\'s own');
  test.setTimeout(90_000);
  // The room is quiet for a second, then the tune, again and again; the notes ring into one another.
  const tune = ODE.map((n) => ({ midi: 60 + n, seconds: 0.6 }));
  const browser = await launchWithFakeMic(micFixture('studio-ode', [{ silence: 1 }, ...tune]));
  const context = await micContext(browser, baseURL!, { locale: 'en-GB', viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await context.grantPermissions(['microphone']);
  const page = await context.newPage();
  await page.goto('/?try=start');
  // Somebody who has used the app opens at home, and the tune is the first lesson.
  await on(page, 'home');
  await page.locator('.ft-go').click();
  await on(page, 'first');
  await more(page, 'Tuner');
  await turnOnMic(page.getByRole('dialog'));
  await page.keyboard.press('Escape');
  await expect(page.locator('.ft-page h1')).toHaveText(/You played it!/, { timeout: 45_000 });
  await context.close();
  await browser.close();
});

test('a song is played on a real keyboard', async ({ browser, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari has no MIDI');
  const context = await browser.newContext({ locale: 'en-GB', viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.grantPermissions(['midi']);
  await installFakeMidi(context);
  await context.addInitScript(() => {
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { instrument: 'piano', lastView: 'explore', midiKeyboard: true }, version: 6 }));
    localStorage.setItem('fermata-welcome-v1', 'seen');
    localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true }));
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at: { eighth: { step: 0, runs: 1, done: true } } }));
  });
  const page = await context.newPage();
  await page.goto('/?try=start');
  await on(page, 'home');
  await page.locator('.ft-more').getByRole('button', { name: 'Songs' }).click();
  await on(page, 'songs');
  await page.getByRole('button', { name: /Hot Cross Buns/ }).click();
  await on(page, 'pace');
  // The keyboard is found a moment after the page is up.
  await expect.poll(() => page.evaluate(() => (window as unknown as { __midi: { calls: unknown[] } }).__midi.calls.length)).toBe(1);
  await expect.poll(async () => {
    await sendMidi(page, noteOn(60 + BUNS[0]));
    await sendMidi(page, noteOff(60 + BUNS[0]));
    return page.locator('.ft-here').first().getAttribute('data-look');
  }).toBeTruthy();
  for (const n of BUNS.slice(1)) {
    await sendMidi(page, noteOn(60 + n));
    await sendMidi(page, noteOff(60 + n));
    await page.waitForTimeout(60);
  }
  await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
  await ready(page);
  await context.close();
});
