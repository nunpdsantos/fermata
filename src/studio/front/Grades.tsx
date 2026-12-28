import type { CSSProperties } from 'react';
import { GRADES, READY, type Grade } from '../practice/skills';
import { useWords } from '../words';
import { offerChords, showGrade, useCourse } from './front';
import { useGraded } from './useWay';

interface RowProps {
  now: Grade;
  /** How many of a grade have been done, and of how many. */
  count: (g: Grade) => readonly [number, number];
  pick: (g: Grade) => void;
}
/** The five grades in a row: the one that is open filled, how much of each has been done, and the way to another. */
export function GradeRow({ now, count, pick }: RowProps) {
  const { w } = useWords();
  const word = w('Grade', 'Grau', 'Grado');
  return (
    <div className="ft-grades" role="group" aria-label={w('Grades', 'Graus', 'Grados')}>
      <span aria-hidden="true">{word}</span>
      {GRADES.map((g) => {
        const ready = READY.includes(g);
        const [done, all] = count(g);
        return (
          <button
            key={g}
            aria-pressed={g === now}
            aria-label={`${word} ${g}, ${
              ready
                ? done + w(' of ', ' de ', ' de ') + all
                : w('not ready yet', 'ainda por fazer', 'aún por hacer')
            }`}
            disabled={!ready}
            style={{ '--part': ready ? done / all : 0 } as CSSProperties}
            onClick={() => pick(g)}
          >
            <b>{g}</b>
          </button>
        );
      })}
    </div>
  );
}

/** On home and on every map: the grade the learner is in, its lessons and exercises counted. */
export function Grades() {
  const { grade } = useCourse();
  const count = useGraded();
  return (
    <GradeRow
      now={grade}
      count={count}
      pick={(g) => {
        offerChords(false);
        if (g !== grade) showGrade(g);
      }}
    />
  );
}
