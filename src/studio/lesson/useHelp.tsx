import { useState } from 'react';
import type { Voicing } from '../music';
import { useWords } from '../words';
import { countsOf } from './keeping';
import type { Action } from './parts';
import { guidesFor, type Sound, type Tune } from './staff';
import { useNames } from './useNames';
import type { useOctave } from './useOctave';

/** What is on the staff now, and what about it may need help. */
interface About {
  notes: readonly Sound[];
  bass?: boolean;
  /** Only the lengths matter: the help is how they are counted. */
  rhythm?: Tune<Sound>;
}
export interface Help {
  /** What the clef says, or how to count, in one sentence. */
  copy?: string;
  /** For the staff: notes to count from, or a count under every note. */
  guides?: readonly { n: number; name: string }[];
  counts?: readonly string[];
  /** The same notes on the instrument. */
  board?: Voicing;
  /** The button, beside "Listen". */
  action: Action;
}

/**
 * "Help", for whoever asks and as long as they want it: the two guide notes of
 * the course on the staff and on the instrument, or how a rhythm is counted.
 * The page stays as it was for everybody else.
 */
export function useHelp(octave: ReturnType<typeof useOctave>, { notes, bass, rhythm }: About): Help {
  const { w } = useWords();
  const name = useNames();
  const [on, set] = useState(false);
  const action: Action = {
    id: 'help',
    label: w('Help', 'Ajuda', 'Ayuda'),
    on,
    sign: <b aria-hidden="true">?</b>,
    run: () => set(!on),
  };
  if (!on) return { action };
  if (rhythm)
    return {
      action,
      copy: w('Count aloud as you go.', 'Vai contando em voz alta.', 'Ve contando en voz alta.'),
      counts: countsOf(rhythm, w('&', 'e', 'y')),
    };
  const from = guidesFor(notes, bass);
  return {
    action,
    copy: bass
      ? w('', 'O ', 'El ') +
        name(5) +
        w(
          ' is between the two dots. Count from there.',
          ' está entre os dois pontos. Conta a partir daí.',
          ' está entre los dos puntos. Cuenta desde ahí.',
        )
      : w('The clef curls round ', 'A clave enrola-se no ', 'La clave se enrosca en el ') +
        name(7) +
        w('. Count from there.', '. Conta a partir daí.', '. Cuenta desde ahí.'),
    guides: from.map((n) => ({ n, name: name(n) })),
    board: octave.show(from.map(octave.at)),
  };
}
