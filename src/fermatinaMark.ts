// Shared by Studio, Classic, static pages, link cards and the icon generator.
// The taper is part of the outline. Adding a stroke makes the tips blunt.
export const fine = {
  arc: 'M2.06 16.9 C2.26 10.78 6.29 5.86 12 5.86 C17.71 5.86 21.74 10.78 21.94 16.9 C21.96 17.45 21.25 17.5 21.15 16.99 C20.3 11.55 16.68 7.88 12 7.88 C7.32 7.88 3.7 11.55 2.85 16.99 C2.75 17.5 2.04 17.45 2.06 16.9Z',
  cy: 14.98, r: 2.21,
} as const;

export const hairline = {
  arc: 'M2.44 16.34 C2.81 10.55 6.98 6.37 12 6.37 C17.02 6.37 21.19 10.55 21.56 16.34 C21.59 16.82 21.08 16.89 20.97 16.43 C19.93 11.34 16.42 7.86 12 7.86 C7.58 7.86 4.07 11.34 3.03 16.43 C2.92 16.89 2.41 16.82 2.44 16.34Z',
  cy: 14.84, r: 1.9,
} as const;

export function markShapes(mark: typeof fine | typeof hairline): string {
  return `<path d="${mark.arc}"/><circle cx="12" cy="${mark.cy}" r="${mark.r}"/>`;
}

export function pageMark(size: 22 | 32 | 128): string {
  return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${markShapes(size === 22 ? fine : hairline)}</svg>`;
}
