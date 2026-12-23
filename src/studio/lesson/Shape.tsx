import type { CSSProperties } from 'react';
import { useWords } from '../words';
import { moveTo, OCTAVE, type Move } from './highLow';

interface ShapeProps {
  notes: number[];
  slots: number;
  /** How many of the steps are there already. */
  have: number;
  at: number | null;
  /** The sign on the step still to come: which way to go, or a question. */
  next?: string;
}
/** Notes as steps, each as high as it sounds: a tune's shape before any notation. */
export function Shape({ notes, slots, have, at, next }: ShapeProps) {
  const { w } = useWords();
  const moves: Record<Move, string> = {
    higher: w('up', 'sobe', 'sube'),
    same: w('the same', 'igual', 'igual'),
    lower: w('down', 'desce', 'baja'),
  };
  const lo = Math.min(...notes);
  const span = Math.max(OCTAVE, Math.max(...notes) - lo);
  const said = notes.slice(1).map((n, i) => moves[moveTo(notes[i], n)]);
  /** A step still to come stands by the last one, until it is known. */
  const height = (i: number) => (notes.length ? (notes[Math.min(i, notes.length - 1)] - lo) / span : 0);
  return (
    <div
      className="ft-shape"
      role="img"
      aria-label={
        w('The shape of the notes', 'O desenho das notas', 'El dibujo de las notas') +
        (said.length ? ': ' + said.join(', ') : '')
      }
    >
      {Array.from({ length: slots }, (_, i) => {
        const coming = next !== undefined && i === have;
        return (
          <i
            key={i}
            data-empty={i >= notes.length || undefined}
            data-have={i < have || undefined}
            data-on={at === i || undefined}
            data-next={coming || undefined}
            style={{ '--up': i < notes.length || coming ? height(i) : 0 } as CSSProperties}
          >
            {coming && <b>{next}</b>}
          </i>
        );
      })}
    </div>
  );
}
