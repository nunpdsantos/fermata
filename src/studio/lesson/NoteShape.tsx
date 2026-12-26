import {
  EIGHTH_REST,
  FLAG_DOWN,
  FLAG_UP,
  FLAGS_DOWN,
  FLAGS_UP,
  QUARTER_REST,
  SIGN,
  SIXTEENTH_REST,
  THREE,
} from './glyphs';
import { held, middle, S, STEM_X, tails, type Look, type Placed } from './layOut';

interface Props {
  note: Placed;
  y: (space: number) => number;
  look?: Look;
  /** Where its name stands, in staff spaces. */
  foot?: number;
  /** No staff behind it: a long rest brings the line it stands on. */
  bare?: boolean;
}
/** The short lines a note beyond the staff stands on, or past. */
const ledgers = (at: number) => [
  ...Array.from({ length: Math.max(0, Math.floor(-at)) }, (_, i) => -1 - i),
  ...Array.from({ length: Math.max(0, Math.floor(at) - 4) }, (_, i) => 5 + i),
];

const DOTTED = [0.75, 1.5, 3, 6];
/** One note or rest: head, stem, flag or beam, dot, and what stands before it. */
export function NoteShape({ note, y, look, foot = -3.8, bare }: Props) {
  const { n, beats, name, heads, at, base, up, tip, beam } = note;
  const { beams = [], three } = 'beams' in note ? note : {};
  const cx = middle(note);
  const cy = y(at);
  const x = cx + (up ? STEM_X : -STEM_X);
  const open = (beats ?? 1) >= 2;
  const under = name && (
    <text data-tight={held(name) || undefined} x={cx} y={y(foot)}>
      {name}
    </text>
  );
  if (n === null)
    return (
      <g className="ft-head ft-rest" data-look={look}>
        {bare && beats! >= 2 && (
          <path className="ft-ledger" d={`M${cx - 12} ${y(base + (beats === 2 ? 2 : 3))}h24`} />
        )}
        {beats! >= 2 ? (
          // A half rest sits on its line, a whole one hangs from the line above.
          <rect x={cx - 6.5} y={beats === 2 ? y(base + 2) - 5 : y(base + 3)} width={13} height={5} />
        ) : (
          <path
            d={beats === 1 ? QUARTER_REST : beats === 0.25 ? SIXTEENTH_REST : EIGHTH_REST}
            transform={`translate(${cx - (beats === 1 ? 5.4 : 5)} ${y(base + 2)})`}
          />
        )}
        {under}
      </g>
    );
  return (
    <g className="ft-head" data-look={look}>
      {heads.map(({ at, sign }) => (
        <g key={at} transform={`translate(${cx} ${y(at)})`}>
          {ledgers(at - base).map((line) => (
            <path key={line} className="ft-ledger" d={`M-10 ${(at - base - line) * S}h20`} />
          ))}
          {sign && <path className="ft-solid" d={SIGN[sign]} transform="translate(-18 0)" />}
          <ellipse
            rx={beats! >= 4 ? 7.2 : open ? 5.6 : 6.4}
            ry={beats! >= 4 ? 4.2 : open ? 3.7 : 4.5}
            transform={beats! >= 4 ? undefined : 'rotate(-20)'}
            data-open={open || undefined}
          />
        </g>
      ))}
      {/* Half as long again: the dot stands in a space, never on a line. */}
      {DOTTED.includes(beats!) && (
        <circle cx={cx + 11.5} cy={at % 1 === 0 ? cy - 5 : cy} r={2} />
      )}
      {beats && beats < 4 && <path className="ft-stem" d={`M${x} ${cy + (up ? -1.6 : 1.6)}V${y(tip)}`} />}
      {tails(beats) > 0 && !beam && (
        <path
          className="ft-solid"
          d={tails(beats) > 1 ? (up ? FLAGS_UP : FLAGS_DOWN) : up ? FLAG_UP : FLAG_DOWN}
          transform={`translate(${x - 0.6} ${y(tip)})`}
        />
      )}
      {beams.map(({ level, from, to }, i) => {
        const [a, b] = [from, to].sort((p, q) => p[0] - q[0]);
        // The second beam lies towards the heads.
        const [thick, down] = [up ? 5 : -5, level * (up ? 7.5 : -7.5)];
        return (
          <path
            key={i}
            className="ft-solid"
            d={`M${a[0] - 0.7} ${y(a[1]) + down}L${b[0] + 0.7} ${y(b[1]) + down}v${thick}L${a[0] - 0.7} ${y(a[1]) + down + thick}Z`}
          />
        );
      })}
      {three && (
        <path
          className="ft-solid"
          d={THREE}
          transform={`translate(${three[0] - 4.8} ${y(three[1]) + (up ? -3 : 15)}) scale(0.82)`}
        />
      )}
      {under}
    </g>
  );
}
