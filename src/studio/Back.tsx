import { leaveView } from './ways';
import { useWords } from './words';

/** The way back, first on every page of Explore: one word, one place. */
export function Back({ onClick }: { onClick: () => void }) {
  const { w } = useWords();
  return (
    <button className="ft-link ft-back" onClick={onClick}>
      <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
    </button>
  );
}
/** Over the theory lessons and the Quiz, which are views of their own. */
export const BackBar = () => (
  <div className="ft-backbar">
    <Back onClick={leaveView} />
  </div>
);
