import type { CSSProperties } from 'react';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { nextIn, SKILLS, stepsIn } from '../practice/skills';
import { useWords } from '../words';
import { showDrills, showSkill, useCourse, useFilled, useFront } from './front';
import { Grades } from './Grades';
import './front.css';

/**
 * The exercises of a grade: a line of music for each skill, a note for each of
 * its steps, filled once it has been done. A line opens its own steps.
 */
export default function Exercises() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('drills');
  const { grade, practice } = useCourse();
  const steps = useFront((s) => s.steps);
  const filled = useFilled();
  const all = SKILLS.map((skill) => ({ skill, own: stepsIn(skill, grade) })).filter(({ own }) => own.length);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="drills">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <Grades />
            <div className="ft-context">
              <p className="ft-overline">{w('Exercises', 'Exercícios', 'Ejercicios')}</p>
              <span className="ft-tally">
                {all.reduce((n, { own }) => n + own.filter((x) => steps[x.id]).length, 0)}
                {w(' of ', ' de ', ' de ')}
                {all.reduce((n, { own }) => n + own.length, 0)}
                {w(' done', ' feitos', ' hechos')}
              </span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {w('What do you want to train?', 'O que queres treinar?', '¿Qué quieres entrenar?')}
            </h1>
          </section>
          <div className="ft-map" style={{ '--lines': all.length } as CSSProperties}>
            {all.map(({ skill, own }) => {
              const done = own.filter((x) => steps[x.id]).length;
              const next = own.find((x) => x.id === practice?.id) ?? nextIn(own, steps);
              return (
                <button
                  key={skill.id}
                  className="ft-line"
                  onClick={() => showSkill(skill.id)}
                  aria-label={`${w(...skill.name)}, ${done}${w(' of ', ' de ', ' de ')}${own.length}`}
                >
                  <span className="ft-line-name">
                    {w(...skill.name)}
                    <span>
                      {done === own.length ? <i>✓</i> : `${done} / ${own.length}`} <i>›</i>
                    </span>
                  </span>
                  <span className="ft-climb" style={{ '--notes': own.length } as CSSProperties}>
                    {own.map(({ id }, i) => (
                      <span
                        key={id}
                        style={{ '--up': i } as CSSProperties}
                        data-done={!!steps[id] || undefined}
                        data-next={id === next?.id || undefined}
                        data-filled={id === filled || undefined}
                      >
                        <i />
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showDrills(false)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
