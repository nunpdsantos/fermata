import { test, expect, type Browser } from '@playwright/test';
import { WELCOME_KEY, WELCOME_SEEN } from './helpers/welcome';

/**
 * A phone lets a page make sound only once a finger is lifted: a press alone
 * is no permission (the HTML standard's "activation triggering input event").
 * The first note anybody touches must be heard all the same, in the lessons,
 * on the opening page and in the theory lessons (`core/services/wakeAudio.ts`).
 */
test.use({ launchOptions: { args: ['--autoplay-policy=document-user-activation-required'] } });

// A newcomer still ('pending'), with the guitar chosen.
const guitar = [
  { name: 'music-theory-app', value: '{"state":{"instrument":"guitar"},"version":6}' },
  { name: WELCOME_KEY, value: 'pending' },
];
// The theory lessons' piano drawn up, as a learner leaves it.
const theory = [
  { name: 'music-theory-app', value: '{"state":{"instrument":"piano","lastView":"learn","dockDetents":{"explore":"half","learn":"half"},"dockChosen":{"explore":false,"learn":true}},"version":6}' },
  { name: WELCOME_KEY, value: WELCOME_SEEN },
];
const FIRST: readonly [name: string, url: string, spot: string, saved?: typeof guitar][] = [
  ['the green key of the first tune', '/', '.ft-board [data-target]'],
  ['the drum', '/?try=beat', '.ft-drum'],
  ['a key of a lesson', '/?try=staff', '.ft-board [data-midi="60"]'],
  ['a chord pad', '/?try=change', '.ft-pads button'],
  ['another key of the opening page', '/', '.ft-board [data-midi="60"]'],
  ['a fret of the opening page', '/', '.ft-board .ft-fret', guitar],
  ['a key of Explore', '/?chord=C', '.ft-board [data-midi="60"]'],
  ['a fret of Explore', '/?chord=C&inst=guitar', '.ft-board .ft-fret'],
  ['a key of a theory lesson', '/?lesson=l1u1m1', '[data-piano-key][data-midi="60"]', theory],
];
const phone = (browser: Browser, baseURL: string, saved: typeof guitar = []) =>
  browser.newContext({
    storageState: { cookies: [], origins: [{ origin: new URL(baseURL).origin, localStorage: saved }] },
    locale: 'en-GB',
    viewport: { width: 390, height: 664 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  });

// A real touch is sent through Chromium's own tools.
test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium only');
for (const [name, url, spot, saved] of FIRST)
  test(`the first touch of all is heard: ${name}`, async ({ browser, baseURL }) => {
    // Where it stands is measured on another page: asking a page anything counts as a gesture in it.
    const other = await phone(browser, baseURL!, saved);
    const ruler = await other.newPage();
    await ruler.goto(url);
    const box = (await ruler.locator(spot).first().boundingBox())!;
    const at = { x: box.x + box.width / 2, y: box.y + box.height * 0.75 };
    await other.close();

    const context = await phone(browser, baseURL!, saved);
    await context.addInitScript(() => {
      addEventListener('pointerdown', () => console.log('~down'), true);
      addEventListener('load', () => setTimeout(() => console.log('~ready'), 1500));
      for (const { prototype } of [AudioBufferSourceNode, OscillatorNode]) {
        const start = prototype.start;
        prototype.start = function (this: AudioScheduledSourceNode, ...when: [number?]) {
          console.log('~sound, ' + this.context.state);
          return start.apply(this, when as []);
        };
      }
    });
    const page = await context.newPage();
    const heard: string[] = [];
    page.on('console', (m) => m.text().startsWith('~') && heard.push(m.text()));
    await page.goto(url);
    await expect.poll(() => heard).toContain('~ready');
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
    await expect.poll(() => heard).toContain('~down');
    await page.waitForTimeout(150);
    // The browser does keep the rule this test is about.
    expect(heard).not.toContain('~sound, running');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => heard).toContain('~sound, running');
    await context.close();
  });
