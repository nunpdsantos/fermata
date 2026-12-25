import { useWords } from '../words';
import { deal, type Card } from './cards';
import { LessonFrame } from './parts';
import {
  FAR_AWAY,
  HAVA,
  HEARDS,
  HUNGARIAN_A,
  HUNGARIAN_SPAN,
  joined,
  LOOK_FAR,
  LOOKED,
  LOOKS,
  SCALE,
  SPANISH_E,
  SPANISH_SPAN,
} from './pieces';
import { usePlace } from './place';
import { Reach } from './Reach';
import { InTime, Quiz, ReadLine } from './reading';
import { along } from './sounds';
import { write } from './spelling';
import { useModes } from './useModes';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const AROUND = { over: 16 };
/** "Scales from elsewhere": with jumps of three half steps, the Spanish-Arab scale and the Hungarian one. */
export default function TravelLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('travel');
  const octave = useOctave(player, AROUND);
  const note = useNames();
  const word = useModes();
  const up: Record<number, string> = {
    1: w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono'),
    2: w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    3: w('Go up three half steps', 'Sobe três meios-tons', 'Sube tres semitonos'),
  };
  const climb = {
    label: w('Climb', 'Sobe', 'Sube'),
    hear: w('Hear the scale', 'Ouvir a escala', 'Oír la escala'),
    staff: true,
    counted: true,
  };
  const asks = (scale: readonly number[]) => along(scale).map((a) => ({ ...a, ask: up[a.to - a.from] }));
  const answer = <T extends keyof typeof word>(all: readonly T[], is: T) => ({
    options: all.map((k) => ({ label: word[k] })),
    right: all.indexOf(is),
    yes: say.yes + word[is].toLowerCase(),
    no: w('No, ', 'Não, ', 'No, ') + word[is].toLowerCase(),
  });
  const hear = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      (card.shown ?? card.notes).map(({ n }) => octave.tone(n)),
      { gap: 0.36, ring: 0.45 },
      finished,
    );
  const quiz = {
    ask: w('Which scale is it?', 'Que escala é?', '¿Qué escala es?'),
    hear,
    more: w('Another one', 'Outra', 'Otra'),
    wordy: true,
  };
  const song = <cite>Hava Nagila</cite>;
  return (
    <LessonFrame
      id="travel"
      player={player}
      screens={{
        spain: (props) => (
          <Reach
            {...props}
            {...climb}
            copy={w(
              'One step here is very wide.',
              'Aqui há um passo muito largo.',
              'Aquí hay un paso muy ancho.',
            )}
            asks={asks(SPANISH_E)}
            span={SPANISH_SPAN}
            won={w('The Spanish-Arab scale', 'A escala hispano-árabe', 'La escala hispano-árabe')}
            wonCopy={w(
              'You hear it in flamenco, and in Arab music.',
              'Ouve-se no flamenco e na música árabe.',
              'Suena en el flamenco y en la música árabe.',
            )}
          />
        ),
        hungary: (props) => (
          <Reach
            {...props}
            {...climb}
            copy={w(
              'This one has two wide steps.',
              'Esta tem dois passos largos.',
              'Esta tiene dos pasos anchos.',
            )}
            asks={asks(HUNGARIAN_A)}
            span={HUNGARIAN_SPAN}
            won={w('The Hungarian scale', 'A escala húngara', 'La escala húngara')}
            wonCopy={w(
              'A minor scale with its fourth note raised too.',
              'Na escola chamam-lhe cigano-húngara.',
              'También la llaman zíngara o húngara menor.',
            )}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            copy={w(
              'Where are the wide steps?',
              'Onde estão os passos largos?',
              '¿Dónde están los pasos anchos?',
            )}
            cards={deal(LOOK_FAR, runs, ({ root, kind, flats }) => ({
              notes: write({ notes: LOOKED[kind].map((n) => n + root), flats }),
              span: AROUND,
              ...answer(LOOKS, kind),
            }))}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            copy={w(
              'One wide step, two, or none?',
              'Um passo largo, dois, ou nenhum?',
              '¿Un paso ancho, dos, o ninguno?',
            )}
            cards={deal(FAR_AWAY, runs, ({ kind, down }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: write({
                notes: down ? [...SCALE[kind]].reverse() : SCALE[kind],
                flats: kind === 'spanish' ? [1, 8, 10] : [3, 8],
              }),
              ...answer(HEARDS, kind),
            }))}
            byEar
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(HAVA)}
            label={say.read}
            ask={w('Play a wedding dance', 'Toca uma dança de casamento', 'Toca un baile de boda')}
            copy={
              w('In the scale from ', 'Na escala de ', 'En la escala de ') +
              note(4) +
              w(': watch the ', ': atenção ao ', ': atención al ') +
              note(8) +
              '.'
            }
            lines={HAVA.map((l) => l.notes.length)}
            won={w('An old Jewish melody', 'Uma velha melodia judaica', 'Una vieja melodía judía')}
            wonCopy={song}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[HAVA[0]]}
            won={w('Everybody is dancing!', 'Toda a gente dança!', '¡Todo el mundo baila!')}
            wonCopy={song}
            meter
          />
        ),
      }}
    />
  );
}
