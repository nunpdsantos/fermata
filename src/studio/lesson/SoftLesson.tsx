import { useWords } from '../words';
import {
  ADDED,
  FOURS_HEARD,
  FOURS_SPAN,
  SATIE,
  SATIE_PACES,
  SEVENTH,
  SEVENTHS,
  SUFFIX,
  sway,
  WHITE_FOURS,
  type Seventh,
} from './building';
import { deal } from './cards';
import { pile } from './chords';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { spell } from './spelling';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Two softer sevenths": a major seventh on a major chord, a minor one on a minor chord. */
export default function SoftLesson() {
  const player = usePlayer();
  const { w, noteName } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('soft');
  const { hear } = useChords(player);
  const at = (n: number) => noteName(spell(n));
  const word: Record<Seventh, string> = {
    major: w('Major 7th', '7.ª maior', '7.ª mayor'),
    minor: w('Minor 7th', '7.ª menor', '7.ª menor'),
    dominant: w('Dominant 7th', '7.ª da dominante', '7.ª de dominante'),
  };
  const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  const no = w('No, ', 'Não, ', 'No, ');
  const satie = (
    <cite>{w('Gymnopédie No. 1, Satie', 'Gymnopédie n.º 1, Satie', 'Gymnopédie n.º 1, Satie')}</cite>
  );
  return (
    <LessonFrame
      id="soft"
      player={player}
      screens={{
        add: (props) => (
          <Stack
            {...props}
            label={w('One more note', 'Mais uma nota', 'Una nota más')}
            rounds={ADDED.map(({ root, kind }) => {
              const chord = SEVENTH[kind].map((n) => n + root);
              return {
                ask: w('Add ', 'Junta o ', 'Añade el ') + at(chord[3]) + w(' on top', ' por cima', ' encima'),
                given: chord.slice(0, 3),
                want: [chord[3]],
                chord,
                flats: [],
                won: at(root) + SUFFIX[kind],
                wonCopy:
                  kind === 'major'
                    ? w(
                        'A major chord with a major 7th.',
                        'Um acorde maior com uma 7.ª maior.',
                        'Un acorde mayor con una 7.ª mayor.',
                      )
                    : w(
                        'A minor chord with a minor 7th.',
                        'Um acorde menor com uma 7.ª menor.',
                        'Un acorde menor con una 7.ª menor.',
                      ),
              };
            })}
            span={FOURS_SPAN}
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord is it?', 'Que acorde é?', '¿Qué acorde es?')}
            copy={w(
              'First the third, then the seventh.',
              'Primeiro a terceira, depois a sétima.',
              'Primero la tercera, luego la séptima.',
            )}
            cards={deal(WHITE_FOURS, runs, ({ root, kind }) => ({
              notes: [
                pile(
                  SEVENTH[kind].map((n) => n + root),
                  [],
                ),
              ],
              options: SEVENTHS.map((k) => ({
                label: (
                  <>
                    {at(root) + SUFFIX[k]}
                    <small>
                      {SEVENTH[k]
                        .map((n, i, all) => (i ? n - all[i - 1] : 0))
                        .slice(1)
                        .join('+')}
                    </small>
                  </>
                ),
                said: at(root) + ' ' + word[k],
              })),
              right: SEVENTHS.indexOf(kind),
              yes: say.yes + at(root) + SUFFIX[kind],
              no: no + at(root) + SUFFIX[kind],
              span: FOURS_SPAN,
            }))}
            hear={hear}
            wordy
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
              'Dreamy, dark, or in a hurry?',
              'Sonhador, escuro, ou com pressa?',
              '¿Soñador, oscuro, o con prisa?',
            )}
            cards={deal(FOURS_HEARD, runs, ({ root, kind }) => ({
              notes: [{ n: 4, hidden: true }],
              shown: [
                pile(
                  SEVENTH[kind].map((n) => n + root),
                  root ? [] : [10],
                ),
              ],
              options: SEVENTHS.map((k) => ({ label: word[k] })),
              right: SEVENTHS.indexOf(kind),
              yes: say.yes + lower(word[kind]),
              no: no + lower(word[kind]),
              span: FOURS_SPAN,
            }))}
            hear={hear}
            byEar
            wordy
            more={more}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...SATIE}
            label={say.read}
            ask={w('Play it slowly', 'Toca devagar', 'Tócala despacio')}
            copy={satie}
            gap={SATIE_PACES[0]}
            won={w('Now with its two chords', 'Agora com os dois acordes', 'Ahora con sus dos acordes')}
            wonCopy={`${at(5)}maj7, ${at(0)}maj7.`}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[SATIE]}
            paces={SATIE_PACES}
            band={(gap, lead) => sway(gap, lead)}
            won={w('Two chords, and it floats', 'Dois acordes, e flutua', 'Dos acordes, y flota')}
            wonCopy={satie}
            meter
          />
        ),
      }}
    />
  );
}
