import type { KeyboardEvent } from 'react';
import { useWords } from '../words';
import type { Place } from './chords';
import { moment } from './moment';
import type { Player } from './usePlayer';
import { useChords } from './useChords';

interface Props {
  player: Player;
  chords: readonly Place[];
  /** With the moment it was pressed, on `performance.now`'s clock. */
  hit: (chord: Place, at: number) => void;
  call?: (chord: Place) => boolean;
  /** The one that was wrong. */
  wrong?: Place;
  /** The one that sounds. */
  on?: Place;
  dark?: boolean;
  /** They answer as the finger comes down, for playing in time. */
  timed?: boolean;
}
/** A chord under each button. */
export function Pads({ player, chords, hit, call, wrong, on, dark, timed }: Props) {
  const { w } = useWords();
  const { name, letters } = useChords(player, dark);
  const keyed = (e: KeyboardEvent, chord: Place) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) hit(chord, moment(e.timeStamp));
  };
  return (
    <div
      className="ft-pads"
      data-timed={timed || undefined}
      role="group"
      aria-label={w('Chords', 'Acordes', 'Acordes')}
    >
      {chords.map((chord) => (
        <button
          key={chord}
          type="button"
          data-chord={chord}
          data-call={call?.(chord) || undefined}
          data-on={on === chord || undefined}
          data-verdict={wrong === chord ? 'wrong' : undefined}
          {...(timed && {
            onPointerDown: (e) => e.button === 0 && hit(chord, moment(e.timeStamp)),
            onKeyDown: (e) => keyed(e, chord),
          })}
          // A finger or a mouse has said so already; a screen reader presses without either.
          onClick={(e) => (!timed || !e.detail) && hit(chord, performance.now())}
        >
          {name(chord)}
          {letters(chord) && <small>{letters(chord)}</small>}
        </button>
      ))}
    </div>
  );
}
