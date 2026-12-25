import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useWords } from '../words';
import { BASS_CLEF, CLEF, FIGURE, SIGN } from './glyphs';
import { held, layOut, S, type Look, type Size, type Written } from './layOut';
import { NoteShape } from './NoteShape';
import { sizeOf } from './staff';
import { usePlaces } from './usePlaces';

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
  /** Beats in a bar, and whether the time signature is written. */
  bar?: number;
  /** Beats before the first whole bar. */
  up?: number;
  meter?: boolean;
  /** The key signature: so many sharps, or below nought so many flats. */
  signature?: number;
  /** What a bar is felt in, when it is not one beat: 1.5 for 6/8. */
  unit?: number;
  /** The bass clef. */
  bass?: boolean;
  /** Notes to count from: their lines are lit, with their names beside the clef. */
  guides?: readonly { n: number; name: string }[];
}

/** The middle of the names beside the clef, in the drawing's units. */
const GUIDE_X = 52;

/** One line of music: the staff, its clef, and notes with lengths or without. */
export function Score({
  notes,
  look = () => undefined,
  follow,
  pick,
  call,
  eight,
  named,
  end,
  size,
  bar = 4,
  up,
  meter,
  signature,
  unit,
  bass,
  guides,
}: Props) {
  const { w } = useWords();
  const place = usePlaces();
  const { timed, width, height, y, placed, clef, signs, foot, ...found } = layOut(
    notes,
    named ? 'named' : eight && !bass ? 'eight' : 'plain',
    size,
    { bar, up, meter, key: signature, unit, bass, guides: guides?.map((g) => g.n) },
  );
  /** The time signature: a bar of three quarter notes felt in two is 6/8. */
  const figures = unit === 1.5 ? [bar * 2, 8] : [bar, 4];
  const lasts = (beats?: number) =>
    beats === undefined
      ? ''
      : ' · ' +
        sizeOf(beats) +
        ' ' +
        (beats <= 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
  const key =
    signs.length &&
    w('key signature: ', 'armação de clave: ', 'armadura: ') +
      signs.length +
      ' ' +
      (signature! < 0
        ? w('flat', 'bemol', 'bemol') + (signs.length > 1 ? w('s', '', 'es') : '')
        : w('sharp', 'sustenido', 'sostenido') + (signs.length > 1 ? 's' : '')) +
      '. ';
  const said = notes.map((n) =>
    n.hidden
      ? '?'
      : (n.n === null
          ? w('rest', 'pausa', 'silencio')
          : [{ ...n, n: n.n }, ...(n.over ?? [])].map((x) => place(x.n, x.flat, x.sign, bass)).join(' + ')) +
        (n.name ? ' (' + n.name + ')' : '') +
        lasts(n.beats),
  );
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
    const first = (here.left - clef) * space;
    if ((ahead.left + ahead.wide) * space > el.scrollLeft + el.clientWidth || first < el.scrollLeft)
      el.scrollTo({ left: first });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the note to follow is another
  }, [follow]);
  const lines = (from: number, to: number) => (
    <>
      {[0, 1, 2, 3, 4].map((line) => (
        <path key={line} d={`M${from} ${y(line)}H${to}`} />
      ))}
      {found.guides.map((at) => (
        // Where the staff has no line of its own, it is a broken one.
        <path
          key={'guide' + at}
          className="ft-guide"
          data-off={![0, 1, 2, 3, 4].includes(at) || undefined}
          d={`M${from} ${y(at)}H${to}`}
        />
      ))}
    </>
  );
  return (
    <div className="ft-paper" data-size={size}>
      <div
        ref={window}
        className="ft-score"
        style={{ '--ratio': width / height, '--clef': clef / height } as CSSProperties}
        role={pick ? 'group' : 'img'}
        tabIndex={long ? 0 : undefined}
        aria-label={
          w('Staff: ', 'Pauta: ', 'Pentagrama: ') +
          (bass ? w('bass clef. ', 'clave de Fá. ', 'clave de Fa. ') : '') +
          (key || '') +
          (meter ? figures.join('/') + '. ' : '') +
          said.join(', ') +
          (guides
            ? '. ' + guides.map((g) => `${g.name}: ${place(g.n, false, undefined, bass)}`).join(', ')
            : '')
        }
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
              {lines(clef * S - 1, width * S - 6)}
              {placed.map(({ bar }, i) => bar && <path key={i} d={`M${bar * S} ${y(4)}V${y(0)}`} />)}
              {timed && <path d={`M${width * S - (end ? 11 : 6.5)} ${y(4)}V${y(0)}`} />}
              {timed && end && <path className="ft-thick" d={`M${width * S - 7.5} ${y(4)}V${y(0)}`} />}
            </g>
            {meter &&
              figures.map((n, i) => (
                <path
                  key={i}
                  className="ft-figure"
                  d={FIGURE[n]}
                  transform={`translate(${clef * S + 1} ${y(i ? 1 : 3)})`}
                />
              ))}
            {placed.map((note, i) =>
              note.hidden ? (
                <g key={i}>
                  <text className="ft-unknown" x={(note.left + note.wide / 2) * S} y={y(1.2)}>
                    ?
                  </text>
                  {note.name && (
                    <text
                      fill="currentColor"
                      data-tight={held(note.name) || undefined}
                      x={(note.left + note.wide / 2) * S}
                      y={y(foot)}
                    >
                      {note.name}
                    </text>
                  )}
                </g>
              ) : (
                <NoteShape key={i} note={note} y={y} look={look(i)} foot={foot} />
              ),
            )}
          </svg>
          <svg className="ft-clef" viewBox={`0 0 ${clef * S} ${height * S}`} aria-hidden="true">
            <g className="ft-lines">{lines(6, clef * S + 1)}</g>
            <path d={bass ? BASS_CLEF : CLEF} transform={`translate(8 ${y(bass ? 3 : 1)})`} />
            {signs.map(({ at, x, sign }) => (
              <path key={at} d={SIGN[sign]} transform={`translate(${x * S} ${y(at)})`} />
            ))}
            {guides?.map(({ name }, i) => (
              <g key={name + i} className="ft-guide-name">
                <rect x={GUIDE_X - 13} y={y(found.guides[i]) - 7} width={26} height={14} rx={7} />
                <text x={GUIDE_X} y={y(found.guides[i]) + 4.5}>
                  {name}
                </text>
              </g>
            ))}
            {eight && !bass && (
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
