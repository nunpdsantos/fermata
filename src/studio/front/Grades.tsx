import type { CSSProperties } from 'react';
import { GRADES, READY, STEPS } from '../practice/skills';
import { useWords } from '../words';
import { lessonsIn } from './course';
import { offerChords, showGrade, useCourse, useFront } from './front';

/** The five grades, on home and on every map: the one the learner is in, how much of each has been done, and the way to another. */
export function Grades() {
  const { w } = useWords();
  const { grade, done } = useCourse();
  const steps = useFront((s) => s.steps);
  const word = w('Grade', 'Grau', 'Grado');
  return (
    <div className="ft-grades" role="group" aria-label={w('Grades', 'Graus', 'Grados')}>
      <span aria-hidden="true">{word}</span>
      {GRADES.map((g) => {
        const ready = READY.includes(g);
        const [lessons, own] = [lessonsIn(g), STEPS.filter((s) => s.grade === g)];
        const all = lessons.length + own.length;
        const played = lessons.filter(done).length + own.filter((s) => steps[s.id]).length;
        return (
          <button
            key={g}
            aria-pressed={g === grade}
            aria-label={`${word} ${g}, ${
              ready
                ? played + w(' of ', ' de ', ' de ') + all
                : w('not ready yet', 'ainda por fazer', 'aún por hacer')
            }`}
            disabled={!ready}
            style={{ '--part': ready ? played / all : 0 } as CSSProperties}
            onClick={() => {
              offerChords(false);
              if (g !== grade) showGrade(g);
            }}
          >
            <b>{g}</b>
          </button>
        );
      })}
    </div>
  );
}
