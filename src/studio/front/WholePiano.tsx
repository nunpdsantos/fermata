/** The keys of a real piano, from the lowest A to the highest C. */
const [LOW, HIGH] = [21, 108];
const isWhite = (n: number) => [0, 2, 4, 5, 7, 9, 11].includes(n % 12);
const WHITES = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).filter(isWhite);
const WIDE = 10;
const TALL = 62;
const at = (n: number) => WHITES.indexOf(n) * WIDE;

/** All of a piano, and where on it a few white keys are: the app shows an octave, and at home there are seven. */
export function WholePiano({ keys, label }: { keys: readonly { n: number; name: string }[]; label: string }) {
  return (
    <div className="ft-whole-piano">
      <svg viewBox={`-1 -1 ${WHITES.length * WIDE + 2} ${TALL + 32}`} role="img" aria-label={label}>
        {WHITES.map((n) => (
          <rect
            key={n}
            data-on={keys.some((k) => k.n === n) || undefined}
            x={at(n)}
            width={WIDE}
            height={TALL}
            rx={1}
          />
        ))}
        {WHITES.filter((n) => n < HIGH && !isWhite(n + 1)).map((n) => (
          <path key={n} d={`M${at(n) + WIDE} 0v${TALL * 0.6}`} />
        ))}
        {keys.map(({ n, name }, i) => (
          <text key={n} x={at(n) + (i ? WIDE : 0)} y={TALL + 24} textAnchor={i ? 'start' : 'end'}>
            {name}
          </text>
        ))}
      </svg>
    </div>
  );
}
