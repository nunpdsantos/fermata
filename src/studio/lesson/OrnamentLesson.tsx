import { useWords } from '../words';
import { Contour } from '../practice/Contour';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { marching, ORNAMENTS, played, shapeOf, signedAs, SIGNS, TURCA, TURNS, type Ornament } from './pieces';
import { usePlace } from './place';
import { sung } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { lengthOf } from './staff';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** Seconds to a beat: the small notes go by as fast as a hand plays them. */
const PACE = 0.95;
const G = 7;
/** "Ornaments": four small signs, how each is played, and a tune that is made of turns. */
export default function OrnamentLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('ornament');
  const octave = useOctave(player);
  const word: Record<Ornament, string> = {
    trill: w('Trill', 'Trilo', 'Trino'),
    mordent: w('Mordent', 'Mordente', 'Mordente'),
    turn: w('Turn', 'Grupeto', 'Grupeto'),
    grace: w('Grace note', 'Apogiatura', 'Apoyatura'),
  };
  const goes: Record<Ornament, string> = {
    trill: w(
      'To the note above and back, very fast.',
      'À nota de cima e volta, muito depressa.',
      'A la nota de arriba y vuelta, muy rápido.',
    ),
    mordent: w(
      'A quick bite of the note below.',
      'Uma dentada na nota de baixo.',
      'Un mordisco a la nota de abajo.',
    ),
    turn: w('Above, the note, below, the note.', 'Cima, nota, baixo, nota.', 'Arriba, nota, abajo, nota.'),
    grace: w(
      'A small note that leans on the big one.',
      'Uma nota pequena apoiada na grande.',
      'Una nota pequeña apoyada en la grande.',
    ),
  };
  const one = (ornament: Ornament) => ({
    name: word[ornament],
    tune: played(ornament, G),
    written: [signedAs(ornament, G)],
    copy: goes[ornament],
    spot: [],
    gap: PACE,
  });
  const cards = (byEar: boolean): Card[] =>
    deal(SIGNS, runs, ({ ornament, n }) => ({
      notes: byEar ? [{ n, hidden: true }] : [signedAs(ornament, n)],
      ...(byEar && { shown: [signedAs(ornament, n)] }),
      options: ORNAMENTS.map((o) =>
        byEar ? { label: word[o] } : { label: <Contour notes={shapeOf(o)} />, said: goes[o] },
      ),
      right: ORNAMENTS.indexOf(ornament),
      yes: say.yes + word[ornament].toLowerCase(),
      no: w('No, ', 'Não, ', 'No, ') + word[ornament].toLowerCase(),
      span: { over: 14 },
    }));
  /** What a card is about, told by its answer and its note. */
  const hear = ({ notes, right }: Card, finished?: () => void) =>
    player.phrase('card', sung(played(ORNAMENTS[right], notes[0].n!), octave.low, PACE), finished);
  const more = w('Another one', 'Outro', 'Otro');
  const piece = (
    <>
      <cite>{w('Turkish March', 'Marcha Turca', 'Marcha turca')}</cite>, Mozart
    </>
  );
  return (
    <LessonFrame
      id="ornament"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w(
              'Small signs, many notes.',
              'Sinais pequenos, muitas notas.',
              'Signos pequeños, muchas notas.',
            )}
            two={[one('trill'), one('mordent')]}
            won={w('One sign, many notes', 'Um sinal, muitas notas', 'Un signo, muchas notas')}
            wonCopy={w(
              'The sign says how to dress the note.',
              'O sinal diz como enfeitar a nota.',
              'El signo dice cómo adornar la nota.',
            )}
          />
        ),
        more: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w('And two more.', 'E mais dois.', 'Y dos más.')}
            two={[one('turn'), one('grace')]}
            won={w(
              'Four ways to dress a note',
              'Quatro enfeites para uma nota',
              'Cuatro adornos para una nota',
            )}
            wonCopy={w(
              'The big note keeps its place.',
              'A nota grande fica no lugar.',
              'La nota grande sigue en su sitio.',
            )}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('How does it go?', 'Como se toca?', '¿Cómo se toca?')}
            copy={w('Which line does it draw?', 'Que linha desenha?', '¿Qué línea dibuja?')}
            cards={cards(false)}
            hear={hear}
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which ornament is it?', 'Que ornamento é?', '¿Qué adorno es?')}
            first={w('Listen to one note', 'Ouve uma nota', 'Escucha una nota')}
            copy={w('Count the small notes.', 'Conta as notas pequenas.', 'Cuenta las notas pequeñas.')}
            cards={cards(true)}
            hear={hear}
            byEar
            wordy
            more={more}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...TURNS}
            label={say.read}
            ask={w('Play two turns', 'Toca dois grupetos', 'Toca dos grupetos')}
            copy={w(
              'Above, the note, below, the note.',
              'Cima, nota, baixo, nota.',
              'Arriba, nota, abajo, nota.',
            )}
            won={w('Do you know it already?', 'Já reconheces?', '¿Ya la reconoces?')}
            wonCopy={piece}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.lead(2)}
            tunes={[TURNS, TURCA]}
            band={(gap, lead, tune) => marching(octave.low, gap, lead, lengthOf(tune) - tune.up!)}
            won={[w('And now all of it', 'E agora toda', 'Y ahora toda'), w('Bravo!', 'Bravo!', '¡Bravo!')]}
            wonCopy={piece}
            more={w('The whole phrase', 'A frase inteira', 'La frase entera')}
            meter
          />
        ),
      }}
    />
  );
}
