import { useState } from 'react';
import { atMidi, tone } from '../music';
import { useWords } from '../words';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { deal } from './cards';
import type { Written } from './layOut';
import { Quiz, ReadLine } from './reading';
import { Score } from './Score';
import { FIVE, FOLLOW, HIGHER, LINES, onLine } from './staff';
import { useEight, useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

function Write({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [found, setFound] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  const run = FIVE.map(octave.at);
  const finished = found === run.length;
  const { now } = player;
  const at = now.id === 'five' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const right = n === run[found];
    setMiss(right ? null : n);
    if (!right) return;
    setFound(found + 1);
    if (found + 1 === run.length) done();
  }
  return (
    <Page
      label={`${w('Written down', 'Escrito', 'Escrito')} · ${found} / ${run.length}`}
      verdict={finished ? 'right' : miss !== null ? 'wrong' : undefined}
      title={
        finished
          ? w('Higher sound, higher place', 'Mais agudo, mais acima', 'Más agudo, más arriba')
          : found && miss === null
            ? w('And the next', 'E a seguinte', 'Y la siguiente')
            : miss !== null
              ? say.green(noteName(atMidi(run[found])))
              : player.piano
                ? w('Tap the green key', 'Carrega na tecla verde', 'Pulsa la tecla verde')
                : w('Tap the green dot', 'Carrega no ponto verde', 'Pulsa el punto verde')
      }
      copy={
        finished
          ? w(
              'These five lines are the staff.',
              'Estas cinco linhas são a pauta.',
              'Estas cinco líneas son el pentagrama.',
            )
          : null
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(run.slice(0, found + 1))}
          target={finished ? undefined : run[found]}
          lit={at !== null ? [run[at]] : []}
          mark={miss !== null ? { n: miss, sign: '✗', wrong: true } : undefined}
          onTap={tap}
        />
      }
    >
      <Score
        notes={FIVE.map((n, i) => ({ n, hidden: i >= found }))}
        look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
        eight={eight}
      />
      <Actions
        player={player}
        items={[
          {
            id: 'five',
            label: w('Hear them all', 'Ouvir todas', 'Oírlas todas'),
            off: !finished,
            run: () => player.line('five', run.map(tone), { gap: 0.42, ring: 0.5 }),
          },
        ]}
      />
    </Page>
  );
}

/** "The staff": what is played gets written, and what is written can be followed. */
export default function StaffLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('staff');
  const octave = useOctave(player);
  const hear = (notes: readonly Written[]) =>
    player.line(
      'card',
      notes.map(({ n }) => octave.tone(n)),
      { gap: 0.6, ring: 0.8 },
    );
  const [line, space] = [
    w('On a line', 'Numa linha', 'En una línea'),
    w('In a space', 'Num espaço', 'En un espacio'),
  ];
  return (
    <LessonFrame
      id="staff"
      player={player}
      screens={{
        write: (props) => <Write {...props} />,
        higher: (props) => (
          <Quiz
            {...props}
            label={w('Just look', 'Só com os olhos', 'Solo mira')}
            ask={w('Tap the higher note', 'Carrega na mais aguda', 'Pulsa la más aguda')}
            cards={deal(HIGHER, runs, ([a, b]) => ({
              notes: [{ n: a }, { n: b }],
              right: b > a ? 1 : 0,
              yes: w('Yes, it stands higher', 'Sim, está mais acima', 'Sí, está más arriba'),
              no: w('No, the other one', 'Não, é a outra', 'No, es la otra'),
            }))}
            hear={(card) => hear(card.notes)}
            more={w('Two more', 'Outras duas', 'Otras dos')}
          />
        ),
        line: (props) => (
          <Quiz
            {...props}
            label={w('Its place', 'O lugar', 'Su lugar')}
            ask={w('Line or space?', 'Linha ou espaço?', '¿Línea o espacio?')}
            copy={w(
              'On a line, the line runs through it.',
              'Na linha, a linha passa pelo meio.',
              'En una línea, la línea la atraviesa.',
            )}
            cards={deal(LINES, runs, (n) => ({
              notes: [{ n }],
              options: [{ label: line }, { label: space }],
              right: onLine(n) ? 0 : 1,
              yes: onLine(n)
                ? w('Yes, on a line', 'Sim, numa linha', 'Sí, en una línea')
                : w('Yes, in a space', 'Sim, num espaço', 'Sí, en un espacio'),
              no: onLine(n)
                ? w('No, on a line', 'Não, numa linha', 'No, en una línea')
                : w('No, in a space', 'Não, num espaço', 'No, en un espacio'),
            }))}
            hear={(card) => hear(card.notes)}
            more={w('Another note', 'Outra nota', 'Otra nota')}
          />
        ),
        follow: (props) => (
          <ReadLine
            {...props}
            label={w('Follow it', 'Segue', 'Síguelo')}
            copy={w(
              'Up on the staff, up in sound.',
              'Sobe na pauta, sobe no som.',
              'Sube en el pentagrama, sube el sonido.',
            )}
            notes={FOLLOW}
            way
            first
            won={w('You followed the staff', 'Seguiste a pauta', 'Has seguido el pentagrama')}
            wonCopy={w(
              'Line, space, line: one step each.',
              'Linha, espaço, linha: um passo de cada vez.',
              'Línea, espacio, línea: un paso cada vez.',
            )}
          />
        ),
      }}
    />
  );
}
