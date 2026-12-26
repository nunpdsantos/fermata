import { useWords } from '../words';
import type { Sign } from './glyphs';

/** Where a note stands, for whoever hears the screen. */
export function usePlaces() {
  const { w } = useWords();
  /** Beyond the five lines: on a short line of its own, or just past one, counted away from the staff. */
  const beyond = (step: number, above: boolean) => {
    const out = above ? step - 10 : 2 - step;
    return (
      (step % 2 === 0
        ? w('on ledger line ', 'na linha suplementar ', 'en la línea adicional ')
        : w(
            'just past ledger line ',
            'logo a seguir à linha suplementar ',
            'justo después de la línea adicional ',
          )) +
      Math.floor(out / 2) +
      (above
        ? w(' above the staff', ' acima da pauta', ' encima del pentagrama')
        : w(' below the staff', ' abaixo da pauta', ' debajo del pentagrama'))
    );
  };
  const where = (step: number) => {
    if (step < 0) return beyond(step, false);
    if (step > 11) return beyond(step, true);
    if (step === 11)
      return w(
        'in the space just above the staff',
        'no espaço logo acima da pauta',
        'en el espacio justo encima del pentagrama',
      );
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
  /** `at`: staff spaces above the bottom line; `staff`: which of two it is on. */
  return (at: number, sign?: Sign, staff?: 'upper' | 'lower') => {
    const before = !sign
      ? ''
      : (sign === '♯'
          ? w('sharp', 'sustenido', 'sostenido')
          : sign === '♭'
            ? w('flat', 'bemol', 'bemol')
            : w('natural', 'bequadro', 'becuadro')) + ' ';
    const which =
      staff &&
      (staff === 'upper'
        ? w(', upper staff', ', pauta de cima', ', pentagrama de arriba')
        : w(', lower staff', ', pauta de baixo', ', pentagrama de abajo'));
    return before + where(at * 2 + 2) + (which ?? '');
  };
}
