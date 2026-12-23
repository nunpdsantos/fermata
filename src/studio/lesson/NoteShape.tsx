import { EIGHTH_REST, FLAG_DOWN, FLAG_UP, QUARTER_REST, SIGN } from './glyphs';
import { S, signed, type Look, type Placed } from './layOut';

interface Props {
  note: Placed;
  /** The one after it, for a beam between them. */
  next?: Placed;
  y: (space: number) => number;
  look?: Look;
  /** No staff behind it: a long rest brings the line it stands on. */
  bare?: boolean;
}
const middle = (note: Placed) => (note.left + (note.wide + (signed(note) ? 1 : 0)) / 2) * S;
const stemX = (note: Placed) => middle(note) + (note.up ? 5.9 : -5.9);

/** One note or rest: head, stem, flag or beam, dot, and what stands before it. */
export function NoteShape({ note, next, y, look, bare }: Props) {
  const { n, beats, name, heads, at, up, tip, beam } = note;
  const cx = middle(note);
  const cy = y(at);
  const x = stemX(note);
  const open = (beats ?? 1) >= 2;
  const under = name && (
    <text x={cx} y={y(-3.8)}>
      {name}
    </text>
  );
  if (n === null)
    return (
      <g className="ft-head ft-rest" data-look={look}>
        {bare && beats! >= 2 && <path className="ft-ledger" d={`M${cx - 12} ${y(beats === 2 ? 2 : 3)}h24`} />}
        {beats! >= 2 ? (
          // A half rest sits on its line, a whole one hangs from the line above.
          <rect x={cx - 6.5} y={beats === 2 ? y(2) - 5 : y(3)} width={13} height={5} />
        ) : (
          <path
            d={beats === 1 ? QUARTER_REST : EIGHTH_REST}
            transform={`translate(${cx - (beats === 1 ? 5.4 : 5)} ${y(2)})`}
          />
        )}
        {under}
      </g>
    );
  return (
    <g className="ft-head" data-look={look}>
      {heads.map(({ at, sign }) => (
        <g key={at} transform={`translate(${cx} ${y(at)})`}>
          {at === -1 && <path className="ft-ledger" d="M-10 0h20" />}
          {sign && <path className="ft-solid" d={SIGN[sign]} transform="translate(-18 0)" />}
          <ellipse
            rx={beats === 4 ? 7.2 : open ? 5.6 : 6.4}
            ry={beats === 4 ? 4.2 : open ? 3.7 : 4.5}
            transform={beats === 4 ? undefined : 'rotate(-20)'}
            data-open={open || undefined}
          />
        </g>
      ))}
      {/* Half as long again: the dot stands in a space, never on a line. */}
      {(beats === 1.5 || beats === 3) && <circle cx={cx + 11.5} cy={at % 1 === 0 ? cy - 5 : cy} r={2} />}
      {beats && beats < 4 && <path className="ft-stem" d={`M${x} ${cy + (up ? -1.6 : 1.6)}V${y(tip)}`} />}
      {beats === 0.5 && !beam && (
        <path
          className="ft-solid"
          d={up ? FLAG_UP : FLAG_DOWN}
          transform={`translate(${x - 0.6} ${y(tip)})`}
        />
      )}
      {beam === 'start' && next && (
        <path
          className="ft-solid"
          d={`M${x - 0.7} ${y(tip)}L${stemX(next) + 0.7} ${y(next.tip)}v${up ? 5 : -5}L${x - 0.7} ${y(tip) + (up ? 5 : -5)}Z`}
        />
      )}
      {under}
    </g>
  );
}
