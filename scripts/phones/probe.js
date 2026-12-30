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
  // The same address opened again in a tab keeps that tab's entry, and the app goes back to the view in it. It happened
  // where Safari had stalled and was sent the page once more, in a second tab: the next visitor found the first one's.
  history.replaceState(null, '');
  // Somebody who has been here before, unless the screen is a newcomer's.
  localStorage.setItem('fermata-welcome-v1', 'seen');
  for (const [k, v] of Object.entries(JOB.saved)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));

  // A finger the script makes up cannot be captured.
  Element.prototype.setPointerCapture = () => {};

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = (s) => [...document.querySelectorAll(s)];
  async function until(find, what) {
    // Twenty seconds: a phone only just switched on once took more than ten to show home.
    for (let i = 0; i < 400; i++) {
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
  /** Opens "⋯" and picks what it offers under these words. */
  async function menu(words) {
    (await shown('[data-testid="app-menu"] > button')).click();
    const item = await until(() => all('[role="menuitem"]').find((el) => el.textContent.trim() === words), words);
    item.click();
  }
  const ACTS = {
    async instrument() {
      document.querySelector('.ft-voice').click();
      await shown('[role="dialog"]');
    },
    async search() {
      // The smallest phones have it in the menu.
      const button = document.querySelector('.app-topbar button[aria-label*="earch"]');
      if (button) button.click();
      else await menu('Search');
      await shown('[role="dialog"]');
    },
    async settings() {
      await menu('Settings');
      await shown('[role="dialog"]');
    },
    async lessons() {
      await menu('Theory lessons');
      await shown('#learn-panel button, #learn-panel a');
    },
    async practise() {
      await menu('Quiz');
      await shown('#drill-panel button');
    },
    async played() {
      for (let i = 1; i <= 15; i++) {
        touch(await shown('.ft-board [data-target]'));
        await until(() => document.querySelector('.ft-tally')?.textContent === `${i} / 15`, `note ${i}`);
      }
    },
    async players() {
      document.querySelector('.ft-foot button').click();
      await shown('.ft-ways button');
    },
    /** Find my level: the first line to read, and what it says when that was too hard. */
    async line() {
      await ACTS.players();
      document.querySelector('.ft-ways button').click();
      await shown('.ft-front[data-screen="line.1"] .ft-board');
    },
    async level() {
      await ACTS.line();
      document.querySelector('.ft-foot [data-skip]').click();
      await shown('.ft-front[data-screen="level"] .ft-go');
    },
    async grade(n) {
      const button = all('.ft-grades button')[n - 1];
      button.click();
      await until(() => button.getAttribute('aria-pressed') === 'true', `grade ${n}`);
    },
    /** From home to the map of the course, in the grade they are in or the one asked for. */
    async course() {
      document.querySelector('.ft-more button').click();
      await shown('.ft-front[data-step="path"]');
      if (JOB.at) await ACTS.grade(JOB.at[0]);
    },
    /** The steps of a skill; and one of its steps, at one of its screens. */
    async drills() {
      all('.ft-more button')[1].click();
      await shown('.ft-front[data-step="drills"]');
    },
    async skill() {
      await ACTS.drills();
      all('.ft-line')[JOB.at[0] - 1].click();
      await shown('.ft-front[data-step="skill"]');
    },
    async practice() {
      const [, grade, step, last] = JOB.at;
      await ACTS.skill();
      await ACTS.grade(grade);
      all('.ft-steps button')[step].click();
      await shown('.ft-dots');
      for (let n = 0; typeof last === 'number' ? n < last : document.querySelector('.ft-lesson').dataset.step !== last; n++) {
        const was = document.querySelector('.ft-lesson').dataset.step;
        all('.ft-foot button').at(-1).click();
        await until(() => document.querySelector('.ft-lesson').dataset.step !== was, `the screen after ${was}`);
        if (!document.querySelector('.ft-dots')) throw new Error(`no screen called ${last}`);
      }
    },
    /** The last lesson of all is picked at the foot of the map: its name and its button stay in sight. */
    async later() {
      await ACTS.course();
      const last = all('.ft-climb button').at(-1);
      last.scrollIntoView({ block: 'center' });
      await wait(100);
      last.click();
      await until(() => last.getAttribute('aria-pressed') === 'true', 'the last lesson');
      const go = document.querySelector('.ft-go').getBoundingClientRect();
      const room = document.querySelector('.ft-scroll').getBoundingClientRect();
      if (go.top < room.top || go.bottom > room.bottom) throw new Error('the button is out of sight at the foot of the map');
      document.querySelector('.ft-scroll').scrollTop = 0;
    },
    async names() {
      document.querySelector('.ft-tonames').click();
      const here = await shown('.ft-names [data-here]');
      const { top, bottom } = here.getBoundingClientRect();
      if (top < document.querySelector('.ft-controls').getBoundingClientRect().bottom || bottom > document.querySelector('.ft-foot').getBoundingClientRect().top)
        throw new Error('the lesson they are at is out of sight in the list');
    },
    async songs() {
      all('.ft-more button')[2].click();
      await shown('.ft-front[data-step="songs"]');
    },
    /** A piece for two hands, at one of its screens: right, left, both, with the beat. */
    async piece() {
      const [grade, n, step, many] = JOB.at;
      await ACTS.songs();
      await ACTS.grade(grade);
      const pieces = all('.ft-shelf section')[0].querySelectorAll('button');
      if (pieces.length !== many) throw new Error(`${pieces.length} pieces for two hands in grade ${grade}, not ${many}: look.mjs has to know`);
      pieces[n].click();
      await shown('.ft-way');
      for (let i = 0; i < step; i++) {
        const was = document.querySelector('.ft-lesson').dataset.step;
        all('.ft-way button').at(-1).click();
        await until(() => document.querySelector('.ft-lesson').dataset.step !== was, `the screen after ${was}`);
      }
    },
    async explore() {
      document.querySelector('#tab-explore').click();
      await shown('.ft-front[data-step="explore"]');
    },
    async along() {
      await ACTS.explore();
      all('.ft-doors button')[0].click();
      await shown('.ft-front[data-step="along"]');
    },
    async chords() {
      await ACTS.explore();
      all('.ft-doors button')[1].click();
      await shown('.ft-front[data-step="chords"]');
    },
    async why() {
      await ACTS.along();
      all('.ft-context .ft-link').at(-1).click();
      await shown('.ft-explain');
    },
  };

  async function look() {
    // The browser's own bars may still be moving: only what is still so after six
    // seconds counts, and how long it took is written down.
    let was;
    for (let i = 0; ; i++) {
      const seen = measure();
      if (!seen.wrong.length || i === 12) return was && !seen.wrong.length ? { ...seen, settled: `${was} for ${i / 2} s` } : seen;
      was ??= seen.wrong.join('; ');
      await wait(500);
    }
  }
  function measure() {
    const wrong = [];
    const scroll = document.querySelector('.ft-scroll');
    const page = document.documentElement;
    const panel = document.querySelector('[role="tabpanel"]');
    if (panel && getComputedStyle(panel).opacity !== '1') wrong.push('the page has not faded in: nothing is to be seen');
    const floor = Math.min(scroll?.getBoundingClientRect().bottom ?? innerHeight, visualViewport?.height ?? innerHeight);
    const over = scroll ? scroll.scrollHeight - scroll.clientHeight : 0;
    if (over > 1 && !JOB.scrolls) wrong.push(`${over} px too tall`);
    const wide = Math.max(page.scrollWidth - page.clientWidth, scroll ? scroll.scrollWidth - scroll.clientWidth : 0);
    if (wide > 1) wrong.push(`${wide} px too wide`);
    const ratios = all('.ft-white').map((k) => k.offsetHeight / k.offsetWidth);
    if (ratios.length && Math.max(...ratios) > 6.6) wrong.push(`keys ${Math.max(...ratios).toFixed(1)} times as long as wide`);
    // Sideways, Explore's staff and board share some 230 px: shorter keys are the price of seeing both. So under two staves, more so with a keyboard for each hand: wide keys, if short.
    const least = document.querySelector('.ft-keys[data-two]') ? 1.2 : document.querySelector('.ft-keys') || (innerHeight < 420 && JOB.scrolls) ? 1.6 : 2;
    if (ratios.length && Math.min(...ratios) < least) wrong.push(`keys only ${Math.min(...ratios).toFixed(1)} times as long as wide`);
    for (const d of all('.ft-drum'))
      if (Math.abs(d.offsetWidth - d.offsetHeight) > 2) wrong.push(`the drum is ${d.offsetWidth} by ${d.offsetHeight}`);
    if (!JOB.scrolls)
      for (const el of all('.ft-scroll button, .ft-scroll .ft-piano, .ft-scroll .ft-guitar')) {
        const { bottom, height } = el.getBoundingClientRect();
        if (height && bottom > floor + 1.5) wrong.push(`${el.className || el.textContent.slice(0, 20)} is under the foot`);
      }
    const foot = document.querySelector('.ft-foot, .ft-topics')?.getBoundingClientRect();
    if (foot && foot.bottom > innerHeight + 1) wrong.push(`the foot is off the screen: it ends at ${Math.round(foot.bottom)}, the page at ${innerHeight}, what is seen of it at ${Math.round(visualViewport.height)}`);
    // Nothing to press may stand past the side of the screen, unless its row slides.
    for (const el of all('button, a[href], select, input')) {
      const { left, right, width, height } = el.getBoundingClientRect();
      if (!width || !height || (left > -2 && right < innerWidth + 2) || getComputedStyle(el).visibility === 'hidden') continue;
      let row = el.parentElement;
      while (row && row.scrollWidth <= row.clientWidth + 1) row = row.parentElement;
      if (!row || row === page || row === document.body) wrong.push(`past the side: ${(el.ariaLabel || el.textContent).trim().slice(0, 30)}`);
    }
    // A drawing that has shrunk to nothing is a fault nobody would report.
    for (const el of all('.ft-fifths, .ft-score, .ft-duo, .ft-chart')) {
      const { width, height } = el.getBoundingClientRect();
      if (Math.min(width, height) < (el.matches('.ft-fifths') ? 140 : 36)) wrong.push(`${el.getAttribute('class')} is only ${Math.round(width)} by ${Math.round(height)}`);
    }
    // Two keyboards, the page and the buttons: none over another.
    const parts = all('.ft-keys .ft-piano, .ft-keys .ft-guitar, .ft-page .ft-paper, .ft-page .ft-actions, .ft-page .ft-choices')
      .map((el) => [el.getAttribute('class'), el.getBoundingClientRect()])
      .filter(([, r]) => r.height);
    parts.forEach(([a, r], i) =>
      parts.slice(i + 1).forEach(([b, q]) => {
        const high = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        if (high > 1.5 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1.5) wrong.push(`${a} and ${b} lie ${Math.round(high)} px over each other`);
      }),
    );
    // The dots at the foot stand clear of the buttons beside them.
    const dots = all('.ft-dots i').map((i) => i.getBoundingClientRect());
    if (dots.length)
      for (const el of all('.ft-foot button')) {
        const text = document.createRange();
        text.selectNodeContents(el);
        const { left, right } = text.getBoundingClientRect();
        if (right > dots[0].left - 3 && left < dots.at(-1).right + 3) wrong.push(`the dots touch "${el.textContent}"`);
      }
    const instrument = document.querySelector('.ft-piano, .ft-guitar')?.getBoundingClientRect();
    if (JOB.instrument && instrument && instrument.bottom > floor + 1.5) wrong.push(`${Math.round(instrument.bottom - floor)} px of the instrument is under the foot`);
    for (const el of all('h1, .ft-frame button, .ft-foot button, .app-topbar button, [role="dialog"] button'))
      if (el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1 && !el.closest('.ft-score, .ft-board, .ft-drum'))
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
      result = await look();
    } catch (e) {
      result = { wrong: [String(e.message ?? e)] };
    }
    // A simulated phone draws well after the page is ready: the camera waits for it.
    if (JOB.photo || result.wrong.length) await wait(1500);
    if (errors.length) result.wrong.push(...errors.map((e) => 'error: ' + e));
    // The answer comes once the server has photographed the phone.
    const next = await fetch('/__phones/report', { method: 'POST', body: JSON.stringify({ n: JOB.n, ...result }) });
    const { url } = await next.json();
    if (url) location.replace(url);
  });
})();
