import { useState } from 'react';
import type { Voicing } from '../music';
import { useWords } from '../words';
import { countsOf } from './keeping';
import type { Action } from './parts';
import { guidesFor, type Clef, type Sound, type Tune } from './staff';
import { useNames } from './useNames';
import type { useOctave } from './useOctave';

/** What is on the staff now, and what about it may need help. */
interface About {
  notes: readonly Sound[];
  clef?: Clef;
  /** Another clef on the way: the names stand on the instrument only. */
  turns?: Tune['turns'];
  /** Lengths to be kept: the help is how they are counted. */
  rhythm?: Tune<Sound>;
  /** And which notes they are, on the instrument. */
  played?: boolean;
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
export function useHelp(
  octave: ReturnType<typeof useOctave>,
  { notes, clef, turns, rhythm, played }: About,
): Help {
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
  const counting = rhythm && {
    copy: w('Count aloud as you go.', 'Vai contando em voz alta.', 'Ve contando en voz alta.'),
    counts: countsOf(rhythm, w('&', 'e', 'y')),
  };
  if (counting && !played) return { action, ...counting };
  // Across two clefs: middle C, and the F and the G on either side of it.
  const from = turns ? [5, 12, 19] : guidesFor(notes, clef);
  // With a beat to keep, the staff has the counts and the instrument the notes to find one's way from.
  if (counting) return { action, ...counting, board: octave.guides(from.map(octave.at)) };
  const count = w('. Count from there.', '. Conta a partir daí.', '. Cuenta desde ahí.');
  const curls = w('The clef curls round ', 'A clave enrola-se no ', 'La clave se enrosca en el ') + name(7);
  const dots =
    w('', 'O ', 'El ') +
    name(5) +
    w(' is between the two dots', ' está entre os dois pontos', ' está entre los dos puntos');
  const says = () => {
    // Every clef points at one note of its own.
    if (turns?.some((t) => t.clef === 'alto' || t.clef === 'tenor'))
      return (
        name(7) +
        w(': the curl. ', ': a volta. ', ': la curva. ') +
        name(5) +
        w(': between the dots. ', ': entre os pontos. ', ': entre los puntos. ') +
        name(0) +
        w(': where it points.', ': para onde aponta.', ': donde señala.')
      );
    if (turns)
      return (
        name(0) +
        w(
          ' has a short line of its own: above the bass staff, below the treble.',
          ' tem uma linha curta só sua: por cima da pauta de Fá, por baixo da de Sol.',
          ' tiene una línea corta propia: sobre el pentagrama de Fa, bajo el de Sol.',
        )
      );
    if (clef === 'bass') return dots + count;
    if (clef === 'tenor' || clef === 'alto')
      return w('The clef points at ', 'A clave aponta para o ', 'La clave señala el ') + name(0) + count;
    if (clef === 'grand')
      return (
        w('', 'O ', 'El ') +
        name(0) +
        w(
          ' stands between the two staves.',
          ' fica entre as duas pautas.',
          ' está entre los dos pentagramas.',
        )
      );
    return curls + count;
  };
  return {
    action,
    copy: says(),
    guides: turns ? undefined : from.map((n) => ({ n, name: name(n) })),
    board: octave.guides(from.map(octave.at)),
  };
}
