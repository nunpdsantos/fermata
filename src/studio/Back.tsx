import type { ReactNode } from 'react';
import type { ViewMode } from '../state/storeTypes';
import { leaveView } from './ways';
import { useWords } from './words';

/** The way back, first on every page of Explore: one word, one place. */
export function Back({ onClick, to }: { onClick: () => void; to?: ReactNode }) {
  const { w } = useWords();
  return (
    <button className="ft-link ft-back" onClick={onClick}>
      <span aria-hidden="true">‹</span> <b>{to ?? w('Back', 'Voltar', 'Atrás')}</b>
    </button>
  );
}
/** Over the theory lessons and the Quiz, which are views of their own. */
export function BackBar({ from }: { from?: ViewMode | null }) {
  const { w } = useWords();
  // In a theory lesson, whose own arrow leads up the library: where this one goes is said.
  const to =
    from === 'drill'
      ? w('Back to the Quiz', 'Voltar ao Quiz', 'Volver al Quiz')
      : from === 'explore'
        ? w('Back to where you were', 'Voltar onde estavas', 'Volver donde estabas')
        : undefined;
  return (
    <div className="ft-backbar">
      <Back onClick={leaveView} to={to} />
    </div>
  );
}
/** The same, on a line that is there already: a question on a phone needs every row (DrillView). */
export const BackHere = () => <Back onClick={leaveView} />;
