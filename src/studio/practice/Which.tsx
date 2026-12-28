import { useState } from 'react';
import { Page, type StepProps } from '../lesson/parts';
import { usePhrases } from '../lesson/usePhrases';
import { useRounds } from '../lesson/useRounds';
import { useWords } from '../words';
import { fingertips } from './fingertips';
import { HandShape } from './Pictures';

/** Another order each time, and never the thumb first: everybody knows that one. */
function shuffled(count: number) {
  const all = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all[0] ? all : [...all.slice(1), 0];
}
/** The fingers have numbers on the piano, and on the guitar the plucking ones have letters: which is which, on a drawing of one's own hand. */
export function Which({ player, done, hand, copy }: StepProps & { hand: 'left' | 'right'; copy: string }) {
  const { w } = useWords();
  const say = usePhrases();
  /** On the guitar the little finger does not pluck. */
  const names = player.piano ? ['1', '2', '3', '4', '5'] : ['p', 'i', 'm', 'a'];
  const [order] = useState(() => shuffled(names.length));
  const rounds = useRounds(names.length);
  const [last, setLast] = useState<{ tip: number; ok: boolean } | null>(null);
  const [known, setKnown] = useState<readonly number[]>([]);
  const all = known.length === names.length;
  const want = order[rounds.at];
  const side =
    hand === 'left'
      ? w('Left hand', 'Mão esquerda', 'Mano izquierda')
      : w('Right hand', 'Mão direita', 'Mano derecha');
  function tap(tip: number) {
    if (all || (last && !last.ok && tip !== want)) return;
    const ok = tip === want;
    // After a miss the right one is shown and pressed, and the question comes back later.
    if (last && !last.ok) {
      setLast(null);
      rounds.go();
      return;
    }
    const over = rounds.answer(ok);
    setLast({ tip, ok });
    if (!ok) return;
    setKnown([...known, tip]);
    if (over) return done();
    setLast(null);
    rounds.go();
  }
  return (
    <Page
      label={`${side} · ${known.length} / ${names.length}`}
      verdict={all ? 'right' : last && !last.ok ? 'wrong' : undefined}
      title={
        all
          ? w('You know them all', 'Já os conheces todos', 'Ya los conoces todos')
          : last && !last.ok
            ? say.green(names[want])
            : w('Tap finger ', 'Toca no dedo ', 'Pulsa el dedo ') + names[want]
      }
      copy={copy}
      stage={
        <div className="ft-hand" role="group" aria-label={side} data-call={!all || undefined}>
          <HandShape left={hand === 'left'} />
          {names.map((name, i) => {
            const [x, y] = fingertips(hand === 'left')[i];
            const wrong = last && !last.ok && last.tip === i;
            const asked = last && !last.ok && want === i;
            const seen = known.includes(i) || wrong || asked;
            return (
              <button
                key={name}
                style={{ left: `${x / 2}%`, top: `${y / 2}%` }}
                data-verdict={wrong ? 'wrong' : known.includes(i) ? 'right' : undefined}
                data-answer={asked || undefined}
                aria-label={
                  [
                    w('Thumb', 'Polegar', 'Pulgar'),
                    w('Index finger', 'Indicador', 'Índice'),
                    w('Middle finger', 'Dedo médio', 'Dedo medio'),
                    w('Ring finger', 'Anelar', 'Anular'),
                    w('Little finger', 'Mindinho', 'Meñique'),
                  ][i] + (seen ? `: ${name}` : '')
                }
                onClick={() => tap(i)}
              >
                {seen ? name : ''}
              </button>
            );
          })}
        </div>
      }
    >
      {null}
    </Page>
  );
}
