import type { NaturalNote } from '../../core/types/music';
import { useAppStore } from '../../state/store';
import { useWords } from '../words';
import type { Step } from './skills';

/** What a step is called, its notes by letter or as Dó Ré Mi. */
export function useStepName() {
  const { w, noteName } = useWords();
  const guitar = useAppStore((s) => s.instrument === 'guitar');
  return ({ name, guitar: other }: Step) =>
    w(...((guitar && other) || name)).replace(/\{(\w)\}/g, (_, natural) =>
      noteName({ natural: natural as NaturalNote, accidental: '' }),
    );
}
