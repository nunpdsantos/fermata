import { useEffect, useState } from 'react';

/**
 * How far the line on screen has been played, for as long as this tab is open.
 * A phone throws a page away while its owner looks at something else, and a
 * reload does the same: what was half played then goes on where it was. Left
 * by the learner's own hand, with "Back" or "Next", a line begins again as it
 * always has (a page of several lines at the one it was left in: `Bookmark`).
 */
export const STAY_KEY = 'fermatina.studio.line.v1';
type Stays = Record<string, number>;
const read = (): Stays => {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(STAY_KEY) ?? '{}');
    return typeof v === 'object' && v !== null && !Array.isArray(v) ? { ...(v as Stays) } : {};
  } catch {
    return {};
  }
};
/** As they were when this page was last closed: each is gone back to once. */
const before = read();
/** The lines on screen now. */
const now: Stays = {};
const write = () => {
  try {
    sessionStorage.setItem(STAY_KEY, JSON.stringify({ ...before, ...now }));
  } catch {
    /* Blocked: it begins again, as it would without this. */
  }
};

/** Like `useState(from)` for a count that goes up to `end`. `what` says which line it is: its notes, whatever else is on the screen. */
export function useStay(what: string, from: number, end: number) {
  const [at, set] = useState(() => {
    const was = before[what];
    return Number.isInteger(was) && was > from && was < end ? was : from;
  });
  useEffect(() => {
    delete before[what];
    if (at > from && at < end) now[what] = at;
    write();
    return () => {
      delete now[what];
      write();
    };
  }, [what, at, from, end]);
  return [at, set] as const;
}
