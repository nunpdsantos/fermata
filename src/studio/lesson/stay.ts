import { useEffect, useState } from 'react';

/**
 * How far the line on screen has been played, for as long as this tab is open.
 * A phone throws a page away while its owner looks at something else, a reload
 * does the same, and Explore may be opened in the middle of a song: what was
 * half played then goes on where it was. Left with one of the course's own
 * buttons (`forget`), a line begins again as it always has, and a page of
 * several lines at the one it was left in (`Bookmark`).
 */
export const STAY_KEY = 'fermatina.studio.line.v1';
export type Stays = Record<string, number>;
const read = (): Stays => {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(STAY_KEY) ?? '{}');
    return typeof v === 'object' && v !== null && !Array.isArray(v) ? { ...(v as Stays) } : {};
  } catch {
    return {};
  }
};
let stays = read();
const write = () => {
  try {
    if (Object.keys(stays).length) sessionStorage.setItem(STAY_KEY, JSON.stringify(stays));
    else sessionStorage.removeItem(STAY_KEY);
  } catch {
    /* Blocked: it is kept for as long as the page is. */
  }
};
/** On to another screen, or this one again from its beginning. */
export function forget() {
  stays = {};
  write();
}
/** All that is half played now, and those same lines again: for what waits while something else is looked up. */
export const halfPlayed = () => stays;
export function recall(were: Readonly<Stays>) {
  stays = { ...were };
  write();
}

/** Like `useState(from)` for a count that goes up to `end`. `what` says which line it is: its notes, whatever else is on the screen. */
export function useStay(what: string, from: number, end: number) {
  const [at, set] = useState(() => {
    const was = stays[what];
    return Number.isInteger(was) && was > from && was < end ? was : from;
  });
  useEffect(() => {
    if (at > from && at < end) stays[what] = at;
    else if (what in stays) delete stays[what];
    else return;
    write();
  }, [what, at, from, end]);
  return [at, set] as const;
}
