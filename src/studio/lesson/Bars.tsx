import type { CSSProperties } from 'react';
import { useWords } from '../words';

interface Bar {
  /** How many beats it lasts. */
  beats: number;
  /** Not known yet, already played, or sounding now. */
  hidden?: boolean;
  have?: boolean;
  on?: boolean;
}
/** Notes as bars over the beats they last: length, before any notation. */
export function Bars({
  rows,
  beats,
  at,
}: {
  rows: readonly (readonly Bar[])[];
  beats: number;
  at?: number | null;
}) {
  const { w } = useWords();
  const said = rows.map((row) => row.map((b) => (b.hidden ? '?' : b.beats)).join(', ')).join(' · ');
  return (
    <div
      className="ft-bars"
      role="img"
      aria-label={w('Beats: ', 'Tempos: ', 'Tiempos: ') + said}
      style={{ '--n': beats } as CSSProperties}
    >
      {rows.map((row, r) => (
        <div key={r}>
          {row.map((bar, i) => (
            <i
              key={i}
              data-hidden={bar.hidden || undefined}
              data-have={bar.have || undefined}
              data-on={bar.on || undefined}
              style={{ '--long': bar.hidden ? 1 : bar.beats } as CSSProperties}
            />
          ))}
        </div>
      ))}
      <ol aria-hidden="true">
        {Array.from({ length: beats }, (_, i) => (
          <li key={i} data-on={at === i || undefined}>
            {i + 1}
          </li>
        ))}
      </ol>
    </div>
  );
}
