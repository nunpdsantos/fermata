import { useWords } from '../words';
import { sizeOf, THIRD } from './staff';

/**
 * What a staff says to whoever does not see it: the figures by their names, as
 * they are written, for a half note is one beat in 2/2 and two in 4/4; and the
 * key signature by how many signs it has.
 */
export function useStaffWords() {
  const { w } = useWords();
  const names: Record<number, string> = {
    4: w('whole note', 'semibreve', 'redonda'),
    2: w('half note', 'mínima', 'blanca'),
    1: w('quarter note', 'semínima', 'negra'),
    0.5: w('eighth note', 'colcheia', 'corchea'),
    0.25: w('sixteenth note', 'semicolcheia', 'semicorchea'),
    [THIRD]: w('triplet eighth note', 'colcheia de tercina', 'corchea de tresillo'),
  };
  /** The name of what lasts so many quarter notes; with a dot it lasts half as long again. */
  const figure = (beats: number) => {
    const plain = names[beats];
    if (plain) return plain;
    const dotted = names[beats / 1.5];
    if (dotted) return w('dotted ' + dotted, dotted + ' com ponto', dotted + ' con puntillo');
    return sizeOf(beats) + ' × ' + names[1];
  };
  const signature = (count = 0) => {
    const many = Math.abs(count) > 1;
    const sign =
      count < 0
        ? w(many ? 'flats' : 'flat', many ? 'bemóis' : 'bemol', many ? 'bemoles' : 'bemol')
        : w(many ? 'sharps' : 'sharp', many ? 'sustenidos' : 'sustenido', many ? 'sostenidos' : 'sostenido');
    return count
      ? w('key signature: ', 'armação de clave: ', 'armadura: ') + Math.abs(count) + ' ' + sign
      : '';
  };
  return { figure, signature };
}
