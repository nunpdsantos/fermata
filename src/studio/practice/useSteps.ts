import type { NaturalNote } from '../../core/types/music';
import { useWords } from '../words';
import type { Step } from './skills';

/** What a step is called, its notes by letter or as Dó Ré Mi. */
export function useStepName() {
  const { w, noteName } = useWords();
  return ({ name }: Step) =>
    w(...name).replace(/\{(\w)\}/g, (_, natural) =>
      noteName({ natural: natural as NaturalNote, accidental: '' }),
    );
}
