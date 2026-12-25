import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz } from './reading';
import { HOW_WIDE, OUTWARDS, SEVENTHS, TRITONES, WHITE_SEVENTHS, WIDTHS } from './sounds';
import { write } from './spelling';
import { Stack } from './Stack';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { strummed } from './chords';
import { tone } from '../music';
import type { Card } from './cards';

const AROUND = { under: 1, over: 17 };
/** The flats these lessons write: B flat for a minor seventh over C. */
const FLATS = [10];
/** "Sevenths and the tritone": the two sevenths beside the octave, and six half steps, which want to move. */
export default function SeventhLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('seventh');
  const say = usePhrases();
  const octave = useOctave(player, AROUND);
  const note = useNames();
  const flat = useNames(FLATS);
  const word: Record<number, string> = {
    6: w('Tritone', 'Trítono', 'Tritono'),
    10: w('Minor 7th', '7.ª menor', '7.ª menor'),
    11: w('Major 7th', '7.ª maior', '7.ª mayor'),
  };
  const lower = (n: number) => word[n].replace(/^\p{L}/u, (c) => c.toLowerCase());
  const answer = (from: readonly number[], n: number) => ({
    options: from.map((x) => ({ label: word[x] })),
    right: from.indexOf(n),
    yes: say.yes + lower(n),
    no: w('No, ', 'Não, ', 'No, ') + lower(n),
    span: AROUND,
  });
  /** One note, the other, and both together. */
  const hear = (card: Card, finished?: () => void) => {
    const two = (card.shown ?? card.notes).map(({ n }) => tone(octave.at(n!)));
    player.phrase(
      'card',
      strummed([[two[0]], [two[1]], two], [1, 1, 2], 0.55, { guitar: !player.piano }),
      finished,
    );
  };
  const and = w(' and ', ' e ', ' y ');
  const more = w('Another one', 'Outro', 'Otro');
  return (
    <LessonFrame
      id="seventh"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w('Almost an octave.', 'Quase uma oitava.', 'Casi una octava.')}
            two={[
              {
                name: word[10],
                tune: { ...SEVENTHS.minor, flats: FLATS },
                copy: w(
                  'A whole step short of the octave.',
                  'Falta um tom para a oitava.',
                  'Falta un tono para la octava.',
                ),
                spot: [0, 10],
              },
              {
                name: word[11],
                tune: SEVENTHS.major,
                copy: w(
                  'A half step short of the octave.',
                  'Falta meio-tom para a oitava.',
                  'Falta un semitono para la octava.',
                ),
                spot: [0, 11],
              },
            ]}
            won={w('Two kinds of 7th', 'Duas espécies de 7.ª', 'Dos clases de 7.ª')}
            wonCopy={`${flat(0)}–${flat(10)}, ${note(0)}–${note(11)}`}
          />
        ),
        tritone: (props) => (
          <Reach
            {...props}
            label={w('Three whole steps', 'Três tons', 'Tres tonos')}
            copy={w('Count every one.', 'Conta-os todos.', 'Cuéntalos todos.')}
            asks={TRITONES.map((a) => ({
              ...a,
              ask: w('Go up six half steps', 'Sobe seis meios-tons', 'Sube seis semitonos'),
            }))}
            won={w('A tritone', 'Um trítono', 'Un tritono')}
            wonCopy={w('Exactly half an octave.', 'Exatamente meia oitava.', 'Exactamente media octava.')}
            hear={w('Hear them', 'Ouvir', 'Oírlos')}
            counted
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('How far apart?', 'A que distância?', '¿A qué distancia?')}
            first={w('Listen to two notes', 'Ouve duas notas', 'Escucha dos notas')}
            copy={w(
              'A major 7th bites the most.',
              'A 7.ª maior é a que mais arranha.',
              'La 7.ª mayor es la que más muerde.',
            )}
            cards={deal(HOW_WIDE, runs, ([low, high]) => ({
              notes: [{ n: low, hidden: true }],
              shown: write({ notes: [low, high], flats: high - low === 10 ? FLATS : undefined }),
              ...answer(WIDTHS, high - low),
            }))}
            hear={hear}
            byEar
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which 7th is it?', 'Que 7.ª é?', '¿Qué 7.ª es?')}
            copy={w(
              'Is the octave a half step away, or a whole one?',
              'Para a oitava falta meio-tom, ou um tom?',
              '¿Para la octava falta un semitono, o un tono?',
            )}
            cards={deal(WHITE_SEVENTHS, runs, ([low, high]) => ({
              notes: write({ notes: [low, high] }).map((x) => ({ ...x, name: note(x.n!) })),
              ...answer([10, 11], high - low),
            }))}
            hear={hear}
            more={w('Two more', 'Outras duas', 'Otras dos')}
            named
          />
        ),
        home: (props) => (
          <Stack
            {...props}
            label={w('The way home', 'O caminho para casa', 'El camino a casa')}
            rounds={OUTWARDS.map(({ from, to, home }) => {
              // The note that goes up, and the one that goes down.
              const moves = to.map((n) => [from.find((x) => Math.abs(x - n) === 1)!, n]);
              return {
                ask: w('Now play ', 'Agora toca ', 'Ahora toca ') + to.map(note).join(and),
                copy:
                  moves.map((m) => m.map(note).join(' → ')).join(', ') +
                  w(': a half step each.', ': meio-tom cada.', ': un semitono cada una.'),
                given: from,
                want: to,
                chord: home,
                flats: [],
                won: w('Home at last', 'Enfim em casa', 'Por fin en casa'),
                wonCopy: w(
                  'A tritone never stays where it is.',
                  'Um trítono nunca fica quieto.',
                  'Un tritono nunca se queda quieto.',
                ),
              };
            })}
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
      }}
    />
  );
}
