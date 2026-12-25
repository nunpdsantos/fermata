import { useState } from 'react';
import { Instrument, Page, type StepProps } from './parts';
import { GAP, sung } from './pulse';
import { Score } from './Score';
import { write } from './spelling';
import type { Tune } from './staff';
import { useNames } from './useNames';
import { useEight, useOctave } from './useOctave';
import { usePhrases } from './usePhrases';

interface Props extends StepProps {
  label: string;
  copy?: string;
  /** The same thing twice, with one difference; `name` is on its button, and only the notes in `spot` are named. */
  two: readonly { name: string; tune: Tune; copy: string; spot: readonly number[] }[];
  won: string;
  wonCopy?: string;
}
/** Two ways of playing one thing, one after the other, as often as one likes. */
export function Compare({ player, done, label, copy, two, won, wonCopy }: Props) {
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
  const { tune, spot } = two[shown];
  const name = useNames(tune.flats);
  const lit = at === null ? [] : [octave.at(tune.notes[at])];
  function play(i: number) {
    if (on === i) return player.stop();
    setShown(i);
    player.phrase(`way${i}`, sung(two[i].tune, octave.low, GAP * 0.85), () => {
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
      stage={<Instrument player={player} hold={octave.hold} grip={octave.show(lit, tune.flats)} lit={lit} />}
    >
      <Score
        key={shown}
        notes={write(tune).map((x) => ({ ...x, name: spot.includes(x.n!) ? name(x.n!) : undefined }))}
        look={(i) => (i === at ? 'on' : undefined)}
        follow={at ?? undefined}
        eight={eight}
        signature={tune.signature}
        up={tune.up}
        named
      />
      <div className="ft-choices" role="group" aria-label={label} style={{ gridTemplateColumns: '1fr 1fr' }}>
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
