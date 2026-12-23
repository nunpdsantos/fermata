# What the app is

## Product Overview

Interactive music theory education platform that teaches through instrument-first pedagogy — theory emerges from playing, not the other way around. Users interact with a virtual piano or guitar fretboard that's always visible at the bottom of the screen (hidden in Drill, which owns its vertical space), with three main views above it:

- **Explore** — the WORKBENCH (W11-B, D-25): key and scale pickers with a one-line summary, the staff and scale degrees merged into one strip, the chords in key (detail opening in place), the circle of fifths as navigator beside the work on a laptop, all above the instrument; one note in focus is lit everywhere at once. See "Explore workbench" below.
- **Learn** — structured 9-level curriculum (beginner → advanced) with 118 required modules plus 3 optional guitar-notation modules and two starting tracks outside the levels' path (15 lessons, wave 2), 1,016 exercises (485 authored + 531 generated), spaced repetition review. Progress is tracked per-module. A lesson is read section by section (a rail; a picker on phones), its Try This runs in place, and its check runs as a focused, hint-first check ending on a result screen (W4b, see "Learn experience" below). Drill's ~1,321-item bank is a separate product surface — never add it to the curriculum exercise count.
- **Drill** (WS9) — phone-first spaced-retrieval micro-sessions over ~1,321 fundamentals facts (key signatures, circle of fifths, scales, degrees, intervals, triad/seventh spelling both directions, Roman numerals, cadences/function). Per-fact FSRS scheduling (`ts-fsrs`), "by heart" mastery = right on the FIRST answer of each session for 3+ sessions in a row over 2+ calendar days and 18 h+ from first to last, median <3s (decision D-15; one first-answer miss demotes), new facts introduced round-robin across topics, an item and its reverse never back to back (sibling groups, `drillBank/siblings.ts`), enharmonic near-miss feedback, mastery map, optional 60s sprint. The item bank is GENERATED from `src/core/` at runtime (`src/core/utils/drillBank/`) — no authored drill content. State lives in its own persisted store `fermata-drill-v1` (`src/state/drillStore.ts`, persist v3 since W9b: a reload resumes a session ON the question on screen, verdict included, with its summary tally; a Sprint resumes with the same questions, score and time left after a reload or leaving the app, but a crash while visible resumes from the last save, up to 5 seconds earlier); deliberately NO coupling to curriculum/module progress, no XP/streaks/badges (spec: docs/superpowers/specs/2026-06-10-fermata-drill-mode-design.md). ts-fsrs must stay out of the entry chunk (ErrorBoundary uses a dynamic import + inlined key literal for its reset path).

### Curriculum (9 Levels, 118 Required + 3 Optional Modules, + 2 Starting Tracks of 5 and 10 Lessons)

| Level | Title | Modules | Topics |
|-------|-------|---------|--------|
| L1 | Foundations of Music Literacy | 10 + 3 optional (+ the two tracks, units u34 / u35, not part of the level) | Staff notation, pitch, rhythm/meter, major scale, basic intervals, major triads |
| L2 | Expanding Fundamentals | 12 | All key signatures, scale degrees, minor scales, compound meter, syncopation, all triad types, inversions, diatonic harmony |
| L3 | Harmony Foundations | 13 | Seventh chords, voice leading, cadences, phrase structure, non-chord tones |
| L4 | Diatonic Mastery | 15 | Advanced non-chord tones, dominant seventh, harmonic function, sequences, counterpoint |
| L5 | Chromaticism & Modulation | 14 | Secondary dominants, tonicization, modulation, mode mixture, musical form |
| L6 | Chromatic Harmony | 12 | Neapolitan chord, augmented sixths, enharmonic modulation, advanced counterpoint |
| L7 | Jazz, Pop & Modal Harmony | 16 | Jazz chord symbols, ii-V-I, modal harmony, pop analysis, scale/chord taxonomy |
| L8 | Analysis, Counterpoint & Post-Tonal | 11 | Fugue analysis, large form, orchestration, set theory, 20th-century techniques |
| L9 | Ear Training & Aural Skills | 15 | Interval recognition, chord ID, melodic dictation, sight singing (parallel track, all levels) |

### Color System

Scale degree function is encoded in color throughout the app:
- Tonic (1) = blue, Supertonic (2) = violet, Mediant (3) = pink
- Subdominant (4) = emerald, Dominant (5) = amber, Submediant (6) = orange, Leading tone (7) = red
- Degree hues are FILLS with dark ink on them (`--on-degree`, 5.8–9.6:1) — never a hue as text on cream (1.3–2.4:1). Coloured text uses the ink tokens `--deg-ink-1…7` (800 shades by day, 400 at night; `DEGREE_INKS` / `inkFor()` in `design/tokens/colors.ts`).

