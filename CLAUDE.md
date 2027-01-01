# CLAUDE.md

Fermatina (fermatina.com) is a free music-learning app played on an on-screen piano or guitar, in English, European Portuguese and Spanish. No accounts, no server of ours; it works offline. React 19, TypeScript, Vite 7, Tailwind 4, Zustand 5. The repository and many internal names still say "fermata".

The app is **Studio** (`src/studio/`), with Drill (called Quiz on screen), search, the tuner and the metronome beside it. Its Learn is its own course (`src/studio/front/`, `lesson/`); the older lessons are "Theory lessons" there. **Classic**, the edition before Studio, was taken out of the code in release 51: the last version that had it is the tag `classic-live`. The guide's older files describe it at length.

**Before any work,** read only the first paragraph under READ THIS FIRST in `~/Documents/Base/Music/fermata-programme/HANDOFF.md` (not in git): what is live, what is in progress, what waits for Nuno. Older paragraphs are history. Before you stop, put a new first paragraph there, under 300 words. Open follow-ups: `notes/followups.md` in the same folder.

## Commands

- `npm run dev`: dev server
- `npx tsc -b --force`: types. Always `--force`: the cache gives false "clean" results
- `npx vitest run`: unit tests; `npm run lint`; `npm run audit:all`: music-theory audits, no serious findings expected
- `npm run build`, then `npm run check:bundle`, `npm run check:sw`, `npm run check:pages`
- `npm run test:e2e` (dev server) and `npm run test:e2e:preview` (built version, production security headers). `npm run test:e2e:safari` is the app's own screens in Safari's engine. `PW_PORT=5391` gives a run its own server

**Before a PR:** types, lint, unit tests, audits, build and the three checks after it, and the browser tests of what you changed: search `e2e/` for the words, addresses and rules you touched. GitHub repeats the checks and runs every browser test on each PR. All must be green before a merge.

## Shipping

- One piece of work = one branch → PR → squash-merge. **Merging publishes to learners:** `main` deploys itself to fermatina.com. Ask Nuno and wait for his yes, unless he has already said to merge this piece of work.
- Direct pushes to `main` are only for small fixes he has asked for. Any pushed branch gets a preview.
- A new entry on top of `release-notes.json`, in three languages, is what tells learners about a release.
- Sound and looks cannot be verified by an agent: pass the checks, then ask Nuno to judge.

## Rules that break something when missed

**Learners' saved work**
- Never rename a storage key, a theme id or `fermata-backup`, even where it says "fermata". An existing save must load unchanged: a new saved field is optional and guarded on load. The backup holds only the stores in `BACKUP_KEYS` (`src/utils/backupHelpers.ts`).
- A score belongs to its question. When `exerciseIdentity.snapshot.test.ts` fails after an edit, read `content-and-translations.md` before running `npm run progress:retire`.
- The default guitar neck has the nut on the right and the thick string on top, which is how Nuno reads it. Do not flip it.

**Words**
- Every text exists in EN, PT and ES. Translations replace the English by position, so an English edit needs both others by hand, then `npm run i18n:rehash -- <pt|es|all> <key-prefix>`.
- Portuguese is Portugal's, "tu"; Spanish is Spain's, "tú"; English is spelt the British way, with American music terms (quarter note, measure).
- People do not read: on a Studio screen the title is the instruction, and right or wrong shows on the thing pressed.

**Music**
- Note names, degrees and signatures come from `src/core/utils/degreeSpelling.ts` (in Studio, `words.ts`), never from counting semitones.
- `src/core/` stays free of React and of the app.
- An instrument, chord or lesson sounds through core audio (`playNote`, `startSustainedNote`), never an engine directly. Only the metronome and the tuner have their own way.

**Code**
- The entry file stays under 500,000 bytes, without `ts-fsrs`: load new screens lazily.
- Use `m` from Framer Motion, not `motion`.
- Toasts render only in `ToastRegion`, over the page: nothing but the learner's own action may move what is on screen.
- Text is never under 12 px; controls are at least 44 px on touch; colours come from the tokens in `src/index.css`.
- Never name a `.ts` file as a `.tsx` one with other capitals: macOS takes them for the same.

## Read when you need it

All in `docs/guide/`, moved out of this file unchanged on 23 December 2026: each describes the app as of the dates in it, and "above" or "see …" may point to another of these files. Where a comment in the code says "CLAUDE.md", look here.

Some are long: read the headings first, then the part you need. If two files disagree, the later date wins. The code shows what the app does now; if it goes against something Nuno decided, tell him instead of following it.

| File | Read it when |
|---|---|
| `studio.md` | you touch `src/studio/`: the course, Explore, songs, how a screen speaks; also how a phone's first touch sounds |
| `content-and-translations.md` | you edit a lesson, a question or any translation, or a score might be retired |
| `commands-and-deploy.md` | a check or CI fails, you need a command's options, or you deploy; also the visit counter |
| `updates-and-offline.md` | you touch the service worker, updates, release notes or what works offline |
| `gotchas.md` | you touch `index.html`, `vercel.json`, VexFlow, Tailwind or Framer Motion: some mistakes there break only the live site |
| `instruments-and-audio.md` | you touch sound, piano, fretboard, guitar shapes, positions or note spelling |
| `design-system.md` | you change Drill's or the theory lessons' look, their instrument dock, or use a shared `ui/` component |
| `learn.md` | you change how a lesson, a check, ear training, rhythm or unlocking works |
| `front-door.md` | you touch the glossary, share links, start links or Dó-Ré-Mi |
| `progressions-capo-tracks.md` | you touch the Progression panel, the capo, the two starting tracks or Drill following lessons; or you add a track lesson |
| `microphone-midi-metronome.md` | you touch the tuner, microphone, MIDI or metronome; it holds the privacy promise |
| `name-and-addresses.md` | you touch the app's name, the old address, or moving progress between them |
| `public-pages.md` | you add a lesson (its page needs an address), or change the pages search engines read, or the icon |
| `test-sheet.md` | you touch /test/, or rename a button its hints mention |
| `audit-fixes.md` | you touch saving or backups ("Saved work with several tabs open, and backups"), Quick Search, Drill's language, lesson tasks, start links, guitar grips or British spelling |
| `second-audit-round.md` | you touch saving ("Saving with several tabs"), Back and Forward, lesson demonstrations or the guitar practice sheet |
| `leftovers-round.md` | you touch Quick Search's keys, how a shared link loads, or small laptop and phone layouts |
| `notation-and-practice.md` | you change the staff, the practice board, the circle of fifths or a chord's detail |
| `product.md` | you need the curriculum, the numbers of lessons, or the degree colours |
| `architecture.md` | you are looking for where something lives |
| `saved-data-and-drill.md` | you change a store's saved shape ("Saved settings") or Drill's scheduling; also open items from November 2026 |
| `history.md` | you wonder why something was built the way it is |

When you learn something the next session needs, write it in the file it belongs to. Add it here only if every session must know it.
