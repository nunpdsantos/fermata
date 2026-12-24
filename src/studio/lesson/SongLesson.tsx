import { useWords } from '../words';
import { band, MARCH, moved, SAINTS, SONG } from './chords';
import { PadLine } from './PadLine';
import { PadTime } from './PadTime';
import { LessonFrame } from './parts';
import { InTime, ReadLine } from './reading';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const TITLE = 'When the Saints Go Marching In';
/** "A whole song": its chords, slowly and in time; its tune, read and then with a band. */
export default function SongLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { home, signature } = useChords(player);
  const tune = { ...moved(SONG, home), signature };
  const chords = { line: MARCH, pads: [1, 4, 5] } as const;
  return (
    <LessonFrame
      id="song"
      player={player}
      screens={{
        slow: (props) => (
          <PadLine
            {...props}
            {...chords}
            label={w('Its chords', 'Os acordes', 'Los acordes')}
            copy={w('The tune waits for you.', 'A melodia espera por ti.', 'La melodía te espera.')}
            won={w('Those are its chords', 'São estes os acordes', 'Esos son sus acordes')}
            wonCopy={TITLE}
          />
        ),
        chords: (props) => (
          <PadTime
            {...props}
            {...chords}
            label={say.time.label}
            ask={w('Now play them in time', 'Agora toca-os a tempo', 'Ahora tócalos a tiempo')}
            copy={say.four}
            won={w('You played the song', 'Tocaste a canção', 'Has tocado la canción')}
            wonCopy={TITLE}
          />
        ),
        line: (props) => (
          <ReadLine
            {...props}
            label={w('Its tune', 'A melodia', 'La melodía')}
            ask={w('Now play the tune', 'Agora toca a melodia', 'Ahora toca la melodía')}
            copy={w('Pass over the rests.', 'Salta as pausas.', 'Salta los silencios.')}
            {...tune}
            lines={SAINTS.map((l) => l.notes.length)}
            won={w('That is the tune', 'É esta a melodia', 'Esa es la melodía')}
            meter
            end
          />
        ),
        band: (props) => (
          <InTime
            {...props}
            label={w('With a band', 'Com uma banda', 'Con una banda')}
            ask={w('Play it with the band', 'Toca com a banda', 'Toca con la banda')}
            copy={say.four}
            tunes={[tune]}
            band={(gap, lead) => band(MARCH, home, gap, lead)}
            won={w('You can play a song', 'Já tocas uma canção', 'Ya tocas una canción')}
            wonCopy={<cite>{TITLE}</cite>}
            meter
            end
          />
        ),
      }}
    />
  );
}
