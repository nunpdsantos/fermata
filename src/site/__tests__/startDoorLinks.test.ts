/**
 * How the landing pages (`/en/` `/pt/` `/es/`) lead into the app. Since
 * release 43 the ways in are the course's: the first tune (the app's plain
 * address), "The staff" for someone who plays by ear, the course and the
 * songs. They replace the three doors of 19 November 2026, two of which led
 * to theory pages; the third, "I know some theory", stays under "More to
 * read and use" and opens the app with its door chosen
 * (`?start=theory&lang=<page language>`, state/startLink.ts, audit A19: its
 * plain entrance made the app ask "Where are you starting from?" again).
 *
 * The build's checker allows exactly that one door link, on a landing page,
 * in its language, and requires it there: a planted `?start=new` or
 * `?start=player` (valid in the app, not offered by the pages), an unknown
 * door, a door beside another parameter, a door in another language, a door
 * on another page, or the theory door gone back to the plain entrance all
 * fail it.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import registry from '../../../scripts/pages/slugs.json';
import indexHtml from '../../../index.html?raw';
import { buildSite, appDoorUrl, appUrl, sitePath, START_DOOR_IDS, ORIGIN, type Site } from '../render';
import { checkSite, type SiteFiles } from '../check';
import { appText } from '../content';
import { START_DOORS } from '../../state/startDoors';
import { readStartDoor } from '../../state/startLink';
import { trialIn } from '../../state/bootView';
import type { SlugRegistry } from '../slugs';
import { servedFiles } from './served';

const SLUGS = registry as SlugRegistry;
let site: Site;
beforeAll(() => {
  site = buildSite(SLUGS);
});

/** As the page writes an address in an attribute. */
const amp = (s: string) => s.replace(/&/g, '&amp;');
const doc = (path: string) => new DOMParser().parseFromString(site.pages.find((p) => p.path === path)!.html, 'text/html');

describe('the ways in on the landing pages', () => {
  it('the site and the app name the same three doors', () => {
    expect([...START_DOOR_IDS]).toEqual([...START_DOORS]);
  });

  for (const lang of ['en', 'pt', 'es'] as const) {
    it(`${lang}: the first tune, "The staff", the course, the songs; "I know some theory" opens the app with its door`, () => {
      const d = doc(`/${lang}/`);
      const ways = [...d.querySelectorAll('section[aria-labelledby="begin"] a')].map((a) => a.getAttribute('href')!);
      expect(ways).toEqual([`${ORIGIN}/?try=tune&lang=${lang}`, `${ORIGIN}/?try=staff&lang=${lang}`, `${ORIGIN}/?try=level&lang=${lang}`, sitePath.songs(lang)]);
      // The app reads that address back as the lesson it names.
      expect(trialIn(new URL(ways[1]).search)).toBe('staff');
      const more = [...d.querySelectorAll('section[aria-labelledby="more"] a')];
      const theory = more.find((a) => a.querySelector('.lt')?.textContent === appText(lang, 'start.door.theory.title'))!;
      expect(theory.getAttribute('href')).toBe(appDoorUrl(lang, 'theory'));
      expect(readStartDoor(new URL(theory.getAttribute('href')!).search)).toBe('theory');
      // The course before the theory library, everywhere it leads.
      const hrefs = [...d.querySelectorAll('main a')].map((a) => a.getAttribute('href'));
      expect(hrefs.indexOf(sitePath.course(lang))).toBeLessThan(hrefs.indexOf(sitePath.index(lang)));
      // Both buttons say "Play your first tune", and that is what opens, for whoever comes back too.
      expect([...d.querySelectorAll('a.button')].map((a) => a.getAttribute('href'))).toEqual([ways[0], ways[0]]);
    });
  }

  it('no other page links into the app with a door, and no page offers "new" or "player" as a door', () => {
    for (const p of site.pages) {
      const doors = [...p.html.matchAll(/\?start=([a-z]+)/g)].map((m) => m[1]);
      expect(doors, p.path).toEqual(/^\/(en|pt|es)\/$/.test(p.path) ? ['theory'] : []);
    }
  });

  it('the build\'s checker passes the real output, requires the theory door, and refuses every other door link', () => {
    const files = (edit: (pages: Map<string, string>) => void = () => {}): SiteFiles => {
      const pages = new Map(site.pages.map((p) => [p.path, p.html]));
      edit(pages);
      return { pages, sitemap: site.sitemap, home: indexHtml, files: new Set(servedFiles()) };
    };
    const problems = (f: SiteFiles) => checkSite(f, { lessons: 136, slugs: SLUGS }).problems;
    expect(problems(files())).toEqual([]);
    const planted = (path: string, from: string, to: string) => problems(files((pages) => {
      const html = pages.get(path)!;
      expect(html.includes(from), `${from} on ${path}`).toBe(true);
      pages.set(path, html.replace(from, to));
    }));
    const theoryDoor = amp(appDoorUrl('pt', 'theory'));
    // The two doors the pages do not offer.
    expect(planted('/pt/', `href="${sitePath.course('pt')}"`, `href="${amp(appDoorUrl('pt', 'new'))}"`)).toContain(`/pt/: app link ${ORIGIN}/?start=new&lang=pt`);
    expect(planted('/pt/', `href="${sitePath.songs('pt')}"`, `href="${amp(appDoorUrl('pt', 'player'))}"`)).toContain(`/pt/: app link ${ORIGIN}/?start=player&lang=pt`);
    // An unknown door, a door beside another parameter, a door in another language.
    expect(planted('/pt/', theoryDoor, `${ORIGIN}/?start=expert&amp;lang=pt`)).toContain(`/pt/: app link ${ORIGIN}/?start=expert&lang=pt`);
    expect(planted('/pt/', theoryDoor, `${ORIGIN}/?start=theory&amp;view=drill&amp;lang=pt`)).toContain(`/pt/: app link ${ORIGIN}/?start=theory&view=drill&lang=pt`);
    expect(planted('/pt/', theoryDoor, amp(appDoorUrl('en', 'theory')))).toContain(`/pt/: app link ${ORIGIN}/?start=theory&lang=en`);
    // The theory door gone back to the plain entrance (A19 again).
    expect(planted('/pt/', theoryDoor, amp(appUrl('pt')))).toContain(`/pt/: no "I know some theory" door with its door chosen (${ORIGIN}/?start=theory&lang=pt): the app would ask again`);
    // A door on a page that is not an entrance.
    expect(planted('/pt/licoes/', `href="${amp(appUrl('pt'))}"`, `href="${theoryDoor}"`)).toContain(`/pt/licoes/: app link ${ORIGIN}/?start=theory&lang=pt`);
  }, 60_000); // the whole-output checker, eight times over all the pages
});
