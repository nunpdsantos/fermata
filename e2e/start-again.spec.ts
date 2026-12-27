import { test, expect, type Browser, type Page } from '@playwright/test';
import { startDeployProxy, type DeployProxy } from './helpers/deployProxy';

/**
 * The seconds in which a new version replaces the old one (docs/guide/gotchas.md): the server answers 404 for files of the
 * app that are there a moment later. A visitor of that moment gets in without doing anything, one whose browser kept the
 * 404 gets in too, and an installed app still receives its new version. Production build only (`vite preview`).
 */
const YEAR = 'public, max-age=31536000, immutable';
let proxy: DeployProxy;
test.beforeEach(async ({ request, baseURL }) => {
  test.setTimeout(60_000);
  const manifest = await request.get('/manifest.webmanifest');
  test.skip(!(manifest.headers()['content-type'] ?? '').includes('json'), 'The dev server has no built files');
  proxy = await startDeployProxy(baseURL!);
});
test.afterEach(async () => {
  await proxy?.close();
});

/** What a shared link needs and nobody else. */
const LINK_ONLY = /^\/assets\/shareLinkOpen-/;
async function visitor(browser: Browser, serviceWorkers: 'allow' | 'block' = 'block') {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    serviceWorkers,
    locale: 'en-GB',
    viewport: { width: 390, height: 700 },
  });
  const open = async (address = '/?try=five') => {
    const page = await context.newPage();
    const seen = { loads: 0 };
    page.on('domcontentloaded', () => seen.loads++);
    await page.goto(proxy.origin + address);
    return { page, seen };
  };
  return { context, open };
}
const started = (page: Page) => expect(page.locator('.ft-lesson .ft-question')).toBeVisible({ timeout: 15_000 });

for (const [name, files] of [
  ['none of the files', /^\/assets\//],
  ['all but one', /^\/assets\/react-runtime-/],
  ['all but the screen itself', /^\/assets\/StudioView-/],
] as const)
  test(`the server has ${name} for a moment: the lesson asked for opens by itself`, async ({ browser }) => {
    const { context, open } = await visitor(browser);
    proxy.missing = { files, keep: 'public, max-age=60' };
    const { page, seen } = await open();
    await page.waitForTimeout(1_500);
    await expect(page.locator('.ft-question')).toHaveCount(0);
    proxy.missing = null;
    await started(page);
    await page.waitForTimeout(1_500);
    expect(seen.loads).toBe(2);
    await context.close();
  });

test('a browser that was told to keep the 404 for a year gets in on the next visit', async ({ browser }) => {
  const { context, open } = await visitor(browser);
  // The page is left before it can ask again: that is how the releases before this one left people.
  proxy.missing = { files: /^\/assets\/react-runtime-/, keep: YEAR };
  const first = await open();
  await first.page.close();
  proxy.missing = null;
  await started((await open()).page);
  await context.close();
});

test('a page from before the switch, whose files are gone: the new page comes by itself', async ({ browser }) => {
  const { context, open } = await visitor(browser);
  let old = true;
  await context.route(`${proxy.origin}/?try=five`, async (route) => {
    const answer = await route.fetch();
    const page = await answer.text();
    await route.fulfill({
      response: answer,
      body: old ? page.replace(/\/assets\/index-[\w-]+\.js/, '/assets/index-OldOne00.js') : page,
    });
    old = false;
  });
  const { page, seen } = await open();
  await started(page);
  expect(seen.loads).toBe(2);
  await context.close();
});

test('a file that never comes: the page does not go round and round, and the lessons to read are offered', async ({
  browser,
}) => {
  const { context, open } = await visitor(browser);
  proxy.missing = { files: /^\/assets\/react-runtime-/, keep: YEAR };
  const { page, seen } = await open();
  await page.waitForTimeout(8_000);
  expect(seen.loads).toBe(1);
  await expect(page.locator('#boot-links').getByRole('link', { name: 'Lessons' })).toBeVisible();
  await context.close();
});

test('nothing starts again under somebody who has touched the app', async ({ browser }) => {
  const { context, open } = await visitor(browser);
  const { page, seen } = await open();
  await started(page);
  await page.locator('.ft-lesson .ft-question').click();
  proxy.missing = { files: /e2e-gone/, keep: YEAR };
  await page.evaluate(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/assets/e2e-gone.css';
    document.head.append(link);
  });
  await page.waitForTimeout(500);
  proxy.missing = null;
  await page.waitForTimeout(5_000);
  expect(seen.loads).toBe(1);
  await context.close();
});

test('a part that is missing while the app has a screen is the app\'s own affair: it says so, and nothing starts again', async ({
  browser,
}) => {
  const { context, open } = await visitor(browser);
  proxy.missing = { files: LINK_ONLY, keep: 'public, max-age=60' };
  let asked = 0;
  context.on('request', (request) => (asked += +LINK_ONLY.test(new URL(request.url()).pathname)));
  const { page, seen } = await open('/?key=G&scale=major');
  const offer = page.getByTestId('toast-region').getByRole('button', { name: 'Try Again' });
  await expect(offer).toBeVisible({ timeout: 15_000 });
  proxy.missing = null;
  await page.waitForTimeout(5_000);
  await expect(offer).toBeVisible();
  expect(seen.loads).toBe(1);
  expect(asked).toBe(1);
  await context.close();
});

test('an installed app whose browser kept a 404 still receives the new version', async ({ browser }) => {
  const { context, open } = await visitor(browser, 'allow');
  const { page } = await open();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 });
  proxy.missing = { files: /e2e-new/, keep: YEAR };
  expect(await page.evaluate(() => fetch('/assets/e2e-new.js').then((r) => r.status))).toBe(404);
  proxy.missing = null;
  // Kept: the browser does not ask the server again.
  expect(await page.evaluate(() => fetch('/assets/e2e-new.js').then((r) => r.status))).toBe(404);
  proxy.deploy({ newFile: true });
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const registration = await navigator.serviceWorker.getRegistration();
          await registration?.update().catch(() => undefined);
          return registration?.waiting?.state ?? null;
        }),
      { timeout: 25_000 },
    )
    .toBe('installed');
  await context.close();
});
