import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { strummed } from '../lesson/chords';
import { Meet } from '../lesson/Meet';
import { GAP } from '../lesson/pulse';
import { InTime, Quiz, ReadLine } from '../lesson/reading';
import { spell, write } from '../lesson/spelling';
import { GUIDES, type Clef } from '../lesson/staff';
import { usePhrases } from '../lesson/usePhrases';
import { useOctave } from '../lesson/useOctave';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import {
  both,
  ends,
  isDark,
  line,
  names,
  OCTAVE,
  periods,
  seeded,
  tunes,
  voices,
  ways,
  type Named,
} from './make';
import type { Screens } from './Practice';
import type { ReadStep } from './skills';

/** Seconds to a beat: reading and finding the keys at once is slow at first, and slower after a miss. */
const PACES = [60 / 60, 60 / 50, 60 / 42];
/** Where the note is asked for on the staff, not only its name. */
const FOUND: readonly ReadStep[] = [
  'five',
  'octave',
  'black',
  'bass',
  'grand',
  'tenor',
  'turn',
  'signs',
  'alto',
];
/** What is read is longer than a line, or two lines at once. */
const OWN: readonly ReadStep[] = ['voices', 'long'];
/** Two lines to play one by one: there is more than one kind of them. */
const TWO: readonly ReadStep[] = ['far', 'keys', 'sight', 'dark', 'tenor', 'turn', 'signs', 'alto'];
const HIGH = { under: -12, over: 24 };
const LOW = { under: 5, over: 7 };
/** Two voices on one staff. */
const AROUND = { over: 14 };

/** A step of "Reading": its notes are named, found, played one by one, and played as they go by. */
export function useReading(step: ReadStep, player: Player): Screens {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const bass = step === 'bass';
  const [made] = useState(() => {
    const rnd = seeded(Math.random() * 2 ** 32);
    if (OWN.includes(step))
      return {
        both: step === 'voices' ? both(rnd) : [],
        voices: step === 'voices' ? [3, 3, 4, 4].map((bars) => voices(rnd, bars)) : [],
        periods: step === 'long' ? periods(rnd, 3) : [],
        ends: step === 'long' ? ends(rnd) : [],
        say: [],
        find: [],
        ways: [],
        lines: [],
        tunes: [],
      };
    return {
      both: [],
      voices: [],
      periods: [],
      ends: [],
      say: names(step, rnd, 6, true),
      find: names(step, rnd, 4, false),
      ways: ways(rnd),
      lines: [line(step, rnd), line(step, rnd, 1)],
      tunes: tunes(step, rnd, step === 'sight' ? 3 : 2),
    };
  });
  const name = (n: number, { flats }: Pick<Named, 'flats'>) => noteName(spell(n, flats));
  const low = useOctave(player, {}, 'bass');
  const middle = useOctave(player, {}, 'grand');
  const usual = useOctave(player);
  const hear = (notes: readonly (number | null)[], finished?: () => void, clef?: Clef) =>
    player.line(
      'card',
      notes.map((clef === 'grand' ? middle : clef ? low : usual).tone),
      notes.length > 1 ? { gap: 0.7, ring: 0.8 } : { ring: 1 },
      finished,
    );
  const how = [
    w('The same note', 'A mesma nota', 'La misma nota'),
    w('A step', 'Um passo', 'Un paso'),
    w('A skip', 'Um salto', 'Un salto'),
  ];
  const read = {
    label: say.read,
    won: w('You read all eight', 'Leste as oito', 'Has leído las ocho'),
  };
  /** A line to find note by note. Where keys are new it says its own: it ends on the home note. */
  const lineAt = (i: number) => {
    const line = made.lines[i];
    const home = name(line.notes.at(-1)!, line);
    if (step !== 'dark' && step !== 'signs') return line;
    return {
      ...line,
      copy: home + (isDark(line) ? w(' minor', ' menor', ' menor') : w(' major', ' maior', ' mayor')),
    };
  };
  const meet = { label: say.meet, hear: say.hear };
  if (step === 'voices') {
    const [first, second, third, last] = made.voices;
    const upper = w('Upper voice', 'Voz de cima', 'Voz de arriba');
    const lower = w('Lower voice', 'Voz de baixo', 'Voz de abajo');
    const up = w(
      'Its stems point up.',
      'As hastes dela apontam para cima.',
      'Sus plicas apuntan hacia arriba.',
    );
    const down = w(
      'Its stems point down.',
      'As hastes dela apontam para baixo.',
      'Sus plicas apuntan hacia abajo.',
    );
    const high = w('Play the upper voice', 'Toca a voz de cima', 'Toca la voz de arriba');
    const deep = w('Play the lower voice', 'Toca a voz de baixo', 'Toca la voz de abajo');
    const written = (n: number): Card['notes'] => [{ ...write({ notes: [n] })[0], beats: 2 }];
    return {
      say: (props) => (
        <Quiz
          {...props}
          label={say.name}
          cards={made.both.map(({ high, low, upper, from }): Card => {
            const [note, other] = upper ? [high, low] : [low, high];
            return {
              ask: upper
                ? w('What is the upper note?', 'Que nota é a de cima?', '¿Qué nota es la de arriba?')
                : w('What is the lower note?', 'Que nota é a de baixo?', '¿Qué nota es la de abajo?'),
              notes: written(note),
              other: { notes: written(other), low: upper },
              options: from.map((n) => ({ label: name(n, {}) })),
              right: from.indexOf(note),
              yes: say.yes + name(note, {}),
              no: say.no + name(note, {}),
              span: AROUND,
              bar: Infinity,
            };
          })}
          hear={({ notes, other }, finished) =>
            player.phrase(
              'card',
              strummed([[notes[0], other!.notes[0]].map(({ n }) => usual.tone(n)!)], [1], 1.6, {
                guitar: !player.piano,
              }),
              finished,
            )
          }
          more={w('Two more notes', 'Outras duas notas', 'Otras dos notas')}
          help
        />
      ),
      high: (props) => (
        <ReadLine
          {...props}
          label={upper}
          ask={high}
          copy={up}
          {...first.high}
          other={{ ...first.low, low: true }}
          span={AROUND}
          won={w('That is the upper one', 'É essa a de cima', 'Esa es la de arriba')}
          wonCopy={w('Hear it with the other.', 'Ouve-a com a outra.', 'Óyela con la otra.')}
        />
      ),
      low: (props) => (
        <ReadLine
          {...props}
          label={lower}
          ask={deep}
          copy={down}
          {...second.low}
          other={second.high}
          span={AROUND}
          won={w('That is the lower one', 'É essa a de baixo', 'Esa es la de abajo')}
          wonCopy={w('Hear it with the other.', 'Ouve-a com a outra.', 'Óyela con la otra.')}
        />
      ),
      above: (props) => (
        <InTime
          {...props}
          label={upper}
          ask={high}
          copy={w('The other plays by itself.', 'A outra toca sozinha.', 'La otra suena sola.')}
          won={say.time.won}
          tunes={[{ ...third.high, other: { ...third.low, low: true }, span: AROUND }]}
          paces={PACES}
          meter
          end
        />
      ),
      time: (props) => (
        <InTime
          {...props}
          label={lower}
          ask={deep}
          copy={w('The other plays by itself.', 'A outra toca sozinha.', 'La otra suena sola.')}
          won={w('One staff, two tunes', 'Uma pauta, duas melodias', 'Un pentagrama, dos melodías')}
          tunes={[{ ...last.low, other: last.high, span: AROUND }]}
          paces={PACES}
          meter
          end
        />
      ),
    };
  }
  if (step === 'long') {
    const [page, ...others] = made.periods;
    return {
      ends: (props) => (
        <Quiz
          {...props}
          label={say.look}
          ask={w('Does it come home?', 'Volta a casa?', '¿Vuelve a casa?')}
          copy={w('Look at the last note.', 'Olha para a última nota.', 'Mira la última nota.')}
          cards={made.ends.map(({ tune, home, notes, beats }): Card => {
            const right = home ? 0 : 1;
            const last = name(notes.at(-1)!, tune);
            const its = name(tune.notes.at(-1)!, tune);
            return {
              notes: write({ ...tune, notes, beats }),
              signature: tune.signature,
              bar: 4,
              options: [
                { label: w('Home', 'Em casa', 'En casa') },
                { label: w('Not yet', 'Ainda não', 'Aún no') },
              ],
              right,
              yes: home
                ? w('Yes, it ends on ', 'Sim, acaba em ', 'Sí, acaba en ') + last
                : w('Right, home is ', 'Certo, a casa é ', 'Eso, la casa es ') + its,
              no: home
                ? w('No, this is home: ', 'Não, a casa é esta: ', 'No, la casa es esta: ') + its
                : w('No, home is ', 'Não, a casa é ', 'No, la casa es ') + its,
              span: tune.span,
            };
          })}
          hear={({ notes }) =>
            player.line(
              'card',
              notes.map((x) => usual.tone(x.n)),
              {
                gap: GAP,
                beats: notes.map((x) => x.beats!),
              },
            )
          }
          more={w('Another one', 'Outra', 'Otra')}
        />
      ),
      page: (props) => (
        <ReadLine
          {...props}
          {...page}
          label={say.read}
          ask={w('Play it to the end', 'Toca até ao fim', 'Tócala hasta el final')}
          copy={w(
            'The first line asks, the second answers.',
            'A primeira linha pergunta, a segunda responde.',
            'La primera línea pregunta, la segunda responde.',
          )}
          lines={[page.half, page.notes.length - page.half]}
          won={w('A question, and its answer', 'Uma pergunta e a resposta', 'Una pregunta y su respuesta')}
          meter
          end
        />
      ),
      time: (props) => (
        <InTime
          {...props}
          {...say.time}
          ask={w('Eight bars, in time', 'Oito compassos, a tempo', 'Ocho compases, a tiempo')}
          copy={say.lead(4)}
          tunes={others.slice(0, 2)}
          paces={PACES}
          more={w('Another tune', 'Outra melodia', 'Otra melodía')}
          meter
          end
        />
      ),
    };
  }
  return {
    high:
      step === 'far' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          notes={[17, 21, 24]}
          span={HIGH}
          hints={[
            w('On the top line.', 'Na linha de cima.', 'En la línea de arriba.'),
            w(
              'On a short line of its own.',
              'Numa linha pequena, só dele.',
              'En una línea pequeña, solo suya.',
            ),
            w('One short line more.', 'Mais uma linha pequena.', 'Una línea pequeña más.'),
          ]}
          won={w(
            'Short lines go on up',
            'As linhas pequenas continuam para cima',
            'Las líneas pequeñas siguen hacia arriba',
          )}
          wonCopy={w(
            'Count from the last one you know.',
            'Conta a partir da última que conheces.',
            'Cuenta desde la última que conoces.',
          )}
        />
      )),
    low:
      step === 'far' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          notes={[0, -1, -3]}
          span={LOW}
          hints={[
            w('The one you know.', 'O que já conheces.', 'El que ya conoces.'),
            w('Just below it.', 'Logo abaixo.', 'Justo debajo.'),
            w('One short line more.', 'Mais uma linha pequena.', 'Una línea pequeña más.'),
          ]}
          won={w('And they go on down', 'E continuam para baixo', 'Y siguen hacia abajo')}
          wonCopy={w('A line, a space, a line.', 'Linha, espaço, linha.', 'Línea, espacio, línea.')}
        />
      )),
    // The first of all: nobody can name a note before having one or two to count from.
    guides:
      step === 'five' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          notes={[...GUIDES].reverse()}
          point
          hints={[
            w(
              'The clef curls round its line.',
              'A clave enrola-se na linha dele.',
              'La clave se enrosca en su línea.',
            ),
            w(
              'It has a short line of its own.',
              'Tem uma linha curta só para ele.',
              'Tiene una línea corta para él.',
            ),
          ]}
          won={w('Your two guides', 'As tuas duas guias', 'Tus dos guías')}
          wonCopy={w(
            'From these two you can find the rest.',
            'A partir destas duas encontras as outras.',
            'A partir de estas dos encuentras las demás.',
          )}
          hear={w('Hear both', 'Ouvir as duas', 'Oír las dos')}
        />
      )),
    meet:
      bass &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          clef="bass"
          notes={[5, 0, 12]}
          hints={[
            w(
              'On the line between the two dots of the clef.',
              'Na linha entre os dois pontos da clave.',
              'En la línea entre los dos puntos de la clave.',
            ),
            w('Lower, in a space.', 'Mais abaixo, num espaço.', 'Más abajo, en un espacio.'),
            w(
              'Above, on a line of its own.',
              'Em cima, numa linha só dele.',
              'Arriba, en una línea solo suya.',
            ),
          ]}
          won={w('Three notes to start from', 'Três notas de onde partir', 'Tres notas de las que partir')}
          wonCopy={w(
            'This clef is for low notes.',
            'Esta clave é para as notas graves.',
            'Esta clave es para las notas graves.',
          )}
        />
      )),
    staves:
      step === 'grand' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          clef="grand"
          span={{ under: 7, over: 7 }}
          notes={[0, 7, -7]}
          hints={[
            w(
              'In the middle, between the two staves.',
              'No meio, entre as duas pautas.',
              'En medio, entre los dos pentagramas.',
            ),
            w('Above: the right hand.', 'Em cima: a mão direita.', 'Arriba: la mano derecha.'),
            w('Below: the left hand.', 'Em baixo: a mão esquerda.', 'Abajo: la mano izquierda.'),
          ]}
          won={w('Two staves, one keyboard', 'Duas pautas, um só teclado', 'Dos pentagramas, un teclado')}
          wonCopy={w(
            'Piano music is written like this.',
            'A música para piano escreve-se assim.',
            'La música de piano se escribe así.',
          )}
        />
      )),
    tenor:
      step === 'tenor' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          clef="tenor"
          notes={[12, 9, 5]}
          hints={[
            w(
              'On the line the clef points at.',
              'Na linha para onde a clave aponta.',
              'En la línea que señala la clave.',
            ),
            w('Down to the next line.', 'Na linha logo abaixo.', 'En la línea de debajo.'),
            w('One line more.', 'Mais uma linha abaixo.', 'Una línea más abajo.'),
          ]}
          won={
            w('This clef points at ', 'Esta clave aponta para o ', 'Esta clave señala el ') +
            noteName(spell(0))
          }
          wonCopy={w(
            'Cellos use it for their high notes.',
            'O violoncelo usa-a nas notas agudas.',
            'El violonchelo la usa en los agudos.',
          )}
        />
      )),
    alto:
      step === 'alto' &&
      ((props) => (
        <Meet
          {...props}
          {...meet}
          clef="alto"
          span={{ under: -5, over: 17 }}
          notes={[12, 16, 9]}
          hints={[
            w(
              'On the middle line, where the clef points.',
              'Na linha do meio, para onde a clave aponta.',
              'En la línea del medio, donde señala la clave.',
            ),
            w('Up to the next line.', 'Na linha logo acima.', 'En la línea de encima.'),
            w('One line below the middle.', 'Uma linha abaixo do meio.', 'Una línea por debajo del medio.'),
          ]}
          won={
            w('Here the middle line is ', 'Aqui a linha do meio é ', 'Aquí la línea del medio es ') +
            noteName(spell(0))
          }
          wonCopy={w(
            'It is the clef of the viola.',
            'É a clave da viola de arco.',
            'Es la clave de la viola.',
          )}
        />
      )),
    say:
      step !== 'skips' &&
      ((props) => (
        <Quiz
          {...props}
          label={say.name}
          ask={say.what}
          cards={made.say.map((x): Card => {
            const [note] = write({ notes: [x.note], flats: x.flats, signature: x.signature });
            return {
              notes: [note],
              shown: [{ ...note, name: name(x.note, x) }],
              options: x.from.map((n) => ({ label: name(n, x) })),
              right: x.from.indexOf(x.note),
              yes: say.yes + name(x.note, x),
              no: say.no + name(x.note, x),
              signature: x.signature,
              clef: x.clef,
              span: x.span,
            };
          })}
          hear={({ notes, clef }) => hear([notes[0].n], undefined, clef)}
          more={say.other}
          named
          help
        />
      )),
    ways:
      step === 'skips' &&
      ((props) => (
        <Quiz
          {...props}
          label={say.look}
          ask={w('Step, skip or the same?', 'Passo, salto ou a mesma?', '¿Paso, salto o la misma?')}
          copy={w(
            'A step goes next door. A skip jumps over.',
            'O passo vai para o lado. O salto passa por cima.',
            'El paso va al lado. El salto pasa por encima.',
          )}
          cards={made.ways.map(([a, b]): Card => {
            const right = Math.min(2, Math.abs(OCTAVE.indexOf(a) - OCTAVE.indexOf(b)));
            return {
              notes: [{ n: a }, { n: b }],
              options: [
                { label: w('Same', 'Mesma', 'Misma') },
                { label: w('Step', 'Passo', 'Paso') },
                { label: w('Skip', 'Salto', 'Salto') },
              ],
              right,
              yes: how[right],
              no: how[right],
            };
          })}
          hear={({ notes }) => hear(notes.map((x) => x.n))}
          more={say.two}
        />
      )),
    find:
      FOUND.includes(step) &&
      ((props) => (
        <Quiz
          {...props}
          label={say.find}
          cards={made.find.map((x): Card => {
            const shown = x.from.map((n) => ({
              ...write({ notes: [n], flats: x.flats })[0],
              name: name(n, x),
            }));
            return {
              ask: say.tapOn + name(x.note, x),
              notes: shown.map(({ name: _, ...note }) => note),
              shown,
              right: x.from.indexOf(x.note),
              yes: say.yes + name(x.note, x),
              no: say.here(name(x.note, x)),
              clef: x.clef,
              span: x.span,
            };
          })}
          hear={({ notes, right, clef }) => hear([notes[right].n], undefined, clef)}
          more={say.other}
          named
          help
        />
      )),
    line: (props) => <ReadLine {...props} {...read} {...lineAt(0)} />,
    line2: TWO.includes(step) && ((props) => <ReadLine {...props} {...read} {...lineAt(1)} />),
    time: (props) => (
      <InTime
        {...props}
        {...say.time}
        ask={
          step === 'sight'
            ? w('Play it the first time', 'Toca à primeira', 'Tócala a la primera')
            : say.time.ask
        }
        copy={say.lead(made.tunes[0].bar!)}
        tunes={made.tunes}
        paces={PACES}
        more={w('Another tune', 'Outra melodia', 'Otra melodía')}
        meter
        end
      />
    ),
  };
}
