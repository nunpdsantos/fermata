import { useWords } from '../words';
import { JOY_SHAPE, PAIRS, SHAPES, shaped, STAR_SHAPE, SUSANNA_WHOLE, opening } from './building';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const LOW = { under: 5, over: 9 };
/** "The shape of a piece": what comes back, what is new, and the letters that say so. */
export default function FormLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('form');
  const octave = useOctave(player, LOW);
  const no = w('No, ', 'Não, ', 'No, ');
  const lines = [
    w('First part', 'Primeira parte', 'Primera parte'),
    w('Middle part', 'Parte do meio', 'Parte central'),
    w('Last part', 'Parte final', 'Parte final'),
  ];
  const copies = [
    w('Call this one A.', 'Chama-lhe A.', 'Llámala A.'),
    w('Something new: B.', 'Uma coisa nova: B.', 'Algo nuevo: B.'),
    w('A comes back.', 'O A volta.', 'Vuelve la A.'),
  ];
  const ode = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  const susanna = <cite>Oh! Susanna</cite>;
  const the = w('the ', 'o ', 'la ');
  return (
    <LessonFrame
      id="form"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={STAR_SHAPE.map((tune, i) => ({
              name: lines[i],
              tune,
              copy: copies[i],
              spot: [],
              gap: GAP * 0.6,
            }))}
            won={w('Its shape is A B A', 'A forma é A B A', 'Su forma es A B A')}
            wonCopy={
              (
                <cite>
                  {w(
                    'Twinkle, Twinkle, Little Star',
                    'Brilha, brilha, estrelinha',
                    'Estrellita, ¿dónde estás?',
                  )}
                </cite>
              ) as never
            }
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Same or different?', 'Igual ou diferente?', '¿Igual o diferente?')}
            first={w('Listen to two lines', 'Ouve duas linhas', 'Escucha dos líneas')}
            cards={deal(PAIRS, runs, ({ two, same, beats }) => ({
              notes: [{ n: 4, hidden: true }],
              shown: two.flatMap((l) => write({ notes: opening(l, beats).notes })),
              options: [
                { label: w('Same', 'Igual', 'Igual') },
                { label: w('Different', 'Diferente', 'Diferente') },
              ],
              right: same ? 0 : 1,
              yes: same
                ? w('Yes, it came back', 'Sim, voltou', 'Sí, ha vuelto')
                : w('Yes, it is a new one', 'Sim, é uma nova', 'Sí, es otra nueva'),
              no: same
                ? no + w('it came back', 'voltou a mesma', 'ha vuelto la misma')
                : no + w('it was a new one', 'era uma nova', 'era otra nueva'),
              span: LOW,
            }))}
            hear={(card, finished) => {
              const notes = (card.shown ?? card.notes).map((x) => x.n).join();
              const pair = PAIRS.find(
                (p) => p.two.flatMap((l) => opening(l, p.beats).notes).join() === notes,
              )!;
              const score = shaped(
                pair.two.map((l) => opening(l, pair.beats)),
                octave.low,
                GAP * 0.6,
              );
              player.phrase('card', { ...score, at: score.at.map(() => undefined) }, finished);
            }}
            byEar
            more={w('Two more', 'Outras duas', 'Otras dos')}
          />
        ),
        letter: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which letter is hidden?', 'Que letra falta?', '¿Qué letra falta?')}
            first={w(
              'Listen to how each line begins',
              'Ouve como começa cada linha',
              'Escucha cómo empiezan',
            )}
            cards={deal(SHAPES, runs, ({ letters, hidden }) => ({
              notes: [],
              chart: {
                chords: [],
                names: letters,
                hidden: [hidden],
                label: w('Parts of the tune', 'Partes da música', 'Partes de la música'),
              },
              options: [{ label: 'A' }, { label: 'B' }],
              right: letters[hidden] === 'A' ? 0 : 1,
              yes: say.yes + letters.join(' '),
              no: no + letters.join(' '),
            }))}
            hear={({ chart, right }: Card, finished) => {
              const shape =
                SHAPES.find((s) => s.letters === chart!.names && s.hidden === chart!.hidden[0]) ??
                SHAPES[right];
              player.phrase('card', shaped(shape.lines, octave.low, GAP * 0.6), finished);
            }}
            byEar
            more={w('Another song', 'Outra canção', 'Otra canción')}
          />
        ),
        read: (props) => (
          <ReadLine
            {...props}
            {...JOY_SHAPE[2]}
            label={say.read}
            ask={w('Play the part that is new', 'Toca a parte nova', 'Toca la parte nueva')}
            copy={ode}
            span={LOW}
            won={w('That was the B', 'Foi o B', 'Esa era la B')}
            wonCopy={w(
              'Beethoven’s tune goes A A B A.',
              'A melodia de Beethoven é A A B A.',
              'La melodía de Beethoven es A A B A.',
            )}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={
              w('Know ', 'Se sabes ', 'Si sabes ') +
              the +
              'A' +
              w(', and you know most of it.', ', já sabes quase tudo.', ', ya sabes casi todo.')
            }
            tunes={[SUSANNA_WHOLE]}
            won={w('A A B A, all of it', 'A A B A, do princípio ao fim', 'A A B A, de principio a fin')}
            wonCopy={susanna}
            meter
            end
          />
        ),
      }}
    />
  );
}
