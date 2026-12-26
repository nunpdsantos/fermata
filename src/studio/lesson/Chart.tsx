import { useWords } from '../words';
import { starts } from './pulse';
import type { Look } from './layOut';

interface Props {
  names: readonly string[];
  /** Beats of each, and in a bar; without them, all are alike. */
  beats?: readonly number[];
  bar?: number;
  /** Bars in a row. */
  row?: number;
  /** Rows on the screen at a time. */
  rows?: number;
  look?: (i: number) => Look | undefined;
  /** The one to keep in view, where there are more rows than that. */
  follow?: number;
  big?: boolean;
}
/** Chords in the order they are played, as a songbook lines them up: one box for each, as wide as it is long. */
export function Chart({ names, beats, bar = 4, row = 4, rows = 2, look, follow = 0, big }: Props) {
  const { w } = useWords();
  const from = beats ? starts(beats) : names.map((_, i) => i * bar);
  const rowOf = (i: number) => Math.floor(from[i] / (bar * row));
  const last = rowOf(names.length - 1);
  /** Two rows at a time, or so: the one being played, and the next. */
  const first = Math.min(rowOf(Math.min(follow, names.length - 1)), Math.max(0, last - rows + 1));
  return (
    <div
      className="ft-chart"
      data-big={big || undefined}
      data-rows={rows > 2 || undefined}
      role="img"
      aria-label={w('Chords: ', 'Acordes: ', 'Acordes: ') + names.join(', ')}
    >
      {Array.from({ length: rows }, (_, i) => first + i).map(
        (r) =>
          r <= last && (
            <div key={r}>
              {names.map(
                (name, i) =>
                  rowOf(i) === r && (
                    <span
                      key={i}
                      data-look={look?.(i)}
                      data-long={name.length > 3 || undefined}
                      style={{ flexGrow: beats?.[i] ?? 1 }}
                    >
                      {name}
                    </span>
                  ),
              )}
            </div>
          ),
      )}
    </div>
  );
}
