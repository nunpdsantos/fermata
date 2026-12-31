import { useMemo, useState } from 'react';
import { forget } from '../lesson/stay';
import type { Player } from '../lesson/usePlayer';
import type { SongId } from './course';
import { songAt, useFront } from './front';

interface At {
  /** The way of playing it, and the line played by itself; none, and it is all of it. */
  step: number;
  part: number | null;
}
/**
 * A song or a piece, learnt one way after another, all of it or a line by
 * itself: where it opens, where each way was left, and the way back, which
 * from a line is the screen it was chosen on.
 */
export function useLines(id: SongId, player: Player, opens: (left?: number) => number) {
  const [left] = useState(() => useFront.getState().places[id]);
  const [{ step, part }, show] = useState<At>(() => ({ step: opens(left?.step), part: null }));
  /** The screens a line was reached through. */
  const [trail, setTrail] = useState<readonly At[]>([]);
  const [done, setDone] = useState(false);
  /** The note each way was left at, when it was a way of playing all of it. */
  const [notes] = useState(() => new Map<number, number>(left && [[left.step, left.note]]));
  const go = (at: At, through: readonly At[]) => {
    player.stop();
    forget();
    setDone(false);
    setTrail(through);
    show(at);
    if (at.part === null) songAt(id, { step: at.step, note: notes.get(at.step) ?? 0 });
  };
  const to = (next: number, line: number | null = null) =>
    go(
      { step: next, part: line },
      line === null ? [] : part !== null && next === step ? trail : [...trail, { step, part }],
    );
  const back =
    part !== null
      ? () => go(trail.at(-1) ?? { step, part: null }, trail.slice(0, -1))
      : step
        ? () => to(step - 1)
        : undefined;
  const mark = useMemo(
    () => ({
      from: part === null ? (notes.get(step) ?? 0) : 0,
      keep: (note: number) => {
        if (part !== null) return;
        notes.set(step, note);
        songAt(id, { step, note });
      },
    }),
    [part, step, notes, id],
  );
  return { step, part, done, setDone, to, back, mark };
}
