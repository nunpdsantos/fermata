import { useWords } from '../words';
import { showSong } from './front';
import type { Going } from './useWay';

interface Props {
  /** Back to the screen before; without it, to the list. */
  back?: () => void;
  /** The screens it goes through, and the one that is on. */
  steps: number;
  step: number;
  next: Going;
  /** The screen has been done: the way on is the one thing to press. */
  ready: boolean;
}
/** The way through a song: always one back and one on, and the one on says where it goes. */
export function Way({ back, steps, step, next, ready }: Props) {
  const { w } = useWords();
  return (
    <nav className="ft-foot ft-way" aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
      <button onClick={back ?? (() => showSong('list'))}>
        <span aria-hidden="true">‹</span>{' '}
        {back ? w('Back', 'Voltar', 'Atrás') : w('Songs', 'Canções', 'Canciones')}
      </button>
      {steps > 1 ? (
        <span
          className="ft-dots"
          role="img"
          aria-label={w('Step ', 'Passo ', 'Paso ') + (step + 1) + w(' of ', ' de ', ' de ') + steps}
        >
          {Array.from({ length: steps }, (_, i) => (
            <i key={i} data-on={i < step || undefined} data-here={i === step || undefined} />
          ))}
        </span>
      ) : (
        <span />
      )}
      <button data-ready={ready || undefined} data-skip={!ready || undefined} onClick={next.go}>
        {next.label} <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}
