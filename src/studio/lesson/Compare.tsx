import { useState } from 'react';
import { Instrument, Page, type StepProps } from './parts';
import { GAP, sung, together, type Score as Sounds } from './pulse';
import { Score } from './Score';
import { flatsIn, write } from './spelling';
import type { Written } from './layOut';
import type { Sound, Tune } from './staff';
import { useNames } from './useNames';
import { useEight, useOctave } from './useOctave';
import { usePhrases } from './usePhrases';

interface Props extends StepProps {
  label: string;
  copy?: string;
  /**
   * The same thing twice, or three times, with one difference; `name` is on its
   * button, and only the notes in `spot` are named. `gap`: seconds to a quarter
   * note, when they are not to be written and heard at the same pace; `under`:
   * what sounds with it.
   */
  two: readonly {
    name: string;
    tune: Tune<Sound>;
    /** What stands on the staff, where that is not how it sounds: an ornament's sign. */
    written?: readonly Written[];
    copy: string;
    spot: readonly number[];
    gap?: number;
    under?: (gap: number) => Sounds;
  }[];
  won: string;
  wonCopy?: string;
  /** The time signature is written. */
  meter?: boolean;
}
/** Two ways of playing one thing, one after the other, as often as one likes. */
export function Compare({ player, done, label, copy, two, won, wonCopy, meter }: Props) {
  const say = usePhrases();
  const octave = useOctave(player, two[0].tune.span, two[0].tune.clef);
  const eight = useEight(player);
  /** Which were heard to the end, and which is written on the staff. */
  const [heard, setHeard] = useState<readonly number[]>([]);
  const [shown, setShown] = useState(0);
  const { now } = player;
  const on = two.findIndex((_, i) => now.id === `way${i}`);
  const at = on < 0 ? null : now.at;
  const both = heard.length === two.length;
  /** The first not heard yet: one thing to press at a time. */
  const next = two.findIndex((_, i) => !heard.includes(i));
  const { tune, spot, written } = two[shown];
  const name = useNames(flatsIn(tune));
  /** One chord by itself is all of its notes at once. */
  const rest = written?.length === 1 ? (written[0].over ?? []).map((x) => x.n) : [];
  const lit = at === null || tune.notes[at] === null ? [] : [tune.notes[at], ...rest].map(octave.at);
  function play(i: number) {
    if (on === i) return player.stop();
    setShown(i);
    const { tune, gap = GAP * 0.85, under } = two[i];
    player.phrase(`way${i}`, together(sung(tune, octave.low, gap), ...(under ? [under(gap)] : [])), () => {
      if (heard.includes(i)) return;
      setHeard([...heard, i]);
      if (heard.length + 1 === two.length) done();
    });
  }
  return (
    <Page
      label={label}
      title={on >= 0 ? two[on].name : both ? won : say.press(two[next].name, !!heard.length)}
      copy={on >= 0 ? two[on].copy : both ? wonCopy : copy}
      stage={
        <Instrument player={player} hold={octave.hold} grip={octave.grip(lit, flatsIn(tune))} lit={lit} />
      }
    >
      <Score
        key={shown}
        notes={
          written ??
          write(tune).map((x) => ({
            ...x,
            name: x.n !== null && spot.includes(x.n) ? name(x.n) : undefined,
          }))
        }
        look={(i) => (i === at || (written && at !== null) ? 'on' : undefined)}
        follow={at ?? undefined}
        eight={eight}
        bar={tune.bar}
        meter={meter}
        unit={tune.unit}
        groups={tune.groups}
        clef={tune.clef}
        signature={tune.signature}
        up={tune.up}
        changes={tune.changes}
        named={!written}
      />
      <div
        className="ft-choices"
        data-tight={two.length > 2 || undefined}
        role="group"
        aria-label={label}
        style={{ gridTemplateColumns: `repeat(${two.length}, 1fr)` }}
      >
        {two.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            data-on={on === i || undefined}
            data-call={(i === next && on < 0) || undefined}
            onClick={() => play(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </Page>
  );
}
