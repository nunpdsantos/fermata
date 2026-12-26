import { mod } from '../music';
import { useWords } from '../words';
import { spell } from './spelling';

/** Down the flat side the black keys are named after the note above. */
const FLATS = [1, 3, 6, 8, 10];
/** The home note of a major key, and of the minor one with the same signs, as half steps from C. */
export const majorOf = (signature: number) => mod(signature * 7);
export const minorOf = (signature: number) => mod(signature * 7 - 3);
/** What a key's home note is called: the flat keys by flats, the sharp ones by sharps. */
export function useKeyNames() {
  const { noteName } = useWords();
  const say = (n: number, signature: number) => noteName(spell(n, signature < 0 ? FLATS : undefined));
  return {
    major: (signature: number) => say(majorOf(signature), signature),
    minor: (signature: number) => say(minorOf(signature), signature),
  };
}
/** "2♯", "1♭". */
export const signsOf = (signature: number) =>
  signature ? Math.abs(signature) + (signature < 0 ? '♭' : '♯') : '0';
