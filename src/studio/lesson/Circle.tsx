import { useWords } from '../words';
import { useKeyNames } from './useKeyNames';

/** So many fifths up from C, or below nought down: twelve of them close the circle. */
const ALL = Array.from({ length: 12 }, (_, i) => (i > 6 ? i - 12 : i));

interface Props {
  /** The key that is marked, and those already met. */
  at?: number;
  met?: readonly number[];
  /** In the middle. */
  center?: string;
  big?: boolean;
}
const [R, DOT] = [81, 18];
/** The twelve keys round a circle, each a fifth up from the one before it. */
export function Circle({ at, met = [], center, big }: Props) {
  const { w } = useWords();
  const { major } = useKeyNames();
  return (
    <svg
      className="ft-fifths"
      data-big={big || undefined}
      viewBox="-101 -101 202 202"
      role="img"
      aria-label={
        w('Circle of fifths: ', 'Círculo de quintas: ', 'Círculo de quintas: ') +
        ALL.map(major).join(', ') +
        (at === undefined ? '' : w('. Marked: ', '. Marcada: ', '. Marcada: ') + major(at)) +
        (center ? '. ' + center : '')
      }
    >
      <circle className="ft-ring" r={R} />
      {ALL.map((k, i) => {
        const turn = (i / 12) * 2 * Math.PI;
        return (
          <g
            key={k}
            transform={`translate(${R * Math.sin(turn)} ${-R * Math.cos(turn)})`}
            data-look={k === at ? 'on' : met.includes(k) ? 'have' : undefined}
          >
            <circle r={DOT} />
            <text y={5.4}>{major(k)}</text>
          </g>
        );
      })}
      {center && (
        <text className="ft-center" y={11}>
          {center}
        </text>
      )}
    </svg>
  );
}
