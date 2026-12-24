// Shared by Studio, Classic, static pages, link cards and the icon generator.
// The fermata as sheet music engraves it (24 December 2026): a crescent, full at
// the top and thin at two round tips, with the dot on the line of the tips.
// Both are 20 wide, in the middle of a 24 x 24 box. The taper is part of the
// outline: a stroke would make the tips blunt.
/** Heavier, for 22 px and the browser's tab, where thin parts vanish. */
export const small = {
  arc: 'M2 17.4 C2 10.643 6.2 5.75 12 5.75 C17.8 5.75 22 10.643 22 17.4 A.85 .85 0 0 1 20.3 17.4 C20.3 12.948 16.648 9.45 12 9.45 C7.352 9.45 3.7 12.948 3.7 17.4 A.85 .85 0 0 1 2 17.4Z',
  cy: 15.6, r: 2.65,
} as const;

/** The engraved proportions, from 32 px. */
export const large = {
  arc: 'M2 17.402 C2 10.817 6.2 6.048 12 6.048 C17.8 6.048 22 10.817 22 17.402 A.55 .55 0 0 1 20.9 17.402 C20.9 12.876 16.94 9.248 12 9.248 C7.06 9.248 3.1 12.876 3.1 17.402 A.55 .55 0 0 1 2 17.402Z',
  cy: 15.702, r: 2.25,
} as const;

export function markShapes(mark: typeof small | typeof large): string {
  return `<path d="${mark.arc}"/><circle cx="12" cy="${mark.cy}" r="${mark.r}"/>`;
}

export function pageMark(size: 22 | 32 | 128): string {
  return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${markShapes(size === 22 ? small : large)}</svg>`;
}
