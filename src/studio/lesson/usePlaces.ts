import { useWords } from '../words';
import type { Sign } from './glyphs';
import { stepOf } from './staff';

/** Where a note stands, for whoever hears the screen. */
export function usePlaces() {
  const { w } = useWords();
  const where = (step: number) => {
    if (!step)
      return w(
        'on a ledger line below the staff',
        'na linha suplementar abaixo da pauta',
        'en la línea adicional debajo del pentagrama',
      );
    if (step === 1)
      return w(
        'in the space just below the staff',
        'no espaço logo abaixo da pauta',
        'en el espacio justo debajo del pentagrama',
      );
    return step % 2 === 0
      ? w('on line ', 'na linha ', 'en la línea ') + step / 2
      : w('in space ', 'no espaço ', 'en el espacio ') + (step - 1) / 2;
  };
  return (n: number, flat?: boolean, sign?: Sign) => {
    const step = stepOf(n, flat);
    const before = !sign
      ? ''
      : (sign === '♯'
          ? w('sharp', 'sustenido', 'sostenido')
          : sign === '♭'
            ? w('flat', 'bemol', 'bemol')
            : w('natural', 'bequadro', 'becuadro')) + ' ';
    return before + where(step);
  };
}
