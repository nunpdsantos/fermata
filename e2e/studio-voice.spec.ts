import { test, expect, type Browser, type Page } from '@playwright/test';
import { main, next, on, skill, visit } from './helpers/studioLessons';

/**
 * Singing with the microphone, through the app's own code from the tap to the
 * ball: a voice made in the page sings what the screen asks for. No sound of
 * anybody's is needed, and none is kept.
 */
async function open(browser: Browser, opts = {}) {
  const v = await visit(browser, '/?try=start', opts);
  await v.context.addInitScript(() => {
    const voice = window as unknown as { sing: (midi: number | null) => void; streams: MediaStream[] };
    voice.streams = [];
    let gain: GainNode | undefined;
    let tones: OscillatorNode[] = [];
    let ctx: AudioContext;
    // On the prototype: Safari may make the object anew, and lose what was put on it.
    MediaDevices.prototype.getUserMedia = async () => {
      ctx = new AudioContext();
      const to = ctx.createMediaStreamDestination();
      gain = new GainNode(ctx, { gain: 0 });
      gain.connect(to);
      tones = [1, 2, 3, 4].map((k) => {
        const [o, g] = [new OscillatorNode(ctx), new GainNode(ctx, { gain: 0.5 / k })];
        o.connect(g).connect(gain!);
        o.start();
        return o;
      });
      voice.streams.push(to.stream);
      return to.stream;
    };
    voice.sing = (midi) => {
      gain!.gain.setTargetAtTime(midi === null ? 0 : 0.5, ctx.currentTime, 0.02);
      if (midi !== null) tones.forEach((o, k) => o.frequency.setValueAtTime(440 * 2 ** ((midi - 69) / 12) * (k + 1), ctx.currentTime));
    };
  });
  await v.page.evaluate(() => localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true })));
  await v.page.reload();
  await on(v.page, 'home');
  await skill(v.page, 3);
  return v;
}
const sing = (page: Page, midi: number | null) => page.evaluate((m) => (window as unknown as { sing: (m: number | null) => void }).sing(m), midi);
const NOTE: Record<string, number> = { C: 60, D: 62, E: 64, F: 65, G: 67 };
const title = (page: Page) => page.locator('h1.ft-question');
const lane = (page: Page) => page.locator('.ft-lane');

for (const size of [{}, { w: 844, h: 390 }, { w: 1440, h: 900, how: 'night' }])
  test(`a sung line: the ball goes with the voice, each note waits for it, and the microphone goes off on leaving: ${size.w ?? 390}`, async ({ browser }) => {
    test.setTimeout(60_000);
    const v = await open(browser, size);
    const { page, look } = v;
    await page.locator('.ft-steps button').nth(1).click();
    await next(page).click();
    await on(page, 'back');
    // Off until the learner turns it on, and what it does is said before that.
    await expect(lane(page)).toHaveCount(0);
    await expect(page.locator('.ft-copy')).toContainText('Nothing is recorded');
    await page.getByRole('button', { name: 'Microphone', exact: true }).last().click();
    await expect(lane(page)).toBeVisible({ timeout: 10_000 });
    await look('microphone on');
    await main(page).click();
    await expect(lane(page)).toHaveAttribute('data-live', 'true', { timeout: 10_000 });
    const notes = await page.locator('.ft-score .ft-head').count();
    for (let i = 0; i < notes; i++) {
      const note = NOTE[(await lane(page).locator('span').textContent())!];
      if (!i) {
        // A tone below: it says which way to go.
        await sing(page, note - 2);
        await expect(title(page)).toContainText('Higher', { timeout: 5000 });
        await expect(lane(page)).toHaveAttribute('data-voice', 'off');
        await look('too low');
      }
      // Wherever the voice is comfortable: here an octave below.
      await sing(page, note - 12);
      await expect(page.locator('.ft-score .ft-head:is([data-look="have"], [data-look="right"])')).toHaveCount(i + 1 === notes ? notes : i + 1, { timeout: 5000 });
      await sing(page, null);
      await page.waitForTimeout(250);
    }
    await expect(title(page)).toHaveText('✓You sang it!');
    await expect(lane(page)).toHaveAttribute('data-done', 'true');
    await look('sung');
    await page.locator('#tab-home').click();
    await on(page, 'home');
    await expect.poll(() => page.evaluate(() => (window as unknown as { streams: MediaStream[] }).streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended')))).toBe(true);
    expect(v.errors).toEqual([]);
    await v.context.close();
  });

/** Before the lesson on the staff the line is heard and sung back; after it, read and sung first, and compared. */
for (const reads of [false, true])
  test(`alone, without a microphone, ${reads ? 'from the staff' : 'by ear'}: heard, sung, "Yes", and the last line ends the step`, async ({ browser }) => {
    test.setTimeout(60_000);
    const v = await open(browser);
    const { page } = v;
    if (reads) {
      await page.evaluate(() => localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at: { staff: { step: 0, runs: 1, done: true } } })));
      await page.reload();
      await skill(page, 3);
    }
    await page.locator('.ft-steps button').first().click();
    await next(page).click();
    await next(page).click();
    await on(page, 'read');
    const lines = Number((await page.locator('.ft-overline').textContent())!.split('/')[1]);
    for (let i = 0; i < lines; i++) {
      if (i) await main(page).click();
      await main(page).click();
      if (reads) {
        await expect(title(page)).toHaveText('Now sing it all', { timeout: 10_000 });
        await main(page).click();
      }
      await expect(title(page)).toHaveText('Sing. Was it the same?', { timeout: 10_000 });
      await expect(page.locator('.ft-choices [data-call]').first()).toBeVisible();
      await page.locator('.ft-choices button').first().click();
      await expect(title(page)).toHaveText('✓The same, by your ear!');
    }
    await next(page).click();
    await on(page, 'skill');
    await expect(page.locator('.ft-tally')).toHaveText('1 / 4');
    await v.context.close();
  });
