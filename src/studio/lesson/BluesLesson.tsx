import { useWords } from '../words';
import { deal, type Card } from './cards';
import { band } from './chords';
import { InHand, UnderSong } from './OwnChords';
import { WALKING } from './accompany';
import { PadLine } from './PadLine';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { BLUES, BLUES_EARS, BLUES_FLATS, BLUES_SCALE, BLUES_TUNE, SCALES, TWELVE } from './playing';
import { Reach } from './Reach';
import { InTime, Quiz, ReadLine } from './reading';
import { along } from './sounds';
import { write } from './spelling';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const KINDS = ['major', 'penta', 'blues'] as const;
const PADS = [1, 4, 5] as const;
/** "Twelve bars of blues": its scale, its three chords, and a tune over them. */
export default function BluesLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('blues');
  const octave = useOctave(player, { over: 14 });
  const note = useNames(BLUES_FLATS);
  const { name } = useChords(player);
  const word = {
    major: w('Major', 'Maior', 'Mayor'),
    minor: w('Minor', 'Menor', 'Menor'),
    penta: w('Five notes', 'Cinco notas', 'Cinco notas'),
    blues: w('Blues', 'Blues', 'Blues'),
  };
  const up: Record<number, string> = {
    1: w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono'),
    2: w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    3: w('Go up three half steps', 'Sobe três meios-tons', 'Sube tres semitonos'),
  };
  return (
    <LessonFrame
      id="blues"
      player={player}
      screens={{
        climb: (props) => (
          <Reach
            {...props}
            label={w('Climb', 'Sobe', 'Sube')}
            copy={w('Starting on ', 'A começar no ', 'Empezando en ') + note(0) + '.'}
            asks={along(BLUES_SCALE).map((a) => ({ ...a, ask: up[a.to - a.from] }))}
            flats={BLUES_FLATS}
            won={w('The blues scale', 'A escala de blues', 'La escala de blues')}
            wonCopy={w(
              'The note in the middle is the blue one.',
              'A nota do meio é a mais “blue”.',
              'La nota del medio es la más “blue”.',
            )}
            hear={w('Hear the scale', 'Ouvir a escala', 'Oír la escala')}
            staff
            counted
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which scale is it?', 'Que escala é?', '¿Qué escala es?')}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            cards={deal(BLUES_EARS, runs, ({ is, root, down }) => {
              const notes = SCALES[is].map((n) => n + root);
              return {
                notes: [{ n: 4, hidden: true }],
                shown: write({
                  notes: down ? notes.reverse() : notes,
                  flats: root ? [5, 8, 0] : BLUES_FLATS,
                }),
                options: KINDS.map((k) => ({ label: word[k] })),
                right: KINDS.findIndex((k) => k === is),
                yes: say.yes + word[is].toLowerCase(),
                no: w('No, ', 'Não, ', 'No, ') + word[is].toLowerCase(),
                span: { over: 14 },
              };
            })}
            hear={(card: Card, finished) =>
              player.line(
                'card',
                (card.shown ?? card.notes).map(({ n }) => octave.tone(n)),
                { gap: 0.36, ring: 0.45 },
                finished,
              )
            }
            byEar
            more={w('Another one', 'Outra', 'Otra')}
          />
        ),
        bars: (props) => (
          <PadLine
            {...props}
            label={word.blues}
            copy={w(
              'Many blues go round these twelve.',
              'Muitos blues dão a volta a estes doze.',
              'Muchos blues dan la vuelta a estos doce.',
            )}
            line={TWELVE}
            pads={PADS}
            won={w('That is a blues', 'Isto é um blues', 'Eso es un blues')}
            wonCopy={w(
              'One common pattern, in twelve bars.',
              'Um dos mais comuns, em doze compassos.',
              'Uno de los más comunes, en doce compases.',
            )}
          />
        ),
        walk: (props) => (
          <InHand
            {...props}
            song={WALKING}
            ask={w('Walk up each chord', 'Sobe por cada acorde', 'Sube por cada acorde')}
            after={w(', each with its sixth.', ', cada um com a sexta.', ', cada uno con su sexta.')}
            won={w('The bass walks', 'O baixo anda', 'El bajo camina')}
            wonCopy={w(
              'One note a beat. The last one holds.',
              'Uma nota por tempo. A última fica.',
              'Una nota por tiempo. La última se queda.',
            )}
          />
        ),
        time: (props) => (
          <UnderSong
            {...props}
            song={WALKING}
            ask={w('Walk the twelve bars', 'Anda pelos doze compassos', 'Recorre los doce compases')}
            copy={w('It begins and ends on ', 'Começa e acaba em ', 'Empieza y acaba en ') + name(1) + '.'}
            won={w('Twelve bars, all in time', 'Doze compassos, a tempo', 'Doce compases, a tiempo')}
            wonCopy={w(
              'Next, the tune you heard.',
              'A seguir, a melodia que ouviste.',
              'Ahora, la melodía que has oído.',
            )}
          />
        ),
        read: (props) => (
          <ReadLine
            {...props}
            {...BLUES[0]}
            flats={BLUES_FLATS}
            label={say.read}
            ask={w('Say it, then say it again', 'Diz uma vez, e outra', 'Dilo una vez, y otra')}
            copy={
              player.piano
                ? w(
                    'The blues repeats its question.',
                    'O blues repete a pergunta.',
                    'El blues repite la pregunta.',
                  )
                : w(
                    'That tune again, now in another key.',
                    'A mesma melodia, agora noutro tom.',
                    'La misma melodía, ahora en otro tono.',
                  )
            }
            won={w('Now it wants an answer', 'Agora falta a resposta', 'Ahora falta la respuesta')}
            meter
          />
        ),
        solo: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w('The chords play under you.', 'Os acordes tocam contigo.', 'Los acordes tocan contigo.')}
            tunes={[BLUES_TUNE]}
            band={(gap, lead) => band(TWELVE, 0, gap, lead)}
            won={w('You played the blues!', 'Tocaste um blues!', '¡Has tocado un blues!')}
            meter
            end
          />
        ),
      }}
    />
  );
}
