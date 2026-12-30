import * as fs from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { goTo, expectAt } from './helpers/places';

/**
 * The app shell (W11-A, D-26 / D-28) in a real browser: the "⋯" menu and the
 * Settings sheet (keyboard, focus trap / return, Escape), the settings
 * there, where you are in the top bar, arrow keys on choice chips, and the
 * theory lessons' phone instrument sheet (keyboard, tap, drag, memory,
 * safe-area padding).
 */
/** The theory lessons' instrument at Half, as a learner leaves it. */
const DRAWN_UP = { dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { explore: false, learn: true } };

const seed = (page: Page, state: Record<string, unknown>) =>
  page.addInitScript((blob) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.clear();
    localStorage.setItem('music-theory-app', blob);
    sessionStorage.setItem('__seeded', '1');
  }, JSON.stringify({ state: { language: 'en', themeMode: 'fermata', ...state }, version: 6 }));

const more = (page: Page) => page.getByRole('button', { name: 'More', exact: true });
// "Feedback or a problem" (2026-11-12, "Report a problem" until 2026-11-14), the row after the metronome where it is offered: its words from the locale file.
const REPORT = (lang: 'en' | 'pt' | 'es') => (JSON.parse(fs.readFileSync(`src/i18n/locales/${lang}.json`, 'utf8')) as { report: { menuItem: string } }).report.menuItem;

test.describe('"⋯" menu and Settings sheet', () => {
  test.beforeEach(async ({ page }) => {
    await seed(page, { lastView: 'explore' });
    await page.goto('/');
    await expect(more(page)).toBeVisible();
  });

  test('keyboard: open, move, Escape closes and returns focus; the sheet traps Tab and returns focus', async ({ page }) => {
    await more(page).focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: 'More' });
    await expect(menu).toBeVisible();
    // The whole menu, exactly, in this order (Search only below 360 px, the
    // microphone only on an upright phone, Update only while one waits).
    const ITEMS = ['Settings', 'Theory lessons', 'Quiz', 'Tuner', 'Metronome', REPORT('en')];
    await expect(page.getByRole('menuitem')).toHaveText(ITEMS);
    await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    for (const name of [...ITEMS.slice(1), 'Settings']) { // the next items, then wraps
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('menuitem', { name, exact: true })).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(more(page)).toBeFocused();

    // Open Settings from the keyboard.
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('Enter');
    const sheet = page.getByRole('dialog', { name: 'Settings' });
    await expect(sheet).toBeVisible();
    await expect(sheet).toHaveAttribute('aria-modal', 'true');
    // Tab never leaves the sheet (20 presses, both directions).
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press(i < 10 ? 'Tab' : 'Shift+Tab');
      expect(await sheet.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(more(page)).toBeFocused();
  });

  test('every setting that used to sit in the top bar is here and works', async ({ page }) => {
    await more(page).click();
    await page.getByRole('menuitem', { name: 'Settings' }).click();
    const sheet = page.getByRole('dialog', { name: 'Settings' });

    // Theme: Day / Night / Auto (Auto follows the system setting, live).
    await sheet.getByRole('radio', { name: 'Night' }).click();
    await expect(page.locator('html')).toHaveClass(/fermata-night/);
    await page.emulateMedia({ colorScheme: 'light' });
    await sheet.getByRole('radio', { name: 'Auto' }).click();
    await expect(page.locator('html')).not.toHaveClass(/fermata-night/);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveClass(/fermata-night/);
    await sheet.getByRole('radio', { name: 'Day' }).click();
    await expect(page.locator('html')).not.toHaveClass(/fermata-night/);

    // Data: export and import are here.
    await expect(sheet.getByRole('button', { name: 'Export backup' })).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Import backup' })).toBeVisible();

    // Footer: build date; "works offline" only with an active service worker.
    // The production build's worker claims the page a moment after load
    // (clientsClaim) and the footer follows the controller live: wait for
    // that control explicitly — reading it once raced it (W11-B delta
    // review). The dev server has no worker: never controlled there.
    const footer = sheet.getByTestId('settings-footer');
    await expect(footer).toContainText(/Fermatina · build \d{4}-\d{2}-\d{2}/);
    const manifest = await page.request.get('/manifest.webmanifest');
    const productionBuild = (manifest.headers()['content-type'] ?? '').includes('json');
    if (productionBuild) {
      await page.waitForFunction(() => !!navigator.serviceWorker?.controller, undefined, { timeout: 20_000 });
      await expect(footer).toContainText('works offline');
    } else {
      expect(await page.evaluate(() => !!navigator.serviceWorker?.controller)).toBe(false);
      await expect(footer).not.toContainText('works offline');
    }

    // Language last: the whole UI switches (and the sheet with it).
    await sheet.getByRole('radio', { name: 'Português' }).click();
    await expect(page.getByRole('dialog', { name: 'Definições' })).toBeVisible();
    await expect(page.locator('#tab-explore')).toHaveText('Explorar');
  });

  test('a theme saved as Auto paints before React (dark system → night)', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await seed(page, { themeMode: 'auto' });
    await page.addInitScript(() => {
      (window as unknown as { __nightAt: number | null }).__nightAt = null;
      new MutationObserver(() => {
        const w = window as unknown as { __nightAt: number | null };
        if (w.__nightAt === null && document.documentElement?.classList.contains('fermata-night')) {
          w.__nightAt = document.getElementById('root')?.childElementCount ?? -1;
        }
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    });
    await page.goto('/');
    await expect(page.locator('#root')).not.toBeEmpty();
    const nightAt = await page.evaluate(() => (window as unknown as { __nightAt: number | null }).__nightAt);
    expect(nightAt).not.toBeNull();
    expect(nightAt!).toBeLessThanOrEqual(0);
    await context.close();
  });
});

test('the bar says where you are, on the button itself: at every width, in every language', async ({ page }) => {
  await seed(page, { lastView: 'explore' });
  await page.goto('/?view=explore');
  await page.evaluate(() => document.fonts.ready);
  for (const lang of ['en', 'es']) {
    for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(size);
      for (const place of ['home', 'lessons', 'explore'] as const) {
        await goTo(page, place);
        await expectAt(page, place);
        await page.mouse.move(size.width / 2, size.height - 2);
        // Read until the colours have settled.
        await expect.poll(() => page.locator('.ft-paths').evaluate((nav) => {
          const all = Array.from(nav.querySelectorAll('button'));
          const here = all.filter((b) => b.getAttribute('aria-current') === 'page');
          const box = here[0].getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(here[0]);
          const text = range.getBoundingClientRect();
          const look = (b: Element) => { const c = getComputedStyle(b); return [c.backgroundColor, c.color, c.fontWeight, c.borderColor, c.boxShadow].join(); };
          return { here: here.length, others: all.filter((b) => b !== here[0]).every((b) => look(b) !== look(here[0])), inside: text.left >= box.left - 0.5 && text.right <= box.right + 0.5 };
        }), `${lang} ${size.width} ${place}`).toEqual({ here: 1, others: true, inside: true });
      }
    }
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('music-theory-app')!);
      raw.state.language = 'es';
      localStorage.setItem('music-theory-app', JSON.stringify(raw));
    });
    await page.reload();
  }
});

for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`the skip link is visible ABOVE the top bar when focused (review B1) — ${vp.width} px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: vp, hasTouch: vp.width < 640, isMobile: vp.width < 640 });
    const page = await context.newPage();
    await seed(page, { lastView: 'explore' });
    await page.goto('/');
    await expect(more(page)).toBeVisible();
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    const box = (await skip.boundingBox())!;
    expect(box.width).toBeGreaterThan(20);
    // What a pointer at its centre hits is the link itself — not the top bar.
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href') ?? null, [box.x + box.width / 2, box.y + box.height / 2]);
    expect(hit).toBe('#main-content');
    await context.close();
  });
}

// 2026-11-14: "Fermatina" is two letters longer than "Fermata", and from 640 to 743 px it ran
// under the places in PT / ES. The word is drawn from 744 px only; below, the mark alone (as on
// phones), the name kept for screen readers. Drawn = a real box beside the mark; not drawn = the
// screen-reader-only box (1 px, clipped). Every language, touch and mouse, Explore and Learn.
test('the wordmark is drawn from 744 px only (not at 743): never under the places, always named', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const lang of ['en', 'pt', 'es'] as const) {
    for (const touch of [true, false]) {
      const context = await browser.newContext({ viewport: { width: 743, height: 800 }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const page = await context.newPage();
      await seed(page, { language: lang, lastView: 'explore' });
      await page.goto('/');
      await expect(page.locator('#tab-explore')).toBeVisible();
      for (const width of [639, 640, 743, 744, 768, 1024]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(150);
        const m = await page.evaluate(() => {
          const brand = document.querySelector('.app-brand') as HTMLElement;
          const b = brand.getBoundingClientRect();
          const tabs = document.querySelector('.ft-paths')!.getBoundingClientRect();
          return { width: b.width, right: b.right, tabsLeft: tabs.left, clip: getComputedStyle(brand).clipPath, text: brand.textContent };
        });
        const where = `${lang} ${touch ? 'touch' : 'mouse'} ${width}px`;
        expect(m.text, `${where}: the name is there for screen readers`).toBe('Fermatina');
        if (width >= 744) {
          expect(m.width, `${where}: the word is drawn`).toBeGreaterThan(40);
          expect(m.clip, `${where}: not clipped`).toBe('none');
          expect(m.right, `${where}: the word ends before the tabs begin`).toBeLessThanOrEqual(m.tabsLeft);
        } else {
          expect(m.width, `${where}: the word is not drawn (screen-reader only)`).toBeLessThanOrEqual(1);
        }
      }
      // A short screen (a phone on its side): the mark alone at any width, so the metronome's
      // compact bar keeps its stretch of the top bar; a tall screen of the same width draws the word.
      for (const [width, height, drawn] of [[844, 390, false], [844, 500, false], [844, 501, true], [932, 430, false]] as const) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(150);
        const m = await page.evaluate(() => {
          const brand = document.querySelector('.app-brand') as HTMLElement;
          return { width: brand.getBoundingClientRect().width, text: brand.textContent };
        });
        const where = `${lang} ${touch ? 'touch' : 'mouse'} ${width}×${height}`;
        expect(m.text, `${where}: the name is there for screen readers`).toBe('Fermatina');
        if (drawn) expect(m.width, `${where}: the word is drawn`).toBeGreaterThan(40);
        else expect(m.width, `${where}: the word is not drawn on a short screen`).toBeLessThanOrEqual(1);
      }
      await context.close();
    }
  }
});

test('choice chips: one Tab stop, arrow keys move and select', async ({ page }) => {
  // The octave chips of the theory lessons' piano.
  await seed(page, { lastView: 'learn', instrument: 'piano', baseOctave: 4, ...DRAWN_UP });
  await page.goto('/?view=learn');
  const octaves = page.getByRole('radiogroup', { name: 'Base octave' });
  const c4 = octaves.getByRole('radio', { name: 'C4', exact: true });
  await expect(c4).toHaveAttribute('aria-checked', 'true');
  await expect(c4).toHaveAttribute('tabindex', '0');
  await expect(octaves.getByRole('radio', { name: 'C5', exact: true })).toHaveAttribute('tabindex', '-1');
  await c4.focus();
  await page.keyboard.press('ArrowRight');
  const c5 = octaves.getByRole('radio', { name: 'C5', exact: true });
  await expect(c5).toBeFocused();
  await expect(c5).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Home');
  const radios = octaves.getByRole('radio');
  await expect(radios.first()).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowLeft'); // wraps to the last
  await expect(radios.last()).toHaveAttribute('aria-checked', 'true');
});

test.describe('phone instrument sheet (D-26)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('starts at Peek; Peek / Half / Full by keyboard, the Show button, a tap and a drag; remembered', async ({ page }) => {
    // The guitar: its board and controls are taller than Half, so the sheet
    // has all three stops (the keyboard fits at Half — next test).
    await seed(page, { lastView: 'learn', instrument: 'guitar' });
    await page.goto('/?view=learn');
    const dock = page.getByTestId('instrument-dock');
    const handle = page.getByRole('separator', { name: 'Instrument panel' });
    await expect(dock).toHaveAttribute('data-detent', 'peek');
    await dock.getByRole('button', { name: 'Show' }).click();
    await expect(dock).toHaveAttribute('data-detent', 'half');
    await expect(page.locator('.fretboard-scroll')).toBeVisible();
    await expect(handle).toHaveAttribute('aria-valuemax', '2');

    await handle.focus();
    await page.keyboard.press('Home');
    await expect(dock).toHaveAttribute('data-detent', 'peek');
    await expect(handle).toHaveAttribute('aria-valuetext', 'Peek');
    // Collapsed to its bar: the instrument stays mounted but takes no room and
    // is inert (no Tab stops, hidden from assistive tech).
    const content = dock.locator('.detent-content');
    await expect(content).toHaveAttribute('inert', '');
    await expect(content).toHaveCSS('height', '0px');
    await page.keyboard.press('ArrowUp');
    await expect(dock).toHaveAttribute('data-detent', 'half');
    await page.keyboard.press('End');
    await expect(dock).toHaveAttribute('data-detent', 'full');
    await page.keyboard.press('Enter');
    await expect(dock).toHaveAttribute('data-detent', 'peek');

    // The bar's Show / Hide button.
    await dock.getByRole('button', { name: 'Show' }).click();
    await expect(dock).toHaveAttribute('data-detent', 'half');
    await expect(content).not.toHaveAttribute('inert', '');
    await expect(page.locator('[data-tour="play-note"]')).toBeInViewport();
    await dock.getByRole('button', { name: 'Hide' }).click();
    await expect(dock).toHaveAttribute('data-detent', 'peek');

    // Drag the handle up past the middle → Full.
    const box = (await handle.boundingBox())!;
    const x = box.x + 20;
    const y = box.y + 8;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(x, y - i * 60);
    await page.mouse.up();
    await expect(dock).toHaveAttribute('data-detent', 'full');

    // Remembered across a reload, and while the learner is elsewhere.
    await page.reload();
    await expect(page.getByTestId('instrument-dock')).toHaveAttribute('data-detent', 'full');
    await goTo(page, 'explore');
    await expect(page.getByTestId('instrument-dock')).toHaveCount(0);
    await goTo(page, 'learn');
    await expect(page.getByTestId('instrument-dock')).toHaveAttribute('data-detent', 'full');
  });

  test('never taller than its content: the keyboard leaves no empty band, has no separate Full, and the view stays live', async ({ page }) => {
    // 9 Nov (brief G): at 390×844 the keyboard ended 91 px above the sheet's
    // bottom at Half (407 px at Full). A Full the learner chose for the
    // guitar shows as Half under the keyboard; the guitar keeps its Full.
    await seed(page, { lastView: 'learn', instrument: 'piano', dockDetents: { explore: 'half', learn: 'full' }, dockChosen: { explore: false, learn: true } });
    await page.goto('/?view=learn');
    const dock = page.getByTestId('instrument-dock');
    const handle = page.getByRole('separator', { name: 'Instrument panel' });
    await expect(dock).toHaveAttribute('data-detent', 'half');
    await expect(handle).toHaveAttribute('aria-valuetext', 'Half');
    await expect(handle).toHaveAttribute('aria-valuemax', '1');
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert', '');
    const band = () => dock.evaluate((sheet) => {
      const region = sheet.querySelector('#instrument-region')!.getBoundingClientRect();
      const s = sheet.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(sheet).paddingBottom) || 0;
      return { band: Math.round(s.bottom - pad - region.bottom), scrolls: sheet.querySelector('.detent-content')!.scrollHeight > sheet.querySelector('.detent-content')!.clientHeight + 1 };
    });
    expect(await band()).toEqual({ band: 0, scrolls: false });
    // The view got the room back: the sheet is the bar + the keyboard.
    const viewH = (await page.locator('#main-content').boundingBox())!.height;
    expect(viewH).toBeGreaterThan(844 / 2 + 40);
    // ↑ / End: nothing more to show; a tap folds it; Enter opens it again.
    await handle.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowUp');
    await expect(dock).toHaveAttribute('data-detent', 'half');
    const box = (await handle.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 6);
    await expect(dock).toHaveAttribute('data-detent', 'peek');
    await handle.focus();
    await page.keyboard.press('Enter');
    await expect(dock).toHaveAttribute('data-detent', 'half');
    expect(await band()).toEqual({ band: 0, scrolls: false });
    // The guitar does need Full: three stops, and Full ends with the content.
    await dock.getByRole('radio', { name: 'Guitar' }).click();
    await expect(page.locator('.fretboard-scroll')).toBeVisible();
    await expect(handle).toHaveAttribute('aria-valuemax', '2');
    await handle.focus();
    await page.keyboard.press('End');
    await expect(dock).toHaveAttribute('data-detent', 'full');
    await expect(page.locator('#main-content')).toHaveAttribute('inert', '');
    await expect.poll(band).toEqual({ band: 0, scrolls: false });
    // Back to the keyboard: the saved Full shows as Half again.
    await dock.getByRole('radio', { name: 'Piano' }).click();
    await expect(dock).toHaveAttribute('data-detent', 'half');
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert', '');
  });

  test('a tap on the handle steps up; the sheet keeps the bottom safe area', async ({ page }) => {
    await seed(page, { lastView: 'learn' });
    await page.goto('/?view=learn');
    const dock = page.getByTestId('instrument-dock');
    await expect(dock).toHaveAttribute('data-detent', 'peek');
    const handle = page.getByRole('separator', { name: 'Instrument panel' });
    const box = (await handle.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 6); // the grip strip, clear of the bar's buttons
    await expect(dock).toHaveAttribute('data-detent', 'half');
    const pad = await dock.evaluate((el) => getComputedStyle(el).paddingBottom);
    expect(pad).toMatch(/px$/); // env(safe-area-inset-bottom) resolves (0 px off-notch)
    expect(await dock.evaluate((el) => el.getAttribute('style') ?? '')).toMatch(/height/);
  });
});

test('below 360 px the places keep their room: Search moves into the "⋯" menu; nothing scrolls sideways (PT)', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await seed(page, { language: 'pt', lastView: 'explore' });
  await page.goto('/');
  await expect(page.locator('#tab-explore')).toBeVisible();
  await expect(page.getByRole('button', { name: /Pesquisa rápida/ })).toHaveCount(0);
  // The last place ends before the menu button starts.
  const lastTab = (await page.locator('#tab-explore').boundingBox())!;
  const menuButton = (await page.getByRole('button', { name: 'Mais', exact: true }).boundingBox())!;
  expect(lastTab.x + lastTab.width).toBeLessThanOrEqual(menuButton.x + 0.5);
  expect(await page.evaluate(() => document.scrollingElement!.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'Mais', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Pesquisar' }).click();
  // Quick Search (a lazy chunk) opens as a dialog.
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10_000 });
  await context.close();
});

