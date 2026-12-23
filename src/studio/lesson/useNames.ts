import { useWords } from '../words';
import { spell } from './spelling';

/** What notes are called, in half steps from the lesson's C: "F♯", or "Fá♯". `flats`: the black keys named after the note above. */
export function useNames(flats?: readonly number[]) {
  const { noteName } = useWords();
  return (n: number) => noteName(spell(n, flats));
}
