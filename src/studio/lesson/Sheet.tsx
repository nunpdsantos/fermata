import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useWords } from '../words';
import { Brace, Figure } from './Figure';
import { CLEFS, SIGN } from './glyphs';
import type { Duet, Hand } from './duet';
import { figuresOf, MANY_BARS, middle, S, type Look, type Placed, type Size } from './layOut';
import { HalfTie, NoteShape, Tie } from './NoteShape';
import { barAt, starts } from './pulse';
import { sheetOf } from './pageOf';
import { SpokenBars } from './SpokenBars';
import { usePlaces } from './usePlaces';
import { useStaffWords } from './useStaffWords';

interface Props {
  duet: Duet;
  look?: (part: number, event: number) => Look | undefined;
  /** The one note asked about: a ring round its head. */
  ring?: { part: number; event: number };
  /** The beat to look at now, and whether it sounds or is still to be played. */
  here?: { at: number; is: 'on' | 'next' };
  /** The hand that is not the learner's now: paler. */
  pale?: Hand;
  eight?: boolean;
  end?: boolean;
  meter?: boolean;
  size?: Size;
  guides?: readonly { n: number; name: string }[];
  /** One of several lines played on end: what is held from the one before, or into the next, has half a tie there. */
  joined?: boolean;
}
/** The middle of the names beside the clef, in the drawing's units (Score.tsx). */
const GUIDE_X = 52;
/** How far the lower of two voices steps aside where their heads would touch. */
const ASIDE = 12;
/** A rest of one of two voices on a staff stands on its own side of it. */
const REST = 2;

/** One line of music for two hands: the piano's two staves, or one with a voice for the fingers and one for the thumb. */
export function Sheet({
  duet,
  look = () => undefined,
  ring,
  here,
  pale,
  eight,
  end,
  meter,
  size,
  guides,
  joined,
}: Props) {
  const { w } = useWords();
  const place = usePlaces();
  const staffWords = useStaffWords();
  const { parts, grand, bar = 4, unit } = duet;
  const helped = guides?.map((g) => g.n).join();
  // Laid out once: a key pressed changes a colour, and never where a note stands.
  const { columns, lines, fingers } = useMemo(
    () => sheetOf(duet, { eight, meter, size, guides }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `helped` is what `guides` says
    [duet, eight, meter, size, helped],
  );
  const [{ width, height, y, clef: room, signs, staves, guides: guided }] = lines;
  const begin = parts.map((p) => starts(p.events.map((e) => e.beats)));
  const beats = [...columns.at.keys()];
  const figures = figuresOf(bar, unit);
  const [high, deep] = [y(4), y(staves.at(-1)!)];
  const every = staves.flatMap((base) => [0, 1, 2, 3, 4].map((line) => base + line));
  const window = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  const at = here && beats.filter((b) => b <= here.at).at(-1);
  // As one line does (Score.tsx): the clef stays, and the music moves up to it before it runs out of sight.
  useEffect(() => {
    const el = window.current!;
    const over = el.scrollWidth > el.clientWidth + 1;
    setLong(over);
    if (!over) return;
    if (at === undefined) return el.scrollTo({ left: 0 });
    const space = el.clientHeight / height;
    const ahead = beats[Math.min(beats.indexOf(at) + 2, beats.length - 1)];
    const { left, wide } = columns.at.get(ahead)!;
    const to = (columns.at.get(at)!.left - room) * space;
    if ((left + wide) * space > el.scrollLeft + el.clientWidth || to < el.scrollLeft)
      el.scrollTo({ left: to });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the beat to look at is another
  }, [at]);
  /** With one of them asked about, whose it is would be the answer: where it stands is said instead. */
  const names: Record<Hand, string> = ring
    ? grand
      ? {
          right: w('Upper staff', 'Pauta de cima', 'Pentagrama de arriba'),
          left: w('Lower staff', 'Pauta de baixo', 'Pentagrama de abajo'),
        }
      : {
          right: w('Stems up', 'Hastes para cima', 'Plicas hacia arriba'),
          left: w('Stems down', 'Hastes para baixo', 'Plicas hacia abajo'),
        }
    : grand
      ? {
          right: w('Right hand', 'Mão direita', 'Mano derecha'),
          left: w('Left hand', 'Mão esquerda', 'Mano izquierda'),
        }
      : {
          right: w('Fingers', 'Dedos', 'Dedos'),
          left: w('Thumb', 'Polegar', 'Pulgar'),
        };
  /** The hand that is not asked for is pale, and too pale to read a number by. */
  const ours = fingers.filter((f) => parts[f.part].hand !== pale);
  const fingerOf = (finger?: string) =>
    !finger
      ? ''
      : finger === '0'
        ? w(' (open string)', ' (corda solta)', ' (cuerda al aire)')
        : w(' (finger ', ' (dedo ', ' (dedo ') + finger + ')';
  /** One of the two hands, as many of its notes as are asked for. */
  const spoken = (p: number, which: (i: number) => boolean) =>
    lines[p].placed
      .map((n, i) => ({ n, i }))
      .filter(({ n, i }) => !n.hidden && which(i))
      .map(
        ({ n, i }) =>
          (ring?.part === p && ring.event === i ? w('(this one) ', '(esta) ', '(esta) ') : '') +
          (n.n === null
            ? w('rest', 'pausa', 'silencio')
            : n.heads
                .map(
                  (h, k) =>
                    place(h.at - h.base, h.sign, grand ? (h.base ? 'lower' : 'upper') : undefined) +
                    fingerOf(parts[p].events[i].notes[k]?.finger),
                )
                .join(' + ')) +
          (n.tie ? ' · ' + w('tied', 'ligada', 'ligada') : '') +
          ' · ' +
          staffWords.figure(n.beats!),
      )
      .join(', ');
  const head = [
    grand
      ? w('treble and bass clef', 'clave de Sol e clave de Fá', 'clave de Sol y clave de Fa')
      : w('treble clef', 'clave de Sol', 'clave de Sol') +
        (eight ? w(', an octave lower', ', uma oitava abaixo', ', una octava más abajo') : ''),
    staffWords.signature(duet.signature),
    meter ? figures.join('/') : '',
  ]
    .map((x) => x && x + '. ')
    .join('');
  const barOf = (at: number) => barAt(at, { bar, up: duet.up, unit }).from;
  const froms = [...new Set(beats.map(barOf))].sort((a, b) => a - b);
  /** Too long to be heard in one breath, it is said a bar at a time, both hands of it. */
  const byBar = !ring && froms.length > MANY_BARS;
  const both = (which: (p: number, i: number) => boolean) =>
    parts.map(({ hand }, p) => names[hand] + ': ' + spoken(p, (i) => which(p, i))).join('. ');
  const bars = byBar ? froms.map((from) => both((p, i) => barOf(begin[p][i]) === from)) : [];
  const said = head + (byBar ? bars.length + w(' bars', ' compassos', ' compases') : both(() => true));
  /** Where two voices on one staff stand a step apart, or on the same place with other heads, the lower one steps aside. */
  const aside = (p: number, i: number) => {
    if (grand || parts[p].stems !== 'down') return 0;
    const mine = lines[p].placed[i];
    return parts.some((other, q) => {
      if (q === p || other.stems !== 'up') return false;
      const k = begin[q].indexOf(begin[p][i]);
      const theirs = k < 0 ? undefined : lines[q].placed[k];
      return (
        theirs &&
        theirs.n !== null &&
        mine.n !== null &&
        theirs.heads.some((a) => mine.heads.some((b) => Math.abs(a.at - b.at) === 0.5))
      );
    })
      ? ASIDE
      : 0;
  };
  const staff = (from: number, to: number) => (
    <>
      {every.map((line) => (
        <path key={line} d={`M${from} ${y(line)}H${to}`} />
      ))}
      {guided.map((at) => (
        <path
          key={'guide' + at}
          className="ft-guide"
          data-off={!every.includes(at) || undefined}
          d={`M${from} ${y(at)}H${to}`}
        />
      ))}
    </>
  );
  /** Of two voices on a staff each has its rests on its own side. */
  const rested = (note: Placed, stems?: 'up' | 'down'): Placed =>
    note.n === null && stems && !grand
      ? { ...note, base: note.base + (stems === 'up' ? REST : -REST) }
      : note;
  const now = at === undefined ? undefined : columns.at.get(at)!;
  return (
    <div
      className="ft-paper"
      data-size={size}
      data-grand={grand || undefined}
      data-hands
      // Two hands need the whole width of a wide screen, however short the line is.
      data-long={size !== 'big' || undefined}
    >
      <div
        ref={window}
        className="ft-score"
        style={
          {
            '--ratio': width / height,
            '--clef': room / height,
          } as CSSProperties
        }
        role={byBar ? 'group' : 'img'}
        tabIndex={long ? 0 : undefined}
        aria-label={w('Staff: ', 'Pauta: ', 'Pentagrama: ') + said}
      >
        {byBar && <SpokenBars bars={bars} />}
        <div>
          <svg viewBox={`0 0 ${width * S} ${height * S}`} aria-hidden="true">
            {now && (
              <rect
                className="ft-here"
                data-look={here!.is}
                x={now.left * S}
                y={2}
                width={now.wide * S}
                height={height * S - 4}
                rx={5}
              />
            )}
            <g className="ft-lines">
              {staff(room * S - 1, width * S - 6)}
              {[...columns.at.values()].map(
                ({ bar }, i) => bar !== undefined && <path key={i} d={`M${bar * S} ${high}V${deep}`} />,
              )}
              <path d={`M${width * S - (end ? 11 : 6.5)} ${high}V${deep}`} />
              {end && <path className="ft-thick" d={`M${width * S - 7.5} ${high}V${deep}`} />}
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
            {lines.map(({ placed, foot }, p) => (
              <g key={p} className={pale === parts[p].hand ? 'ft-beside' : undefined}>
                {placed.map(
                  (note, i) =>
                    !note.hidden && (
                      <g key={i} transform={aside(p, i) ? `translate(${aside(p, i)} 0)` : undefined}>
                        <NoteShape note={rested(note, parts[p].stems)} y={y} look={look(p, i)} foot={foot} />
                        {ring?.part === p && ring.event === i && (
                          <circle className="ft-ring" cx={middle(note)} cy={y(note.at)} r={13} />
                        )}
                      </g>
                    ),
                )}
                {joined &&
                  placed.flatMap((note, i) => {
                    const { notes, on = [] } = parts[p].events[i];
                    return notes.flatMap((x, k) => {
                      const its = { ...note, at: note.heads[k].at };
                      return [
                        ...(!i && x.held ? [<HalfTie key={'in' + k} note={its} y={y} />] : []),
                        ...(i === placed.length - 1 && on.includes(x.n)
                          ? [<HalfTie key={'out' + k} note={its} out y={y} />]
                          : []),
                      ];
                    });
                  })}
                {placed.flatMap((note, i) =>
                  parts[p].events[i].notes.flatMap((x, k) => {
                    const from = parts[p].events[i - 1]?.notes.findIndex((b) => b.n === x.n) ?? -1;
                    if (!x.held || from < 0) return [];
                    const before = placed[i - 1];
                    return (
                      <Tie
                        key={i + '/' + k}
                        from={{ ...before, at: before.heads[from].at }}
                        to={{ ...note, at: note.heads[k].at }}
                        y={y}
                      />
                    );
                  }),
                )}
              </g>
            ))}
          </svg>
          <svg className="ft-clef" viewBox={`0 0 ${room * S} ${height * S}`} aria-hidden="true">
            <g className="ft-lines">
              {staff(6, room * S + 1)}
              {grand && <path d={`M6 ${high}V${deep}`} />}
            </g>
            {grand && <Brace top={high} bottom={deep} />}
            {staves.map((base, i) => {
              const [path, on] = CLEFS[i ? 'bass' : 'treble'];
              return <path key={base} d={path} transform={`translate(${grand ? 9 : 8} ${y(base + on)})`} />;
            })}
            {signs.map(({ at, x, sign }) => (
              <path key={at} d={SIGN[sign]} transform={`translate(${x * S} ${y(at)})`} />
            ))}
            {eight && (
              <text x={20} y={y(-2.75)}>
                8
              </text>
            )}
          </svg>
          {ours.length > 0 && (
            <div className="ft-finger-tags" aria-hidden="true" style={{ '--rows': height } as CSSProperties}>
              {ours.map(({ finger, at, x, part, event }) => (
                <span
                  key={part + '/' + event + '/' + at}
                  style={{
                    left: `${((x + aside(part, event)) / width / S) * 100}%`,
                    top: `${(y(at) / height / S) * 100}%`,
                  }}
                >
                  {finger}
                </span>
              ))}
            </div>
          )}
          {/* Not in the drawing: two staves are drawn small, and these letters are not. */}
          {guides && (
            <div className="ft-guide-tags" aria-hidden="true">
              {guides.map(({ name }, i) => (
                <span
                  key={name + i}
                  className="ft-guide-name"
                  style={{
                    left: `${(GUIDE_X / room / S) * 100}%`,
                    top: `${(y(guided[i]) / height / S) * 100}%`,
                  }}
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
