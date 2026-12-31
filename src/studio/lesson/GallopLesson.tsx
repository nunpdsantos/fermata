import { useWords } from '../words';
import { Compare } from './Compare';
import { countsOf } from './keeping';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { GAP } from './pulse';
import {
  EVEN,
  GALLOPS,
  HOOFS,
  LEANING,
  QUICK_CELLS,
  QUICK_GAPS,
  QUICK_TAPS,
  SUSANNA,
  SUSANNA_BAR,
} from './readings';
import { InTime, Quiz, ReadLine, Watch } from './reading';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Four to a beat": sixteenth notes, by themselves and beside an eighth note, and the dotted eighth. */
export default function GallopLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('gallop');
  const say = usePhrases();
  const { which, hear, missing } = useRhythms(player);
  const more = w('Another one', 'Outro', 'Otro');
  return (
    <LessonFrame
      id="gallop"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Hear one, two, then four', 'Ouve uma, duas e quatro', 'Oye una, dos y cuatro')}
            copy={w(
              'Every beat is as long.',
              'Os tempos duram todos o mesmo.',
              'Todos los tiempos duran igual.',
            )}
            tune={HOOFS}
            names={countsOf(HOOFS, '')}
            gap={GAP * 1.1}
            won={w(
              'Four sixteenth notes: one beat',
              'Quatro semicolcheias: um tempo',
              'Cuatro semicorcheas: un tiempo',
            )}
            wonCopy={w('They have two beams.', 'Têm duas barras.', 'Tienen dos barras.')}
            beat
          />
        ),
        lean: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: w('Even', 'Iguais', 'Iguales'),
                tune: EVEN,
                copy: w(
                  'Two notes, half a beat each.',
                  'Duas notas, meio tempo cada.',
                  'Dos notas, medio tiempo cada una.',
                ),
                spot: [],
              },
              {
                name: w('Leaning', 'A coxear', 'Cojeando'),
                tune: LEANING,
                copy: w(
                  'Three parts of the beat, then one.',
                  'Três partes do tempo, e uma.',
                  'Tres partes del tiempo, y una.',
                ),
                spot: [],
              },
            ]}
            won={w('The dot makes it gallop', 'O ponto fá-las galopar', 'El puntillo las hace galopar')}
            wonCopy={w(
              'A dotted eighth and a sixteenth.',
              'Colcheia com ponto e semicolcheia.',
              'Corchea con puntillo y semicorchea.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={say.which}
            first={w('Listen to a rhythm', 'Ouve um ritmo', 'Escucha un ritmo')}
            cards={which(GALLOPS, runs)}
            hear={hear}
            byEar
            rows
            more={more}
          />
        ),
        gap: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('What is hidden?', 'O que está escondido?', '¿Qué está oculto?')}
            cards={missing(
              QUICK_GAPS,
              QUICK_CELLS,
              [
                w('Two eighth notes', 'Duas colcheias', 'Dos corcheas'),
                w('Four sixteenth notes', 'Quatro semicolcheias', 'Cuatro semicorcheas'),
                w(
                  'An eighth note and two sixteenths',
                  'Uma colcheia e duas semicolcheias',
                  'Una corchea y dos semicorcheas',
                ),
              ],
              runs,
            )}
            hear={hear}
            byEar
            more={more}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            tunes={QUICK_TAPS}
            drum
            meter
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(SUSANNA)}
            {...SUSANNA_BAR}
            label={say.read}
            ask={w('Play the notes, no hurry', 'Toca as notas, sem pressa', 'Toca las notas, sin prisa')}
            copy={<cite>Oh! Susanna</cite>}
            lines={SUSANNA.map((l) => l.notes.length)}
            won={w('You have the notes', 'Já tens as notas', 'Ya tienes las notas')}
            wonCopy={w('Now with its gallop.', 'Agora a galope.', 'Ahora al galope.')}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[{ ...joined(SUSANNA), ...SUSANNA_BAR }]}
            won={w('Oh! Susanna, don’t you cry', 'Oh! Susanna, não chores', 'Oh! Susanna, no llores')}
            wonCopy={w(
              'The whole song is in Songs.',
              'Está inteira em Canções.',
              'Está entera en Canciones.',
            )}
            meter
          />
        ),
      }}
    />
  );
}
