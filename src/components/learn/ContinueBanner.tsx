import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import type { CurriculumModule, CurriculumUnit, CurriculumLevel } from '../../core/types/curriculum';
import { Card } from '../ui/Card';
import { accentText } from '../../design/tokens/learnColors';
import '../../i18n/learnWords/index.ts';
import { studio } from '../../studio/session.ts';

interface ContinueBannerProps {
  module: CurriculumModule;
  unit: CurriculumUnit;
  level: CurriculumLevel;
  onClick: () => void;
  /** The line under the title in place of "Level n · unit · subtitle" (a track lesson names no level). */
  context?: string;
}

export function ContinueBanner({ module, unit, level, onClick, context }: ContinueBannerProps) {
  const { t } = useTranslation();
  const accent = level.accentColor;

  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="mb-8"
    >
      <Card
        variant="interactive"
        accentColor={accent}
        accentEdge="all"
        accentStrength="strong"
        onClick={onClick}
        padding="none"
        className="px-4 py-3.5 transition-all duration-200 group hover:scale-[1.005]"
      >
      <div className="flex items-center justify-between">
        <div>
          <span
            className="text-caption font-bold uppercase tracking-widest"
            style={{ color: accentText(accent) }}
          >
            {/* Studio's course has a "Continue" of its own on Home. */}
            {t(studio ? 'learnWords.library.goOn' : 'common.continue')}
          </span>
          <h2 className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text)' }}>
            {module.title}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-dim)' }}>
            {/* unit.title is empty when the banner was built from the static
                index because the level could not load (offline, W9-19). */}
            {context ?? [t('learn.level', { n: level.number }), unit.title, module.subtitle].filter(Boolean).join(' \u00b7 ')}
          </p>
        </div>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke={accentText(accent)}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 group-hover:translate-x-0.5 transition-transform"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
      </Card>
    </m.div>
  );
}
