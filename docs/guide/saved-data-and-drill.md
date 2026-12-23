# Saved settings, Drill's scheduling and open items, November 2026

## Current State

**Session start — read the hand-off first.** Before any work, read the READ THIS FIRST block at the top of `../fermata-programme/HANDOFF.md` (the owner's local programme folder, beside this repo, not in git): the current state, what is left for the owner to judge, and the open follow-ups (`../fermata-programme/notes/followups.md`). The durable record is the vault note `~/Obsidian/Experiments/Music Theory App.md` (§ Status). As of 2026-11-09: main `6c21b07` live (release 8 + #57), nothing in progress. 2026-11-10: wave 1 (start screen, tour, plain words + Simple view, guitar neck setting, share links + Dó-Ré-Mi; release 9) merged and wired on `integration/2026-11-10-wave1`; since live on `main` (43f3c9d, #58). 2026-11-10/11: wave 2 (the Progression panel and its engine, the capo, the two starting tracks, Drill following the lessons; release 10) merged and wired on `integration/2026-11-10-wave2` from `wave2/base` (main + three contract files), since live on `main` (805bf0a, #59). 2026-11-11: wave 3 (the microphone tuner and answering by playing, MIDI keyboards, the metronome; release 11) merged and wired on `integration/2026-11-11-wave3` from `wave3/base` (main + the contract file), awaiting its review and the owner's look; not on `main`.

The app is a lean, single-user personal tool — no accounts, no cloud sync, no
gamification. Curriculum, exercises, spaced repetition, trilingual content, offline
PWA, sampled piano, instrument-aware playback, and (WS9, branch `ws9-drill-mode`)
the phone-first Drill view are joined by W4b's Learn experience, W9b's update
robustness and W11-B's Explore workbench. Merge validation (2026-11-03): 8,408
tests / 250 files; Playwright 156 on the build and 133 + 23 skipped on the dev server, all passing.

WS9 details worth knowing: drill bank generated from core (`drillBank/` directory
module, ~1,321 items, token/params contract-tested against the i18n templates);
`drillScheduler` wraps ts-fsrs (request_retention 0.9, Easy never granted);
`drillSession` composes due→learning→new→confidence with seeded shuffles; persist
key `fermata-drill-v1` v3 (W7: v1 "by heart" tiers re-judged on load, never
promoted; W9b: `activeSession.feedback` / `.log` and `sprint` for exact resume after a reload or leaving the app (a visible crash resumes the Sprint from its last save, up to 5 seconds earlier) —
`fixtures/drill-v2-store.json` is a real v2 save) with per-entry shape guards (one bad record drops only itself); PT/ES
Drill text is translated at render time by `components/drill/drillText.ts` (the
bank keeps English strings as grading values); main store persist bumped
v6 (`lastView` restore + `?view=` boot param + PWA "Start Drill" shortcut).

**Saved settings (`music-theory-app`, `state/store.ts`) stay at persist v6.** Wave 1 (2026-11-10) added six OPTIONAL fields, each written only when it says something (absent = the app as it was), each guarded in `sanitizePersistedAppState` (load and the backup check) and carried in the backup file: `learnerProfile` ('new' | 'player' | 'theory'; absent = never asked = theory), `startHint` ('new' | 'player', only while owed), `exploreDetail` ('simple' | 'full', once chosen), `neckNutSide` / `neckTopString` (only when not the legacy right / low — a save without them IS the legacy view, which is also the no-save default since 2026-11-14), `showSolfege` (only when true; turned on by a start-screen door in PT / ES). A save from before wave 1 loads with every field unchanged and is written back without any of them (`wave1Fields.test.ts`; each branch's own frozen-save test too). Wave 2 added `progression` and `capoFret` the same way (and `settings.followLessons` to the drill store, v3); `wave2Fields.test.ts` proves all of them together. Wave 3 added `midiKeyboard` and `metronome` the same way (`wave3Fields.test.ts`, with every earlier field). A new optional field follows the same rule: partialize it conditionally (never as `key: undefined` — `learnerProfile.test.ts` compares partialize's keys with a frozen save), guard it, no version bump. Since 19 November 2026 every save is merged between tabs (`state/tabSafe.ts`, see "The audit fixes"): a new optional RECORD written only when it differs from its defaults also gets an `onEmpty(<its defaults>, 'fields')` entry in `SETTINGS_FIELDS` (`state/store.ts`), as `metronome` and `progression` have — without it a tab's default values in that record overwrite another tab's (found by the second review of the saved-work branch).

**Open items, in rough priority:**
- Drill in PT / ES: resolved 19 November 2026 (audit A12; the owner reversed decision
  D-17 for interval and seventh-chord names) — the explanation clauses are keyed tokens
  translated per language, and interval and seventh-chord names are translated as the
  lessons and the quality chips write them (see "The audit fixes"). Still open: the
  lessons name maj7 / m7 / dim7 differently from the chips, the ES lessons mix
  tritono / trítono, and a native reader should confirm "C sétima da dominante" after
  a root; the ES degree and cadence questions still read "¿es qué grado?" /
  "¿es qué cadencia?" (`es.json`), word order a native reader should judge.
- The L6/L7 "Learn about this" gap: scales/modes/intervals have no deep link (only
  chords do, via qualityToModule).
- Welcome banner in LevelsOverview is unreachable (fresh users always get the Continue
  card — since W9-19 even offline, built from the static module index) — harmless;
  remove or repurpose someday.

