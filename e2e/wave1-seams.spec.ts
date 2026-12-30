import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import { PHONE, PHONE_320, LAPTOP, seededBrowser, audit, neckDrawn } from './helpers/wave1';
import { sinceClassic } from '../src/state/__tests__/fixtures/sinceClassic';

/**
 * What is left of the seams between wave 1's five branches (integration,
 * 2026-11-10), each proved in a real browser: the owner's save from before
 * them, and Settings with the rows they added. The others were seams of
 * Classic's start screen, tour and Simple view, which left the app in
 * December 2026; what those looked after and the app still has is in
 * studio-front, start-links, share-links, solfege, plain-words and
 * neck-orientation.
 */

const T = {
  pt: { more: 'Mais', settings: 'Definições', use: 'Como uso a Fermatina' },
  es: { more: 'Más', settings: 'Ajustes', use: 'Cómo uso Fermatina' },
} as const;

// ─── The owner ──────────────────────────────────────────────────────────────
for (const v of [PHONE, LAPTOP]) {
  test(`the owner's frozen v6 save (${v.name}): his theory lessons, not the welcome; nut right, thick string on top; written back with no new field`, async ({ browser }) => {
    const raw = fs.readFileSync('src/state/__tests__/fixtures/settings-v6-before-start.json', 'utf8');
    const { context, page } = await seededBrowser(browser, v, {}, {}, { lang: 'pt', raw });
    await page.goto('/');
    await expect(page.locator('#learn-panel')).toBeVisible({ timeout: 15_000 });
    expect(await neckDrawn(page)).toEqual({ strings: [6, 5, 4, 3, 2, 1], nut: 'right' });
    // Written back (boot writes the save) with none of the new fields, and every field he had, its
    // stamp included; only the choices of Classic's own screens are gone.
    const written = JSON.parse((await page.evaluate(() => localStorage.getItem('music-theory-app')))!);
    expect(written).toEqual(JSON.parse(sinceClassic(raw)));
    for (const k of ['learnerProfile', 'neckNutSide', 'neckTopString', 'showSolfege']) expect(written.state).not.toHaveProperty(k);
    await page.getByRole('button', { name: /^Mais/ }).click();
    await page.getByRole('menuitem', { name: T.pt.settings }).click();
    const dialog = page.getByRole('dialog', { name: T.pt.settings });
    await expect(dialog.getByTestId('neck-settings')).toBeVisible();
    // Never asked how he uses the app: Settings does not say it for him.
    await expect(dialog.getByText(T.pt.use)).toHaveCount(0);
    await context.close();
  });
}

// ─── Settings ────────────────────────────────────────────────────────────────
test.describe('Settings: "How I use Fermatina", "Guitar neck", Do-Re-Mi', () => {
  for (const lang of ['pt', 'es'] as const) {
    for (const theme of ['fermata', 'fermata-night'] as const) {
      test(`${lang} 320 px ${theme === 'fermata' ? 'day' : 'night'}: the three additions coexist and pass the audit`, async ({ browser }) => {
        test.setTimeout(60_000);
        const { context, page } = await seededBrowser(browser, PHONE_320, { lastView: 'explore', language: lang, themeMode: theme, learnerProfile: 'player' }, {}, { lang });
        await page.goto('/');
        await page.getByRole('button', { name: new RegExp(`^${T[lang].more}`) }).click();
        await page.getByRole('menuitem', { name: T[lang].settings }).click();
        const dialog = page.getByRole('dialog', { name: T[lang].settings });
        await expect(dialog).toBeVisible();
        await page.waitForTimeout(300);
        await expect(dialog.getByTestId('solfege-setting')).toBeVisible();
        await expect(dialog.getByText(T[lang].use).first()).toBeVisible();
        await expect(dialog.getByTestId('neck-settings')).toBeAttached();
        await audit(page, PHONE_320, `${lang} settings top`);
        await dialog.getByTestId('neck-settings').scrollIntoViewIfNeeded();
        await audit(page, PHONE_320, `${lang} settings neck`);
        await context.close();
      });
    }
  }
});
