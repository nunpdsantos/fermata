import { useState } from 'react';
import type { Action } from '../lesson/parts';
import { useWords } from '../words';
import type { SongId } from './course';
import { useEarned } from './useWay';

/**
 * Whether a song shows the next note on the instrument. Until its lesson is
 * done it does, since it cannot be read yet; whoever plays it can switch it
 * on or off, for as long as the song is open.
 */
export function useShown(id: SongId) {
  const { w } = useWords();
  const earned = useEarned()(id);
  const [chosen, choose] = useState<boolean | null>(null);
  const guided = chosen ?? !earned;
  const show: Action = {
    id: 'show',
    label: w('Show me', 'Mostra-me', 'Muéstrame'),
    on: guided,
    sign: <b aria-hidden="true">●</b>,
    run: () => choose(!guided),
  };
  return { guided, show };
}
