import { memo } from 'react';
import {
  EIGHTH_REST,
  FLAG_DOWN,
  FLAG_UP,
  FLAGS_DOWN,
  FLAGS_UP,
  LEVEL,
  MARK,
  QUARTER_REST,
  SIGN,
  SIXTEENTH_REST,
  THREE,
} from './glyphs';
import { dotAt, held, middle, S, STEM_X, tails, type layOut, type Look, type Placed } from './layOut';

interface Props {
  note: Placed;
  y: (space: number) => number;
  look?: Look;
  /** Where its name stands, in staff spaces. */
  foot?: number;
  /** Where it says how loud, from here on. */
  loud?: number;
  /** No staff behind it: a long rest brings the line it stands on. */
  bare?: boolean;
}
/** The short lines a note beyond the staff stands on, or past. */
const ledgers = (at: number) => [
  ...Array.from({ length: Math.max(0, Math.floor(-at)) }, (_, i) => -1 - i),
  ...Array.from({ length: Math.max(0, Math.floor(at) - 4) }, (_, i) => 5 + i),
];

/** The curve from a note to the same one going on, on the side away from the stems. */
export const Tie = ({ from, to, y }: { from: Placed; to: Placed; y: (space: number) => number }) => (
  <Bow a={middle(from) + 2} b={middle(to) - 2} at={y(from.at)} way={from.up && to.up ? 1 : -1} />
);
/** Its half at the edge of a line: into the line, from the one before, or out of it, to the next. */
export function HalfTie({ note, out, y }: { note: Placed; out?: boolean; y: (space: number) => number }) {
  const [a, b] = out ? [middle(note) + 2, middle(note) + HALF] : [middle(note) - HALF, middle(note) - 2];
  return <Bow a={a} b={b} at={y(note.at)} way={note.up ? 1 : -1} />;
}
const HALF = 24;
function Bow({ a, b, at: head, way }: { a: number; b: number; at: number; way: 1 | -1 }) {
  const at = head + way * 7;
  const deep = way * Math.min(9, 4 + (b - a) / 12);
  const mid = (a + b) / 2;
  return (
    <path
      className="ft-solid"
      d={`M${a} ${at}Q${mid} ${at + deep} ${b} ${at}Q${mid} ${at + deep - way * 3.2} ${a} ${at}Z`}
    />
  );
}
/** All of them on a line. */
export const Ties = ({ placed, y }: { placed: readonly Placed[]; y: (space: number) => number }) =>
  placed.map(
    (note, i) =>
      i > 0 &&
      note.tie &&
      !note.hidden &&
      !placed[i - 1].hidden && <Tie key={i} from={placed[i - 1]} to={note} y={y} />,
  );

/** The long curves over notes that are joined up. */
export const Slurs = ({ placed, slurs, y }: Pick<ReturnType<typeof layOut>, 'placed' | 'slurs' | 'y'>) =>
  slurs.map(({ from, to, way, ends, peak }) => {
    const [a, b] = [middle(placed[from]), middle(placed[to])];
    const mid = (a + b) / 2;
    // The top of such a curve is half way to the point it bends to.
    const bend = y(2 * peak - (ends[0] + ends[1]) / 2);
    return (
      <path
        key={from}
        className="ft-solid"
        d={`M${a} ${y(ends[0])}Q${mid} ${bend} ${b} ${y(ends[1])}Q${mid} ${bend + way * 3.4} ${a} ${y(ends[0])}Z`}
      />
    );
  });

const DOTTED = [0.75, 1.5, 3, 6];
/** From a head to the one on the other side of its stem. */
const ASIDE = 11.8;
/** One note or rest: head, stem, flag or beam, dot, and what stands before it. */
export const NoteShape = memo(function NoteShape({ note, y, look, foot = -3.8, loud = foot, bare }: Props) {
  const { n, beats, name, heads, at, base, up, tip, root, beam, mark, markAt, grace, graceAt } = note;
  const { beams = [], three } = 'beams' in note ? note : {};
  const cx = middle(note);
  const x = cx + (up ? STEM_X : -STEM_X);
  const open = (beats ?? 1) >= 2;
  const under = name && (
    <text data-tight={held(name) || undefined} x={cx} y={y(foot)}>
      {name}
    </text>
  );
  /** What went wrong has a ring round it: red and green alone are the same to many eyes. */
  const ring = look === 'wrong' && (
    <circle className="ft-missed" cx={cx} cy={y(n === null ? base + 2 : at)} r={11} />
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
        {ring}
        {under}
      </g>
    );
  return (
    <g className="ft-head" data-look={look}>
      {heads.map(({ at, sign, base, aside, back }) => (
        <g key={at} transform={`translate(${cx + (aside ? (up ? ASIDE : -ASIDE) : 0)} ${y(at)})`}>
          {ledgers(at - base).map((line) => (
            <path key={line} className="ft-ledger" d={`M-10 ${(at - base - line) * S}h20`} />
          ))}
          {sign && (
            <path
              className="ft-solid"
              d={SIGN[sign]}
              transform={`translate(${-18 - back * 9 - (aside && up ? ASIDE : 0)} 0)`}
            />
          )}
          <ellipse
            rx={beats! >= 4 ? 7.2 : open ? 5.6 : 6.4}
            ry={beats! >= 4 ? 4.2 : open ? 3.7 : 4.5}
            transform={beats! >= 4 ? undefined : 'rotate(-20)'}
            data-open={open || undefined}
          />
        </g>
      ))}
      {/* Half as long again: the dot stands in a space, never on a line. */}
      {DOTTED.includes(beats!) &&
        heads.map(({ at }) => (
          <circle
            key={at}
            cx={cx + 11.5 + (up && heads.some((h) => h.aside) ? ASIDE : 0)}
            cy={y(at) - (at % 1 === 0 ? 5 : 0)}
            r={2}
          />
        ))}
      {note.short && <circle cx={cx} cy={y(dotAt(at, up))} r={2.1} />}
      {beats && beats < 4 && (
        <path className="ft-stem" d={`M${x} ${y(root) + (up ? -1.6 : 1.6)}V${y(tip)}`} />
      )}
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
      {mark && (
        <path
          className="ft-solid"
          d={MARK[mark].path}
          transform={`translate(${cx - MARK[mark].wide * 0.425} ${y(markAt!)}) scale(0.85)`}
        />
      )}
      {grace && (
        <g transform={`translate(${cx - 16 - (heads[0].sign ? 10 : 0)} ${y(graceAt!)}) scale(0.62)`}>
          {ledgers(graceAt! - base).map((line) => (
            <path key={line} className="ft-ledger" d={`M-10 ${((graceAt! - base - line) * S) / 0.62}h20`} />
          ))}
          {grace.sign && <path className="ft-solid" d={SIGN[grace.sign]} transform="translate(-18 0)" />}
          <ellipse rx={6.4} ry={4.5} transform="rotate(-20)" />
          <path className="ft-stem" d="M5.9 -1.6V-33" />
          <path className="ft-solid" d={FLAG_UP} transform="translate(5.3 -33)" />
        </g>
      )}
      {note.level && (
        <path
          className="ft-solid"
          d={LEVEL[note.level].path}
          transform={`translate(${cx - LEVEL[note.level].wide * 0.4} ${y(loud)}) scale(0.8)`}
        />
      )}
      {three && (
        <path
          className="ft-solid"
          d={THREE}
          transform={`translate(${three[0] - 4.8} ${y(three[1]) + (up ? -3 : 15)}) scale(0.82)`}
        />
      )}
      {ring}
      {under}
    </g>
  );
});
