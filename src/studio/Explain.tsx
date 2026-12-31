import { Sheet } from '../components/ui/Sheet';
import type { Explained } from './explained';
import { setStudio } from './session';
import { useWords } from './words';

const close = () => setStudio({ panel: null });

/**
 * "Explain this": what is on the instrument, in plain words, over the page it
 * is about, which stays as it was. The way back is the big button.
 */
export function Explain({
  name,
  text: { now, ever },
  hear,
  onCompare,
  onTry,
  lessons,
}: {
  name: string;
  text: Explained;
  hear?: () => void;
  /** A chord with the one a single note away. */
  onCompare?: () => void;
  /** To the question about it. */
  onTry?: () => void;
  lessons?: boolean;
}) {
  const { w } = useWords();
  return (
    <Sheet
      open
      onClose={close}
      title={name}
      closeLabel={w('Close', 'Fechar', 'Cerrar')}
      testId="studio-explain"
      actions={
        <button className="ft-understood" onClick={close}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      }
    >
      <div className="ft-sheet ft-explain">
        {now.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {hear && (
          <button className="ft-list" onClick={hear}>
            <span>▶ {w('Hear it', 'Ouvir', 'Oír')}</span>
          </button>
        )}
        {!!now.length && <h3>{w('In general', 'Em geral', 'En general')}</h3>}
        {ever.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {onCompare && (
          <button className="ft-list" onClick={onCompare}>
            {w('Compare major and minor', 'Comparar maior e menor', 'Comparar mayor y menor')} <b>→</b>
          </button>
        )}
        {onTry && (
          <button className="ft-list" onClick={onTry}>
            {w('Try a question about it', 'Experimentar uma pergunta', 'Probar una pregunta')} <b>→</b>
          </button>
        )}
        {lessons && (
          <button className="ft-list" onClick={() => setStudio({ panel: 'course' })}>
            {w('Lessons about it', 'Aulas sobre isto', 'Lecciones sobre esto')} <b>→</b>
          </button>
        )}
      </div>
    </Sheet>
  );
}
