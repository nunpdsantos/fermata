import { useState } from 'react';
import { useWords } from '../words';
import { gradeOf, type SongId } from './course';
import { concertDue, openHome } from './front';

/**
 * A song played while its grade waits for the piece it ends with: what is said
 * once its notes are there and once it was played with the beat, and the way
 * home after that. Nothing, for any other. Decided as it opens: played, the
 * grade waits no more.
 */
export function useConcert(id: SongId) {
  const { w } = useWords();
  const [due] = useState(() => concertDue(gradeOf(id)));
  if (!due) return undefined;
  return {
    /** The notes are there. */
    soon: w(
      'With the beat, it is your concert.',
      'Com a pulsação, é o teu concerto.',
      'Con el pulso, es tu concierto.',
    ),
    won: w('That was your concert!', 'Foi o teu concerto!', '¡Ese ha sido tu concierto!'),
    next: { label: w('Home', 'Início', 'Inicio'), go: openHome },
  };
}
