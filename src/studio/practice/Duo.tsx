import { Figure } from '../lesson/Figure';
import { NoteShape, Ties } from '../lesson/NoteShape';
import { CLEF } from '../lesson/glyphs';
import { columnsOf, figuresOf, layOut, S, type Look } from '../lesson/layOut';
import { countedIn, exact, starts } from '../lesson/pulse';
import { write } from '../lesson/spelling';
import type { Sound, Tune } from '../lesson/staff';
import { useWords } from '../words';

export type Hand = 'high' | 'low';
export type Duet = Record<Hand, Tune<Sound>>;
interface Props {
  duet: Duet;
  /** The upper line is a tune, on a staff; else both are rhythms, each on a line of its own. */
  staff?: boolean;
  look?: (hand: Hand, i: number) => Look | undefined;
  /** What stands before each line: which hand plays it. */
  names?: Record<Hand, string>;
}
/** Two lines that go together, what sounds at the same time one over the other, and the beats counted under both. */
export function Duo({ duet, staff, look, names }: Props) {
  const { w } = useWords();
  const { high, low } = duet;
  const { bar = 4, unit = 1 } = high;
  const written = { high: write(high), low: write(low) };
  const more = { bar, unit, meter: true, key: high.signature };
  const columns = columnsOf([written.high, written.low], more);
  const upper = layOut(written.high, 'plain', 'line', { ...more, columns, ...(!staff && { voice: 'up' }) });
  const lower = layOut(written.low, 'plain', 'line', { ...more, columns, voice: 'down' });
  const width = columns.width * S;
  // Room between them for the time signature: one for both, or under a staff its own.
  const [top, second] = [(upper.height + (staff ? 1.3 : 1)) * S, lower.height * S];
  const height = top + second + 18;
  const ends = width - 6.5;
  const figures = figuresOf(bar, unit);
  const counted = [...columns.at].flatMap(([beat, { left, wide }]) => {
    const n = exact((beat % bar) / countedIn(unit));
    const said = n % 1 === 0 ? String(n + 1) : n % 1 === 0.5 ? w('&', 'e', 'y') : '';
    return said ? [{ beat, said, x: left * S + Math.min(wide, 2.05) * 4.4 }] : [];
  });
  const say = (tune: Tune<Sound>) =>
    starts(tune.beats)
      .flatMap((b, i) => (tune.notes[i] === null ? [] : [exact(b) + 1]))
      .join(', ');
  const signature = (at: number, middle: number) =>
    figures.map((n, i) => (
      <Figure key={i} n={n} x={at * S + 1} y={middle + (i ? S : -S)} wide={figures[0] > 9} />
    ));
  const part = (hand: Hand, drawn: typeof upper, down: number) => {
    const onStaff = staff && hand === 'high';
    const lines = onStaff ? [0, 1, 2, 3, 4] : [2];
    return (
      <g key={hand} transform={`translate(0 ${down})`}>
        {drawn.placed.map((note, i) => {
          const how = look?.(hand, i);
          return (
            (how === 'on' || how === 'next') && (
              <rect
                key={i}
                className="ft-here"
                data-look={how}
                x={note.left * S}
                y={2}
                width={Math.min(note.wide, 3) * S}
                height={drawn.height * S - 4}
                rx={5}
              />
            )
          );
        })}
        <g className="ft-lines">
          {lines.map((line) => (
            <path key={line} d={`M${onStaff ? 6 : 24} ${drawn.y(line)}H${ends}`} />
          ))}
        </g>
        {onStaff ? (
          <path className="ft-figure" d={CLEF} transform={`translate(8 ${drawn.y(1)})`} />
        ) : (
          names && (
            <text x={13} y={drawn.y(2) + 6}>
              {names[hand]}
            </text>
          )
        )}{' '}
        {staff && signature(drawn.clef, drawn.y(2))}
        {drawn.placed.map((note, i) => (
          <NoteShape key={i} note={note} y={drawn.y} look={look?.(hand, i)} />
        ))}
        <Ties placed={drawn.placed} y={drawn.y} />
      </g>
    );
  };
  const [first, last] = [staff ? upper.y(4) : upper.y(2) - 14, top + lower.y(2) + 14];
  return (
    <div className="ft-paper ft-duo" data-staff={staff || undefined}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={
          `${figures.join('/')}. ` +
          (staff
            ? w(
                'Tune above, rhythm below on ',
                'Melodia em cima, ritmo em baixo nos tempos ',
                'Melodía arriba, ritmo abajo en los tiempos ',
              )
            : w('Right hand on ', 'Mão direita nos tempos ', 'Mano derecha en los tiempos ') +
              say(high) +
              w('. Left hand on ', '. Mão esquerda nos tempos ', '. Mano izquierda en los tiempos ')) +
          say(low)
        }
      >
        {part('high', upper, 0)}
        {part('low', lower, top)}
        {!staff && signature(upper.clef, (upper.y(2) + top + lower.y(2)) / 2)}
        <g className="ft-lines">
          {[...columns.at.values()].map(
            ({ bar }) => bar && <path key={bar} d={`M${bar * S} ${first}V${last}`} />,
          )}
          <path d={`M${ends} ${first}V${last}`} />
        </g>
        {counted.map(({ beat, said, x }) => (
          <text key={beat} x={x} y={height - 5}>
            {said}
          </text>
        ))}
      </svg>
    </div>
  );
}
