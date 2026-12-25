import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { Meet } from '../lesson/Meet';
import { InTime, Quiz, ReadLine } from '../lesson/reading';
import { spell, write } from '../lesson/spelling';
import { GUIDES, type Clef } from '../lesson/staff';
import { usePhrases } from '../lesson/usePhrases';
import { useOctave } from '../lesson/useOctave';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import { line, names, OCTAVE, seeded, tunes, ways, type Named } from './make';
import type { Screens } from './Practice';
import type { ReadStep } from './skills';

/** Seconds to a beat: reading and finding the keys at once is slow at first, and slower after a miss. */
const PACES = [60 / 60, 60 / 50, 60 / 42];
/** Where the note is asked for on the staff, not only its name. */
const FOUND: readonly ReadStep[] = ['five', 'octave', 'black', 'bass', 'grand', 'tenor', 'turn'];
/** Two lines to play one by one: there is more than one kind of them. */
const TWO: readonly ReadStep[] = ['far', 'keys', 'sight', 'dark', 'tenor', 'turn'];
const HIGH = { under: -12, over: 24 };
const LOW = { under: 5, over: 7 };

/** A step of "Reading": its notes are named, found, played one by one, and played as they go by. */
export function useReading(step: ReadStep, player: Player): Screens {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const bass = step === 'bass';
  const [made] = useState(() => {
    const rnd = seeded(Math.random() * 2 ** 32);
    return {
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
  /** A line to find note by note. In minor it says its key: it ends on the home note. */
  const lineAt = (i: number) => {
    const line = made.lines[i];
    const home = name(line.notes.at(-1)!, line);
    return step === 'dark' ? { ...line, copy: home + w(' minor', ' menor', ' menor') } : line;
  };
  const meet = { label: say.meet, hear: say.hear };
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
