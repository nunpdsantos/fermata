/** Where a few notes go, before any notation: dots, each as high as its note, joined by a line. */
export function Contour({ notes }: { notes: readonly number[] }) {
  const low = Math.min(...notes);
  const tall = Math.max(4, Math.max(...notes) - low);
  const at = notes.map((n, i) => [12 + i * 26, 46 - ((n - low) / tall) * 36] as const);
  return (
    <svg
      className="ft-contour"
      viewBox={`0 0 ${24 + (notes.length - 1) * 26} 56`}
      aria-hidden="true"
      fill="currentColor"
      stroke="currentColor"
    >
      <polyline points={at.map((p) => p.join()).join(' ')} fill="none" strokeWidth="2.5" opacity="0.4" />
      {at.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" stroke="none" />
      ))}
    </svg>
  );
}
