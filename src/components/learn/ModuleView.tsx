import { useState, useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { m, AnimatePresence } from 'framer-motion';
import type { CurriculumModule, CurriculumTask, CurriculumUnit, CurriculumLevel } from '../../core/types/curriculum';
import type { ExerciseDefinition } from '../../core/types/exercise';
import { getNextModuleInLevel, getPreviousModuleInLevel } from '../../data/curriculumLoader';
import { findQuotedQueries } from '../../utils/theoryQuery';
import { queryLabel, taskText } from '../../utils/queryLabel';
import { useNoteLabel } from '../../hooks/useSolfege';
import { LearnBreadcrumb } from './LearnBreadcrumb';
import { LEARN_CRUMB } from './learnCrumb';
import { Button, IconButton } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Menu } from '../ui/Menu';
import { shareLessonLink } from '../../services/shareLinkMake';
import { useShareLinkLabel } from '../../hooks/useShareLinkLabel';
import { ExerciseRunner, type ItemOutcome } from './exercises/ExerciseRunner';
import { passMark } from './exercises/scoring';
import { ReportMistakeLink } from './ReportMistakeLink';
import { Confetti } from './Confetti';
import { useSongReferences } from '../../hooks/useSongReferences';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useAppStore } from '../../state/store';
import type { LessonPart } from '../../state/storeTypes';
import { SPRING_BOUNCY } from '../../design/tokens/motion';
import { accentText } from '../../design/tokens/learnColors';
import { splitLead, unbroken } from './lesson/lead';
import { ReadMore } from './lesson/ReadMore';
import { InlineTryThis } from './lesson/InlineTryThis';
import { SectionRail, SectionPicker, type LessonSection } from './lesson/SectionNav';
import { ResultScreen, type ResultAction } from './lesson/ResultScreen';
import { conceptForQuestion } from './lesson/rereadSection';
import { pairsWithLevel } from './lesson/levelPairs';
import type { ContentLanguage } from '../../i18n/content/types';
import { showLessonQuery } from '../../services/lessonInstrument';
import { lessonInstrumentQuery } from '../../utils/queryExecutorChords';
import { foldDockForLesson, foldDockAfterLesson } from '../../services/lessonDock';
import { TrackEnding } from './tracks/TrackEnding';
import {
  useLearnSessionStore,
  fingerprintsOf,
  identitiesOf,
  restorableCheck,
  resumableCheck,
  putCheckAway,
  hasAnswer,
  type RunSnapshot,
  type SavedCheck,
} from '../../state/learnSessionStore';
import { placeToOpen, useWorkKeeper } from '../../state/appHistory';
import { learnPlace } from '../../views/learnPlaces';
import { useToastStore } from '../../state/toastStore';
import { getModuleTitle, loadModuleIndex } from '../../data/moduleIndexI18n';

/** Wide enough for the rail beside the text (below it, the phone picker). */
const RAIL_QUERY = '(min-width: 1024px)';

function renderTaskInstruction(instruction: string, onTryQuery: (query: string) => void, accent: string, openQuery: string | null, label: (query: string) => string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  // Every quoted token that names something the app can show becomes a
  // button, in any language and anywhere in the sentence (W9-01). It now
  // opens the Try-This IN PLACE, under the task (W4b). The token is what it
  // runs; its words are the name of what it opens, in the learner's
  // language (utils/queryLabel.ts, the owner's ruling of 19 November 2026).
  for (const { index, length, query } of findQuotedQueries(instruction)) {
    if (index > lastIndex) parts.push(instruction.slice(lastIndex, index));
    parts.push(
      <button
        key={`${index}-${query}`}
        type="button"
        aria-expanded={openQuery === query}
        onClick={(e) => {
          e.stopPropagation();
          onTryQuery(query);
        }}
        className="inline-flex items-baseline font-medium rounded px-1 py-0.5 -my-0.5 transition-colors cursor-pointer underline decoration-dotted underline-offset-2"
        style={{ color: accentText(accent), backgroundColor: `${accent}0d` }}
      >
        &lsquo;{label(query)}&rsquo;
      </button>,
    );
    lastIndex = index + length;
  }
  if (lastIndex < instruction.length) parts.push(instruction.slice(lastIndex));
  return parts.length > 0 ? parts : [instruction];
}

/** The quoted words that open the same demonstration as this one, in order: a cadence is named by both its chords. */
function demoQueries(task: CurriculumTask, query: string): string[] {
  const demo = task.demos?.[query];
  return demo ? Object.keys(task.demos!).filter((q) => task.demos![q] === demo) : [query];
}

/**
 * Before a check (or review) started here lets another lesson's kept run go
 * (one slot; second audit round, A2): what is kept, and the ways on — back to
 * it, start here, or neither (Cancel, or Escape: review 2, item 4). Focus
 * comes to it, as the button that opened it has gone.
 */
function KeptChoice({ kept, review, onBack, onStart, onCancel }: { kept: SavedCheck; review: boolean; onBack: () => void; onStart: () => void; onCancel: () => void }) {
  const { t, i18n } = useTranslation();
  const title = getModuleTitle(kept.moduleId, (i18n.language || 'en').slice(0, 2)) ?? kept.moduleId;
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  const what = kept.kind === 'review' ? 'backNav.otherReviewKept' : kept.kind === 'practice' ? 'backNav.otherPracticeKept' : 'backNav.otherCheckKept';
  return (
    <div className="mt-3 flex flex-col gap-3 px-4 py-4 rounded-2xl" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border-subtle)' }} data-testid="kept-choice"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        onCancel();
      }}>
      <p className="text-ui" style={{ color: 'var(--text)' }}>
        {t(what, { title, current: kept.run.index + 1, total: kept.run.order.length })} {t(review ? 'backNav.startReviewLetsGo' : 'backNav.startCheckLetsGo')}
      </p>
      <div className="flex flex-wrap gap-2 max-sm:flex-col">
        <Button ref={first} variant="primary" onClick={onBack} className="max-sm:w-full" data-testid="kept-back">{t('backNav.backToKept', { title })}</Button>
        <Button variant="secondary" onClick={onStart} className="max-sm:w-full" data-testid="kept-start">{t(review ? 'backNav.startReviewHere' : 'backNav.startCheckHere')}</Button>
        <Button variant="quiet" onClick={onCancel} className="max-sm:w-full" data-testid="kept-cancel">{t('lesson.cancel')}</Button>
      </div>
    </div>
  );
}

/** Where a link's part is in this lesson, and the phrase it opens; null when the lesson has no such part. */
function placeOfPart(module: CurriculumModule, part: LessonPart | undefined): { section: string; scroll: string; open: { taskId: string; query: string } | null } | null {
  if (!part) return null;
  if ('concept' in part) return module.concepts[part.concept] ? { section: `c${part.concept}`, scroll: `c${part.concept}`, open: null } : null;
  const task = module.tasks[part.task];
  if (!task) return null;
  const query = part.phrase === undefined ? undefined : findQuotedQueries(task.instruction)[part.phrase]?.query;
  return { section: 'tasks', scroll: `task-${part.task}`, open: query === undefined ? null : { taskId: task.id, query } };
}

/** The scrolling Learn region this screen lives in (LearnView's). */
function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  return el?.closest<HTMLElement>('[data-learn-scroll]') ?? null;
}

type Mode = 'lesson' | 'check' | 'result';
type RunKind = 'check' | 'review' | 'practice';

interface Run {
  key: number;
  kind: RunKind;
  exercises: ExerciseDefinition[];
  resume?: RunSnapshot;
}

interface ModuleViewProps {
  module: CurriculumModule;
  unit: CurriculumUnit;
  level: CurriculumLevel;
  unitIndex: number;
  moduleIndex: number;
  isModuleCompleted: boolean;
  isTaskCompleted: (moduleId: string, taskId: string) => boolean;
  completedTaskCount: number;
  exercises: ExerciseDefinition[];
  /** Delivery state of the exercise payload — completion stays blocked until 'ready' */
  exercisesState: 'loading' | 'ready' | 'error';
  onRetryExercises?: () => void;
  exercisesPassed: boolean;
  /** A spaced-repetition review: straight into the check, no lesson. */
  isReviewMode?: boolean;
  /** Number of modules already completed in this level (before this action) */
  levelCompletedModuleCount: number;
  onToggleTask: (moduleId: string, taskId: string) => void;
  onCompleteModule: (moduleId: string) => void;
  onRecordExerciseResult: (exerciseId: string, score: 0 | 0.5 | 1) => void;
  onExercisesComplete: (passed: boolean) => void;
  onBack: () => void;
  onBackToLevels: () => void;
  onNavigateModule: (moduleId: string) => void;
  /** Open the lesson (from a review) at a section. */
  onOpenLesson?: (section: string) => void;
  /** The section to open at (a restored position, or "Re-read ›" from a review). */
  initialSection?: string | null;
  /** The part a link asked for: an explanation, or a task with one of its phrases open. */
  part?: LessonPart;
  /** Legacy hook kept for callers that still pass it; level celebrations now run in LearnView. */
  onLevelComplete?: () => void;
  /** Opens a level's page (a track's closing card, wave 2). */
  onOpenLevel?: (levelId: string) => void;
  /**
   * The browser's Back and Forward (audit P3): true = the check (or its
   * result) is the screen, false = the lesson itself (a check under way is
   * kept, and its card offers it), undefined = as before (a saved check opens).
   */
  run?: boolean;
  /**
   * The check opened or closed: `user` = the learner opened it (a screen of
   * its own), `back` = the app's own way back to the lesson (✕ Exit, "Back
   * to the lesson"…), `fix` = the lesson corrects what the entry said.
   */
  onRunChange?: (run: boolean, how: RunChange) => void;
  /** Go to another lesson's kept run (the choice before starting a check here would let it go). */
  onOpenKept?: (check: SavedCheck) => void;
}

export type RunChange = 'user' | 'back' | 'fix';

/** The lesson read last, the explanations open in it and the line one was at, for as long as the page is open. */
let leftAt: { id: string; reading: ReadonlySet<number>; at: { id: string; share: number } | null } | null = null;

export function ModuleView({
  module,
  unit,
  level,
  unitIndex: _unitIndex,
  moduleIndex,
  isModuleCompleted,
  isTaskCompleted,
  completedTaskCount,
  exercises,
  exercisesState,
  onRetryExercises,
  exercisesPassed,
  isReviewMode = false,
  levelCompletedModuleCount: _levelCompletedModuleCount,
  onToggleTask,
  onCompleteModule,
  onRecordExerciseResult,
  onExercisesComplete,
  onBack,
  onBackToLevels,
  onNavigateModule,
  onOpenLesson,
  initialSection = null,
  part,
  onOpenLevel,
  run: runWanted,
  onRunChange,
  onOpenKept,
}: ModuleViewProps) {
  const { t, i18n } = useTranslation();
  const shareLinkLabel = useShareLinkLabel();
  const [showConfetti, setShowConfetti] = useState(false);
  const accent = level.accentColor;
  const prevModule = getPreviousModuleInLevel(module.id, level);
  const nextModule = getNextModuleInLevel(module.id, level);
  // A starting track (wave 2): named on its own (not as part of its level),
  // Try This writes notes by name instead of a staff (both tracks need no
  // reading), and the last lesson ends on the track's closing card instead of
  // a next lesson.
  const track = unit.track ?? null;
  const noStaff = track !== null;
  const allTasksDone = completedTaskCount >= module.tasks.length;
  const hasExercises = exercises.length > 0;
  const canComplete = allTasksDone && exercisesState === 'ready' && (!hasExercises || exercisesPassed);
  const tasksLeft = Math.max(0, module.tasks.length - completedTaskCount);
  const songRefs = useSongReferences(module.id);
  const instrument = useAppStore((s) => s.instrument);
  const wide = useMediaQuery(RAIL_QUERY);
  const lang = (i18n.language || 'en').slice(0, 2);
  // A task phrase's words: the name of what its token opens, in this language (Dó-Ré-Mi beside a root where the app shows it).
  const noteLabel = useNoteLabel();
  const phraseLabel = useCallback(
    (query: string) => queryLabel(query, { lang: lang === 'pt' || lang === 'es' ? lang : 'en', t: (key) => t(key), note: noteLabel }),
    [lang, t, noteLabel],
  );
  // The language the check's words are in: English when a PT/ES overlay
  // failed to load (a run answered then is never resumed under the translation).
  const contentLang = exercises.find((ex) => ex.contentLang)?.contentLang ?? lang;
  const rootRef = useRef<HTMLDivElement>(null);
  /** The explanations open in full: each by its own "Read more", or by the check's Re-read. */
  const [comeBack] = useState(() => (placeToOpen('learn') !== undefined && leftAt?.id === module.id ? leftAt : null));
  const [reading, setReading] = useState<ReadonlySet<number>>(() => comeBack?.reading ?? new Set());
  const read = (i: number) => setReading((was) => {
    const now = new Set(was);
    if (!now.delete(i)) now.add(i);
    return now;
  });
  const saveCheck = useLearnSessionStore((s) => s.setCheck);
  const saveSection = useLearnSessionStore((s) => s.setSection);
  const savedCheck = useLearnSessionStore((s) => s.check);

  // ── Sections (the rail) ───────────────────────────────────────────────────
  const sections = useMemo((): Omit<LessonSection, 'done'>[] => {
    const out: Omit<LessonSection, 'done'>[] = [{ id: 'intro', label: t('lesson.top'), marker: '·' }];
    // One number per section (audit Q8): the marker shows it, the words are the title; the name keeps both.
    module.concepts.forEach((c, i) => out.push({ id: `c${i}`, label: c.title, name: t('lesson.conceptItem', { n: i + 1, title: c.title }), marker: String(i + 1) }));
    if (songRefs.length > 0) out.push({ id: 'songs', label: t('songRef.title'), marker: '♫' });
    if (module.tasks.length > 0) {
      out.push({
        id: 'tasks',
        label: `${t(instrument === 'guitar' ? 'lesson.tasksGuitar' : 'lesson.tasksPiano')} · ${t('lesson.taskCount', { count: module.tasks.length })}`,
        marker: '♪',
      });
    }
    out.push({
      id: 'check',
      label: hasExercises ? `${t('lesson.check')} · ${t('lesson.questionCount', { count: exercises.length })}` : t('lesson.check'),
      marker: '?',
    });
    return out;
  }, [module, songRefs.length, instrument, hasExercises, exercises.length, t]);

  // A link's part (`?lesson=…&part=t2.1`): its place, where the lesson opens; one the lesson lacks is its top.
  const [asked, setAsked] = useState(part);
  const [linkedTo] = useState(() => placeOfPart(module, part));
  const [currentSection, setCurrentSection] = useState<string>((part ? linkedTo?.section : initialSection) ?? 'intro');
  const [reached, setReached] = useState(0);
  const currentIndex = Math.max(0, sections.findIndex((s) => s.id === currentSection));
  const railSections: LessonSection[] = sections.map((s, i) => ({
    ...s,
    done: s.id === 'tasks' ? allTasksDone : s.id === 'check' ? exercisesPassed || (!hasExercises && exercisesState === 'ready') : i < reached && i !== currentIndex,
  }));

  // ── Mode: lesson / focused check / result ─────────────────────────────────
  const [mode, setMode] = useState<Mode>('lesson');
  const [run, setRun] = useState<Run | null>(null);
  const [result, setResult] = useState<{ kind: RunKind; outcomes: ItemOutcome[]; passed: boolean } | null>(null);
  const runKey = useRef(0);

  // The saved check is judged once its lesson's exercises are here (the
  // mount effect below drops one that can no longer continue, as 153caab
  // did on opening): until then the card offers nothing.
  const [judged, setJudged] = useState(false);
  // A check of this lesson that Back (or Forward) left, kept (audit P3): its
  // card says so and offers it again, exactly where it was. A review is a
  // screen of its own; a run with no answer in it is nothing kept (one left
  // goes: putCheckAway), so the card never says so (review 2, item 4).
  const kept = judged && !isReviewMode && mode === 'lesson' && savedCheck && savedCheck.moduleId === module.id && savedCheck.kind !== 'review'
    && !savedCheck.finished && savedCheck.run.order.length > 0 && hasAnswer(savedCheck) ? savedCheck : null;
  // Another lesson's run, kept with an answer in it: starting one here would let it go, so the learner chooses first (A2).
  const otherKept = savedCheck && savedCheck.moduleId !== module.id && !savedCheck.finished && hasAnswer(savedCheck) ? savedCheck : null;
  const [choosing, setChoosing] = useState(false);
  const [, setTitlesLoaded] = useState(false);
  useEffect(() => {
    if (!choosing || lang === 'en') return;
    let live = true;
    void loadModuleIndex(lang).then(() => { if (live) setTitlesLoaded(true); });
    return () => { live = false; };
  }, [choosing, lang]);

  // Leaving a run under way by Back or Forward (or "⋯") for another
  // screen: it is put away (kept, no longer work in progress) and, with an
  // answer in it, a toast says it is kept, with Continue — its own lesson's
  // card says it instead.
  const running = mode === 'check' && !!savedCheck && savedCheck.moduleId === module.id && !savedCheck.finished;
  const lessonPlace = learnPlace({ type: 'module', levelId: level.id, unitId: unit.id, moduleId: module.id });
  useWorkKeeper('learn', running ? (to) => {
    const c = useLearnSessionStore.getState().check;
    if (!c || c.moduleId !== module.id || c.finished) return null;
    putCheckAway();
    if (!hasAnswer(c) || (!isReviewMode && to.v === 'learn' && to.s === lessonPlace)) return null;
    const key = c.kind === 'review' ? 'backNav.reviewKept' : c.kind === 'practice' ? 'backNav.practiceKept' : 'backNav.checkKept';
    return t(key, { current: c.run.index + 1, total: c.run.order.length });
  } : null);

  const scrollTo = useCallback((id: string, smooth = true) => {
    const scroller = scrollerOf(rootRef.current);
    if (!scroller) return;
    if (id === 'top') {
      scroller.scrollTo({ top: 0 });
      return;
    }
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!el) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The lesson alone is moved: `scrollIntoView` would take the whole app up with it where the page is taller than the screen.
    const top = scroller.scrollTop + el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    scroller.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }, []);

  const startRun = useCallback((kind: RunKind, list: ExerciseDefinition[], resume?: RunSnapshot) => {
    runKey.current += 1;
    setRun({ key: runKey.current, kind, exercises: list, resume });
    setResult(null);
    setMode('check');
    foldDockForLesson();
    if (!resume) {
      saveCheck({
        moduleId: module.id,
        kind,
        lang: contentLang,
        fingerprints: fingerprintsOf(list),
        identities: identitiesOf(list),
        run: { order: [], index: 0, scores: [], items: [], attempt: 1, selectedNotes: [], tried: [], missed: null, final: null },
        finished: false,
        at: Date.now(),
      });
    }
    requestAnimationFrame(() => scrollTo('top'));
  }, [module.id, contentLang, saveCheck, scrollTo]);

  // The saved run of this lesson (or this review) continued exactly where it
  // was — or its result screen. False when there is none to continue.
  const resumeSaved = useCallback((): boolean => {
    const saved = restorableCheck(module.id, exercises, contentLang);
    if (!saved || (saved.check.kind === 'review') !== isReviewMode) return false;
    const kind = saved.check.kind;
    if (saved.check.finished) {
      const byId = new Map(exercises.map((ex) => [ex.id, ex]));
      const outcomes = saved.check.run.items.flatMap((i) => {
        const ex = byId.get(i.id);
        return ex ? [{ exercise: ex, answers: i.answers, score: i.score, answer: i.answer }] : [];
      });
      const earned = outcomes.reduce((n, o) => n + o.score, 0);
      runKey.current += 1;
      setRun({ key: runKey.current, kind, exercises: saved.ordered });
      setResult({ kind, outcomes, passed: earned >= outcomes.length * 0.8 });
      setMode('result');
    } else {
      startRun(kind, saved.ordered, saved.check.run);
    }
    return true;
  }, [module.id, exercises, contentLang, isReviewMode, startRun]);

  // Restore a check that was under way (after a reload) — or start a review.
  // Opened at the lesson itself by Back / Forward (or a reload there), a
  // check under way stays on the check card instead (audit P3).
  const restoredRef = useRef(false);
  useEffect(() => {
    if (restoredRef.current || exercisesState !== 'ready') return;
    restoredRef.current = true;
    queueMicrotask(() => setJudged(true));
    const own = useLearnSessionStore.getState().check;
    const mine = own && own.moduleId === module.id && !own.finished && (own.kind === 'review') === isReviewMode ? own : null;
    // The lesson itself (opened by the learner, or Back / Forward there), or a
    // run put away by Back: it waits on the card — and one that can no longer
    // continue (older than a day, its questions changed, another language)
    // is dropped now, so the card never promises what it cannot do (A3).
    if (!isReviewMode && (runWanted === false || (runWanted === undefined && mine?.away))) {
      if (mine && !resumableCheck(mine, module.id, exercises, contentLang)) saveCheck(null);
      if (runWanted === undefined) onRunChange?.(false, 'fix');
      return;
    }
    if (resumeSaved()) {
      if (!isReviewMode && runWanted !== true) onRunChange?.(true, 'fix');
      return;
    }
    if (isReviewMode && hasExercises) {
      // Another lesson's run kept with an answer: the learner chooses before this review lets it go (A2).
      const other = useLearnSessionStore.getState().check;
      if (other && other.moduleId !== module.id && !other.finished && hasAnswer(other)) queueMicrotask(() => setChoosing(true));
      else startRun('review', exercises);
    } else if (runWanted) onRunChange?.(false, 'fix'); // nothing to continue: the lesson
  }, [exercisesState, exercises, module.id, contentLang, isReviewMode, hasExercises, startRun, resumeSaved, runWanted, onRunChange, saveCheck]);

  // The lesson drives the instrument (D-20): folded away on opening, showing
  // the section being read (the first concept to begin with). Leaving the
  // lesson folds back whatever the lesson opened.
  useEffect(() => {
    foldDockForLesson();
    if (!isReviewMode) {
      const first = module.concepts.find((c) => !c.rhythm);
      if (first) showLessonQuery(lessonInstrumentQuery(first.tryThisQuery));
    }
    return () => foldDockAfterLesson();
  }, [module, isReviewMode]);

  useEffect(() => {
    if (mode !== 'lesson' || isReviewMode) return;
    const m = /^c(\d+)$/.exec(currentSection);
    const concept = m ? module.concepts[Number(m[1])] : null;
    if (concept && !concept.rhythm) showLessonQuery(lessonInstrumentQuery(concept.tryThisQuery));
  }, [currentSection, mode, module, isReviewMode]);

  // The lesson's words in another language, while it is open: the same place in
  // the same section, whatever the new text's length (Codex F42).
  const readingAt = useRef<{ id: string; share: number } | null>(null);
  // Left for an example in Explore or a question, it is read on from the same line, with the same explanations open.
  useEffect(() => () => {
    leftAt = { id: module.id, reading, at: readingAt.current };
  }, [module.id, reading]);
  const wordsIn = useRef(module);
  useLayoutEffect(() => {
    const other = wordsIn.current !== module && wordsIn.current.id === module.id;
    wordsIn.current = module;
    const at = readingAt.current;
    const scroller = scrollerOf(rootRef.current);
    const box = at && rootRef.current?.querySelector<HTMLElement>(`[data-section="${at.id}"]`)?.getBoundingClientRect();
    if (other && mode === 'lesson' && at && scroller && box) scroller.scrollTop += box.top + at.share * box.height - scroller.getBoundingClientRect().top;
  }, [module, mode]);

  // ── Scroll-spy: the section being read ────────────────────────────────────
  useEffect(() => {
    if (mode !== 'lesson') return;
    const scroller = scrollerOf(rootRef.current);
    if (!scroller) return;
    const ids = sections.map((s) => s.id);
    const onScroll = () => {
      const top = scroller.getBoundingClientRect().top;
      const h = scroller.clientHeight;
      let cur = ids[0];
      for (const id of ids) {
        const el = rootRef.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
        if (el && el.getBoundingClientRect().top - top <= h * 0.3) cur = id;
      }
      if (scroller.scrollHeight > h && scroller.scrollTop + h >= scroller.scrollHeight - 4) cur = ids[ids.length - 1];
      setCurrentSection(cur);
      setReached((r) => Math.max(r, ids.indexOf(cur)));
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-section="${cur}"]`);
      const box = el?.getBoundingClientRect();
      readingAt.current = box && box.height > 0 ? { id: cur, share: (top - box.top) / box.height } : null;
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [mode, sections]);

  // Save the section being read, so a reload comes back to it.
  useEffect(() => {
    if (mode === 'lesson') saveSection(currentSection);
  }, [currentSection, mode, saveSection]);

  // Open at a section (restored position, or "Re-read ›" from a review).
  const pendingScroll = useRef<string | null>(part ? linkedTo?.scroll ?? null : initialSection ?? comeBack?.at?.id ?? null);
  useLayoutEffect(() => {
    if (mode !== 'lesson' || !pendingScroll.current) return;
    const id = pendingScroll.current;
    pendingScroll.current = null;
    requestAnimationFrame(() => {
      const at = comeBack?.at;
      const scroller = scrollerOf(rootRef.current);
      const box = at && rootRef.current?.querySelector<HTMLElement>(`[data-section="${at.id}"]`)?.getBoundingClientRect();
      if (scroller && box) scroller.scrollTop += box.top + at.share * box.height - scroller.getBoundingClientRect().top;
      else scrollTo(id, false);
    });
  }, [mode, scrollTo, comeBack]);

  const jump = useCallback((id: string) => {
    setCurrentSection(id);
    setReached((r) => Math.max(r, sections.findIndex((s) => s.id === id)));
    scrollTo(id);
  }, [scrollTo, sections]);

  const backToLesson = useCallback((section = 'check', keep = false) => {
    // A review's Re-read opens the lesson as a screen of its own; the
    // review's result stays saved, so Back returns to it (audit P3).
    if (isReviewMode) {
      onOpenLesson?.(section);
      return;
    }
    // Left with an answer in it, a check is kept, as by Back: the card offers it again (walk of 31 December).
    if (keep) putCheckAway();
    else saveCheck(null);
    setMode('lesson');
    setRun(null);
    setResult(null);
    pendingScroll.current = section;
    setCurrentSection(section);
    // Sent back to read it again: all of it.
    if (/^c\d+$/.test(section)) setReading((was) => new Set(was).add(Number(section.slice(1))));
    onRunChange?.(false, 'back');
  }, [saveCheck, isReviewMode, onOpenLesson, onRunChange]);

  // Back / Forward between the lesson and its check (audit P3): Back from the
  // check shows the lesson at its check card and KEEPS the check (the card
  // offers it again, exactly where it was); Forward continues it.
  const shownRun = useRef(runWanted);
  useEffect(() => {
    if (shownRun.current === runWanted) return;
    shownRun.current = runWanted;
    if (!restoredRef.current || isReviewMode || runWanted === undefined) return;
    if (!runWanted && mode !== 'lesson') {
      setMode('lesson');
      setRun(null);
      setResult(null);
      pendingScroll.current = 'check';
      setCurrentSection('check');
    } else if (runWanted && mode === 'lesson' && !resumeSaved()) {
      // Forward onto a check left with no answer (it went: nothing was kept):
      // the check again, from its start — unless another lesson's run is kept
      // with an answer, which the card asks about first.
      const other = useLearnSessionStore.getState().check;
      if (hasExercises && !(other && other.moduleId !== module.id && !other.finished && hasAnswer(other))) startRun('check', exercises);
      else onRunChange?.(false, 'fix');
    }
  }, [runWanted, mode, isReviewMode, resumeSaved, onRunChange, hasExercises, module.id, startRun, exercises]);

  // ── Tasks with an inline Try This ─────────────────────────────────────────
  const [taskTry, setTaskTry] = useState<{ taskId: string; query: string } | null>(linkedTo?.open ?? null);
  // A link to another part of the lesson already open.
  if (part !== asked) {
    setAsked(part);
    const to = placeOfPart(module, part);
    if (to) {
      setCurrentSection(to.section);
      setTaskTry(to.open);
    }
  }
  // A link to a part it does not have, or to a phrase its task does not: said, or its top looks like what was asked for.
  const found = placeOfPart(module, part);
  const lacking = !!part && (!found || ('phrase' in part && part.phrase !== undefined && !found.open));
  useEffect(() => {
    if (lacking) useToastStore.getState().addToast({ type: 'info', message: t('share.partMissing'), duration: 6000 });
  }, [lacking, part, t]);
  const scrolledFor = useRef(part);
  useEffect(() => {
    if (scrolledFor.current === part) return;
    scrolledFor.current = part;
    const to = placeOfPart(module, part);
    if (to) requestAnimationFrame(() => scrollTo(to.scroll, false));
  }, [part, module, scrollTo]);

  // ── Completing the lesson ─────────────────────────────────────────────────
  const complete = useCallback(() => {
    onCompleteModule(module.id);
    import('../../utils/celebrationSound')
      .then(({ playCelebrationSound }) => playCelebrationSound())
      .catch(() => {}); // offline without the chunk cached — celebration is optional
    setShowConfetti(true);
  }, [onCompleteModule, module.id]);

  // ── The check / result screens ────────────────────────────────────────────
  const title = module.title;
  const onRunComplete = useCallback((passed: boolean, outcomes: ItemOutcome[]) => {
    if (!run) return;
    if (run.kind !== 'practice') onExercisesComplete(passed);
    setResult({ kind: run.kind, outcomes, passed });
    setMode('result');
    const saved = useLearnSessionStore.getState().check;
    if (saved && saved.moduleId === module.id) saveCheck({ ...saved, finished: true, at: Date.now() });
    requestAnimationFrame(() => scrollTo('top'));
  }, [run, onExercisesComplete, module.id, saveCheck, scrollTo]);

  const onSnapshot = useCallback((snapshot: RunSnapshot) => {
    const saved = useLearnSessionStore.getState().check;
    if (!saved || saved.moduleId !== module.id) return;
    // An answer on screen: the run is Learn's current screen again (never `away`).
    const { away: _away, ...onScreen } = saved;
    saveCheck({ ...onScreen, run: snapshot, at: Date.now() });
  }, [module.id, saveCheck]);

  // The choice between another lesson's kept run and a new one here (A2).
  // Cancel (or Escape) is neither: the lesson's card again, focus on the
  // button that opened the choice; a review has no card, so it is left, as
  // its own "Back to the theory lessons" leaves it (review 2, item 4).
  const startButton = useRef<HTMLButtonElement>(null);
  const refocusStart = useRef(false);
  useEffect(() => {
    if (choosing || !refocusStart.current) return;
    refocusStart.current = false;
    startButton.current?.focus();
  }, [choosing]);
  const keptChoice = choosing && otherKept ? (
    <KeptChoice
      kept={otherKept}
      review={isReviewMode}
      onBack={() => { setChoosing(false); onOpenKept?.(otherKept); }}
      onStart={() => {
        setChoosing(false);
        startRun(isReviewMode ? 'review' : 'check', exercises);
        if (!isReviewMode) onRunChange?.(true, 'user');
      }}
      onCancel={() => {
        setChoosing(false);
        if (isReviewMode) onBack();
        else refocusStart.current = true;
      }}
    />
  ) : null;

  const rereadFor = useCallback((o: ItemOutcome) => {
    const i = conceptForQuestion(`${o.exercise.prompt} ${o.exercise.hint ?? ''}`, module, o.answer, o.exercise.id);
    const c = module.concepts[i];
    if (!c) return null;
    return { label: t('lesson.conceptItem', { n: i + 1, title: c.title }), onClick: () => backToLesson(`c${i}`) };
  }, [module, t, backToLesson]);

  if (mode === 'check' && run) {
    return (
      <div ref={rootRef} className="flex-1 flex flex-col">
        <ExerciseRunner
          key={run.key}
          exercises={run.exercises}
          accentColor={accent}
          title={title}
          reviewMode={run.kind === 'review'}
          practice={run.kind === 'practice'}
          resume={run.resume}
          onSnapshot={onSnapshot}
          concepts={module.concepts}
          onRecordResult={onRecordExerciseResult}
          onComplete={onRunComplete}
          onExit={() => (isReviewMode ? (saveCheck(null), onBack()) : backToLesson('check', true))}
        />
      </div>
    );
  }

  if (mode === 'result' && result && run) {
    const missedList = result.outcomes.filter((o) => o.score < 1).map((o) => o.exercise);
    const actions: ResultAction[] = [];
    const practise = missedList.length > 0
      ? { label: t('lesson.practiseMissed', { count: missedList.length }), onClick: () => startRun('practice', missedList) }
      : null;
    // Practice after a check already passed goes on from there: there is nothing to take again.
    const kept = result.kind === 'practice' && !isReviewMode && exercisesPassed;
    const kindPassed = kept || (result.kind !== 'practice' && result.passed);
    if (result.kind === 'practice' && !kept) {
      actions.push({ label: t('lesson.startCheck'), onClick: () => startRun(isReviewMode ? 'review' : 'check', exercises), variant: 'primary' });
      if (practise) actions.push({ ...practise, variant: 'secondary' });
    } else if (!kindPassed) {
      if (practise) actions.push({ ...practise, variant: 'primary' });
      actions.push({ label: t('lesson.startOver'), onClick: () => startRun(result.kind, exercises), variant: practise ? 'secondary' : 'primary' });
    } else {
      if (!isReviewMode && canComplete && !isModuleCompleted) actions.push({ label: t('lesson.completeLesson'), onClick: () => { complete(); backToLesson('check'); }, variant: 'primary' });
      else if (!isReviewMode && !allTasksDone) actions.push({ label: t('lesson.goToTasks'), onClick: () => backToLesson('tasks'), variant: 'primary' });
      else if (!isReviewMode && nextModule) actions.push({ label: t('lesson.nextLesson'), onClick: () => onNavigateModule(nextModule.id), variant: 'primary' });
      if (practise) actions.push({ ...practise, variant: 'secondary' });
    }
    actions.push(isReviewMode
      ? { label: t('lesson.backToLearn'), onClick: () => { saveCheck(null); onBack(); }, variant: 'quiet' }
      : { label: t('lesson.backToLesson'), onClick: () => backToLesson('check'), variant: 'quiet' });
    const note = kindPassed && !isReviewMode && !allTasksDone
      ? <p className="text-ui" style={{ color: 'var(--text-muted)' }}>{t('lesson.tasksLeft', { count: tasksLeft })}</p>
      : null;
    return (
      <div ref={rootRef} className="flex-1 flex flex-col">
        <ResultScreen
          title={title}
          outcomes={result.outcomes}
          kind={result.kind}
          passed={result.kind === 'practice' ? kept : result.passed}
          rereadFor={rereadFor}
          note={note}
          actions={actions}
        />
        {showConfetti && <Confetti onComplete={() => setShowConfetti(false)} />}
      </div>
    );
  }

  // ── The lesson ─────────────────────────────────────────────────────────────
  if (isReviewMode) {
    // A review goes straight to its check (above); while its exercises load:
    return (
      <div ref={rootRef} className="flex-1 flex flex-col items-center justify-center py-16 gap-3">
        <ExercisesState state={exercisesState} accent={accent} onRetry={onRetryExercises} t={t} />
        {exercisesState === 'ready' && !hasExercises && (
          <>
            <p className="text-body" style={{ color: 'var(--text-muted)' }}>{t('lesson.noCheck')}</p>
            <Button variant="secondary" onClick={onBack}>{t('lesson.backToLearn')}</Button>
          </>
        )}
        {keptChoice && <div className="max-w-xl px-4">{keptChoice}</div>}
      </div>
    );
  }

  const pairs = pairsWithLevel(module.id, lang as ContentLanguage);
  const crumb = track ? unit.title : `${t('learn.level', { n: level.number })} › ${unit.title}`;
  const sectionClass = 'learn-scroll-target';

  return (
    <div ref={rootRef} className="flex-1">
      <div className="max-w-[1080px] mx-auto px-5 max-sm:px-3 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7">
        {wide && (
          <aside>
            <SectionRail
              sections={railSections}
              currentId={sections[currentIndex].id}
              onJump={jump}
              crumb={crumb}
              next={nextModule ? { title: nextModule.title, onOpen: () => onNavigateModule(nextModule.id) } : undefined}
            />
          </aside>
        )}
        <div className="min-w-0 max-w-[680px] pb-32">
          {!wide && <SectionPicker sections={railSections} currentId={sections[currentIndex].id} onJump={jump} crumb={crumb} checkId="check" />}

          {/* ─── What you'll learn ─────────────────────────────────── */}
          <section data-section="intro" className={`pt-6 max-sm:pt-4 ${sectionClass}`}>
            <div className="flex items-center gap-2 mb-6 max-sm:mb-1">
              <IconButton
                onClick={onBack}
                // Its unit, wherever the lesson was opened from.
                aria-label={`${t('common.back')}: ${unit.title}`}
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                }
              />
              {/* A phone has room for one step of the path, and "←" to take it. */}
              <span data-testid="lesson-unit" className="sm:hidden min-w-0 text-ui font-semibold" style={{ color: accentText(accent) }}>{unit.title}</span>
              <LearnBreadcrumb
                className="max-sm:hidden"
                accentColor={accent}
                segments={track ? [
                  { label: t(LEARN_CRUMB), onClick: onBackToLevels },
                  { label: unit.title, onClick: onBack },
                  { label: t('tracks.lesson', { n: moduleIndex + 1 }) },
                ] : [
                  { label: t(LEARN_CRUMB), onClick: onBackToLevels },
                  { label: t('learn.level', { n: level.number }), onClick: onBack },
                  { label: unit.title, onClick: onBack },
                  { label: t('learn.module', { n: moduleIndex + 1 }) },
                ]}
              />
              {/* A link to this lesson (wave 1, stream E). */}
              <div className="ml-auto shrink-0 no-print">
                <Menu
                  label={t('share.lessonActions')}
                  testId="lesson-menu"
                  portal
                  items={[{ id: 'link', label: shareLinkLabel, onSelect: () => void shareLessonLink(module.id, module.title) }]}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="max-sm:hidden text-caption font-bold uppercase tracking-widest px-2 py-0.5 rounded-full" style={{ color: accentText(accent), backgroundColor: `${accent}18` }}>
                {unit.title}
              </span>
              {pairs && (
                <Badge title={pairs.title ? t('lesson.pairsWithTitle', { n: pairs.level, title: pairs.title }) : undefined}>
                  {t('lesson.pairsWith', { n: pairs.level })}
                </Badge>
              )}
              {isModuleCompleted && (
                <span className="text-caption font-medium text-success bg-emerald-400/10 px-2 py-0.5 rounded-full">{t('status.completed')}</span>
              )}
            </div>
            <h1 className="mb-1.5 learn-serif" style={{ color: 'var(--text)' }}>{module.title}</h1>
            <p className="text-ui mb-6" style={{ color: 'var(--text-muted)' }}>{module.subtitle}</p>
            {/* On paper only: on the screen the line under the title says it. */}
            <div className="mb-10 rounded-xl p-4 hidden print:block" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border-subtle)' }}>
              <h2 className="type-label mb-3" style={{ color: accentText(accent) }}>{t('lesson.intro')}</h2>
              <ul className="space-y-2">
                {module.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-ui" style={{ color: 'var(--text-muted)' }}>
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ─── Concepts, each with its Try This in place ─────────────── */}
          {module.concepts.map((concept, i) => {
            const { lead, rest } = splitLead(unbroken(concept.explanation));
            return (
            <section key={i} data-section={`c${i}`} className={`mb-10 ${sectionClass}`}>
              <h2 className="text-title font-semibold mb-1.5" style={{ color: 'var(--text)' }}>{concept.title}</h2>
              <p className="learn-concept-text mb-3" style={{ color: 'var(--text)' }}>{lead}</p>
              <InlineTryThis query={concept.tryThisQuery} label={concept.tryThisLabel} rhythm={concept.rhythm} clefs={concept.clefs} eight={concept.eight} descending={concept.descending} demo={concept.demo} names={noStaff} accent={accent}
                more={rest && <ReadMore about={concept.title} controls={`rest-${i}`} open={reading.has(i)} onToggle={() => read(i)} />} />
              {rest && <p id={`rest-${i}`} className={`learn-concept-text ${reading.has(i) ? '' : 'hidden print:block'}`} style={{ color: 'var(--text-muted)' }}>{rest}</p>}
            </section>
            );
          })}

          {/* ─── Songs ─────────────────────────────────────────────────── */}
          {songRefs.length > 0 && (
            <section data-section="songs" className={`mb-12 rounded-xl p-4 ${sectionClass}`} style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border-subtle)' }}>
              <h2 className="type-label mb-3" style={{ color: accentText(accent) }}>{t('songRef.title')}</h2>
              <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {songRefs.map((ref, i) => (
                  <div key={i} className={`py-2.5 ${i === 0 ? 'pt-0' : ''}`}>
                    <div className="text-ui">
                      <span className="font-semibold" style={{ color: 'var(--text)' }}>{ref.song}</span>
                      <span className="ml-1.5" style={{ color: 'var(--text-muted)' }}>{ref.artist}</span>
                    </div>
                    <p className="text-ui mt-0.5" style={{ color: 'var(--text-muted)' }}>{ref.context}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ─── On your piano / guitar: the practice tasks ─────────────── */}
          {module.tasks.length > 0 && (
            <section data-section="tasks" className={`mb-12 rounded-xl border overflow-hidden ${sectionClass}`} style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="px-4 py-3 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--card)' }}>
                <h2 className="type-label">{t(instrument === 'guitar' ? 'lesson.tasksGuitar' : 'lesson.tasksPiano')}</h2>
                <span className="text-ui tabular-nums" style={{ color: 'var(--text-muted)' }}>{completedTaskCount}/{module.tasks.length}</span>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {module.tasks.map((task, i) => {
                  const done = isTaskCompleted(module.id, task.id);
                  const openQuery = taskTry?.taskId === task.id ? taskTry.query : null;
                  return (
                    <div key={task.id} data-section={`task-${i}`} className={sectionClass}>
                      <div
                        onClick={() => onToggleTask(module.id, task.id)}
                        className="w-full text-left px-4 py-3 flex items-start gap-3 cursor-pointer"
                      >
                        <button
                          type="button"
                          aria-pressed={done}
                          aria-label={taskText(task.instruction, phraseLabel)}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTask(module.id, task.id);
                          }}
                          className="-ml-3 -my-2.5 w-(--tap) h-(--tap) flex items-center justify-center shrink-0"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 ${done ? 'bg-emerald-500/20' : ''}`}
                            style={{ borderColor: done ? 'var(--success-text)' : 'var(--text-muted)' }}
                          >
                            <AnimatePresence>
                              {done && (
                                <m.svg initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={SPRING_BOUNCY} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--success-text)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </m.svg>
                              )}
                            </AnimatePresence>
                          </span>
                        </button>
                        <span className={`text-ui ${done ? 'line-through' : ''}`} style={{ color: 'var(--text-muted)' }}>
                          {renderTaskInstruction(task.instruction, (query) => setTaskTry((cur) => (cur?.taskId === task.id && cur.query === query ? null : { taskId: task.id, query })), accent, openQuery, phraseLabel)}
                        </span>
                      </div>
                      {openQuery && (
                        <div className="px-4 pb-3">
                          <InlineTryThis compact query={openQuery} label={demoQueries(task, openQuery).map((q) => `‘${phraseLabel(q)}’`).join(' → ')} demo={task.demos?.[openQuery]} names={noStaff} accent={accent} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ─── Check ─────────────────────────────────────────────────── */}
          <section data-section="check" className={`mb-10 ${sectionClass}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 py-4 rounded-2xl" style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border-subtle)' }} data-testid="check-card">
              <ExercisesState state={exercisesState} accent={accent} onRetry={onRetryExercises} t={t} />
              {exercisesState === 'ready' && (hasExercises ? (
                <>
                  <div className="min-w-0">
                    <h2 className="text-body font-semibold" style={{ color: 'var(--text)' }}>
                      {exercisesPassed ? t('lesson.checkPassed') : t('lesson.ready')}
                    </h2>
                    <p className="text-ui" style={{ color: 'var(--text-muted)' }}>
                      {t('lesson.readyMeta', { count: exercises.length, minutes: Math.max(1, Math.ceil((exercises.length * 20) / 60)) })}
                    </p>
                    {!isModuleCompleted && exercisesPassed && !allTasksDone && (
                      <p className="text-ui mt-1" style={{ color: 'var(--text-muted)' }}>{t('lesson.tasksLeft', { count: tasksLeft })}</p>
                    )}
                    {exercisesPassed && <>
                      <p className="text-ui mt-1" style={{ color: 'var(--text-muted)' }}>{t('lesson.passedMark', { score: passMark(exercises.length).toLocaleString(i18n.language || 'en'), total: exercises.length })}</p>
                      <p className="text-ui mt-1" style={{ color: 'var(--text-muted)' }}>{t('lesson.scoring')}</p>
                    </>}
                    {kept && (
                      <p className="text-ui mt-1" style={{ color: 'var(--text)' }} data-testid="check-kept">
                        {t(kept.kind === 'practice' ? 'backNav.practiceKept' : 'backNav.checkKept', { current: kept.run.index + 1, total: kept.run.order.length })}
                      </p>
                    )}
                  </div>
                  {!keptChoice && <div className="flex flex-wrap gap-2 max-sm:flex-col sm:shrink-0 sm:max-w-[60%]">
                    {kept && (
                      // The same test as the card (resumableCheck): a check that can no longer continue is dropped and the card goes.
                      <Button variant="primary" onClick={() => { if (resumeSaved()) onRunChange?.(true, 'user'); }} className="max-sm:w-full" data-testid="check-continue">
                        {t(kept.kind === 'practice' ? 'backNav.continuePractice' : 'backNav.continueCheck')}
                      </Button>
                    )}
                    {!isModuleCompleted && exercisesPassed && !allTasksDone && (
                      <Button variant={kept ? 'secondary' : 'primary'} onClick={() => jump('tasks')} className="max-sm:w-full">{t('lesson.goToTasks')}</Button>
                    )}
                    {!isModuleCompleted && canComplete && (
                      <Button variant={kept ? 'secondary' : 'primary'} onClick={complete} className="max-sm:w-full">{t('lesson.completeLesson')}</Button>
                    )}
                    <Button ref={startButton} variant={exercisesPassed || kept ? 'secondary' : 'primary'} onClick={() => { if (otherKept) setChoosing(true); else { startRun('check', exercises); onRunChange?.(true, 'user'); } }} className="max-sm:w-full" data-testid="check-start">
                      {/* A kept check goes when another starts: the button says so. */}
                      {t(kept?.kind === 'check' ? 'lesson.startOver' : exercisesPassed ? 'lesson.checkAgain' : 'lesson.startCheck')}
                    </Button>
                  </div>}
                </>
              ) : (
                <>
                  <p className="text-ui" style={{ color: 'var(--text-muted)' }}>{t('lesson.noCheck')}</p>
                  {!isModuleCompleted && canComplete && <Button variant="primary" onClick={complete}>{t('lesson.completeLesson')}</Button>}
                </>
              ))}
              {isModuleCompleted && <span className="text-ui text-success">{t('lesson.lessonComplete')}</span>}
            </div>
            {keptChoice}
          </section>

          {/* ─── A track's last lesson: its closing card (wave 2) ────────── */}
          {track && !nextModule && onOpenLevel && (
            <TrackEnding track={track} accent={accent} onOpenLevel={onOpenLevel} />
          )}

          {/* ─── Previous / next lesson ─────────────────────────────────── */}
          <div className="flex items-center justify-between gap-3 pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {prevModule ? (
              <button onClick={() => onNavigateModule(prevModule.id)} className="flex items-center gap-2 min-h-(--tap) py-1 text-ui text-left" style={{ color: 'var(--text-muted)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                <span>
                  <span className="block">{t('common.previous')}</span>
                  <span style={{ color: 'var(--text)' }}>{prevModule.title}</span>
                </span>
              </button>
            ) : <div />}
            {nextModule ? (
              <button onClick={() => onNavigateModule(nextModule.id)} className="flex items-center gap-2 min-h-(--tap) py-1 text-ui text-right" style={{ color: 'var(--text-muted)' }}>
                <span>
                  <span className="block">{t('lesson.nextLesson')}</span>
                  <span style={{ color: 'var(--text)' }}>{nextModule.title}</span>
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            ) : <div />}
          </div>

          <ReportMistakeLink moduleId={module.id} moduleTitle={module.title} />
        </div>
      </div>
      {showConfetti && <Confetti onComplete={() => setShowConfetti(false)} />}
    </div>
  );
}

function ExercisesState({ state, accent, onRetry, t }: { state: 'loading' | 'ready' | 'error'; accent: string; onRetry?: () => void; t: (k: string) => string }) {
  if (state === 'loading') {
    return <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--text-muted)' }} />;
  }
  if (state === 'error') {
    return (
      <div className="flex flex-col gap-2 items-start">
        <p className="text-ui" style={{ color: 'var(--text-muted)' }}>{t('learn.exercisesLoadError')}</p>
        <button
          onClick={onRetry}
          className="inline-flex items-center justify-center min-h-(--tap) px-4 py-2 rounded-lg text-ui font-medium"
          style={{ backgroundColor: `${accent}20`, color: accentText(accent), border: `1px solid ${accent}30` }}
        >
          {t('common.tryAgain')}
        </button>
      </div>
    );
  }
  return null;
}
