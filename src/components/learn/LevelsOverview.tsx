import { useMemo, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { isOptionalModuleId } from '../../core/constants/optionalCurriculum';
import type { CurriculumLevel, CurriculumModule, CurriculumProgress, CurriculumUnit } from '../../core/types/curriculum';
import type { ContentLanguage } from '../../i18n/content/types';
import {
  LEVEL_METADATA,
  computeLevelStateMeta,
  getLevelCompletedCountMeta,
  loadLevel,
} from '../../data/curriculumLoader';
import type { LevelMeta } from '../../data/curriculumLoader';
import { findNextModuleEntry } from '../../data/nextModule';
import type { ModuleIndexEntry } from '../../data/moduleIndex';
import { translateLevelMetadata } from '../../i18n/content/levelMetaResolver';
import { ContinueBanner } from './ContinueBanner';
import { ReviewQueue } from './ReviewQueue';
import { LevelCard } from './LevelCard';
import { ProgressBar } from './ProgressBar';
import '../../i18n/learnWords/index.ts';
import { useAppStore } from '../../state/store.ts';
import { isFresh, useLearnSessionStore } from '../../state/learnSessionStore.ts';
import { useLearnerProfile } from '../../state/learnerProfile.ts';
import type { TrackInfo } from '../../data/tracks';
import { TrackSection } from './tracks/TrackCard';
import { overviewTracks, trackContinue } from './tracks/trackOverview';
import { MODULE_INDEX } from '../../data/moduleIndex';
import { loadModuleIndex } from '../../data/moduleIndexI18n';
import { useLocalizedModuleIndex } from '../../hooks/useLocalizedModuleIndex';

/** The Continue card's lesson, from the static index: nothing has to load for it. */
function nextUp(entry: ModuleIndexEntry, meta: LevelMeta, title: string, subtitle: string) {
  const module: CurriculumModule = {
    id: entry.id, unitId: entry.unitId, levelId: entry.level, title, subtitle,
    objectives: [], concepts: [], tasks: [], prerequisites: [],
  };
  const unit: CurriculumUnit = {
    id: entry.unitId, levelId: entry.level, title: '', description: '', icon: '', modules: [module],
  };
  const level: CurriculumLevel = { ...meta, units: [unit] };
  return { module, unit, level };
}

interface LevelsOverviewProps {
  progress: CurriculumProgress;
  onOpenLevel: (levelId: string) => void;
  /** `section`: the part of it that was read last. */
  onOpenModule: (moduleId: string, unitId: string, levelId: string, section?: string) => void;
  onStartReview?: (moduleId: string) => void;
  /** Opens a starting track's page (wave 2). Without it, no track cards. */
  onOpenTrack?: (track: TrackInfo) => void;
}

export function LevelsOverview({
  progress,
  onOpenLevel,
  onOpenModule,
  onStartReview,
  onOpenTrack,
}: LevelsOverviewProps) {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language) as ContentLanguage;
  // The starting tracks (wave 2): a guided learner's own track at the top;
  // for everyone else (the owner) below the level grid, so nothing above it
  // moves. Static data only.
  const profile = useLearnerProfile();
  const tracks = useMemo(() => overviewTracks(profile), [profile]);

  const translatedMeta = useMemo(
    () => translateLevelMetadata(LEVEL_METADATA, language),
    [language],
  );

  // The Continue card (audit W9-10 / W9-19): which lesson comes next, and its
  // words, are in the static index, so the card stands there at once and stays
  // as it is. Until release 53 it waited for the lesson's whole level, and a
  // newcomer saw a "Start Your Journey" card that changed into it under the
  // finger. A learner who came in by a track's door continues in that track
  // while it has a lesson left (the seat's decision S-1).
  // A lesson that was open and is not completed yet comes before either: it is the one that is continued.
  const last = useLearnSessionStore((s) => s.last);
  const resume = last && isFresh(last.at) && !progress.completedModules.includes(last.moduleId) ? last : null;
  const trackLesson = useMemo(() => trackContinue(profile, progress.completedModules), [profile, progress.completedModules]);
  const trackNext = resume && resume.moduleId !== trackLesson?.moduleId ? null : trackLesson;
  const nextEntry = useMemo(
    () => (resume ? MODULE_INDEX.find((md) => md.id === resume.moduleId) : trackNext ? MODULE_INDEX.find((md) => md.id === trackNext.moduleId) : findNextModuleEntry(progress)),
    [progress, resume, trackNext],
  );
  const localizedIndex = useLocalizedModuleIndex(language);
  // The Portuguese and Spanish titles are a small file of their own: until it
  // is here the card keeps their place empty; if it cannot come, English.
  const [noTitlesIn, setNoTitlesIn] = useState<ContentLanguage | null>(null);
  useEffect(() => {
    if (language === 'en') return;
    let current = true;
    void loadModuleIndex(language).then((index) => { if (current && !index) setNoTitlesIn(language); });
    return () => { current = false; };
  }, [language]);
  const banner = useMemo(() => {
    const meta = nextEntry && translatedMeta.find((l) => l.id === (trackNext ? trackNext.track.levelId : nextEntry.level));
    if (!nextEntry || !meta) return null;
    const [title, subtitle] = localizedIndex?.titles[nextEntry.id]
      ?? (language === 'en' || localizedIndex || noTitlesIn === language ? [nextEntry.title, nextEntry.subtitle] : ['\u00a0', '']);
    return {
      ...nextUp(nextEntry, meta, title, subtitle),
      context: trackNext ? `${t(`tracks.${trackNext.track.id}.title`)} \u00b7 ${t('tracks.lesson', { n: trackNext.lesson })}` : undefined,
    };
  }, [nextEntry, trackNext, translatedMeta, localizedIndex, noTitlesIn, language, t]);
  // The lesson it opens is in that level's file: fetched now, so that the tap finds it here (a track's page fetches its own).
  const nextLevel = trackNext ? undefined : nextEntry?.level;
  useEffect(() => { if (nextLevel) loadLevel(nextLevel, language).catch(() => {}); }, [nextLevel, language]);

  const totalModules = translatedMeta.reduce((s, l) => s + l.moduleCount, 0);
  const totalCompleted = progress.completedModules.filter((id) => !isOptionalModuleId(id)).length;

  // Split levels: main track (l1-l8) and parallel (l9)
  const mainLevels = translatedMeta.filter((l) => !l.parallel);
  const parallelLevels = translatedMeta.filter((l) => l.parallel);

  const getLevelState = useCallback(
    (meta: LevelMeta) => computeLevelStateMeta(meta, LEVEL_METADATA, progress.completedModules, progress.unlockedLevels),
    [progress.completedModules, progress.unlockedLevels],
  );

  const getCompletedCount = useCallback(
    (meta: LevelMeta) => getLevelCompletedCountMeta(meta.id, progress.completedModules),
    [progress.completedModules],
  );

  return (
    <div className="max-w-3xl mx-auto px-5 max-sm:px-3 py-6 max-sm:py-4 pb-24">
      {/* Header */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-bold learn-serif mb-1.5" style={{ color: 'var(--text)' }}>
          {t('learnWords.library.title')}
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
          {t('learnWords.library.subtitle')}
        </p>

        <div className="mt-4 flex items-center gap-4">
          <div className="flex-1">
            <ProgressBar
              percent={totalModules > 0 ? (totalCompleted / totalModules) * 100 : 0}
              color="var(--accent)"
              height={6}
            />
          </div>
          <span className="text-xs tabular-nums shrink-0" style={{ color: 'var(--text-dim)' }}>
            {t('learnWords.library.total', { done: totalCompleted, count: totalModules })}
          </span>
        </div>

      </m.div>

      {/* Start here: the learner's own track, then the other one (wave 2) */}
      {onOpenTrack && tracks.startHere && (
        <>
          <TrackSection
            heading={t('tracks.startHere')}
            tracks={[tracks.startHere]}
            completedModules={progress.completedModules}
            onOpen={onOpenTrack}
            testId="tracks-start-here"
            className="mb-6"
          />
          <TrackSection
            heading={t('tracks.otherWays')}
            tracks={tracks.others}
            completedModules={progress.completedModules}
            onOpen={onOpenTrack}
            testId="tracks-other"
            className="mb-8"
          />
        </>
      )}

      {/* The learner's track while it has a lesson left (S-1), else the levels' next lesson */}
      {banner && (
        <ContinueBanner
          module={banner.module}
          unit={banner.unit}
          level={banner.level}
          context={banner.context}
          onClick={() => onOpenModule(banner.module.id, banner.unit.id, banner.level.id, resume?.section ?? undefined)}
        />
      )}

      {/* Review Queue */}
      {onStartReview && (
        <ReviewQueue progress={progress} onStartReview={onStartReview} />
      )}

      {/* Level cards grid */}
      <div className="grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-4 mb-8">
        {mainLevels.map((level, i) => (
          <LevelCard
            key={level.id}
            level={level}
            state={getLevelState(level)}
            completedModuleCount={getCompletedCount(level)}
            index={i}
            onClick={() => onOpenLevel(level.id)}
          />
        ))}
      </div>

      {/* Parallel track divider */}
      {parallelLevels.length > 0 && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-4 mb-4"
          >
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--card-hover)' }} />
            <span className="type-section">
              {t('learn.parallelTrack')}
            </span>
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--card-hover)' }} />
          </m.div>

          <div className="grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-4">
            {parallelLevels.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                state={getLevelState(level)}
                completedModuleCount={getCompletedCount(level)}
                index={mainLevels.length + i}
                onClick={() => onOpenLevel(level.id)}
              />
            ))}
          </div>
        </>
      )}

      {/* Other ways in: both tracks, below the level grid (wave 2) */}
      {onOpenTrack && tracks.place === 'below' && (
        <TrackSection
          heading={t('tracks.otherWays')}
          tracks={tracks.others}
          completedModules={progress.completedModules}
          onOpen={onOpenTrack}
          testId="tracks-other"
          className="mt-8"
        />
      )}
    </div>
  );
}
