import { useState } from 'react';
import { moveTo, type Move } from './highLow';
import { useStay } from './stay';
import type { Player } from './usePlayer';

export const ARROW = { higher: '↑', same: '=', lower: '↓' } as const satisfies Record<Move, string>;

/** A tune to find note by note: the first is shown, and any other after three misses. */
export function useHunt(tune: readonly number[], player: Player, done: () => void) {
  const [found, setFound] = useStay('hunt ' + tune.join(), 0, tune.length);
  /** Wrong notes in a row, and the last note played with the way to go from it. */
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; go?: Move } | null>(null);
  /** Notes found only once they had been marked; the first one always is. */
  const [helped, setHelped] = useState(0);
  const finished = found === tune.length;
  const shown = !finished && (!found || misses > 2);
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const right = n === tune[found];
    setLast({ n, go: right ? undefined : moveTo(n, tune[found]) });
    setMisses(right ? 0 : misses + 1);
    if (!right) return;
    if (shown && found) setHelped(helped + 1);
    setFound(found + 1);
    if (found + 1 === tune.length) done();
  }
  return {
    found,
    finished,
    /** The next note is marked. */
    shown,
    misses,
    helped,
    last,
    /** Which way the note asked for lies from the last one played, when that was another. */
    go: last?.go,
    tap,
  };
}
