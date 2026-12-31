import type { FretPlace } from '../../core/types/drill';

/** A place on the neck as it is kept with the verdict, for a page opened again on it. */
export const placeKey = ({ stringIndex, fret }: FretPlace) => `${stringIndex}:${fret}`;
export const placeOf = (key: string | null | undefined): FretPlace | null => {
  const at = /^(\d):(\d{1,2})$/.exec(key ?? '');
  return at && { stringIndex: Number(at[1]), fret: Number(at[2]) };
};
