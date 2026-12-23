/** A written note by how many beats it lasts: filled with a stem, open with a stem, open without. */
export function NoteSign({ beats }: { beats: number }) {
  return (
    <svg className="ft-sign" viewBox="0 0 24 44" aria-hidden="true">
      <ellipse
        cx="11"
        cy="36"
        rx={beats === 4 ? 9 : 7.2}
        ry="5.2"
        transform={beats === 4 ? undefined : 'rotate(-20 11 36)'}
        fill={beats === 1 ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={beats === 4 ? 3.2 : 2.4}
      />
      {beats < 4 && <path d="M18 34V4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}
