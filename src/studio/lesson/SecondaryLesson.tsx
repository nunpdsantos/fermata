import { useWords } from '../words';
import { FALLING, IN_G, pointing, POINTING_SPAN, SECOND_PADS, SECONDS, TWO_FIFTHS } from './building';
import { deal, type Card } from './cards';
import { strummed } from './chords';
import { Journey } from './Journey';
import { InHand, UnderSong } from './OwnChords';
import { SLEIGH } from './accompany';
import { PadLine } from './PadLine';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { Quiz } from './reading';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "The fifth of the fifth": the chord on the second note, made major, which points at the fifth as the fifth points home. */
export default function SecondaryLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('secondary');
  const { name, shape, piano } = useChords(player);
  const note = useNames();
  const and = w(' and ', ' e ', ' y ');
  /** The guitar's chords are those of G, here as in every lesson with three chords: its fifth of the fifth is A7. */
  const by = piano ? 0 : IN_G;
  return (
    <LessonFrame
      id="secondary"
      player={player}
      screens={{
        raise: (props) => (
          <Stack
            {...props}
            label={w('Build it', 'Constrói-o', 'Constrúyelo')}
            rounds={pointing(piano).map(({ given, want, chord }, i) => ({
              ask: w('Now play ', 'Agora toca ', 'Ahora toca ') + want.map(note).join(and),
              copy: [
                `${[2, 5, 9].map((n) => note(n + by)).join('–')}` +
                  w(', but major.', ', mas maior.', ', pero mayor.'),
                w('And its seventh on top.', 'E a sétima por cima.', 'Y la séptima encima.'),
                w('It points a fifth down.', 'Aponta uma quinta abaixo.', 'Apunta una quinta abajo.'),
              ][i],
              given,
              want,
              chord,
              flats: [],
              won: [
                note(2 + by) + w(' major', ' maior', ' mayor'),
                note(2 + by) + '7',
                note(7 + by) + w(' major', ' maior', ' mayor'),
              ][i],
              wonCopy: [
                note(6 + by) +
                  w(' is not in the key of ', ' não é do tom de ', ' no es del tono de ') +
                  note(by) +
                  '.',
                w(
                  'A dominant, but not of home.',
                  'Uma dominante, mas não a de casa.',
                  'Una dominante, pero no la de casa.',
                ),
                w(
                  'The fifth has a fifth of its own.',
                  'A dominante tem a sua dominante.',
                  'La dominante tiene su dominante.',
                ),
              ][i],
            }))}
            span={piano ? POINTING_SPAN : { under: -by }}
            more={w('The next step', 'O passo seguinte', 'El paso siguiente')}
          />
        ),
        hear: (props) => (
          <Journey
            {...props}
            label={say.watch}
            ask={w('Hear one lead to the next', 'Ouve como um leva ao outro', 'Oye cómo uno lleva al otro')}
            chords={TWO_FIFTHS}
            feels={[
              w('Home', 'Casa', 'Casa'),
              w('This one points at the next', 'Este aponta para o seguinte', 'Este apunta al siguiente'),
              w('And this one points home', 'E este aponta para casa', 'Y este apunta a casa'),
              w('Home again', 'Outra vez em casa', 'Otra vez en casa'),
            ]}
            won={w('One fifth, then another', 'Uma quinta, e outra', 'Una quinta, y otra')}
            wonCopy={`${name(2)} → ${name(7)} → ${name(1)}`}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which chord came second?', 'Qual foi o segundo?', '¿Cuál fue el segundo?')}
            first={w('Listen to four chords', 'Ouve quatro acordes', 'Escucha cuatro acordes')}
            cards={deal(SECONDS, runs, (chords) => ({
              notes: [],
              chart: { chords, names: chords.map(name), hidden: [1] },
              options: SECOND_PADS.map((c) => ({ label: name(c) })),
              right: SECOND_PADS.findIndex((c) => c === chords[1]),
              yes: say.yes + name(chords[1]),
              no: w('No, ', 'Não, ', 'No, ') + name(chords[1]),
            }))}
            hear={({ chart }: Card, finished) =>
              player.phrase(
                'card',
                strummed(
                  chart!.chords.map((c) => shape(c).notes),
                  [1.5, 1.5, 1.5, 3],
                  GAP,
                  { guitar: !piano },
                ),
                finished,
              )
            }
            byEar
            more={w('Another one', 'Outros quatro', 'Otros cuatro')}
          />
        ),
        line: (props) => (
          <PadLine
            {...props}
            label={w('Falling fifths', 'Quintas a descer', 'Quintas que bajan')}
            copy={w(
              'Each one points at the next.',
              'Cada um aponta para o seguinte.',
              'Cada uno apunta al siguiente.',
            )}
            line={FALLING}
            pads={[1, 6, 2, 7]}
            won={w(
              'Three fifths, down to home',
              'De quinta em quinta, até casa',
              'De quinta en quinta, a casa',
            )}
          />
        ),
        hand: (props) => (
          <InHand
            {...props}
            song={SLEIGH}
            after={w('. Two notes of each.', '. Duas notas de cada.', '. Dos notas de cada uno.')}
            won={
              player.piano
                ? w('Four chords, one hand', 'Quatro acordes, uma mão', 'Cuatro acordes, una mano')
                : w('Four broken chords', 'Quatro acordes, nota a nota', 'Cuatro acordes, nota a nota')
            }
            wonCopy={w('Now with a tune on top.', 'Agora com uma melodia.', 'Ahora con una melodía.')}
          />
        ),
        song: (props) => (
          <UnderSong
            {...props}
            song={SLEIGH}
            ask={w('Play under the tune', 'Toca por baixo da melodia', 'Toca bajo la melodía')}
            copy={w(
              'Two notes of each chord are enough.',
              'De cada acorde bastam duas notas.',
              'De cada acorde bastan dos notas.',
            )}
            won={w('You played the whole refrain', 'Tocaste o refrão todo', 'Has tocado el estribillo')}
            wonCopy={w('Jingle Bells', 'Jingle Bells', 'Navidad, Navidad')}
          />
        ),
      }}
    />
  );
}
