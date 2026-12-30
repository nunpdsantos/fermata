/**
 * Shared type definitions for the app store slices.
 *
 * All slice interfaces and the composed AppState live here to avoid
 * circular imports between slices and the store barrel.
 */

import type { GuitarSound, PianoSound } from './sounds.ts';
import type { Note, ScaleType, Chord, PitchedNote } from '../core/types/music.ts';
import type { SynthPresetName } from '../core/types/visual.ts';
import type { Detent, DockView } from './dock.ts';
import type { SavedProgression } from './progressionSave.ts';
import type { SavedMetronome } from './metronomeSave.ts';

// ─── Enums ──────────────────────────────────────────────────────────────────

export type ViewMode = 'explore' | 'learn' | 'drill';
export type InstrumentType = 'piano' | 'guitar';
export type ColorMode = 'functional' | 'absolute';
/** Day, Night, or Auto (follows the system, W11-A). */
export type ThemeMode = 'fermata' | 'fermata-night' | 'auto';
/** 0 = Open position, 1–12 = I–XII, 'all' = whole neck, null = automatic. */
export type GuitarPositionChoice = number | 'all' | null;
/**
 * Who the learner says they are (wave 1, the start screen). Exported to the
 * app from state/learnerProfile.ts — import it from there.
 */
export type LearnerProfile = 'new' | 'player' | 'theory';
/** The start hint still owed in Explore (state/startHint.ts): 'theory' gets none. */
export type StartHintKind = 'new' | 'player';
/** Which side of the drawn guitar neck the nut is on (brief D, 2026-11-10). */
export type NeckNutSide = 'left' | 'right';
/** Which string is drawn on top: 'high' = the thin e (as tab and chord charts
 *  draw it), 'low' = the thick E (the app's view before 2026-11-10). */
export type NeckTopString = 'high' | 'low';

/** Explore's key and scale, held while a lesson borrows the instrument. */
export interface LessonLoan {
  key: Note;
  scale: ScaleType;
}

// ─── Slice interfaces ───────────────────────────────────────────────────────

export interface MusicSlice {
  selectedKey: Note;
  selectedScale: ScaleType;
  selectedChord: Chord | null;
  selectedDegree: number | null;
  chordInversion: number;
  /**
   * Explore's selection while a lesson BORROWS the instrument
   * (services/lessonInstrument.ts, D-20); null otherwise. Set and cleared only
   * there. Never saved itself: while it is set, the save keeps THIS selection
   * in place of the lesson's (store.ts partialize), so a reload or a closed
   * tab mid-lesson cannot turn the lesson's selection into Explore's (B2).
   */
  lessonLoan: LessonLoan | null;
  setKey: (key: Note) => void;
  setScale: (scale: ScaleType) => void;
  setSelectedChord: (chord: Chord | null) => void;
  setSelectedDegree: (degree: number | null) => void;
  setChordInversion: (inversion: number) => void;
}

export interface InstrumentSlice {
  instrument: InstrumentType;
  activeNotes: Set<number>;
  highlightedNotes: PitchedNote[];
  /** True while an instrument-input exercise is mounted — instruments then
   *  suppress Explore key/chord visuals and render highlightedNotes instead. */
  exerciseInputActive: boolean;
  /** True while a question to be answered by ear waits: the instruments are blank then too. */
  earQuestion: boolean;
  /** Classical position on the fretboard: 0 = Open, 1–12 = I–XII, 'all' =
   *  whole neck, null = automatic (the suggested position for the scale).
   *  Kept across key, scale and tuning changes (audit W3-08). */
  guitarScalePosition: GuitarPositionChoice;
  guitarTuningId: string;
  /** How every guitar surface DRAWS the neck (never what is on it). A browser
   *  with no saved settings starts at 'left' + 'high' (the tab / chord-chart
   *  view); a save from before these fields existed is the 'right' + 'low'
   *  view, which is also saved by leaving the fields out (store.ts). */
  neckNutSide: NeckNutSide;
  neckTopString: NeckTopString;
  /** The capo fret (wave 2, stream C — read and set it through
   *  `state/capo.ts`): 0 = no capo, 1–9 = a capo on that fret. Explore's
   *  guitar draws it; Learn, Drill and the practice sheet do not. Optional in
   *  the v6 save: written only while a capo is on (1–9), so a save without it
   *  is unchanged. */
  capoFret: number;
  setInstrument: (instrument: InstrumentType) => void;
  addActiveNote: (midi: number) => void;
  removeActiveNote: (midi: number) => void;
  clearActiveNotes: () => void;
  setHighlightedNotes: (notes: PitchedNote[]) => void;
  setExerciseInputActive: (active: boolean) => void;
  setEarQuestion: (waiting: boolean) => void;
  setGuitarScalePosition: (position: GuitarPositionChoice) => void;
  setGuitarTuningId: (id: string) => void;
  setNeckNutSide: (side: NeckNutSide) => void;
  setNeckTopString: (top: NeckTopString) => void;
}

export interface AudioSlice {
  /** Fixed at the 'piano' default — its setter was removed with the Play view's
   *  preset chooser. It only picks the FM-synth fallback's settings; which
   *  instrument actually sounds is decided by the registered voice
   *  (instrumentVoices.ts: sampled piano, or sampled guitar with
   *  Karplus-Strong while samples load / offline). */
  synthPreset: SynthPresetName;
  volume: number;
  /** Which of its sounds each instrument has (`state/sounds.ts`), once one was chosen. Undefined = the one both
   *  begin with (`USUAL_SOUND`). Optional in the v6 save: written only then. */
  pianoSound?: PianoSound;
  guitarSound?: GuitarSound;
  setVolume: (volume: number) => void;
  setPianoSound: (sound: PianoSound) => void;
  setGuitarSound: (sound: GuitarSound) => void;
}

export interface LearnDeepLink {
  levelId: string;
  unitId: string;
  moduleId: string;
}

export interface NavigationSlice {
  view: ViewMode;
  detailPanelOpen: boolean;
  quickSearchOpen: boolean;
  comparisonScale: ScaleType | null;
  /** Pending Learn target set by Explore/search so LearnView can deep-link to a module on mount. Cleared after consumption. */
  pendingLearnTarget: LearnDeepLink | null;
  setView: (view: ViewMode) => void;
  openLearnTarget: (target: LearnDeepLink) => void;
  setDetailPanelOpen: (open: boolean) => void;
  setQuickSearchOpen: (open: boolean) => void;
  setComparisonScale: (scale: ScaleType | null) => void;
  setPendingLearnTarget: (target: LearnDeepLink | null) => void;
}

/** Explore's two views (wave 1): Simple for a first-timer, Full = the workbench as it was. */
export type ExploreDetail = 'simple' | 'full';

export interface PreferencesSlice {
  colorMode: ColorMode;
  themeMode: ThemeMode;
  scaleOctaves: 1 | 2;
  baseOctave: number;
  language: string;
  preferencesUpdatedAt: number;
  /** Last view the user was on — persisted so a fresh boot (no ?view= param)
   *  restores where they left off. Written by navigationSlice navigation actions. */
  lastView: ViewMode;
  /** Instrument dock detent per view (D-26), persisted. */
  dockDetents: Record<DockView, Detent>;
  /** Which views' detent the LEARNER set (drag, tap, keys, Show / Hide).
   *  Until then Explore follows the screen: Peek when short, else Half. */
  dockChosen: Record<DockView, boolean>;
  /** Explore on a tablet: the circle of fifths below the work is unfolded
   *  (W11-B; folded by default there so the column is not a long scroll;
   *  remembered). Laptops always show it beside the work. */
  exploreCircleOpen: boolean;
  /**
   * The start screen's answer (state/learnerProfile.ts owns the API). null =
   * never asked (every learner from before wave 1): treat as 'theory'. Saved
   * only once set — a save without it is unchanged.
   */
  learnerProfile: LearnerProfile | null;
  /**
   * The one-line start hint a 'new' / 'player' door leaves in Explore, until
   * it is dismissed or acted on (state/startHint.ts); null = none. Saved
   * only while owed.
   */
  startHint: StartHintKind | null;
  /** Explore's Simple / Full view, once the LEARNER chose one (wave 1,
   *  `state/exploreDetail.ts`). Undefined = never chosen: the profile
   *  decides (Simple for a guided profile, else Full). Optional in the v6
   *  save: absent until chosen, so a save from before it is unchanged. */
  exploreDetail?: ExploreDetail;
  /** PT / ES: show the fixed-do name (Dó, Ré, Mi…) BESIDE the letter where a
   *  note or key is named and there is room (wave 1, stream E). Off by default;
   *  no effect in English. Letters stay everywhere (D-18). */
  showSolfege: boolean;
  /** The Progression panel's chords, tempo and beats (wave 2, stream S;
   *  `state/progressionSave.ts`). Undefined until the learner adds a chord.
   *  Optional in the v6 save: written only while it holds a chord. */
  progression?: SavedProgression;
  /** A MIDI keyboard is on (wave 3, stream K; `services/midi/`). Undefined =
   *  off, never asked of the browser. Optional in the v6 save: written only
   *  while on (as `true`). */
  midiKeyboard?: true;
  /** The metronome's tempo and beats in a bar (wave 3, stream M;
   *  `state/metronomeSave.ts`). Undefined until the learner changes one.
   *  Optional in the v6 save: written only once set. Running is never saved. */
  metronome?: SavedMetronome;
  setColorMode: (mode: ColorMode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setScaleOctaves: (octaves: 1 | 2) => void;
  setBaseOctave: (octave: number) => void;
  setLanguage: (language: string) => void;
  setPreferencesUpdatedAt: (at: number) => void;
  setDockDetent: (view: DockView, detent: Detent) => void;
  setExploreCircleOpen: (open: boolean) => void;
  setExploreDetail: (detail: ExploreDetail) => void;
  setShowSolfege: (on: boolean) => void;
  setProgression: (progression: SavedProgression | undefined) => void;
  setMetronome: (metronome: SavedMetronome | undefined) => void;
  /**
   * Open (or rest) the instrument dock of the CURRENT view at a detent — the
   * API a Learn exercise calls when it needs the instrument (D-20). No-op in
   * Drill, which has no dock.
   */
  requestDock: (detent: Detent) => void;
}

// ─── Composed state ─────────────────────────────────────────────────────────

export type AppState =
  MusicSlice &
  InstrumentSlice &
  AudioSlice &
  NavigationSlice &
  PreferencesSlice;
