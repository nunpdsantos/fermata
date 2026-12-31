/**
 * MasteryMap — per-family mastery overview with a stacked tier bar and an
 * enable toggle per family.
 *
 * The bar segments (new / learning / review / byHeart) are proportions of the
 * family's bank total. Tapping a row's toggle writes settings.families (same
 * state DrillSettings edits). Header shows the global by-heart total and the
 * due-today count. A Back button returns to the previous sub-screen.
 *
 * Tier colours are theme TEXT tokens (≥ 3:1 against the track in both themes,
 * W11-A: the pastel palette hues were ~1.4–2.3:1) plus a neutral for 'new'.
 * The family name is a toggle chip (pressed = drilled; D-28 choice-chip look).
 *
 * Wave 2, "Follow my lessons": while the switch is in force (`follow` given)
 * the topic choices are set aside, so the family name is plain text, and a
 * locked topic names the lesson that opens it (a part-open one, what is open
 * so far). Without `follow` the map is exactly as before.
 */
import { useTranslation } from 'react-i18next';
import { DRILL_FAMILIES } from '../../core/types/drill';
import type { DrillFamily, DrillItem, ItemSrsState } from '../../core/types/drill';
import { ChoiceChip } from '../ui/ChoiceChip';
import { IconButton } from '../ui/Button';
import {
  computeMasteryByFamily,
  computeReadingMastery,
  dueTodayCount,
  totalByHeart,
  type FamilyMastery,
} from './masterySelectors';
import { FollowCaption, type FollowInfo } from './FollowLessons';

interface MasteryMapProps {
  bank: DrillItem[];
  items: Record<string, ItemSrsState>;
  /** The topics in force; one absent is off. */
  families: Partial<Record<DrillFamily, boolean>>;
  /** Current time (ms epoch) — injected so the view layer owns Date.now. */
  now: number;
  onToggleFamily: (family: DrillFamily, enabled: boolean) => void;
  onBack: () => void;
  /** Following the lessons (wave 2): what they open. Absent = the map as before. */
  follow?: FollowInfo | null;
}

/** Tier → bar color. 'new' uses a neutral surface token (no semantic weight). */
const TIER_COLOR = {
  new: 'color-mix(in srgb, var(--text-dim) 35%, transparent)',
  learning: 'var(--warning-text)', // amber
  review: 'var(--deg-ink-1)', // blue
  byHeart: 'var(--success-text)', // emerald
} as const;

const TIER_ORDER = ['byHeart', 'review', 'learning', 'new'] as const;

function StackedBar({ m }: { m: FamilyMastery }) {
  // Guard against a 0-total family (e.g. a future family with no items yet).
  const total = m.total || 1;
  return (
    <div
      className="flex h-2 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: 'color-mix(in srgb, var(--text-dim) 12%, transparent)' }}
    >
      {TIER_ORDER.map((tier) => {
        const count = tier === 'new' ? m.newCount : m[tier];
        if (count === 0) return null;
        return (
          <div
            key={tier}
            style={{
              width: `${(count / total) * 100}%`,
              backgroundColor: TIER_COLOR[tier],
            }}
          />
        );
      })}
    </div>
  );
}

export function MasteryMap({
  bank,
  items,
  families,
  now,
  onToggleFamily,
  onBack,
  follow = null,
}: MasteryMapProps) {
  const { t } = useTranslation();
  const mastery = computeMasteryByFamily(bank, items);
  const reading = computeReadingMastery(bank, items);
  const byHeart = totalByHeart(mastery);
  const due = dueTodayCount(bank, items, now);
  /** What the bar beside it is filled with: what is known by heart, and what is on its way there. */
  const counted = (m: FamilyMastery) => {
    const begun = m.learning + m.review;
    return t(begun ? 'drill.mastery.countsBegun' : 'drill.mastery.counts', { byHeart: m.byHeart, begun, total: m.total });
  };

  return (
    <div className="flex flex-col gap-5 py-4">
      {/* Header: back + title + headline counts */}
      <div className="flex items-center gap-2">
        <IconButton
          onClick={onBack}
          aria-label={t('drill.mastery.back')}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          }
        />
        <h2 className="text-title font-semibold" style={{ color: 'var(--text)' }}>
          {t('drill.mastery.title')}
        </h2>
      </div>

      <div className="flex items-center gap-4 px-1">
        {/* Text, not a bar fill: theme-aware success text (W0-03). */}
        <span className="text-sm font-medium text-success">
          {t('drill.mastery.byHeartTotal', { count: byHeart })}
        </span>
        <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('drill.mastery.dueToday', { count: due })}
        </span>
      </div>

      {/* Per-family rows */}
      <ul className="flex flex-col gap-3">
        {DRILL_FAMILIES.map((family) => {
          const m = mastery[family];
          const enabled = families[family] === true;
          return (
            <li key={family} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                {follow ? (
                  <span className="text-ui font-medium" style={{ color: 'var(--text)' }} data-family-name={family}>
                    {t(`drill.families.${family}`)}
                  </span>
                ) : (
                <ChoiceChip pressed={enabled} onClick={() => onToggleFamily(family, !enabled)}>
                  {t(`drill.families.${family}`)}
                </ChoiceChip>
                )}
                <span className="text-caption tabular-nums" style={{ color: 'var(--text-dim)' }}>
                  {counted(m)}
                </span>
              </div>
              <StackedBar m={m} />
              {follow && <FollowCaption info={follow} family={family} />}
              {family === 'read' && (
                <ol className="flex flex-col gap-2 pl-3 mt-2">
                  {reading.map((stage, i) => (
                    <li key={i} data-reading-stage={i + 1}>
                      <div className="flex flex-wrap justify-between gap-x-2 text-caption mb-1" style={{ color: 'var(--text-muted)' }}>
                        <span>{t(`drill.reading.stages.${i + 1}`)}</span>
                        <span>{counted(stage)}</span>
                      </div>
                      <StackedBar m={stage} />
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
