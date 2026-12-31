import { useWords } from '../words';
import { deal } from './cards';
import { pile } from './chords';
import { BIRTHDAY_CHORDS } from './accompany';
import { InHand, UnderSong } from './OwnChords';
import { LessonFrame } from './parts';
import {
  ADD,
  ADD_ON_GUITAR,
  BY_EAR,
  DOMINANT,
  DOMINANT_SPAN,
  FOURS,
  FULL,
  FULLS,
  GUITAR_SPAN,
  HOMEWARDS,
  HOMEWARDS_ON_GUITAR,
  isDominant,
  type Full,
} from './pieces';
import { usePlace } from './place';
import { Quiz } from './reading';
import { spell } from './spelling';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const AROUND = { under: 5, over: 17 };
/** "The dominant seventh": a fourth note on a major chord, which wants to go home more than any other. */
export default function DominantLesson() {
  const player = usePlayer();
  const { w, noteName } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('dominant');
  const { major, minor, hear } = useChords(player);
  const at = (n: number, flats: readonly number[] = []) => noteName(spell(n, flats));
  const seventh = w('dominant 7th', '7.ª da dominante', '7.ª de dominante');
  const upper = (text: string) => text[0].toUpperCase() + text.slice(1);
  const word: Record<Full, string> = { major, minor, dominant: seventh };
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  const and = w(' and ', ' e ', ' y ');
  const no = w('No, ', 'Não, ', 'No, ');
  return (
    <LessonFrame
      id="dominant"
      player={player}
      screens={{
        add: (props) => (
          <Stack
            {...props}
            label={w('One more note', 'Mais uma nota', 'Una nota más')}
            rounds={(player.piano ? ADD : ADD_ON_GUITAR).map(({ root, flats }) => {
              const chord = DOMINANT.map((n) => n + root);
              const top = at(chord[3], flats);
              return {
                ask: w('Add ', 'Junta o ', 'Añade el ') + top + w(' on top', ' por cima', ' encima'),
                given: chord.slice(0, 3),
                want: [chord[3]],
                chord,
                flats,
                won: at(root, flats) + '7',
                wonCopy: w(
                  'A major chord with a minor 7th on top.',
                  'Um acorde maior com uma 7.ª menor em cima.',
                  'Un acorde mayor con una 7.ª menor encima.',
                ),
              };
            })}
            span={player.piano ? DOMINANT_SPAN : GUITAR_SPAN}
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Is it a dominant 7th?', 'É uma 7.ª da dominante?', '¿Es una 7.ª de dominante?')}
            copy={w(
              '4 half steps, then 3, then 3.',
              '4 meios-tons, depois 3 e 3.',
              '4 semitonos, luego 3 y 3.',
            )}
            cards={deal(FOURS, runs, ({ notes, flats = [] }) => {
              const is = isDominant(notes);
              const gaps = notes
                .slice(1)
                .map((n, i) => n - notes[i])
                .join('+');
              return {
                notes: [pile(notes, flats)],
                options: [{ label: w('Yes', 'Sim', 'Sí') }, { label: w('No', 'Não', 'No') }],
                right: is ? 0 : 1,
                yes: (is ? say.yes : w('Right: ', 'Certo: ', 'Bien: ')) + (is ? at(notes[0]) + '7' : gaps),
                no: (is ? w('It is: ', 'É: ', 'Lo es: ') : no) + gaps,
                span: AROUND,
              };
            })}
            hear={hear}
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which chord is it?', 'Que acorde é?', '¿Qué acorde es?')}
            first={w('Listen to a chord', 'Ouve um acorde', 'Escucha un acorde')}
            copy={w(
              'The dominant 7th wants to move on.',
              'A 7.ª da dominante quer continuar.',
              'La 7.ª de dominante quiere seguir.',
            )}
            cards={deal(BY_EAR, runs, ({ root, kind }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [
                pile(
                  FULL[kind].map((n) => n + root),
                  root ? [] : [10],
                ),
              ],
              options: FULLS.map((k) => ({ label: upper(word[k]) })),
              right: FULLS.indexOf(kind),
              yes: say.yes + word[kind],
              no: no + word[kind],
              span: AROUND,
            }))}
            hear={hear}
            byEar
            wordy
            more={more}
          />
        ),
        home: (props) => (
          <Stack
            {...props}
            label={w('The way home', 'O caminho para casa', 'El camino a casa')}
            rounds={(player.piano ? HOMEWARDS : HOMEWARDS_ON_GUITAR).map(({ from, to, home, flats }) => ({
              ask: w('Now play ', 'Agora toca ', 'Ahora toca ') + to.map((n) => at(n, flats)).join(and),
              copy:
                `${at(from[1], flats)} → ${at(
                  to.find((n) => n === from[1] + 1)!,
                  flats,
                )}, ` +
                `${at(from[3], flats)} → ${at(
                  to.find((n) => n === from[3] - 1)!,
                  flats,
                )}` +
                w(': a half step each.', ': meio-tom cada.', ': un semitono.'),
              given: from,
              want: to,
              chord: home,
              flats,
              won:
                w('Home: ', 'Em casa: ', 'En casa: ') +
                at(
                  home.find((n) => !((n - from[0] - 5) % 12))!,
                  flats,
                ) +
                ' ' +
                major,
              wonCopy: w(
                'A dominant 7th likes to go home.',
                'A 7.ª da dominante gosta de ir para casa.',
                'A la 7.ª de dominante le gusta ir a casa.',
              ),
            }))}
            span={player.piano ? DOMINANT_SPAN : GUITAR_SPAN}
            more={more}
          />
        ),
        hand: (props) => (
          <InHand
            {...props}
            song={BIRTHDAY_CHORDS}
            won={
              player.piano
                ? w('Three chords, one hand', 'Três acordes, uma mão', 'Tres acordes, una mano')
                : w('Three broken chords', 'Três acordes, nota a nota', 'Tres acordes, nota a nota')
            }
            wonCopy={w('Now with a tune on top.', 'Agora com uma melodia.', 'Ahora con una melodía.')}
          />
        ),
        party: (props) => (
          <UnderSong
            {...props}
            song={BIRTHDAY_CHORDS}
            ask={w('Play under the tune', 'Toca por baixo da melodia', 'Toca bajo la melodía')}
            won={w('What a party!', 'Que festa!', '¡Qué fiesta!')}
            wonCopy={w('Happy Birthday', 'Parabéns a você', 'Cumpleaños feliz')}
          />
        ),
      }}
    />
  );
}
