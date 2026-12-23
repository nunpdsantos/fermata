import { useState } from 'react';
import { tone } from '../music';
import { useWords } from '../words';
import { ECHOES, ONCE, OVER, PHRASES, SUNG, UNDER } from './earTune';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { Shape } from './Shape';
import { ARROW, useHunt } from './useHunt';
import { useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

const PACE = 0.52;

interface HuntProps extends StepProps {
  label: string;
  notes: readonly number[];
  beats?: readonly number[];
  /** What to say once it was heard, when all are found, and under that. */
  ask?: string;
  won: string;
  after?: string;
  /** After the last note: something else to do here. */
  more?: () => void;
  /** Heard at the end instead of what was found. */
  whole?: { notes: readonly number[]; beats: readonly number[] };
  /** Already known: nothing to listen to first. */
  known?: boolean;
}
/** Notes to hear and then find on the instrument, the first of them marked. */
function Hunt(props: HuntProps) {
  const { player, label, beats, ask, won, after, more, whole, known, done } = props;
  const { w } = useWords();
  const octave = useOctave(player, { under: UNDER, over: OVER });
  const notes = props.notes.map(octave.at);
  const { found, finished, shown, last, go, tap } = useHunt(notes, player, done);
  const [listened, listen] = useState(false);
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  const song = finished && whole ? whole : { notes: props.notes, beats };
  const playing = at === null ? null : octave.at(song.notes[at]);
  const start = known || listened || found > 0;
  return (
    <Page
      label={`${label} · ${found} / ${notes.length}`}
      verdict={finished ? 'right' : go ? 'wrong' : undefined}
      sign={go && ARROW[go]}
      title={
        finished
          ? won
          : go
            ? go === 'higher'
              ? w('Go higher', 'Mais agudo', 'Más agudo')
              : w('Go lower', 'Mais grave', 'Más grave')
            : !start || now.id === 'tune'
              ? w('Listen', 'Ouve', 'Escucha')
              : found
                ? w('And the next one', 'E a seguinte', 'Y la siguiente')
                : (ask ?? w('Now play it', 'Agora toca', 'Ahora tócala'))
      }
      copy={
        finished
          ? after
          : go
            ? shown && found
              ? w('Or tap the marked note.', 'Ou carrega na nota marcada.', 'O pulsa la nota marcada.')
              : null
            : start &&
              !found &&
              now.id !== 'tune' &&
              w('Start on the marked note.', 'Começa na nota marcada.', 'Empieza en la nota marcada.')
      }
      call={start && !finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...notes.slice(0, found), ...(shown ? [notes[found]] : [])])}
          target={shown ? notes[found] : undefined}
          // Where the notes still to be found are would give them away.
          lit={playing !== null && (finished || at! < Math.max(1, found)) ? [playing] : []}
          mark={
            last && now.id !== 'tune' ? { n: last.n, sign: go ? ARROW[go] : '✓', wrong: !!go } : undefined
          }
          onTap={tap}
        />
      }
    >
      <Shape
        notes={notes}
        slots={notes.length}
        have={found}
        at={finished && whole ? null : at}
        next={finished ? undefined : go ? ARROW[go] : '?'}
      />
      <Actions
        player={player}
        call={!start || (finished && !!more)}
        items={[
          ...(finished && more
            ? [{ id: 'more', label: w('The next one', 'A seguinte', 'La siguiente'), run: more }]
            : []),
          {
            id: 'tune',
            label:
              finished && whole
                ? w('Hear it all', 'Ouvir tudo', 'Oírlo todo')
                : listened
                  ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
                  : w('Listen', 'Ouvir', 'Escuchar'),
            run: () => {
              listen(true);
              player.line(
                'tune',
                song.notes.map((n) => tone(octave.at(n))),
                {
                  gap: PACE,
                  ring: song.beats ? 1.4 : 0.5,
                  beats: song.beats,
                },
              );
            },
          },
        ]}
      />
    </Page>
  );
}

function Echo(props: StepProps) {
  const { w } = useWords();
  const [round, setRound] = useState(0);
  const last = round === ECHOES.length - 1;
  return (
    <Hunt
      key={round}
      {...props}
      done={() => last && props.done()}
      label={w('Echo', 'Eco', 'Eco')}
      notes={ECHOES[round]}
      won={
        last
          ? w('Four notes, by ear', 'Quatro notas, de ouvido', 'Cuatro notas, de oído')
          : w('Yes!', 'Sim!', '¡Sí!')
      }
      more={
        last
          ? undefined
          : () => {
              props.player.stop();
              setRound(round + 1);
            }
      }
    />
  );
}
function Part({ i, ...props }: StepProps & { i: number }) {
  const { w } = useWords();
  const parts = [
    w('First part', 'Primeira parte', 'Primera parte'),
    w('Second part', 'Segunda parte', 'Segunda parte'),
    w('Third part', 'Terceira parte', 'Tercera parte'),
    w('Last part', 'Última parte', 'Última parte'),
  ];
  return (
    <Hunt
      {...props}
      label={parts[i]}
      {...PHRASES[i]}
      won={w('That’s it', 'É isso', 'Eso es')}
      after={
        [
          w('Do you know the tune?', 'Conheces a melodia?', '¿Conoces la melodía?'),
          w('Up it goes.', 'Vai a subir.', 'Va subiendo.'),
          w('The quick part.', 'A parte rápida.', 'La parte rápida.'),
          w('The bells: down and back.', 'Os sinos: desce e volta.', 'Las campanas: baja y vuelve.'),
        ][i]
      }
    />
  );
}
function Whole(props: StepProps) {
  const { w } = useWords();
  return (
    <Hunt
      {...props}
      label={w('All of it', 'Tudo seguido', 'Todo seguido')}
      known
      ask={w('Now the whole tune', 'Agora a melodia toda', 'Ahora toda la melodía')}
      notes={ONCE}
      beats={PHRASES.flatMap((p) => p.beats)}
      won={w('A whole tune, by ear', 'Uma melodia inteira, de ouvido', 'Una melodía entera, de oído')}
      after={w('Frère Jacques', 'Frère Jacques (Frei João)', 'Frère Jacques (Martinillo)')}
      whole={SUNG}
    />
  );
}

/** "A tune by ear": echoes, then a tune in four parts, then all of it. */
export default function EarLesson() {
  const player = usePlayer();
  return (
    <LessonFrame
      id="ear"
      player={player}
      screens={{
        echo: (props) => <Echo {...props} />,
        one: (props) => <Part {...props} i={0} />,
        two: (props) => <Part {...props} i={1} />,
        three: (props) => <Part {...props} i={2} />,
        four: (props) => <Part {...props} i={3} />,
        whole: (props) => <Whole {...props} />,
      }}
    />
  );
}
