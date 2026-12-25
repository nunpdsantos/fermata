import { useState } from 'react';
import { midi } from '../music';
import { useWords } from '../words';
import { Chart } from './Chart';
import { strummed, type Place } from './chords';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { GAP } from './pulse';
import { useChords } from './useChords';

interface Props extends StepProps {
  label: string;
  ask: string;
  copy?: string;
  chords: readonly Place[];
  /** What each of them feels like, said while it sounds. */
  feels: readonly string[];
  /** The chords of A minor. */
  dark?: boolean;
  won: string;
  wonCopy?: string;
}
/** Chords to listen to, one after another, with a word for each. */
export function Journey({ player, done, label, ask, copy, chords, feels, won, wonCopy, dark }: Props) {
  const { w } = useWords();
  const { name, shape, hold, piano } = useChords(player, dark);
  const [heard, setHeard] = useState(false);
  const { now } = player;
  const at = now.id === 'way' ? now.at : null;
  const grip = shape(chords[at ?? 0]);
  return (
    <Page
      label={label}
      title={at !== null ? feels[at] : heard ? won : ask}
      copy={at !== null ? name(chords[at]) : heard ? wonCopy : copy}
      stage={
        <Instrument player={player} hold={hold} grip={grip} lit={at === null ? [] : grip.notes.map(midi)} />
      }
    >
      <Chart names={chords.map(name)} look={(i) => (i === at ? 'on' : undefined)} />
      <Actions
        player={player}
        call={!heard}
        items={[
          {
            id: 'way',
            label: heard
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () =>
              player.phrase(
                'way',
                strummed(
                  chords.map((c) => shape(c).notes),
                  chords.map(() => 3),
                  GAP,
                  { guitar: !piano },
                ),
                () => {
                  setHeard(true);
                  done();
                },
              ),
          },
        ]}
      />
    </Page>
  );
}
