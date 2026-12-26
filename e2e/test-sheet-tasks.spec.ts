import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { main, on, press, visit } from './helpers/studioLessons';
import { ODE } from '../src/studio/front/ode';
import { STUDIO_LABELS, type StudioLabel } from '../src/site/testSheet/studioLabels';
import { openAppHref, type SheetContent, type SheetLang } from '../src/site/testSheet/model';

/**
 * The testers' sheet sends people to things in the app: here each hint of the
 * two "find" sheets is followed on a phone, in the words it uses, so a change
 * to Studio cannot leave a tester looking for something that has gone (until
 * 23 December 2026 the sheet described Classic's screens). The instrument
 * sheet's tasks are proved in studio-tools, tuner, metronome and midi. Built
 * version only: the dev server does not serve the sheet.
 */
let sheet: Record<SheetLang, SheetContent>;
test.beforeAll(async ({ playwright }, info) => {
  const request = await playwright.request.newContext({ baseURL: info.project.use.baseURL });
  const html = await (await request.get('/test/')).text();
  const data = html.match(/<script[^>]*id="sheet-data"[^>]*>([\s\S]*?)<\/script>/);
  test.skip(!data, 'the sheet is written by the build');
  sheet = JSON.parse(data![1]);
  await request.dispose();
});
for (const lang of ['en', 'pt', 'es'] as const satisfies readonly SheetLang[]) {
  const label = (id: StudioLabel) => STUDIO_LABELS[id][lang];
  const words = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, 'utf8'));
  /** The app's own word, by its key. */
  const app = (key: string) => key.split('.').reduce((node, part) => node[part], words) as unknown as string;
  const tab = (page: Page, key: string) => page.locator('.ft-paths').getByRole('button', { name: app(key), exact: true }).click();
  /** Learn's first screen: once more when it brings back a lesson left half done, as the hints say. */
  const home = async (page: Page) => {
    await tab(page, 'nav.learn');
    await expect(page.locator('.ft-topics')).toHaveCount(0);
    if ((await page.locator('.ft-lesson').getAttribute('data-step')) !== 'home') await tab(page, 'nav.learn');
    await on(page, 'home');
  };
  const lessons = (page: Page) => page.locator('.ft-line', { hasText: label('lessons') }).click();
  const foot = (page: Page, id: StudioLabel) => page.locator('.ft-topics').getByRole('button', { name: label(id) }).click();
  /** The hint names what is about to be pressed. */
  const says = (which: 'new' | 'player', id: string, ...names: string[]) => {
    const { hint } = sheet[lang].sheets[which].tasks.find((t) => t.id === id)!;
    for (const name of names) expect(hint, `${lang} ${id}`).toContain(name);
  };

  test(`"New to music": every hint leads where it says, ${lang}`, async ({ browser }) => {
    test.setTimeout(60_000);
    const v = await visit(browser, openAppHref(lang), { lang });
    const { page } = v;
    // n1, n2: the green keys, then Next and Start.
    await on(page, 'first');
    await press(v, ...ODE);
    says('new', 'n2', label('next'), label('start'));
    await page.locator('.ft-foot').getByRole('button', { name: label('next') }).click();
    await on(page, 'home');
    await page.getByRole('button', { name: label('start'), exact: true }).click();
    await expect(page.locator('.ft-lesson[data-step="home"]')).toHaveCount(0);
    // n4: the picture of the instrument.
    await page.locator('.app-topbar .ft-voice').click();
    await page.getByRole('dialog').getByRole('button', { name: /^Guitar/ }).click();
    await page.getByRole('button', { name: label('neckFacing') }).click();
    await expect(page.locator('.ft-guitar').first()).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // n5: the levels, behind the first line at home.
    says('new', 'n5', app('nav.learn'), label('lessons'), label('firstNotes'));
    await home(page);
    await lessons(page);
    await expect(page.locator('.ft-map h2', { hasText: label('firstNotes') })).toContainText('2');
    // n6: the band.
    says('new', 'n6', app('nav.explore'), label('playAlong'));
    await tab(page, 'nav.explore');
    await expect(page.locator('.ft-topics button[aria-pressed="true"]')).toHaveText(label('playAlong'));
    await main(page).click();
    // n8: where to tell somebody.
    says('new', 'n8', app('report.menuItem'));
    await page.locator('[data-testid="app-menu"] button').first().click();
    await expect(page.getByRole('menuitem', { name: app('report.menuItem') })).toBeVisible();
    // n7: opened again from the sheet, the next lesson is waiting.
    await page.goto(openAppHref(lang));
    await on(page, 'home');
    await expect(page.locator('.ft-go')).toBeVisible();
    expect(v.errors).toEqual([]);
    await v.context.close();
  });

  test(`"I play, no theory": every hint leads where it says, ${lang}`, async ({ browser }) => {
    test.setTimeout(60_000);
    const { page, context, errors } = await visit(browser, openAppHref(lang), { lang });
    // p1: the other way in.
    says('player', 'p1', label('iPlay'));
    await page.locator('.ft-foot').getByRole('button', { name: label('iPlay') }).click();
    await expect(page.locator('.ft-lesson[data-step="first"]')).toHaveCount(0);
    // p2: four chords, then the song.
    says('player', 'p2', app('nav.explore'), label('chords'), label('playSong'));
    await tab(page, 'nav.explore');
    await foot(page, 'chords');
    for (const i of [0, 1, 2, 3]) await page.locator('.ft-song button').nth(i).click();
    await page.getByRole('button', { name: label('playSong') }).click();
    // p3: the key of one's own chords.
    says('player', 'p3', label('tools'), label('progressions'), label('editChords'));
    await foot(page, 'tools');
    await foot(page, 'progressions');
    const put = async (chords: string) => {
      await page.getByRole('button', { name: label('editChords') }).click();
      await page.getByRole('dialog').locator('input').first().fill(chords);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    };
    await put('G D Em C');
    await expect(page.locator('.ft-frame h1')).toContainText(/^G /);
    // p4: round and round, and slower.
    says('player', 'p4', label('loop'), app('progression.tempo'));
    await page.getByRole('button', { name: label('loop') }).click();
    await page.getByRole('button', { name: /bpm/ }).click();
    await expect(page.getByRole('dialog')).toContainText(app('progression.tempo'));
    await page.keyboard.press('Escape');
    // p5: a capo; the guide names the same idea.
    says('player', 'p5', label('editChords'), app('progression.capoIdeas'));
    await page.locator('.app-topbar .ft-voice').click();
    await page.getByRole('dialog').getByRole('button', { name: /^Guitar/ }).click();
    // p6, on the way: the neck both ways round, there the first time by itself, then behind the same picture.
    says('player', 'p6', label('neckFacing'), label('neckBooks'));
    await page.getByRole('button', { name: label('neckBooks') }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.locator('.app-topbar .ft-voice').click();
    await page.getByRole('button', { name: label('neckFacing') }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await put('Bb F Gm Eb');
    await page.getByRole('button', { name: label('editChords') }).click();
    await expect(page.getByRole('dialog')).toContainText(app('progression.capoIdeas'));
    const idea = app('progression.capoIdea').replace('{{fret}}', '3').replace('{{shapes}}', 'G, D, Em, C');
    await expect(page.getByRole('dialog')).toContainText(idea);
    expect(sheet[lang].guide.sections[4].items[3]).toContain(idea);
    await page.keyboard.press('Escape');
    // p7: grade 2, the first note of its chords.
    says('player', 'p7', app('nav.learn'), label('lessons'), label('chords'));
    await home(page);
    await lessons(page);
    await page.locator('.ft-grades button').nth(1).click();
    await page.locator('.ft-map section', { hasText: label('chords') }).locator('.ft-climb button').first().click();
    await expect(page.locator('h1.ft-question')).toHaveText(label('threeAtOnce'));
    await page.locator('.ft-go').click();
    await expect(page.locator('.ft-lesson[data-step="path"]')).toHaveCount(0);
    expect(errors).toEqual([]);
    await context.close();
  });
}
