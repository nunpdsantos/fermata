import { test, expect } from '@playwright/test';

// 220 px. Losing the laptop padding utility adds 8 px to the dock and takes
// those pixels from the lesson above it.
for (const language of ['en', 'pt', 'es'] as const) {
  test(`1440×900 ${language}: the lessons' docked guitar keeps its 220 px grid height, on a scale and on every chord of a lesson`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      isMobile: false,
      hasTouch: false,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    try {
      await context.addInitScript((lang) => {
        localStorage.clear();
        localStorage.setItem('music-theory-app', JSON.stringify({
          state: {
            themeMode: 'fermata', language: lang, lastView: 'learn', instrument: 'guitar',
            selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', guitarScalePosition: 0,
            dockDetents: { explore: 'half', learn: 'full' }, dockChosen: { explore: false, learn: true },
          },
          version: 6,
        }));
      }, language);
      const page = await context.newPage();
      await page.goto('/');
      const dock = page.getByTestId('instrument-dock');
      const grid = dock.getByRole('grid');
      await expect(grid).toBeVisible({ timeout: 15_000 });
      await page.evaluate(() => document.fonts.ready);
      await expect(dock.getByRole('separator')).toHaveCount(0);

      const expectHeight = async (state: string) => {
        await expect.poll(
          () => grid.evaluate((element) => element.getBoundingClientRect().height),
          { message: `${language} ${state}: the docked laptop fretboard is 220 px high` },
        ).toBe(220);
      };
      // Open position includes the translated badge ("Abierta" in Spanish).
      await expectHeight('open position');
      // "Your Chords Live in a Key": each chord of its first list, put on the neck.
      await page.goto('/?lesson=l1u35m1');
      const chords = page.getByTestId('try-this-chords').first().getByRole('button');
      await expect(chords).toHaveCount(4, { timeout: 15_000 });
      for (let index = 0; index < 4; index++) {
        await chords.nth(index).click();
        await expect(dock.locator('.chord-shapes-line')).toBeVisible();
        await expectHeight(`chord ${index + 1}`);
      }
    } finally {
      await context.close();
    }
  });
}
