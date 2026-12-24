import { useWords } from '../words';
import { ALL_THREE, QUICK, STEADY, TO_FOUR } from './chords';
import { PadTime } from './PadTime';
import { LessonFrame } from './parts';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Change in time": one chord with the beat, then two, then three, then two to a bar. */
export default function ChangeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { name } = useChords(player);
  const { label } = say.time;
  return (
    <LessonFrame
      id="change"
      player={player}
      screens={{
        one: (props) => (
          <PadTime
            {...props}
            label={label}
            ask={
              w('Press ', 'Carrega no ', 'Pulsa ') + name(1) + w(' on every 1', ' em cada 1', ' en cada 1')
            }
            copy={say.four}
            line={STEADY}
            pads={[1]}
            won={w('Right on the beat', 'Mesmo no tempo', 'Justo en el pulso')}
            guide
          />
        ),
        two: (props) => (
          <PadTime
            {...props}
            label={label}
            ask={w('Play the chords in time', 'Toca os acordes a tempo', 'Toca los acordes a tiempo')}
            copy={w('One press for each box.', 'Um toque por caixa.', 'Un toque por casilla.')}
            line={TO_FOUR}
            pads={[1, 4]}
            won={w('You changed in time', 'Mudaste a tempo', 'Has cambiado a tiempo')}
            guide
          />
        ),
        three: (props) => (
          <PadTime
            {...props}
            label={label}
            ask={w('Now with three chords', 'Agora com três acordes', 'Ahora con tres acordes')}
            copy={w('Look one box ahead.', 'Olha para a caixa seguinte.', 'Mira la casilla siguiente.')}
            line={ALL_THREE}
            pads={[1, 4, 5]}
            won={w('All three, in time', 'Os três, a tempo', 'Los tres, a tiempo')}
          />
        ),
        quick: (props) => (
          <PadTime
            {...props}
            label={label}
            ask={w('Press on 1 and on 3', 'Carrega no 1 e no 3', 'Pulsa en el 1 y en el 3')}
            copy={w('Two chords in each bar.', 'Dois acordes em cada compasso.', 'Dos acordes en cada compás.')}
            line={QUICK}
            pads={[1, 4, 5]}
            won={w('Quick hands', 'Mãos rápidas', 'Manos rápidas')}
          />
        ),
      }}
    />
  );
}
