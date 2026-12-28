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
  /** What the picture shows of each beat, for whoever hears it. */
  const each = Array.from({ length: slots }, (_, i) => {
    const mine = hits.filter((h) => h.beat === i);
    const how = mine.some((h) => h.ok)
      ? w('on time', 'a tempo', 'a tiempo')
      : mine.length
        ? mine[0].off < 0
          ? w('early', 'cedo', 'antes')
          : w('late', 'tarde', 'después')
        : missed?.(i)
          ? w('not tapped', 'sem batida', 'sin toque')
          : '';
    return how && i + 1 + ' ' + how;
  }).filter(Boolean);
  const said =
    kept +
    ' ' +
    w('taps on the beat', 'batidas a tempo', 'toques a tiempo') +
    (each.length ? '. ' + each.join(', ') : '');
  return (
    <div
      className="ft-beats"
      role="img"
      aria-label={said}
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
