/*
 * Fermatina service-worker add-on (2026-12-26), imported by the generated
 * sw.js (vite.config.ts workbox.importScripts). Not a page script.
 *
 * In the seconds in which a new version replaces the old one, the server can
 * answer 404 for a file that is there a moment later, and a browser may keep
 * that answer. Workbox fetches the hashed files with the browser's cache
 * allowed, so one kept 404 made every later install fail: the learner stayed
 * on the old version. A file of the app that is "not found" is therefore
 * asked for once more, past the browser's cache, which also puts the kept
 * answer right. The rest of the cure: the second inline script of index.html,
 * and docs/guide/gotchas.md, "The seconds of a switch-over".
 */
const ask = self.fetch.bind(self);
self.fetch = async (input, init) => {
  const answer = await ask(input, init);
  const { origin, pathname, href } = new URL(input instanceof Request ? input.url : input, self.location.href);
  if (answer.status !== 404 || origin !== self.location.origin || !pathname.startsWith('/assets/')) return answer;
  return ask(href, { cache: 'reload', credentials: 'same-origin' });
};
