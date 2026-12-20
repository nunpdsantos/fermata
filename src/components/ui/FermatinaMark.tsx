import { fine, hairline } from '../../fermatinaMark';

export function FermatinaMark({ size, className }: { size: 22 | 32; className?: string }) {
  const mark = size === 22 ? fine : hairline;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="var(--accent)" className={className} aria-hidden="true">
      <path d={mark.arc} />
      <circle cx="12" cy={mark.cy} r={mark.r} />
    </svg>
  );
}
