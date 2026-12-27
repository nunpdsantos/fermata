import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useWords } from '../words';
import { BASS_CLEF, C_CLEF, CLEF, FIGURE, SIGN, type Level, type Mark, type Sign } from './glyphs';
import {
  columnsOf,
  figuresOf,
  held,
  isLong,
  layOut,
  LOWER,
  S,
  type Look,
  type Size,
  type Written,
} from './layOut';
import { NoteShape, Slurs, Ties } from './NoteShape';
import type { Change } from './pulse';
import { sizeOf, type Clef, type OneClef } from './staff';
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
  /** Another bar on the way, whose time signature is always written. */
  changes?: readonly Change[];
  meter?: boolean;
  /** The key signature: so many sharps, or below nought so many flats. */
  signature?: number;
  /** What a bar is felt in, when it is not one beat: 1.5 for 6/8. */
  unit?: number;
  /** How its beats go together, where they are not all alike (staff.ts). */
  groups?: readonly number[];
  /** The bass or the tenor clef, or two staves. */
  clef?: Clef;
  /** Notes to count from: their lines are lit, with their names beside the clef. */
  guides?: readonly { n: number; name: string }[];
  /** Another voice on the same staff, paler: its stems go down if it is the lower one, and those of `notes` the other way. */
  other?: { notes: readonly Written[]; low?: boolean };
  /** Whether it takes the whole width of a wide screen; by its own shape, unless it is one of several lines. */
  across?: boolean;
}

/** Each clef's outline, and the staff space it names. */
export const CLEFS: Record<OneClef, readonly [path: string, at: number]> = {
  treble: [CLEF, 1],
  bass: [BASS_CLEF, 3],
  tenor: [C_CLEF, 3],
  alto: [C_CLEF, 2],
};
/** The least height of a staff space, in pixels, at which the smallest count under the notes (15.2 of ten to a space) is 12 pixels high. */
const READABLE = 7.95;
/** The same for the names beside the clef (13.6). */
const GUIDED = 8.85;
/** The middle of the names beside the clef, in the drawing's units. */
const GUIDE_X = 52;

/** A number of the time signature; of two figures, or over them, in the middle of the room they take. */
export function Figure({ n, x, y, wide }: { n: number; x: number; y: number; wide?: boolean }) {
  const all = [...String(n)].map(Number);
  const at = all.length > 1 ? x : wide ? x + 6.5 : x;
  return all.map((f, i) => (
    <path key={i} className="ft-figure" d={FIGURE[f]} transform={`translate(${at + i * 13} ${y})`} />
  ));
}
/** What joins the two staves of one instrument. */
export function Brace({ top, bottom }: { top: number; bottom: number }) {
  const middle = (top + bottom) / 2;
  const half = (to: number) => {
    const k = Math.sign(to - middle);
    const by = Math.abs(to - middle);
    return `M-1.6 ${middle}C3.4 ${middle + k * by * 0.22} -1.2 ${middle + k * by * 0.62} 4 ${to}C1.4 ${middle + k * by * 0.62} 5.4 ${middle + k * by * 0.24} -1.6 ${middle}Z`;
  };
  return <path d={half(top) + half(bottom)} />;
}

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
  changes,
  meter,
  signature,
  unit,
  groups,
  clef,
  guides,
  other,
  across,
}: Props) {
  const { w } = useWords();
  const place = usePlaces();
  const under = named ? 'named' : eight && !clef ? 'eight' : 'plain';
  const more = {
    bar,
    up,
    changes,
    meter,
    key: signature,
    unit,
    groups,
    clef,
    guides: guides?.map((g) => g.n),
    tap: !!pick,
  };
  const columns = other && columnsOf([notes, other.notes], { ...more, size });
  const beside =
    other &&
    layOut(other.notes, under, size, {
      ...more,
      columns,
      stems: other.low ? 'down' : 'up',
      beside: notes,
    });
  const {
    timed,
    width,
    height,
    y,
    placed,
    clef: room,
    signs,
    foot,
    staves,
    silent,
    slurs,
    ...found
  } = layOut(notes, under, size, {
    ...more,
    ...(other && { columns, stems: other.low ? 'up' : 'down', beside: other.notes }),
  });
  const figures = figuresOf(bar, unit);
  const grand = clef === 'grand';
  const first: readonly OneClef[] = grand ? ['treble', 'bass'] : [notes[0]?.turn ?? clef ?? 'treble'];
  /** From the top line to the bottom one. */
  const [high, deep] = [y(4), y(staves.at(-1)!)];
  const sharps = signs.length / staves.length;
  const lasts = (beats?: number) =>
    beats === undefined
      ? ''
      : ' · ' +
        sizeOf(beats) +
        ' ' +
        (beats <= 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
  const key =
    sharps &&
    w('key signature: ', 'armação de clave: ', 'armadura: ') +
      sharps +
      ' ' +
      (signature! < 0
        ? w('flat', 'bemol', 'bemol') + (sharps > 1 ? w('s', '', 'es') : '')
        : w('sharp', 'sustenido', 'sostenido') + (sharps > 1 ? 's' : '')) +
      '. ';
  const clefs: Record<Clef | 'treble', string> = {
    treble: w('treble clef', 'clave de Sol', 'clave de Sol'),
    bass: w('bass clef', 'clave de Fá', 'clave de Fa'),
    tenor: w('tenor clef', 'clave de Dó na quarta linha', 'clave de Do en cuarta'),
    alto: w('alto clef', 'clave de Dó na terceira linha', 'clave de Do en tercera'),
    grand: w(
      'two staves, treble and bass',
      'duas pautas, clave de Sol e clave de Fá',
      'dos pentagramas, clave de Sol y clave de Fa',
    ),
  };
  /** Which of the two staves a place in the drawing is on, and where there. */
  const where = (at: number, sign?: Sign, base = grand && at < LOWER / 2 + 2 ? LOWER : 0) =>
    place(at - base, sign, grand ? (base ? 'lower' : 'upper') : undefined);
  const marks: Record<Mark, string> = {
    trill: w('trill', 'trilo', 'trino'),
    mordent: w('mordent', 'mordente', 'mordente'),
    turn: w('turn', 'grupeto', 'grupeto'),
    short: w('short trill', 'trilo curto', 'trino corto'),
  };
  const loud: Record<Level, string> = {
    pp: w('very soft', 'muito suave', 'muy suave'),
    p: w('soft', 'suave', 'suave'),
    f: w('loud', 'forte', 'fuerte'),
    ff: w('very loud', 'muito forte', 'muy fuerte'),
  };
  const said = placed.map((n) =>
    n.hidden
      ? '?'
      : (n.turned ? clefs[n.turned.clef] + ', ' : '') +
        (n.meter ? figuresOf(n.meter.bar, n.meter.unit).join('/') + ', ' : '') +
        (n.n === null
          ? w('rest', 'pausa', 'silencio')
          : (n.grace ? where(n.graceAt!, n.grace.sign, n.base) + ' → ' : '') +
            n.heads.map((h) => where(h.at, h.sign, h.base)).join(' + ')) +
        (n.mark ? ' · ' + marks[n.mark] : '') +
        (n.tie ? ' · ' + w('tied', 'ligada', 'ligada') : '') +
        (n.short ? ' · ' + w('short', 'curta', 'corta') : '') +
        (n.slur ? ' · ' + w('joined up', 'ligado', 'ligado') : '') +
        (n.level ? ' · ' + loud[n.level] : '') +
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
    const to = (here.left - room) * space;
    if ((ahead.left + ahead.wide) * space > el.scrollLeft + el.clientWidth || to < el.scrollLeft)
      el.scrollTo({ left: to });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the note to follow is another
  }, [follow]);
  /** Where the question mark stands for what is hidden: clear of another voice, on its own side of the staff. */
  const unknown = !other ? 1.2 : other.low ? 2.7 : -1.9;
  const every = staves.flatMap((base) => [0, 1, 2, 3, 4].map((line) => base + line));
  const lines = (from: number, to: number) => (
    <>
      {every.map((line) => (
        <path key={line} d={`M${from} ${y(line)}H${to}`} />
      ))}
      {found.guides.map((at) => (
        // Where the staff has no line of its own, it is a broken one.
        <path
          key={'guide' + at}
          className="ft-guide"
          data-off={!every.includes(at) || undefined}
          d={`M${from} ${y(at)}H${to}`}
        />
      ))}
    </>
  );
  return (
    <div
      className="ft-paper"
      data-size={size}
      data-grand={grand || undefined}
      data-long={(across ?? isLong({ width, height })) || undefined}
    >
      <div
        ref={window}
        className="ft-score"
        style={
          {
            '--ratio': width / height,
            '--clef': room / height,
            // Two staves grow no taller than their room: on the smallest phones the names are drawn larger instead.
            '--floor': guides?.length
              ? grand
                ? `min(${height * GUIDED}px, var(--tall))`
                : height * GUIDED + 'px'
              : named && (size ?? 'line') === 'line' && !grand
                ? height * READABLE + 'px'
                : undefined,
          } as CSSProperties
        }
        role={pick ? 'group' : 'img'}
        tabIndex={long ? 0 : undefined}
        aria-label={
          w('Staff: ', 'Pauta: ', 'Pentagrama: ') +
          (clef ? clefs[grand ? clef : first[0]] + '. ' : '') +
          (key || '') +
          (meter ? figures.join('/') + '. ' : '') +
          said.join(', ') +
          (beside
            ? '. ' +
              (other.low
                ? w('Lower voice: ', 'Voz de baixo: ', 'Voz de abajo: ')
                : w('Upper voice: ', 'Voz de cima: ', 'Voz de arriba: ')) +
              beside.placed.map((n) => (n.hidden ? '?' : where(n.at, n.sign) + lasts(n.beats))).join(', ')
            : '') +
          (guides ? '. ' + guides.map((g, i) => `${g.name}: ${where(found.guides[i])}`).join(', ') : '')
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
              {lines(room * S - 1, width * S - 6)}
              {placed.map(({ bar }, i) => bar && <path key={i} d={`M${bar * S} ${high}V${deep}`} />)}
              {timed && <path d={`M${width * S - (end ? 11 : 6.5)} ${high}V${deep}`} />}
              {timed && end && <path className="ft-thick" d={`M${width * S - 7.5} ${high}V${deep}`} />}
            </g>
            {meter &&
              staves.map((base) =>
                figures.map((n, i) => (
                  <Figure
                    key={base + '/' + i}
                    n={n}
                    x={room * S + 1}
                    y={y(base + (i ? 1 : 3))}
                    wide={figures[0] > 9}
                  />
                )),
              )}
            {placed.map(
              ({ meter: its }, i) =>
                its &&
                staves.map((base) =>
                  figuresOf(its.bar, its.unit).map((n, k) => (
                    <Figure
                      key={i + '/' + base + '/' + k}
                      n={n}
                      x={its.x * S + 1}
                      y={y(base + (k ? 1 : 3))}
                    />
                  )),
                ),
            )}
            {silent.map(({ x, base }) => (
              <rect
                key={x + '/' + base}
                className="ft-figure"
                x={x * S - 6.5}
                y={y(base + 3)}
                width={13}
                height={5}
              />
            ))}
            {placed.map(
              ({ turned }, i) =>
                turned && (
                  <path
                    key={'turn' + i}
                    className="ft-figure"
                    d={CLEFS[turned.clef][0]}
                    transform={`translate(${turned.x * S} ${y(CLEFS[turned.clef][1])}) scale(0.76)`}
                  />
                ),
            )}
            {beside && (
              <g className="ft-beside">
                {beside.placed.map(
                  (note, i) => !note.hidden && <NoteShape key={i} note={note} y={y} foot={foot} />,
                )}
              </g>
            )}
            {placed.map((note, i) =>
              note.hidden ? (
                <g key={i}>
                  <text className="ft-unknown" x={(note.left + note.wide / 2) * S} y={y(unknown)}>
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
            <Ties placed={placed} y={y} />
            <Slurs placed={placed} slurs={slurs} y={y} />
          </svg>
          <svg className="ft-clef" viewBox={`0 0 ${room * S} ${height * S}`} aria-hidden="true">
            <g className="ft-lines">
              {lines(6, room * S + 1)}
              {grand && <path d={`M6 ${high}V${deep}`} />}
            </g>
            {grand && <Brace top={high} bottom={deep} />}
            {first.map((c, i) => (
              <path
                key={c}
                d={CLEFS[c][0]}
                transform={`translate(${grand ? 9 : 8} ${y(staves[i] + CLEFS[c][1])})`}
              />
            ))}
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
            {eight && !clef && (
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
