import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';

/** What to practise of a piece: all of it, or one line by itself. */
export function LinePick({
  lines,
  part,
  pick,
  silent,
}: {
  lines: number;
  part: number | null;
  pick: (part: number | null) => void;
  /** There is nothing to play in that one. */
  silent?: (line: number) => boolean;
}) {
  const { w } = useWords();
  const { line } = usePhrases();
  return (
    <select
      className="ft-pick"
      aria-label={w('What to practise', 'O que praticar', 'Qué practicar')}
      value={part ?? ''}
      onChange={({ target }) => pick(target.value === '' ? null : Number(target.value))}
    >
      <option value="">{w('All of it', 'Toda', 'Entera')}</option>
      {Array.from({ length: lines }, (_, i) => (
        <option key={i} value={i} disabled={silent?.(i)}>
          {line + (i + 1)}
          {silent?.(i) && w(': rests', ': pausas', ': silencios')}
        </option>
      ))}
    </select>
  );
}
