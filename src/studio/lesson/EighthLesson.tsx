import { useWords } from '../words';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, ReadLine, Watch } from './reading';
import { BUNS, counts, QUICK, SHARED } from './keeping';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Two to a beat": eighth notes, counted, heard, tapped and played. */
export default function EighthLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('eighth');
  const say = usePhrases();
  const { which, hear } = useRhythms(player);
  const title = <cite>Hot Cross Buns</cite>;
  return (
    <LessonFrame
      id="eighth"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Count along', 'Conta também', 'Cuenta también')}
            tune={SHARED}
            names={counts(SHARED, w('&', 'e', 'y'))}
            beat
            gap={GAP * 1.3}
            won={w('Two share one beat', 'Duas num só tempo', 'Dos en un solo tiempo')}
            wonCopy={w(
              'Joined at the top: two eighth notes.',
              'Unidas em cima: duas colcheias.',
              'Unidas arriba: dos corcheas.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={say.which}
            copy={w('Where are the quick ones?', 'Onde estão as rápidas?', '¿Dónde están las rápidas?')}
            cards={which(QUICK, runs)}
            hear={hear}
            byEar
            rows
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={w(
              'The joined ones go twice as fast.',
              'As unidas vão duas vezes mais depressa.',
              'Las unidas van el doble de rápido.',
            )}
            tunes={[BUNS]}
            drum
            wonCopy={title}
          />
        ),
        read: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            ask={w('Now find its notes', 'Agora encontra as notas', 'Ahora busca sus notas')}
            copy={w('Take your time.', 'Sem pressa.', 'Sin prisa.')}
            {...BUNS}
            won={w('You have the notes', 'Já tens as notas', 'Ya tienes las notas')}
          />
        ),
        play: (props) => (
          <InTime {...props} {...say.time} copy={say.four} tunes={[BUNS]} wonCopy={title} end />
        ),
      }}
    />
  );
}
