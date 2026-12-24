# Where things are

### Architecture

```
src/
  core/              ~40 files, framework-agnostic music theory engine (types, constants, utils)
  design/tokens/     Color system (degree colors, surface colors) + motion tokens
  state/store.ts     Single Zustand store (music, instrument, audio, navigation, preferences)
  state/storeTypes.ts Type definitions for store slices (avoids circular imports)
  state/slices/      Slice creators (musicSlice, instrumentSlice, audioSlice, navigationSlice, preferencesSlice)
  state/progressStore.ts  Zustand curriculum progress (persisted)
  state/toastStore.ts  Standalone toast queue (Zustand, not in main store)
  state/drillWork.ts Drill's work-in-progress source for silent updates (W9b; live getter from the lazy store, persisted fallback before load, no drill-store import)
  release/           releaseNotes.ts: parses release-notes.json (repo root) for the build's version.json + __APP_RELEASE__ (W9b)
  state/dock.ts      Instrument-dock detents (Peek / Half / Full) per view + shape guard; state/dockContextStore.ts = what the instrument shows (dock bar line)
  state/focusNoteStore.ts  The linked focus note (W11-B): hover / keyboard / pinned slots, where the instrument lights it
  state/guitarShapeStore.ts  The chord grip shared by dock and full neck (W11-B; session-only, never persisted)
  state/tabSafe.ts   The storage every persisted store writes through (2026-11-19, audit A1): byte for byte alone; tabMerge.ts (the merging write and its rule, in the entry) when another tab wrote; tabSync.ts (following other tabs, lazy, loaded by tabFollow.ts)
  state/startLink.ts A start-screen door taken by a link (`?start=`) and a `?view=` carried through the start screen (lazy; `startGate.ts` `startLinkPending` decides; 2026-11-19)
  state/metronomeRequest.ts  Quick Search's way to open the metronome as the "⋯" menu does (2026-11-19)
  i18n/              i18next config + locales (en.json, pt.json, es.json) — 1,207 keys / 59 namespaces in en.json (2026-11-14, with `neckView.flip` / `flipName`; 1,205 / 59 with `movedEntry` and `start.progressFile`; the moving panel's words are the lazy `i18n/moved/`; 1,202 / 58 2026-11-12, with `report`; 1,200 / 57 with brief U's `micSwitchEntry`; 1,197 / 56 when wave 3 was merged: each wave-3 stream's words are a lazy namespace of its own, `i18n/tuner/`, `i18n/midiInput/`, `i18n/metronomeTool/`); still 1,207 / 59 on 2026-11-19, the audit fixes' words being lazy namespaces: `i18n/drillTerms/` (the Drill's clauses, PT / ES interval names), `i18n/learnWords/` (level cards, staff descriptions), `i18n/exploreTools/` (Build, headings, circle, presets), `i18n/backupFile/` (export and import outcomes)
  i18n/content/      Translation overlay system for educational content (lazy-loaded per level)
    types.ts         ContentLanguage, CurriculumLevelOverlay, ExerciseLevelOverlay, TemplateLevelOverlay, SongOverlay
    contentResolver.ts  Pure apply functions (applyCurriculumOverlay, applyExerciseOverlay, etc.)
    overlayLoader.ts    Dynamic import.meta.glob loaders + cache (keyed by lang:levelId)
    levelMetaResolver.ts  Eager translator for 9 level titles/descriptions
    musicTerms.ts       Scale/chord/direction dictionaries (PT + ES)
    pt/              29 files: levelMeta + curriculumL1-L9 + exercisesL1-L9 + templatesL1-L9 + songs (100% complete)
    es/              29 files: levelMeta + curriculumL1-L9 + exercisesL1-L9 + templatesL1-L9 + songs (100% complete)
  components/
    ErrorBoundary    App-level error boundary with auto-recovery
    ViewSlot         Code-split view behind its own boundary; "Try again" really retries a failed download (fresh lazy(), or reload/apply-update when online)
    explore/         Explore workbench (W11-B): ExploreHeader, ScaleStrip, ChordsCard, CircleNavigator (+ KeyFactsList), focusReadout.ts, keyFacts.ts, staffTrim.ts
    instruments/     Piano, PianoKey, Fretboard (variant dock | neck), FretCell, FretboardString, FretboardPositionSelector, InstrumentSelector, NeckView (landscape full neck), chordChipLabel.ts (a grip's chip name, 2026-11-19)
    theory/          ChordGrid, ChordBrowser, ChordBuilderPanel, ChromaticStrip, CircleOfFifths (+ circleOfFifthsConstants.ts), ScaleComparison, builderRole.ts (Build's readout, 2026-11-19)
    drill/           The Drill's screens (DrillIntro, QuestionCard, DrillInput, SprintRunner, MasteryMap …), drillText.ts (PT / ES text at render time), answerText.ts (the answer the feedback names, 2026-11-19)
    panels/          CurrentChordPanel, LearnMoreButton
    navigation/      KeySelector (KeyPicker, ScalePicker, RootChips, RespellButton) + keyChoice.ts, QuickSearch (Cmd+K; lazy chunk), QuickSearchHost (owns Cmd/Ctrl+K until search first opens; a failed download is retried on the next open), quickSearchResults.ts (the rows, their ranking and names, each result's `source`), searchBadge.ts (category label colours, 2026-11-19)
    ui/              Design system v2: Button/IconButton, ChipGroup/ChoiceChip, Segment, SelectTrigger, Card, ListRow, Badge, Feedback, Sheet, DetentSheet, Menu (+ roving.ts keyboard, focus.ts trap)
    layout/          AppShell, TopBar, SettingsSheet, InstrumentDock, DockReadout (+ dockTools.ts), MidiMark, ToastRegion, Toast, PWAPrompts
    tuner/           TunerHost, TunerSheet, MicSwitch (the one microphone switch; + MicLines, MicBarNote, micAsk), hearString, tunerReading (wave 3)
    metronome/       MetronomeHost, MetronomeBar, placement (wave 3)
    notation/        StaffNotation, StaffNotationSkeleton, useStaffNotation (VexFlow 5.0), staffDescription.ts (a check's staff in words, 2026-11-19)
    learn/           LevelsOverview, LevelCard, LevelDetail, LevelAchievement, UnitCard, UnitDetail, ModuleView, ModuleRow, ReviewQueue, ContinueBanner, LearnBreadcrumb, ProgressBar, DifficultyBadge, Confetti, ScreenFrame (a Learn screen; inert while it animates out)
      lesson/        SectionNav (rail + phone picker), InlineTryThis, ResultScreen, MilestoneSheet, UnlockLevel, levelPairs, rereadSection, tryThisPicture
      exercises/     ExerciseRunner (the focused check), ExercisePrompt, referenceLine, scoring
        inputs/      ChoiceInput (struck tries, melody staves), InstrumentInput
  views/             ExploreView, LearnView
  hooks/             useAudio, useKeyContext (incl. exercise-input mode), useTheme, usePWA (prompt-mode updates), useLanguage, useLearnProgress, useMediaQuery, useDegreeColors, useStopPlaybackOnViewChange, useServiceWorkerActive
  services/          workInProgress (W9b: what a silent update must not cut off), freshStart, otherTabs, appVersion (version.json, the "Updated" marker),
                     spacedRepetition, exerciseSelector, synthConfig (FM fallback voice),
                     pianoSampler (sampled piano), guitarSampler (sampled guitar),
                     karplusStrong (guitar fallback engine), instrumentVoices (registers the
                     selected instrument's voice into core audio; samples load on first use),
                     externalNotes (+ Host, Listener, externalAnswer: notes played on a real instrument, wave 3),
                     microphone/ (micSwitch — the switch's state, eager —, micSession, micPlaces, microphone, pitch, noteTracker, playedNotes, support), midi/ (parse, midiInput, midiStatus),
                     metronome/ (clock, clickVoice, tapTempo; fullScreenCover, stopRequest — 2026-11-19)
  utils/             exportHelpers, notationHelpers, vexflowLoader, midiHelpers, celebrationSound,
                     queryExecutor (Try-This executor — routes through the core parsers; contract-tested
                     against every curriculum tryThisQuery), chordSelection (a slash chord opened as its
                     inversion, 2026-11-19)
  site/              The search pages' generator (2026-11-14): content (the app's data), render (pages + sitemap), check (whole-output checks), slugs, strings (new sentences), style (tokens from index.css); written by scripts/pages/build.ts
    testSheet/       The tester's sheet at /test/ (2026-11-14): model (shapes, the storage key), data (EN/PT/ES, labels as placeholders), resolve (labels by key, build time), answers (text, address, budget), client (the page's script, bundled alone), page, check
  data/
    curriculumLoader.ts      Dynamic import + LEVEL_METADATA (accepts lang param for overlay loading)
    exerciseLoader.ts        Merges hand-authored + generated, lazy-loads per level (accepts lang param)
    moduleIndex.ts           Static 136-module search index (Cmd+K lesson hits; 118 + 3 optional + 15 track lessons)
    nextModule.ts            Continue-banner module from the static index (no level download; equivalence-tested)
    qualityToModule.ts       Static ChordQuality→moduleId map for "Learn about this" deep links
    songReferences.ts        Module→song reference map (L1–L3 + l4u14m2, ~70 entries)
    exercises/
      exercisesL1-L9.ts      Hand-authored exercises (485: 406 + 79 in the two tracks)
      templatesL1-L9.ts      Exercise generation templates (110 modules, 179 templates)
      exerciseGenerator.ts   Seeded PRNG generator (531 generated, accepts lang for music term translation)
```

**Interaction model:** Instrument-first. Piano/fretboard always visible at bottom. Two views: Explore (theory), Learn (curriculum). Cmd+K for power-user search. Color encodes scale degree function (tonic=blue, dominant=amber, leading=red).

