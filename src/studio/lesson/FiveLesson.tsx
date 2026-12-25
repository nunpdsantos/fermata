import { useState } from 'react';
import { ODE, ODE_BEATS } from '../front/ode';
import { atMidi } from '../music';
import { useWords } from '../words';
import { Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { deal } from './cards';
import { Quiz, ReadLine } from './reading';
import { Score } from './Score';
import { FIVE, MIXED, NAME_IT, WHERE, type Sound } from './staff';
import { useEight, useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

function Row({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [seen, setSeen] = useState<number[]>([]);
  const next = FIVE.findIndex((n) => !seen.includes(n));
  const { now } = player;
  const at = now.id === 'one' ? now.at : null;
  const [shown, show] = useState<number | null>(null);
  function hear(i: number) {
    const n = FIVE[i];
    show(i);
    player.line('one', [octave.tone(n)], { ring: 1 });
    if (seen.includes(n)) return;
    setSeen([...seen, n]);
    if (seen.length + 1 === FIVE.length) done();
  }
  const finished = next < 0;
  return (
    <Page
      label={`${w('All five', 'As cinco', 'Las cinco')} · ${seen.length} / ${FIVE.length}`}
      verdict={finished ? 'right' : undefined}
      title={
        finished
          ? w('Five notes, five places', 'Cinco notas, cinco lugares', 'Cinco notas, cinco lugares')
          : shown === null
            ? w('Tap the ', 'Carrega nas ', 'Pulsa las ') + FIVE.length + w(' notes', ' notas', ' notas')
            : noteName(atMidi(FIVE[shown]))
      }
      copy={
        !finished &&
        shown === null &&
        (player.piano
          ? w('On the staff, not on the keys.', 'Na pauta, não nas teclas.', 'En el pentagrama, no en las teclas.')
          : w('On the staff, not on the strings.', 'Na pauta, não nas cordas.', 'En el pentagrama, no en las cuerdas.'))
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(seen.map(octave.at))}
          lit={at !== null && shown !== null ? [octave.at(FIVE[shown])] : []}
        />
      }
    >
      <Score
        notes={FIVE.map((n) => ({ n, name: seen.includes(n) ? noteName(atMidi(n)) : undefined }))}
        look={(i) => (at !== null && i === shown ? 'on' : seen.includes(FIVE[i]) ? 'have' : undefined)}
        pick={hear}
        call={(i) => i === next}
        eight={eight}
        named
      />
    </Page>
  );
}

/** "Five notes": seen, named, found and played, and then the first tune from the staff. */
export default function FiveLesson() {
  const player = usePlayer();
  const { w, noteName } = useWords();
  const { runs } = usePlace('five');
  const octave = useOctave(player);
  const name = (n: number) => noteName(atMidi(n));
  const hear = (n: Sound) => player.line('card', [octave.tone(n)], { ring: 1 });
  return (
    <LessonFrame
      id="five"
      player={player}
      screens={{
        row: (props) => <Row {...props} />,
        say: (props) => (
          <Quiz
            {...props}
            label={w('Name it', 'Diz o nome', 'Di el nombre')}
            ask={w('What is this note?', 'Que nota é esta?', '¿Qué nota es esta?')}
            cards={deal(NAME_IT, runs, ({ note, from }) => ({
              notes: [{ n: note }],
              shown: [{ n: note, name: name(note) }],
              options: from.map((n) => ({ label: name(n) })),
              right: from.indexOf(note),
              yes: w('Yes, ', 'Sim, ', 'Sí, ') + name(note),
              no: w('No, this is ', 'Não, é ', 'No, es ') + name(note),
            }))}
            hear={({ notes }) => hear(notes[0].n)}
            more={w('Another note', 'Outra nota', 'Otra nota')}
            named
            help
          />
        ),
        where: (props) => (
          <Quiz
            {...props}
            label={w('Find it', 'Procura', 'Busca')}
            cards={deal(WHERE, runs, ({ note, from }) => ({
              ask: w('Tap ', 'Carrega no ', 'Pulsa ') + name(note),
              notes: from.map((n) => ({ n })),
              shown: from.map((n) => ({ n, name: name(n) })),
              right: from.indexOf(note),
              yes: w('Yes, ', 'Sim, ', 'Sí, ') + name(note),
              no: w('No, ', 'Não, ', 'No, ') + name(note) + w(' is here', ' é aqui', ' está aquí'),
            }))}
            hear={({ notes, right }) => hear(notes[right].n)}
            more={w('Another note', 'Outra nota', 'Otra nota')}
            named
            help
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            notes={MIXED[runs % MIXED.length]}
            won={w('You can read five notes', 'Já lês cinco notas', 'Ya lees cinco notas')}
          />
        ),
        tune: (props) => (
          <ReadLine
            {...props}
            label={w('A tune', 'Uma melodia', 'Una melodía')}
            copy={w('You have played it before.', 'Já a tocaste antes.', 'Ya la has tocado antes.')}
            notes={ODE}
            timing={ODE_BEATS}
            won={w('Your first tune, read', 'A tua primeira leitura', 'Tu primera lectura')}
            wonCopy={<cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>}
          />
        ),
      }}
    />
  );
}
