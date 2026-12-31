import type { ReactNode } from 'react';
import { useWords } from '../words';
import { moved } from './chords';
import type { OwnSong } from './accompany';
import type { StepProps } from './parts';
import { InTime, ReadLine } from './reading';
import { beside } from './sounds';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';

interface Props extends StepProps {
  song: OwnSong;
  ask?: string;
  /** Said after the names of the chords. */
  after?: string;
  won: string;
  wonCopy?: ReactNode;
}
/** Each chord of a song once, note by note, with its fingers. */
export function InHand({ song, ask, after = '', ...props }: Props) {
  const { w } = useWords();
  const { name, piano } = useChords(props.player);
  const { tune, under, on } = song.once[piano ? 'piano' : 'guitar'];
  return (
    <ReadLine
      {...props}
      {...tune}
      label={w('In your hand', 'Na tua mão', 'En tu mano')}
      ask={ask ?? w('The chords, note by note', 'Os acordes, nota a nota', 'Los acordes, nota a nota')}
      copy={song.chords.map(name).join(' · ') + after}
      fingers={{ under, on }}
      guided
      known
      meter
      end
    />
  );
}
/** All of them with the beat, while the song goes on above. */
export function UnderSong({ song, ...props }: Omit<Props, 'after'> & { copy?: string }) {
  const { octave, home, piano } = useChords(props.player);
  const say = usePhrases();
  const { tune, under, on } = song.whole[piano ? 'piano' : 'guitar'];
  const above = song.line.tune!;
  return (
    <InTime
      {...props}
      label={say.time.label}
      tunes={[tune]}
      fingers={{ under, on }}
      band={(gap, lead) => beside(moved(above, home), octave.low + 12, gap, lead - (above.up ?? 0), 0.6)}
      meter
      end
    />
  );
}
