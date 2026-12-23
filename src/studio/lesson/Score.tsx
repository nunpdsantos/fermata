import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useWords } from '../words';
import { CLEF_ROOM, layOut, S, type Look, type Size, type Written } from './layOut';
import { stepOf } from './staff';
import { usePlaces } from './usePlaces';

/**
 * The treble clef: the outline of Bravura's own (U+E050), © Steinberg Media
 * Technologies GmbH, SIL Open Font License 1.1 (the licence is in
 * public/fonts/fermata-accidentals-OFL.txt), scaled so that one staff space is
 * 10, with the G line at 0.
 */
const CLEF =
  'M15 -16.6Q15 -17 15 -17.1Q15.1 -17.2 15.3 -17.4Q18.6 -20.4 20.7 -24.2Q22.8 -28 22.9 -32.6Q22.9 -35.2 22.2 -37.7Q21.5 -40.1 20.3 -41.9Q19.8 -42.6 19.2 -43.2Q18.6 -43.9 18.2 -43.9Q17.8 -43.9 17 -43.3Q16.2 -42.7 15.6 -42Q13.4 -39.5 12.5 -36.1Q11.6 -32.8 11.7 -29.6Q11.7 -27.8 11.8 -26Q12 -24.3 12.2 -23Q12.3 -22.7 12.3 -22.5Q12.2 -22.3 11.9 -22Q7.4 -18.5 3.8 -14Q0.2 -9.5 0 -3.5Q0 1.9 3.6 5.9Q7.2 9.9 14.6 10.1Q15.3 10.1 16 10Q16.7 10 17.3 9.8Q17.6 9.8 17.8 9.8Q17.9 9.8 17.9 10.2Q18.3 12.3 18.6 14.5Q19 16.8 19 18.2Q18.8 22.5 16.7 23.8Q14.6 25 12.6 24.9Q11 24.8 10.2 24.5Q9.4 24.1 9.4 23.7Q9.4 23.5 9.7 23.4Q10 23.2 10.7 23Q11.7 22.8 12.5 21.9Q13.4 21 13.4 19.3Q13.4 17.6 12.4 16.4Q11.4 15.2 9.6 15.2Q7.5 15.2 6.4 16.6Q5.3 17.9 5.3 19.8Q5.2 21.9 6.8 24Q8.4 26.2 12.9 26.3Q15.1 26.4 17.8 24.9Q20.5 23.3 20.8 18.3Q20.7 16.5 20.4 14.1Q20 11.7 19.6 9.8Q19.5 9.4 19.6 9.3Q19.7 9.2 20.1 9.1Q23.2 7.8 25 5.4Q26.8 3 26.8 -0.4Q26.8 -4.4 24.2 -7.2Q21.7 -10 17.2 -10.1Q16.4 -10 16.3 -10.2Q16.1 -10.3 16 -10.8ZM18.8 -37.7Q19.8 -37.7 20.5 -36.9Q21.2 -36.1 21.2 -34.4Q21.1 -31.1 18.9 -28.4Q16.8 -25.7 14.2 -23.6Q14 -23.4 13.9 -23.5Q13.8 -23.6 13.7 -24Q13.6 -24.8 13.6 -25.7Q13.5 -26.7 13.5 -27.6Q13.6 -32.4 15.2 -35Q16.9 -37.7 18.8 -37.7ZM14.4 -10.5Q14.6 -10 14.4 -9.8Q14.4 -9.7 13.8 -9.5Q11.2 -8.6 9.6 -6.5Q8.1 -4.4 8 -1.8Q8.1 1 9.3 2.8Q10.6 4.6 12.6 5.3Q12.9 5.4 13.2 5.5Q13.5 5.6 13.7 5.6Q14 5.6 14.1 5.4Q14.2 5.3 14.2 5.1Q14.2 4.9 14 4.8Q13.8 4.7 13.6 4.6Q12.3 4 11.5 2.9Q10.8 1.7 10.7 0.3Q10.8 -1.4 11.8 -2.6Q12.9 -3.8 14.7 -4.4Q15.2 -4.5 15.3 -4.4Q15.5 -4.4 15.5 -4L17.5 7.9Q17.6 8.2 17.5 8.3Q17.4 8.4 17 8.4Q16.5 8.5 15.9 8.6Q15.3 8.6 14.7 8.6Q9.4 8.6 6.3 6Q3.3 3.4 3.2 -0.8Q3.1 -2.6 3.8 -4.9Q4.5 -7.2 6.9 -10.1Q8.7 -12 10.2 -13.4Q11.6 -14.6 13 -15.8Q13.3 -16 13.4 -16Q13.6 -15.9 13.6 -15.6ZM17.2 -4.1Q17.1 -4.5 17.2 -4.6Q17.3 -4.7 17.6 -4.7Q20.1 -4.4 21.8 -2.6Q23.5 -0.8 23.6 1.8Q23.5 3.8 22.5 5.2Q21.5 6.7 19.8 7.5Q19.4 7.7 19.3 7.7Q19.2 7.6 19.2 7.3Z';

interface Props {
  notes: readonly Written[];
  look?: (i: number) => Look | undefined;
  /** The note to keep in view, on a line longer than the screen is wide. */
  follow?: number;
  /** Each note can be tapped. */
  pick?: (i: number) => void;
  /** Which are to be tapped now. */
  call?: (i: number) => boolean;
  /** The guitar sounds an octave below what is written: a small 8 under the clef says so. */
  eight?: boolean;
  /** Room for names under the staff, whether or not one is there yet. */
  named?: boolean;
  /** The last line of the piece: a double bar. */
  end?: boolean;
  /** `big` is what the screen is about, `whole` is one line of a page. */
  size?: Size;
}

/** One line of music: the staff, its clef, and notes with lengths or without. */
export function Score({ notes, look = () => undefined, follow, pick, call, eight, named, end, size }: Props) {
  const { w } = useWords();
  const place = usePlaces();
  const { timed, width, height, y, placed } = layOut(
    notes,
    named ? 'named' : eight ? 'eight' : 'plain',
    size,
  );
  const said = notes.map((n) => (n.hidden ? '?' : place(n.n)) + (n.name ? ' (' + n.name + ')' : ''));
  const window = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  // The clef stays; the notes move up to it when the next ones are about to run out of sight.
  useEffect(() => {
    const el = window.current!;
    const over = el.scrollWidth > el.clientWidth + 1;
    setLong(over);
    if (!over) return;
    if (follow === undefined) return el.scrollTo({ left: 0 });
    const space = el.clientHeight / height;
    const here = placed[follow];
    const ahead = placed[Math.min(follow + 2, placed.length - 1)];
    const first = (here.left - CLEF_ROOM) * space;
    if ((ahead.left + ahead.wide) * space > el.scrollLeft + el.clientWidth || first < el.scrollLeft)
      el.scrollTo({ left: first });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the note to follow is another
  }, [follow]);
  const lines = (from: number, to: number) =>
    [0, 1, 2, 3, 4].map((line) => <path key={line} d={`M${from} ${y(line)}H${to}`} />);
  return (
    <div className="ft-paper" data-size={size}>
      <div
        ref={window}
        className="ft-score"
        style={{ '--ratio': width / height, '--clef': CLEF_ROOM / height } as CSSProperties}
        role={pick ? 'group' : 'img'}
        tabIndex={long ? 0 : undefined}
        aria-label={w('Staff: ', 'Pauta: ', 'Pentagrama: ') + said.join(', ')}
      >
        <div>
          <svg viewBox={`0 0 ${width * S} ${height * S}`} aria-hidden="true">
            {placed.map(({ left, wide }, i) => {
              const how = look(i);
              return (
                (how === 'on' || how === 'next') && (
                  <rect
                    key={i}
                    className="ft-here"
                    data-look={how}
                    x={left * S}
                    y={2}
                    width={wide * S}
                    height={height * S - 4}
                    rx={5}
                  />
                )
              );
            })}
            <g className="ft-lines">
              {lines(CLEF_ROOM * S - 1, width * S - 6)}
              {placed.map(({ bar }, i) => bar && <path key={i} d={`M${bar * S} ${y(4)}V${y(0)}`} />)}
              {timed && <path d={`M${width * S - (end ? 11 : 6.5)} ${y(4)}V${y(0)}`} />}
              {timed && end && <path className="ft-thick" d={`M${width * S - 7.5} ${y(4)}V${y(0)}`} />}
            </g>
            {placed.map(({ n, beats, name, hidden, left, wide, at }, i) => {
              const cx = (left + wide / 2) * S;
              const cy = y(at);
              const up = stepOf(n) < 6;
              const stem = up ? cx + 5.9 : cx - 5.9;
              if (hidden)
                return (
                  <text key={i} className="ft-unknown" x={cx} y={y(1.2)}>
                    ?
                  </text>
                );
              return (
                <g key={i} className="ft-head" data-look={look(i)}>
                  {stepOf(n) === 0 && <path className="ft-ledger" d={`M${cx - 10} ${cy}h20`} />}
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx={beats === 4 ? 7.2 : beats === 2 ? 5.6 : 6.4}
                    ry={beats === 4 ? 4.2 : beats === 2 ? 3.7 : 4.5}
                    transform={beats === 4 ? undefined : `rotate(-20 ${cx} ${cy})`}
                    data-open={(beats ?? 1) > 1 || undefined}
                  />
                  {beats && beats < 4 && (
                    <path className="ft-stem" d={`M${stem} ${cy + (up ? -1.6 : 1.6)}v${up ? -33 : 33}`} />
                  )}
                  {name && (
                    <text x={cx} y={y(-3.8)}>
                      {name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <svg className="ft-clef" viewBox={`0 0 ${CLEF_ROOM * S} ${height * S}`} aria-hidden="true">
            <g className="ft-lines">{lines(6, CLEF_ROOM * S + 1)}</g>
            <path d={CLEF} transform={`translate(8 ${y(1)})`} />
            {eight && (
              <text x={20} y={y(-2.75)}>
                8
              </text>
            )}
          </svg>
          {pick &&
            placed.map(({ left, wide }, i) => {
              const how = look(i);
              return (
                <button
                  type="button"
                  key={i}
                  className="ft-column"
                  style={{ left: (left / width) * 100 + '%', width: (wide / width) * 100 + '%' }}
                  aria-label={w('Note ', 'Nota ', 'Nota ') + (i + 1) + ', ' + said[i]}
                  data-call={call?.(i) || undefined}
                  data-verdict={how === 'right' || how === 'wrong' ? how : undefined}
                  onClick={() => pick(i)}
                />
              );
            })}
        </div>
      </div>
    </div>
  );
}
