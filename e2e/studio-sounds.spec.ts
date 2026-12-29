import { expect, test, type Page } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

/** The three sounds of each instrument, behind its picture in the top bar (release 48). */
const watched = (page: Page) => {
  const asked: string[] = [];
  page.on('request', (r) => {
    const m = new URL(r.url()).pathname.match(/^\/samples\/([^/]+)\//);
    if (m) asked.push(m[1]);
  });
  return asked;
};
const errors = (page: Page) => {
  const all: string[] = [];
  // Safari's engine calls a download that a reload has cut short an error of the page.
  page.on('pageerror', (e) => /\/samples\/.* due to access control checks/.test(e.message) || all.push(e.message));
  return all;
};
async function ready(page: Page, address: string, instrument: 'piano' | 'guitar') {
  // Once: a second visit finds what this one left.
  await page.addInitScript((instrument) => {
    if (!localStorage.getItem('music-theory-app'))
      localStorage.setItem('music-theory-app', JSON.stringify({ state: { instrument }, version: 6 }));
  }, instrument);
  await page.goto(address);
}

for (const [instrument, sounds, folder] of [
  ['guitar', ['Clear', 'Warm', 'Deep'], ['guitar2', 'guitar-warm', 'guitar-deep']],
  ['piano', ['Clear', 'Warm', 'Upright'], ['piano2', 'piano2', 'piano-upright']],
] as const)
  test(`the ${instrument} has three sounds: one press, it is heard, and it is there the next time`, async ({ page }) => {
    const asked = watched(page);
    const wrong = errors(page);
    await ready(page, '/?try=names', instrument);
    await page.locator('.ft-voice').click();
    const choice = page.getByTestId('sound-choice');
    await expect(choice.getByRole('button')).toHaveText([...sounds]);
    await expect(choice.getByRole('button', { name: 'Clear' })).toHaveAttribute('aria-pressed', 'true');
    for (const i of [1, 2]) {
      await choice.getByRole('button', { name: sounds[i] }).click();
      await expect(choice.getByRole('button', { name: sounds[i] })).toHaveAttribute('aria-pressed', 'true');
      await expect(choice.locator('[aria-pressed="true"]')).toHaveCount(1);
      expect(asked).toContain(folder[i]);
    }
    asked.length = 0;
    await page.reload();
    await page.locator('.ft-voice').click();
    await expect(choice.getByRole('button', { name: sounds[2] })).toHaveAttribute('aria-pressed', 'true');
    // The first touch fetched the sound that was chosen, and not the one everybody begins with.
    await expect.poll(() => asked).toContain(folder[2]);
    expect(asked).not.toContain(folder[0]);
    expect(wrong).toEqual([]);
  });

test('a sound that cannot be fetched says so, and the one there was stays', async ({ page }) => {
  const wrong = errors(page);
  await page.route('**/samples/guitar-deep/**', (route) => route.abort());
  await ready(page, '/?try=names', 'guitar');
  await page.locator('.ft-voice').click();
  const choice = page.getByTestId('sound-choice');
  await choice.getByRole('button', { name: 'Deep' }).click();
  await expect(page.getByText('That sound did not arrive. Check your connection and try again.')).toBeVisible();
  await expect(choice.getByRole('button', { name: 'Clear' })).toHaveAttribute('aria-pressed', 'true');
  await page.unroute('**/samples/guitar-deep/**');
  await choice.getByRole('button', { name: 'Deep' }).click();
  await expect(choice.getByRole('button', { name: 'Deep' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('That sound did not arrive.')).toHaveCount(0);
  expect(wrong).toEqual([]);
});

for (const lang of ['en', 'pt', 'es'])
  for (const [width, height] of [[320, 568], [568, 320], [844, 390], [1280, 800]] as const)
    test(`the three stand side by side, each name whole: ${lang}, ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(
        ({ lang }) => localStorage.setItem('music-theory-app', JSON.stringify({ state: { instrument: 'guitar', language: lang }, version: 6 })),
        { lang },
      );
      await page.goto('/?try=names');
      await page.locator('.ft-voice').click();
      const buttons = page.getByTestId('sound-choice').getByRole('button');
      await expect(buttons).toHaveCount(3);
      const boxes = await buttons.evaluateAll((all) =>
        all.map((b) => ({ top: Math.round(b.getBoundingClientRect().top), high: b.getBoundingClientRect().height, over: b.scrollWidth - b.clientWidth })),
      );
      expect(new Set(boxes.map((b) => b.top)).size).toBe(1);
      for (const b of boxes) {
        expect(b.high).toBeGreaterThanOrEqual(44);
        expect(b.high).toBeLessThan(60);
        expect(b.over).toBeLessThanOrEqual(0);
      }
    }); // prettier-ignore
