import { FIGURE } from './glyphs';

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
