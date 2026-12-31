import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { course, visit } from './helpers/studioLessons';

/**
 * Someone changes phone (24 December 2026): the course goes with them in the
 * backup file, from "⋯" → Settings on the old phone to the same on the new
 * one, which has never been used.
 */
const WORDS = {
  en: { more: 'More', settings: 'Settings', out: 'Export backup', in: 'Import backup', done: 'Backup downloaded', part: 'course progress', songs: 'Songs', tally: '12 of 24 done', played: ', done' },
  pt: { more: 'Mais', settings: 'Definições', out: 'Exportar dados', in: 'Importar dados', done: 'Backup transferido', part: 'progresso no curso', songs: 'Canções', tally: '12 de 24 feitas', played: ', feita' },
  es: { more: 'Más', settings: 'Ajustes', out: 'Exportar datos', in: 'Importar datos', done: 'Backup descargado', part: 'progreso en el curso', songs: 'Canciones', tally: '12 de 24 hechas', played: ', hecha' },
} as const;
const LEVEL_ONE = ['high', 'beat', 'long', 'names', 'ear'];
const LEVEL_TWO = ['staff', 'guide', 'five', 'skip', 'time', 'page'];
const COURSE = ['fermatina.studio.lesson.v1', 'fermatina.studio.front.v1'];
const saves = (page: Page) => page.evaluate((keys) => keys.map((k) => JSON.parse(localStorage.getItem(k) ?? 'null')), COURSE);

for (const lang of ['en', 'pt', 'es'] as const)
  test(`${lang}: the course goes to a new phone in the backup file`, async ({ browser }) => {
    const w = WORDS[lang];
    const settings = async (page: Page) => {
      await page.getByRole('button', { name: w.more, exact: true }).click();
      await page.getByRole('menuitem', { name: w.settings }).click();
      await expect(page.getByTestId('settings-sheet')).toBeVisible();
    };
    // The old phone: Levels 1 and 2 done, the first lesson of Level 3 left at its third screen.
    const old = await visit(browser, '/?try=start', { lang });
    await old.page.evaluate(([[lessons, front], done]) => {
      const at = Object.fromEntries((done as string[]).map((id) => [id, { step: 0, runs: 1, done: true }]));
      localStorage.setItem(lessons, JSON.stringify({ open: null, at: { ...at, eighth: { step: 2, runs: 0 } } }));
      localStorage.setItem(front, JSON.stringify({ played: true, level: 2, known: ['hans'] }));
    }, [COURSE, [...LEVEL_ONE, ...LEVEL_TWO]] as const);
    await old.page.reload();
    await expect(old.page.locator('.ft-go')).toContainText('3 / 5');
    await settings(old.page);
    const download = old.page.waitForEvent('download');
    await old.page.getByRole('button', { name: w.out }).click();
    const path = await (await download).path();
    await expect(old.page.getByTestId('data-note')).toHaveText(w.done);
    expect(Object.keys(JSON.parse(readFileSync(path, 'utf8')).data)).toEqual(expect.arrayContaining(COURSE));
    const kept = await saves(old.page);

    // The new phone: a first visit, on the first tune.
    const fresh = await visit(browser, '/?try=start', { lang });
    await expect(fresh.page.locator('.ft-go')).toHaveCount(0);
    await settings(fresh.page);
    let asked = '';
    fresh.page.on('dialog', (d) => { asked = d.message(); void d.accept(); });
    const chooser = fresh.page.waitForEvent('filechooser');
    await fresh.page.getByRole('button', { name: w.in }).click();
    await (await chooser).setFiles(path);
    // It opens at home, on the lesson they had reached, and the map of the course is as they left it.
    await expect(fresh.page.locator('.ft-go')).toContainText('3 / 5', { timeout: 15_000 });
    expect(asked.split(w.part)).toHaveLength(2);
    await course(fresh.page);
    await expect(fresh.page.locator('.ft-tally')).toHaveText(w.tally);
    await expect(fresh.page.locator('.ft-map h2 [role="img"]')).toHaveCount(2);
    await expect(fresh.page.locator(`.ft-climb [aria-label$="${w.played}"]`)).toHaveCount(12);
    await fresh.page.locator('.ft-foot button').first().click();
    await fresh.page.getByRole('button', { name: w.songs, exact: true }).click();
    // The one song they know; how many there are grows with the pieces.
    await expect(fresh.page.locator('.ft-tally')).toHaveText(/^1 (of|de) \d+ /);
    const [lessons, front] = await saves(fresh.page);
    // Home adds the place it is at; what was in the file is there unchanged.
    expect(front).toMatchObject(kept[1]);
    for (const id of [...LEVEL_ONE, ...LEVEL_TWO, 'eighth']) expect(lessons.at[id], id).toEqual(kept[0].at[id]);
    // No newcomer any more: the first-visit welcome does not come back.
    expect(await fresh.page.evaluate(() => localStorage.getItem('fermata-welcome-v1'))).toBe('seen');
    expect([...old.errors, ...fresh.errors]).toEqual([]);
    await old.context.close();
    await fresh.context.close();
  });
