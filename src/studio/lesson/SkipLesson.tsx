import { tone } from '../music';
import { useWords } from '../words';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { deal, type Card } from './cards';
import { Quiz, ReadLine } from './reading';
import { CLAIR, HEARD, PAIRS, SKIPS, wayOf } from './staff';
import { useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

/** "Steps and skips": the shape of a tune, read before its names. */
export default function SkipLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('skip');
  const octave = useOctave(player);
  const ask = w('Step or skip?', 'Passo ou salto?', '¿Paso o salto?');
  const more = w('Two more', 'Outras duas', 'Otras dos');
  const card = ([a, b]: readonly [number, number]): Card => {
    const step = wayOf(a, b) === 'step';
    return {
      notes: [{ n: a }, { n: b }],
      options: [{ label: w('Step', 'Passo', 'Paso') }, { label: w('Skip', 'Salto', 'Salto') }],
      right: step ? 0 : 1,
      yes: step
        ? w('Yes, a step', 'Sim, um passo', 'Sí, un paso')
        : w('Yes, a skip', 'Sim, um salto', 'Sí, un salto'),
      no: step
        ? w('No, a step', 'Não, um passo', 'No, un paso')
        : w('No, a skip', 'Não, um salto', 'No, un salto'),
    };
  };
  const hear = (pair: Card, finished?: () => void) =>
    player.line(
      'card',
      (pair.shown ?? pair.notes).map(({ n }) => tone(octave.at(n))),
      { gap: 0.7, ring: 0.8 },
      finished,
    );
  return (
    <LessonFrame
      id="skip"
      player={player}
      screens={{
        see: (props) => (
          <Quiz
            {...props}
            label={w('Just look', 'Só a olhar', 'Solo mirando')}
            ask={ask}
            copy={w(
              'A step goes next door. A skip jumps over one.',
              'O passo vai para o lado. O salto passa por cima de uma.',
              'El paso va al lado. El salto pasa por encima de una.',
            )}
            cards={deal(PAIRS, runs, card)}
            hear={hear}
            more={more}
          />
        ),
        hear: (props) => (
          <Quiz
            {...props}
            label={w('Use your ears', 'Usa o ouvido', 'Usa el oído')}
            ask={ask}
            copy={w('A skip is wider.', 'O salto é mais largo.', 'El salto es más ancho.')}
            cards={deal(HEARD, runs, (pair) => {
              const { notes, ...rest } = card(pair);
              return { ...rest, notes: [notes[0], { ...notes[1], hidden: true }], shown: notes };
            })}
            hear={hear}
            byEar
            more={more}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            ask={w('Play the skips', 'Toca os saltos', 'Toca los saltos')}
            copy={w(
              'Line to line, or space to space.',
              'De linha a linha, ou de espaço a espaço.',
              'De línea a línea, o de espacio a espacio.',
            )}
            notes={SKIPS}
            won={w('You can read skips', 'Já lês saltos', 'Ya lees saltos')}
          />
        ),
        tune: (props) => (
          <ReadLine
            {...props}
            label={w('A tune', 'Uma melodia', 'Una melodía')}
            ask={w('Read a new tune', 'Lê uma melodia nova', 'Lee una melodía nueva')}
            notes={CLAIR.notes}
            beats={CLAIR.beats}
            won={w('You read a new tune', 'Leste uma melodia nova', 'Leíste una melodía nueva')}
            wonCopy={<cite>Au clair de la lune</cite>}
          />
        ),
      }}
    />
  );
}
