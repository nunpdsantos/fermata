/**
 * The pictures of the app on the public pages: real ones, taken from the
 * built app by `npm run pages:pictures` (scripts/pages/make-pictures.ts), in
 * the page's language, by day and by night. Here is only what a page needs
 * to show one: its address, and its size so that nothing moves when it comes.
 */
export const PICTURE_LANGS = ['en', 'pt', 'es'] as const;
export const SCHEMES = ['day', 'night'] as const;
export type Scheme = (typeof SCHEMES)[number];

/** Each picture's window, in CSS pixels; the file holds twice as many each way, for sharp screens. */
export const PICTURES = {
  /** "Twinkle, Twinkle" with both hands, some notes in, on a phone held on its side. */
  hero: { width: 640, height: 400 },
  /** The Minuet in G with both hands, on a laptop. */
  wide: { width: 960, height: 600 },
  /** One question on one screen. */
  one: { width: 390, height: 600 },
  /** A line being read: right notes and a wrong one. */
  answer: { width: 390, height: 600 },
  /** Eight taps on a drum. */
  beat: { width: 390, height: 600 },
  /** The same minuet on each instrument. */
  piano: { width: 640, height: 400 },
  guitar: { width: 640, height: 400 },
} as const;
export type PictureId = keyof typeof PICTURES;
/** Pixels in the file for one of the window. */
export const DENSITY = 2;

export const PICTURE_DIR = '/pictures/';
export const pictureSrc = (id: PictureId, lang: (typeof PICTURE_LANGS)[number], scheme: Scheme) => `${PICTURE_DIR}${id}-${lang}-${scheme}.webp`;
