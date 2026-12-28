import { useWords } from '../words';
import { HandsInTime } from './BothHands';
import { deal } from './cards';
import { pile, strummed } from './chords';
import { Compare } from './Compare';
import { linesOf, played } from './duet';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { AT_ONCE, BROKEN, IN_TURN, LEFT, LEFT_SPAN, RIGHT, RIGHT_SPAN } from './playing';
import { GAP } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { beside } from './sounds';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** Four bars of it, on two staves. */
const SONATA = linesOf([{ right: played(RIGHT), left: played(joined(LEFT)) }], 'piano')[0];
/** "Broken chords": the notes of a chord one after another, as Mozart's left hand plays them; at the end both hands, on the guitar the tune alone. */
export default function BrokenLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('broken');
  const octave = useOctave(player);
  const name = useNames();
  const mozart = <cite>Sonata K. 545, Mozart</cite>;
  const begins = (
    <>
      {w('The first four bars of ', 'Os primeiros quatro compassos: ', 'Los primeros cuatro compases: ')}
      <cite>K. 545</cite>
    </>
  );
  return (
    <LessonFrame
      id="broken"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: w('Together', 'Juntas', 'Juntas'),
                tune: { notes: [AT_ONCE[0]], beats: [4] },
                written: [{ ...pile(AT_ONCE), beats: 4 }],
                copy: w('Three notes at once.', 'Três notas de uma vez.', 'Tres notas a la vez.'),
                spot: [],
                under: (gap) =>
                  strummed([AT_ONCE.slice(1).map((n) => octave.tone(n)!)], [4], gap, {
                    told: false,
                    loudness: 0.75,
                  }),
              },
              {
                name: w('In turn', 'À vez', 'Por turnos'),
                tune: IN_TURN,
                copy: w(
                  'The same three, one by one.',
                  'As mesmas três, uma a uma.',
                  'Las mismas tres, una a una.',
                ),
                spot: [],
                gap: GAP,
              },
            ]}
            won={w('A broken chord', 'Um acorde arpejado', 'Un acorde arpegiado')}
            wonCopy={w(
              'One chord, and it keeps moving.',
              'Um só acorde, sempre a andar.',
              'Un solo acorde, siempre en marcha.',
            )}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord is it?', 'Que acorde é?', '¿Qué acorde es?')}
            copy={w(
              'Stack its notes in thirds.',
              'Empilha as notas por terceiras.',
              'Apila sus notas por terceras.',
            )}
            cards={deal(BROKEN, runs, ({ notes, root, from }) => {
              const chord = (r: number) => [0, 4, 7].map((n) => name(r + n)).join(' ');
              return {
                notes: notes.map((n) => ({ n, beats: 0.5 })),
                shown: notes.map((n) => ({ n, beats: 0.5, name: name(n) })),
                options: from.map((r) => ({
                  label: (
                    <>
                      {name(r)}
                      <small>{chord(r)}</small>
                    </>
                  ),
                  said: chord(r),
                })),
                right: from.indexOf(root),
                yes: say.yes + name(root) + w(' major', ' maior', ' mayor'),
                no: say.no + name(root) + w(' major', ' maior', ' mayor'),
              };
            })}
            hear={(card, finished) =>
              player.line(
                'card',
                card.notes.map((x) => octave.tone(x.n)),
                { gap: 0.4, ring: 0.6 },
                finished,
              )
            }
            more={w('Another chord', 'Outro acorde', 'Otro acorde')}
            named
          />
        ),
        left: (props) => (
          <ReadLine
            {...props}
            {...joined(LEFT)}
            label={say.read}
            ask={
              player.piano
                ? w('Play Mozart’s left hand', 'Toca a mão esquerda', 'Toca la mano izquierda')
                : w('Play the broken chords', 'Toca os acordes arpejados', 'Toca los acordes arpegiados')
            }
            copy={
              player.piano
                ? mozart
                : w(
                    'On the piano the left hand plays this.',
                    'No piano é a mão esquerda que o toca.',
                    'En el piano lo toca la mano izquierda.',
                  )
            }
            lines={LEFT.map((l) => l.notes.length)}
            span={LEFT_SPAN}
            won={w('Low, high, middle, high', 'Grave, aguda, média, aguda', 'Grave, aguda, media, aguda')}
            wonCopy={w('The same shape all the way.', 'Sempre o mesmo desenho.', 'Siempre el mismo dibujo.')}
            meter
          />
        ),
        right: (props) => (
          <ReadLine
            {...props}
            {...RIGHT}
            label={say.read}
            ask={w('Now the tune over it', 'Agora a melodia por cima', 'Ahora la melodía de encima')}
            copy={mozart}
            span={RIGHT_SPAN}
            won={w('That is Mozart’s melody', 'É a melodia de Mozart', 'Es la melodía de Mozart')}
            wonCopy={
              player.piano
                ? w('Now with the left hand.', 'Agora com a mão esquerda.', 'Ahora con la mano izquierda.')
                : w('Now with the chords.', 'Agora com os acordes.', 'Ahora con los acordes.')
            }
            meter
          />
        ),
        time: (props) =>
          player.piano ? (
            <HandsInTime
              {...props}
              {...say.time}
              whole={SONATA}
              slow={1.5}
              won={w('Mozart, with both hands', 'Mozart, com as duas mãos', 'Mozart, con las dos manos')}
              wonCopy={begins}
            />
          ) : (
            <InTime
              {...props}
              {...say.time}
              copy={w(
                'The broken chords play with you.',
                'Os acordes arpejados tocam contigo.',
                'Los acordes arpegiados tocan contigo.',
              )}
              tunes={[{ ...RIGHT, span: RIGHT_SPAN }]}
              band={(gap, lead) => beside(joined(LEFT), octave.low, gap, lead)}
              won={w('You played Mozart’s tune', 'Tocaste a melodia de Mozart', 'Has tocado a Mozart')}
              wonCopy={begins}
              meter
            />
          ),
      }}
    />
  );
}
