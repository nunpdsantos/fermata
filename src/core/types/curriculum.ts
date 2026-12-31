// Curriculum domain types

export type DifficultyTier = 'beginner' | 'intermediate' | 'advanced';
export type LevelState = 'locked' | 'coming-soon' | 'available' | 'in-progress' | 'completed';

export interface CurriculumLevel {
  id: string;
  number: number;
  title: string;
  description: string;
  difficulty: DifficultyTier;
  difficultyLabel: string;
  accentColor: string;
  units: CurriculumUnit[];
  prerequisites: string[];
  comingSoon?: boolean;
  parallel?: boolean;
}

/** A single concept within a module — explained and explorable */
export interface CurriculumConcept {
  title: string;
  explanation: string;
  /** Query to fire via onQuery when "Try This" is clicked — creates existing visual components on canvas */
  tryThisQuery: string;
  /** Label shown on the "Try This" button */
  tryThisLabel: string;
  /**
   * A rhythm to show and play instead of the query's notes (rhythm lessons,
   * audit W5-64). When set, the inline Try This draws it on a one-line staff
   * and plays it as clicks.
   */
  rhythm?: import('./exercise').RhythmPattern;
  /**
   * The clef lesson's Try This: draw the query's scale on a treble staff and,
   * an octave lower, on a bass staff, so the two clefs meet at middle C.
   */
  clefs?: boolean;
  /**
   * The guitar's own writing: the clef with its small 8, the notes on the
   * staff an octave above what sounds.
   */
  eight?: boolean;
  /**
   * A scale Try This heard and written from the top down: the tonic an octave
   * up first, the lower tonic last (audit A22, 18 November 2026: the L9
   * "Descending Large Intervals" lesson). The query stays the scale's own
   * ('C major scale'), so search, "Show on the piano" and Explore are
   * unchanged.
   */
  descending?: boolean;
  /**
   * A demonstration written out note by note (second audit, M50–M56), for a
   * sentence a scale, a chord or a chord list cannot say: notes together and
   * in sequence at written pitches, a note held while others move, a key
   * signature after the clef. When set, "Hear it" plays it and the staff draws
   * it (`core/types/demonstration.ts`); the query stays the concept's, for
   * "Open in Explore" and, where it shows the same notes, "Show on …".
   */
  demo?: import('./demonstration').Demonstration;
  /** Simplified explanation for children's audience mode */
  childDescription?: string;
  /** Simplified query for children's audience mode */
  childTryThisQuery?: string;
}

/** A practice task within a module */
export interface CurriculumTask {
  id: string;
  instruction: string;
  /** Query to fire via onQuery — optional, some tasks are observational */
  query?: string;
  /**
   * The demonstration a quoted query of this task opens (keyed by the query
   * as quoted), where the task asks about something only a demonstration
   * shows — l1u3m2's "how many sharps does the key signature show?" (second
   * audit, M50). The query itself, its button and the saved tick are as
   * before.
   */
  demos?: Readonly<Record<string, import('./demonstration').Demonstration>>;
}

/** A single lesson module */
export interface CurriculumModule {
  id: string;
  unitId: string;
  levelId: string;
  title: string;
  subtitle: string;
  objectives: string[];
  concepts: CurriculumConcept[];
  tasks: CurriculumTask[];
  /** Module IDs that must be completed before this one */
  prerequisites: string[];
  /** If true, content is not yet available (Units 2-5 stubs) */
  comingSoon?: boolean;
}

/** Milestone content shown when a unit is completed */
export interface CurriculumMilestone {
  skillsSummary: string[];
  bridgeText: string;
  tryThisQuery: string;
  tryThisLabel: string;
  tryThisPrompt: string;
  /** Heard and drawn instead of the query's picture: what one chord or one scale cannot say. */
  tryThisDemo?: import('./demonstration').Demonstration;
  /** A rhythm, played as clicks, instead of the query's picture. */
  tryThisRhythm?: import('./exercise').RhythmPattern;
  /** A question for the ear: the notes stay hidden until they are asked for. */
  tryThisCovered?: true;
}

/** Curriculum completion content for Unit 5 */
export interface CurriculumCompletionContent {
  startedWith: string;
  journeySummary: string[];
  whatsNext: string;
  tryThisQuery: string;
  tryThisLabel: string;
  tryThisPrompt: string;
}

/** A unit containing modules */
export interface CurriculumUnit {
  /** Bonus work: excluded from level completion, gating and the main Continue sequence. */
  optional?: boolean;
  /**
   * A starting track (wave 2, `src/data/tracks.ts` TrackId): an optional unit
   * with its own way in — not listed on its level's page or in its counts,
   * shown as a card on Learn's overview and on its own page, its lessons in
   * their own order ending on a closing card. Always with `optional: true`.
   */
  track?: 'sound' | 'chords';
  id: string;
  levelId: string;
  title: string;
  description: string;
  /** Icon key for the unit header (mapped to SVG in CurriculumIcons) */
  icon: string;
  modules: CurriculumModule[];
  /** Milestone shown when all modules in the unit are completed */
  milestone?: CurriculumMilestone;
  /** Completion content shown when the final unit (Unit 5) is completed */
  completionContent?: CurriculumCompletionContent;
}

/** Persistent progress tracked in localStorage */
export interface CurriculumProgress {
  completedModules: string[];
  /** Per-module task completion: moduleId -> set of completed task IDs */
  moduleProgress: Record<string, string[]>;
  /** Module IDs where prerequisites are waived (skipped by experienced users) */
  exemptedModules?: string[];
  /** Per-module exercise results: moduleId -> scores, attempts, passed */
  exerciseResults?: Record<string, import('./exercise').ModuleExerciseResult>;
  /** Spaced repetition review schedules: moduleId -> schedule */
  reviewSchedules?: Record<string, import('./exercise').ModuleReviewSchedule>;
  /**
   * Level ids the learner opened out of order with "Unlock anyway" (decision
   * D-10, W4b): the level is no longer shown as locked and its first module
   * no longer waits for the previous level. Optional — saves without it are
   * unchanged (nothing unlocked out of order).
   */
  unlockedLevels?: string[];
}
