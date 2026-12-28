import { useState } from 'react';
import { midi } from '../music';
import { Chart } from '../lesson/Chart';
import { strummed } from '../lesson/chords';
import { Instrument, Page, type StepProps } from '../lesson/parts';
import { GAP } from '../lesson/pulse';
import { useCadences, useMeanings } from '../lesson/useCadences';
import { useChords } from '../lesson/useChords';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { ENDINGS, type Cadence } from './makeHeard';

interface Props extends StepProps {
  two: readonly [Cadence, Cadence];
  copy: string;
}
/** Two ways to end, each heard under its name before anybody asks which is which. */
export function Endings({ player, done, two, copy }: Props) {
  const { w } = useWords();
  const say = usePhrases();
  const cadence = useCadences();
  const means = useMeanings();
  const { name, shape, hold, piano } = useChords(player);
  const [heard, setHeard] = useState<readonly Cadence[]>([]);
  const [shown, setShown] = useState(two[0]);
  const { now } = player;
  const on = two.find((x) => x === now.id);
  const at = on ? now.at : null;
  const next = two.find((x) => !heard.includes(x));
  /** Out from home, and then the last two. */
  const lineOf = (x: Cadence) => [1, x === 'plagal' ? 5 : 4, ...ENDINGS[x]] as const;
  const line = lineOf(shown);
  const grip = shape(line[at ?? 0]);
  function play(x: Cadence) {
    if (on === x) return player.stop();
    setShown(x);
    const chords = lineOf(x).map((c) => shape(c).notes);
    player.phrase(x, strummed(chords, [1.5, 1.5, 1.5, 3], GAP, { guitar: !piano }), () => {
      if (heard.includes(x)) return;
      setHeard([...heard, x]);
      if (heard.length + 1 === two.length) done();
    });
  }
  return (
    <Page
      label={say.watch}
      title={
        on
          ? `${cadence[on]}: ${means[on]}`
          : next
            ? say.press(cadence[next], !!heard.length)
            : w('Now tell them apart', 'Agora distingue-as', 'Ahora distínguelas')
      }
      copy={on ? w('Follow the lowest note.', 'Segue a nota mais grave.', 'Sigue la nota más grave.') : copy}
      stage={
        <Instrument player={player} hold={hold} grip={grip} lit={at === null ? [] : grip.notes.map(midi)} />
      }
    >
      <Chart names={line.map(name)} look={(i) => (i === at ? 'on' : undefined)} />
      <div
        className="ft-choices"
        role="group"
        aria-label={w('Cadences', 'Cadências', 'Cadencias')}
        style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
      >
        {two.map((x) => (
          <button
            key={x}
            type="button"
            data-on={on === x || undefined}
            data-call={(x === next && !on) || undefined}
            onClick={() => play(x)}
          >
            {cadence[x]}
          </button>
        ))}
      </div>
    </Page>
  );
}
