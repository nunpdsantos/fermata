/**
 * Visit counting (2026-12-06, the owner's go of that day): Vercel Web
 * Analytics, switched on for the project, serves this script on the
 * deployment itself; it is no file of the build. The home (index.html) and
 * every search page (src/site/render.ts) carry exactly this tag: external and
 * same-origin, so the CSP's `script-src 'self'` allows it and no inline hash
 * changes; deferred, so it never holds up the page. The pages still read
 * whole without JavaScript. src/site/check.ts requires it once on each page
 * and on the home, and allows no other script of the kind; the not-found
 * page and the test sheet have none. The dev server and `vite preview` answer
 * its address with an empty script (vite.config.ts `vercelInsightsStandIn`).
 *
 * Pure, with no import, so vite.config.ts can read it.
 */
export const ANALYTICS_SRC = '/_vercel/insights/script.js';
export const ANALYTICS_SCRIPT = `<script defer src="${ANALYTICS_SRC}"></script>`;
