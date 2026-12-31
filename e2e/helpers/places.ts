import { expect, type Page } from '@playwright/test';
import { allTools } from './studioLessons';

/**
 * The app's places, as a learner reaches them: Home, Lessons and Explore by
 * their buttons in the top bar; the theory lessons and the Quiz by "⋯".
 */
export type Place = 'home' | 'lessons' | 'explore' | 'learn' | 'drill';

const IN_MENU = { learn: /^(Theory lessons|Aulas de teoria|Lecciones de teoría)$/, drill: 'Quiz' } as const;
const PANEL = { learn: '#learn-panel', drill: '#drill-panel' } as const;

export async function goTo(page: Page, place: Place) {
  if (place !== 'learn' && place !== 'drill') {
    await page.locator(`#tab-${place}`).click();
    return;
  }
  await page.getByTestId('app-menu').locator('button').first().click();
  await page.getByRole('menuitem', { name: IN_MENU[place] }).click();
  // Opened a moment after the press: a Back sent before that would leave the app.
  await expect(page.locator(PANEL[place])).toBeVisible();
}

/** Back into the theory lesson that was left: the library offers it again, first of all. */
export async function goOnReading(page: Page) {
  await goTo(page, 'learn');
  await page.getByTestId('continue-learning').click();
}

/** That this is the place on screen. */
export async function expectAt(page: Page, place: Place, timeout = 15_000) {
  if (place === 'learn' || place === 'drill') await expect(page.locator(PANEL[place])).toBeVisible({ timeout });
  else await expect(page.locator(`#tab-${place}`)).toHaveAttribute('aria-current', 'page', { timeout });
}

/** Settings that open the app on the theory lessons with their instrument drawn up, as a learner leaves it. */
export const DRAWN_UP = { lastView: 'learn', dockDetents: { explore: 'half', learn: 'full' }, dockChosen: { explore: false, learn: true } };

/** The instrument's own sheet, from a tool of Explore: in the bar, or in "⋯" where the bar has no room. */
export async function openInstrument(page: Page) {
  await allTools(page);
  const inBar = page.locator('.ft-voice');
  if (await inBar.count()) return inBar.click();
  await page.getByTestId('app-menu').locator('button').first().click();
  await page.getByRole('menuitem', { name: /^(Instrument|Instrumento):/ }).click();
}
/** The guitar's practice sheet. */
export async function openPractice(page: Page) {
  await openInstrument(page);
  await page.getByTestId('studio-sheet').locator('button.ft-list').last().click();
  await expect(page.getByTestId('practice-sheet').getByTestId('practice-player')).toBeVisible();
}
