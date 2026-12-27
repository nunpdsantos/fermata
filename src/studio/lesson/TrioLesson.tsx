import { useWords } from '../words';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { GAP } from './pulse';
import {
  moonBass,
  MOON_PACES,
  MOONLIGHT,
  MOONLIGHT_SPAN,
  PARTED,
  THREE_CELLS,
  THREE_GAPS,
  THREE_TAPS,
  TRIPLETS,
} from './readings';
import { InTime, Quiz, ReadLine } from './reading';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Three to a beat": the triplet, beside two and beside four. */
export default function TrioLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('trio');
  const say = usePhrases();
  const { which, hear, missing } = useRhythms(player);
  const more = w('Another one', 'Outro', 'Otro');
  const sonata = (
    <cite>{w('Moonlight Sonata, Beethoven', 'Sonata ao Luar, Beethoven', 'Claro de luna, Beethoven')}</cite>
  );
  const names = [w('Two', 'Duas', 'Dos'), w('Three', 'Três', 'Tres'), w('Four', 'Quatro', 'Cuatro')];
  const copies = [
    w('Eighth notes.', 'Colcheias.', 'Corcheas.'),
    w('A triplet, with a little 3.', 'Uma tercina, com um 3 pequeno.', 'Un tresillo, con un 3 pequeño.'),
    w('Sixteenth notes.', 'Semicolcheias.', 'Semicorcheas.'),
  ];
  return (
    <LessonFrame
      id="trio"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={PARTED.map((tune, i) => ({
              name: names[i],
              tune,
              copy: copies[i],
              spot: [],
              gap: GAP * 1.2,
            }))}
            won={w('Three in the time of two', 'Três no tempo de duas', 'Tres en el tiempo de dos')}
            wonCopy={w('That is a triplet.', 'É uma tercina.', 'Es un tresillo.')}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={say.which}
            first={w('Listen to a rhythm', 'Ouve um ritmo', 'Escucha un ritmo')}
            cards={which(TRIPLETS, runs)}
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
              THREE_GAPS,
              THREE_CELLS,
              [
                w('Two eighth notes', 'Duas colcheias', 'Dos corcheas'),
                w('A triplet', 'Uma tercina', 'Un tresillo'),
                w('Four sixteenth notes', 'Quatro semicolcheias', 'Cuatro semicorcheas'),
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
            tunes={THREE_TAPS}
            drum
            meter
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(MOONLIGHT)}
            label={say.read}
            ask={w('Play triplets by moonlight', 'Toca tercinas ao luar', 'Toca tresillos bajo la luna')}
            copy={sonata}
            lines={MOONLIGHT.map((l) => l.notes.length)}
            signature={1}
            span={MOONLIGHT_SPAN}
            gap={MOON_PACES[0]}
            won={w('Three notes, over and over', 'Três notas, sempre a rodar', 'Tres notas, una y otra vez')}
            wonCopy={sonata}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[{ ...joined(MOONLIGHT), signature: 1, span: MOONLIGHT_SPAN }]}
            paces={MOON_PACES}
            band={moonBass}
            won={w('The moon is out', 'A lua já nasceu', 'Ha salido la luna')}
            wonCopy={sonata}
            meter
          />
        ),
      }}
    />
  );
}
