import { tone } from '../music';
import { useWords } from '../words';
import { useState } from 'react';
import { NoteSign } from './NoteSign';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { deal } from './cards';
import { InTime, Quiz } from './reading';
import { Score } from './Score';
import { CLAIR, FILL } from './staff';
import { useEight, useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

const SIZES = [1, 2, 4];

function Watch({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [heard, setHeard] = useState(false);
  const tune = CLAIR.notes.map((n) => octave.at(n));
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  return (
    <Page
      label={w('Watch and listen', 'Vê e ouve', 'Mira y escucha')}
      title={
        heard && now.id !== 'tune'
          ? w('Every four beats, a line', 'Quatro tempos, uma barra', 'Cuatro tiempos, una línea')
          : w('Follow the notes', 'Segue as notas', 'Sigue las notas')
      }
      copy={
        heard &&
        now.id !== 'tune' &&
        w('Between two lines: one bar.', 'Entre duas barras: um compasso.', 'Entre dos líneas: un compás.')
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(at !== null ? [tune[at]] : [])}
          lit={at !== null ? [tune[at]] : []}
        />
      }
    >
      <Score
        notes={CLAIR.notes.map((n, i) => ({ n, beats: CLAIR.beats[i] }))}
        look={(i) => (i === at ? 'on' : undefined)}
        follow={at ?? undefined}
        eight={eight}
      />
      <Actions
        player={player}
        call={!heard}
        items={[
          {
            id: 'tune',
            label: heard
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () =>
              player.line(
                'tune',
                tune.map(tone),
                { gap: GAP, beats: CLAIR.beats, ring: CLAIR.beats.at(-1)! * GAP },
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

/** "Notes in time": bars, and a tune played with the beat. */
export default function TimeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('time');
  const octave = useOctave(player);
  const names: Record<number, string> = {
    1: w('Quarter note, 1 beat', 'Semínima, 1 tempo', 'Negra, 1 tiempo'),
    2: w('Half note, 2 beats', 'Mínima, 2 tempos', 'Blanca, 2 tiempos'),
    4: w('Whole note, 4 beats', 'Semibreve, 4 tempos', 'Redonda, 4 tiempos'),
  };
  const title = <cite>Au clair de la lune</cite>;
  return (
    <LessonFrame
      id="time"
      player={player}
      screens={{
        watch: (props) => <Watch {...props} />,
        bar: (props) => (
          <Quiz
            {...props}
            label={w('Fill the bar', 'Completa', 'Completa')}
            ask={w('What is missing?', 'O que falta?', '¿Qué falta?')}
            copy={w(
              'Each bar holds four beats.',
              'Cada compasso tem quatro tempos.',
              'Cada compás tiene cuatro tiempos.',
            )}
            cards={deal(FILL, runs, ({ bar, gap }) => ({
              notes: bar.map((beats, i) => ({ n: 4, beats, hidden: i === gap })),
              shown: bar.map((beats) => ({ n: 4, beats })),
              options: SIZES.map((n) => ({ label: <NoteSign beats={n} />, said: names[n] })),
              right: SIZES.indexOf(bar[gap]),
              yes: w('Yes, that makes four', 'Sim, assim dá quatro', 'Sí, así suman cuatro'),
              no: w('No, count to four', 'Não, conta até quatro', 'No, cuenta hasta cuatro'),
            }))}
            hear={({ shown }) =>
              player.line(
                'card',
                shown!.map(({ n }) => tone(octave.at(n))),
                {
                  gap: GAP,
                  beats: shown!.map((x) => x.beats!),
                  ring: shown!.at(-1)!.beats! * GAP,
                },
              )
            }
            more={w('Another bar', 'Outro compasso', 'Otro compás')}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            label={w('Tap it', 'Bate', 'Tócalo')}
            ask={w('Tap each note', 'Bate cada nota', 'Toca cada nota')}
            copy={w(
              'One tap for each, long or short.',
              'Uma batida por nota, longa ou curta.',
              'Un toque por nota, larga o corta.',
            )}
            tune={CLAIR}
            drum
            won={w('You tapped it in time', 'Bateste a tempo', 'Lo tocaste a tiempo')}
            wonCopy={title}
          />
        ),
        play: (props) => (
          <InTime
            {...props}
            label={w('With the beat', 'Com a pulsação', 'Con el pulso')}
            ask={w('Play it in time', 'Toca a tempo', 'Tócala a tiempo')}
            copy={w('Four beats, then you.', 'Quatro tempos, depois tu.', 'Cuatro tiempos, luego tú.')}
            tune={CLAIR}
            won={w('You read it in time', 'Leste a tempo', 'La leíste a tiempo')}
            wonCopy={title}
          />
        ),
      }}
    />
  );
}
