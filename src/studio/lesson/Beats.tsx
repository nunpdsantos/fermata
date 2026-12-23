import type { CSSProperties } from 'react';
import { useWords } from '../words';
import type { Hit } from './pulse';

interface BeatsProps {
  slots: number;
  /** Where each tap fell: on its beat, or beside it. */
  hits: readonly Hit[];
  /** The beat sounding now. */
  at?: number | null;
  /** The first of every so many is stronger. */
  group?: number;
  /** From this beat on nothing sounds. */
  silent?: number;
  /** Over: the beats asked for and not met say so. */
  missed?: (beat: number) => boolean;
}
/** A row of beats, and the learner's taps on them: early stands to the left, late to the right. */
export function Beats({ slots, hits, at, group, silent, missed }: BeatsProps) {
  const { w } = useWords();
  const kept = hits.filter((h) => h.ok).length;
  return (
    <div
      className="ft-beats"
      role="img"
      aria-label={kept + ' ' + w('taps on the beat', 'batidas a tempo', 'toques a tiempo')}
    >
      {Array.from({ length: slots }, (_, i) => (
        <i
          key={i}
          data-weak={(group && i % group !== 0) || undefined}
          data-silent={(silent !== undefined && i >= silent) || undefined}
          data-on={at === i || undefined}
          data-missed={(missed?.(i) && !hits.some((h) => h.beat === i && h.ok)) || undefined}
        >
          {hits.map(
            (h, k) =>
              h.beat === i && (
                <b
                  key={k}
                  data-verdict={h.ok ? 'right' : 'wrong'}
                  style={{ '--off': Math.max(-0.5, Math.min(0.5, h.off)) } as CSSProperties}
                />
              ),
          )}
        </i>
      ))}
    </div>
  );
}
