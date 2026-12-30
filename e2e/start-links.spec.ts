import { test, expect, type Browser, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { WELCOME_KEY, EMPTY_BROWSER } from './helpers/welcome';
import { expectAt } from './helpers/places';
import { TRACKS } from '../src/data/tracks';

/**
 * The public pages' door (audit fixes, 18 November 2026, A19):
 * `/?start=player|theory&lang=…` carries what the visitor chose there. On a
 * first visit the door is taken at once — who they are is saved, the home (for
 * whoever plays) or Explore (for whoever knows some theory) opens, or the view
 * asked for, and the welcome never appears. A bad value: the
 * welcome, as a plain visit. A visitor with saved data is never re-profiled. A
 * shared link in the same address wins. The address bar loses the parameter.
 * And `/?view=drill`, the installed app's shortcut, opens the Quiz.
 */
test.use({ storageState: EMPTY_BROWSER });

type Lang = 'en' | 'pt' | 'es';
const LOCALE: Record<Lang, string> = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' };
const json = <T,>(f: string) => JSON.parse(fs.readFileSync(f, 'utf8')) as T;
const LAPTOP = { viewport: { width: 1440, height: 900 }, touch: false };
const PHONE = { viewport: { width: 390, height: 844 }, touch: true };

/** A browser that has never opened the app (or one with `stores` saved), watching for the welcome from the first node. */
async function browserWith(browser: Browser, lang: Lang, v = LAPTOP, stores: Record<string, string> = {}) {
  const context = await browser.newContext({
    viewport: v.viewport, isMobile: v.touch, hasTouch: v.touch, reducedMotion: 'reduce', serviceWorkers: 'block',
    locale: LOCALE[lang], storageState: EMPTY_BROWSER,
  });
  await context.addInitScript((items) => {
    const w = window as unknown as { __welcomeSeen: boolean };
    w.__welcomeSeen = false;
    new MutationObserver(() => {
      if (document.querySelector('.ft-front[data-step="first"]')) w.__welcomeSeen = true;
    }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-step'] });
    if (sessionStorage.getItem('__seeded')) return;
    for (const [k, val] of Object.entries(items)) localStorage.setItem(k, val);
    sessionStorage.setItem('__seeded', '1');
  }, stores);
  return { context, page: await context.newPage() };
}

const welcome = (page: Page) => page.locator('.ft-front[data-step="first"]');
const welcomeSeen = (page: Page) => page.evaluate(() => (window as unknown as { __welcomeSeen: boolean }).__welcomeSeen);
const flag = (page: Page) => page.evaluate((k) => localStorage.getItem(k), WELCOME_KEY);
const savedFields = async (page: Page) =>
  (JSON.parse((await page.evaluate(() => localStorage.getItem('music-theory-app'))) ?? '{}').state ?? {}) as Record<string, unknown>;
const inExplore = async (page: Page) => {
  await expectAt(page, 'explore');
  await expect(page.locator('.ft-frame')).toBeVisible();
};

for (const [name, v] of [['laptop', LAPTOP], ['phone', PHONE]] as const)
  test(`/?view=drill, the installed app's shortcut, opens the Quiz for a returning visitor: ${name}`, async ({ browser }) => {
    const { context, page } = await browserWith(browser, 'en', v, {
      [WELCOME_KEY]: 'seen',
      'music-theory-app': JSON.stringify({ state: { language: 'en', lastView: 'explore' }, version: 6 }),
    });
    await page.goto('/?view=drill');
    await expectAt(page, 'drill');
    expect(await welcomeSeen(page)).toBe(false);
    await context.close();
  });

test('an address the app does not know (/?root=C) is a plain first visit: the welcome', async ({ browser }) => {
  const { context, page } = await browserWith(browser, 'en');
  await page.goto('/?root=C');
  await expect(welcome(page)).toBeVisible({ timeout: 15_000 });
  await context.close();
});

test.describe('A19: a door chosen on a public page', () => {
  for (const lang of ['en', 'pt', 'es'] as const) {
    for (const door of ['player', 'theory'] as const) {
      test(`${lang}: /?start=${door}&lang=${lang} takes the door at once and opens ${door === 'player' ? 'the home' : 'Explore'}; the welcome never appears, nor after a reload`, async ({ browser }) => {
        const { context, page } = await browserWith(browser, lang);
        await page.goto(`/?start=${door}&lang=${lang}`);
        await expectAt(page, door === 'player' ? 'home' : 'explore');
        await expect(page.locator('.ft-frame')).toBeVisible();
        expect(await welcomeSeen(page)).toBe(false);
        await expect.poll(() => page.evaluate(() => location.search)).toBe('');
        expect(await flag(page)).toBe('seen');
        const saved = await savedFields(page);
        expect(saved).toMatchObject({ learnerProfile: door, language: lang });
        // Dó-Ré-Mi: a door chosen in Portuguese or Spanish turns it on.
        expect(saved.showSolfege ?? false).toBe(lang !== 'en');
        await page.reload();
        await expect(page.locator('.ft-frame')).toBeVisible();
        expect(await welcomeSeen(page)).toBe(false);
        await context.close();
      });
    }
  }

  for (const bad of ['bogus', 'THEORYX', 'new', 'new%20door', 'x'.repeat(80)]) {
    test(`a value that is no door (${bad.slice(0, 12)}): the welcome, as a plain first visit; the address cleaned`, async ({ browser }) => {
      const { context, page } = await browserWith(browser, 'pt');
      await page.goto(`/?start=${bad}&lang=pt`);
      await expect(welcome(page)).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
      await expect.poll(() => page.evaluate(() => location.search)).toBe('');
      expect(await savedFields(page)).not.toHaveProperty('learnerProfile');
      await context.close();
    });
  }

  test('a visitor with saved data is never re-profiled: the link changes nothing they saved', async ({ browser }) => {
    const settings = JSON.stringify({ state: { language: 'pt', lastView: 'learn', instrument: 'guitar' }, version: 6 });
    const { context, page } = await browserWith(browser, 'pt', LAPTOP, { [WELCOME_KEY]: 'seen', 'music-theory-app': settings });
    await page.goto('/?start=player&lang=en');
    await expect(page.getByTestId('app-topbar')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);
    expect(await welcomeSeen(page)).toBe(false);
    const saved = await savedFields(page);
    expect(saved).not.toHaveProperty('learnerProfile');
    expect(saved).toMatchObject({ language: 'pt', instrument: 'guitar' });
    await expect.poll(() => page.evaluate(() => location.search)).toBe('');
    await context.close();
  });

  test('a visitor still owed the welcome who has used the app since (learning data) is not profiled either', async ({ browser }) => {
    const { context, page } = await browserWith(browser, 'en', LAPTOP, {
      [WELCOME_KEY]: 'pending',
      'music-theory-progress': JSON.stringify({ state: { progress: { completedModules: ['l1u1m1'] } }, version: 4 }),
    });
    await page.goto('/?start=player&lang=en');
    await expect(page.getByTestId('app-topbar')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);
    expect(await welcomeSeen(page)).toBe(false);
    expect(await savedFields(page)).not.toHaveProperty('learnerProfile');
    expect(await flag(page)).toBe('seen');
    await context.close();
  });

  test('a shared link in the same address wins: its lesson opens, no door is taken', async ({ browser }) => {
    const { context, page } = await browserWith(browser, 'en');
    await page.goto('/?lesson=l1u3m1&start=theory&lang=en');
    await expect(page.getByRole('heading', { level: 1, name: 'The Major Scale' })).toBeVisible({ timeout: 15_000 });
    expect(await welcomeSeen(page)).toBe(false);
    expect(await savedFields(page)).not.toHaveProperty('learnerProfile');
    expect(await flag(page)).toBe('pending');
    await context.close();
  });

  test('a chord link with a bare # and a door after it: the link wins, and a reload takes no door (review of e92e44e)', async ({ browser }) => {
    const { context, page } = await browserWith(browser, 'en');
    await page.goto('/?chord=F#m7&start=player');
    await inExplore(page);
    await expect(page.getByTestId('studio-title')).toContainText('F♯m7');
    expect(await welcomeSeen(page)).toBe(false);
    await expect.poll(() => page.evaluate(() => location.search + location.hash)).toBe('');
    expect(await savedFields(page)).not.toHaveProperty('learnerProfile');
    // The plain visit after the link takes no door from the old address.
    await page.reload();
    await expect(page.locator('.ft-frame, .ft-front').first()).toBeVisible({ timeout: 15_000 });
    expect(await savedFields(page)).not.toHaveProperty('learnerProfile');
    expect(await flag(page)).toBe('pending');
    await context.close();
  });

  test('with the Quiz\'s shortcut too: the door is taken, then the Quiz opens', async ({ browser }) => {
    const { context, page } = await browserWith(browser, 'en');
    await page.goto('/?start=theory&view=drill&lang=en');
    await expectAt(page, 'drill');
    expect(await welcomeSeen(page)).toBe(false);
    expect(await savedFields(page)).toMatchObject({ learnerProfile: 'theory', lastView: 'drill' });
    await context.close();
  });
});

test.describe('A19 on the build: the public landing pages\' own links', () => {
  const SLUGS = json<Record<string, Record<Lang, string>>>('scripts/pages/slugs.json');
  const LESSONS: Record<Lang, string> = { en: 'lessons', pt: 'licoes', es: 'lecciones' };
  const pageOf = (id: string, lang: Lang) => `/${lang}/${LESSONS[lang]}/${SLUGS[id][lang]}/`;
  for (const lang of ['en', 'pt', 'es'] as const) {
    test(`${lang}: "new" and "I play" open their track's first lesson page; "I know some theory" opens the app with that door taken, no welcome`, async ({ browser, request, baseURL }) => {
      const res = await request.get(`/${lang}/`);
      const html = res.ok() ? await res.text() : '';
      test.skip(!html.includes('id="doors"'), 'the public pages exist only in the build: skipped on the dev server');
      const section = html.slice(html.indexOf('id="doors"'), html.indexOf('</section>', html.indexOf('id="doors"')));
      const hrefs = [...section.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
      expect(hrefs).toEqual([pageOf(TRACKS.sound.moduleIds[0], lang), pageOf(TRACKS.chords.moduleIds[0], lang), `https://fermatina.com/?start=theory&lang=${lang}`]);
      // The two reading links: the lesson's own page, read without the app (no script), in the page's language.
      for (const [i, id] of [TRACKS.sound.moduleIds[0], TRACKS.chords.moduleIds[0]].entries()) {
        const { context, page } = await browserWith(browser, lang);
        await page.goto(hrefs[i]);
        await expect(page.locator('html')).toHaveAttribute('lang', lang === 'en' ? 'en' : lang === 'pt' ? 'pt-PT' : 'es-ES');
        await expect(page.locator('script[type="module"]')).toHaveCount(0);
        await expect(page.locator(`a.button[href="https://fermatina.com/?lesson=${id}&lang=${lang}"]`).first()).toBeVisible();
        expect(await welcomeSeen(page)).toBe(false);
        await context.close();
      }
      // The theory door: the app, its door taken. The live site is never asked: the same address on this run's own server.
      const { context, page } = await browserWith(browser, lang);
      await page.goto(hrefs[2].replace('https://fermatina.com', baseURL!));
      await inExplore(page);
      expect(await welcomeSeen(page)).toBe(false);
      expect(await savedFields(page)).toMatchObject({ learnerProfile: 'theory', language: lang });
      await context.close();
    });
  }
});
