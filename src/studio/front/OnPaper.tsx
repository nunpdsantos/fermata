import { useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { linesIn, type Duet } from '../lesson/duet';
import { Score } from '../lesson/Score';
import { Sheet } from '../lesson/Sheet';
import { write } from '../lesson/spelling';
import type { Sound, Tune } from '../lesson/staff';

/** The browser is printing: what it prints is on the page before it looks. */
function usePrinting() {
  const [on, set] = useState(false);
  useEffect(() => {
    const begin = () => flushSync(() => set(true));
    const end = () => set(false);
    addEventListener('beforeprint', begin);
    addEventListener('afterprint', end);
    return () => {
      removeEventListener('beforeprint', begin);
      removeEventListener('afterprint', end);
    };
  }, []);
  return on;
}

/** A song or a piece as it is printed: its name and all of its lines, whichever of them is on the screen. */
export function OnPaper({
  title,
  tunes = [],
  duets = [],
  eight,
}: {
  title: ReactNode;
  /** Its lines, each with its own beats before the first bar line; for one hand, or for two. */
  tunes?: readonly Tune<Sound>[];
  duets?: readonly Duet[];
  /** The guitar's notes are written an octave higher than they sound. */
  eight: boolean;
}) {
  if (!usePrinting()) return null;
  return (
    <div className="ft-onpaper">
      <h1>{title}</h1>
      <div className="ft-whole">
        {tunes.map((tune, i) => (
          <Score
            key={i}
            notes={write(tune)}
            size="whole"
            eight={eight}
            bar={tune.bar}
            up={tune.up}
            unit={tune.unit}
            signature={tune.signature}
            meter={!i}
            end={i === tunes.length - 1}
            across
          />
        ))}
        {linesIn(duets).map((duet, i) => (
          <Sheet
            key={i}
            duet={duet}
            joined
            size="whole"
            eight={eight}
            meter={!i}
            end={i === duets.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
