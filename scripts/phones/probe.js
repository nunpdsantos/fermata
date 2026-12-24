/* Runs in the phone's own browser, before the app (scripts/phones/look.mjs puts
   it first in the page). It sets the page's saved state, waits for the screen,
   measures it, reports, and goes on to the next. JOB is written by the server. */
/* global JOB */
(() => {
  const errors = [];
  addEventListener('error', (e) => errors.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));
  localStorage.clear();
  sessionStorage.clear();
  for (const [k, v] of Object.entries(JOB.saved)) localStorage.setItem(k, JSON.stringify(v));
  localStorage.setItem('fermata-welcome-v1', 'seen');

  // A finger the script makes up cannot be captured.
  Element.prototype.setPointerCapture = () => {};

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = (s) => [...document.querySelectorAll(s)];
  async function until(find, what) {
    for (let i = 0; i < 200; i++) {
      const found = find();
      if (found) return found;
      await wait(50);
    }
    throw new Error('never came: ' + what);
  }
  const shown = (s) => until(() => document.querySelector(s), s);
  function touch(el) {
    const { left, top, width, height } = el.getBoundingClientRect();
    const at = { bubbles: true, cancelable: true, clientX: left + width / 2, clientY: top + height * 0.8, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0 };
    el.dispatchEvent(new PointerEvent('pointerdown', { ...at, buttons: 1 }));
    el.dispatchEvent(new PointerEvent('pointerup', at));
    el.click();
  }
  const ACTS = {
    async played() {
      for (let i = 1; i <= 15; i++) {
        touch(await shown('.ft-board [data-target]'));
        await until(() => document.querySelector('.ft-tally')?.textContent === `${i} / 15`, `note ${i}`);
      }
    },
    async along() {
      document.querySelector('#tab-explore').click();
      await shown('.ft-front[data-step="along"]');
    },
    async chords() {
      await ACTS.along();
      all('.ft-topics button')[1].click();
      await shown('.ft-front[data-step="chords"]');
    },
  };

  function measure() {
    const wrong = [];
    const scroll = document.querySelector('.ft-scroll');
    const page = document.documentElement;
    const floor = Math.min(scroll?.getBoundingClientRect().bottom ?? innerHeight, visualViewport?.height ?? innerHeight);
    const over = scroll ? scroll.scrollHeight - scroll.clientHeight : 0;
    if (over > 1 && !JOB.scrolls) wrong.push(`${over} px too tall`);
    const wide = Math.max(page.scrollWidth - page.clientWidth, scroll ? scroll.scrollWidth - scroll.clientWidth : 0);
    if (wide > 1) wrong.push(`${wide} px too wide`);
    const ratios = all('.ft-white').map((k) => k.offsetHeight / k.offsetWidth);
    if (ratios.length && Math.max(...ratios) > 6.6) wrong.push(`keys ${Math.max(...ratios).toFixed(1)} times as long as wide`);
    if (ratios.length && Math.min(...ratios) < 2) wrong.push(`keys only ${Math.min(...ratios).toFixed(1)} times as long as wide`);
    for (const d of all('.ft-drum'))
      if (Math.abs(d.offsetWidth - d.offsetHeight) > 2) wrong.push(`the drum is ${d.offsetWidth} by ${d.offsetHeight}`);
    if (!JOB.scrolls)
      for (const el of all('.ft-scroll button, .ft-scroll .ft-piano, .ft-scroll .ft-guitar')) {
        const { bottom, height } = el.getBoundingClientRect();
        if (height && bottom > floor + 1.5) wrong.push(`${el.className || el.textContent.slice(0, 20)} is under the foot`);
      }
    const foot = document.querySelector('.ft-foot, .ft-topics')?.getBoundingClientRect();
    if (foot && foot.bottom > innerHeight + 1) wrong.push('the foot is off the screen');
    for (const el of all('.ft-frame h1, .ft-frame button, .ft-foot button, .app-topbar button'))
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 1 && !el.closest('.ft-score, .ft-board, .ft-drum'))
        wrong.push(`cut off: ${el.textContent.slice(0, 30)}`);
    const board = document.querySelector('.ft-piano, .ft-guitar, .ft-drum');
    return {
      view: [innerWidth, innerHeight, devicePixelRatio],
      text: parseFloat(getComputedStyle(document.querySelector('h1') ?? page).fontSize),
      board: board ? [board.offsetWidth, board.offsetHeight] : null,
      key: ratios.length ? +Math.max(...ratios).toFixed(2) : null,
      over, wrong: [...new Set(wrong)],
    };
  }

  addEventListener('load', async () => {
    let result;
    try {
      await shown(JOB.ready);
      if (JOB.act) await ACTS[JOB.act]();
      await document.fonts.ready;
      await wait(200);
      result = measure();
    } catch (e) {
      result = { wrong: [String(e.message ?? e)] };
    }
    if (errors.length) result.wrong.push(...errors.map((e) => 'error: ' + e));
    // The answer comes once the server has photographed the phone.
    const next = await fetch('/__phones/report', { method: 'POST', body: JSON.stringify({ n: JOB.n, ...result }) });
    const { url } = await next.json();
    if (url) location.replace(url);
  });
})();
