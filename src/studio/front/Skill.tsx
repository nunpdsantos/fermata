import { useEffect } from 'react';
import { useFresh } from '../lesson/fresh';
import { Rhythm } from '../lesson/Rhythm';
import { nextIn, SKILLS, stepsIn, type Step } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { useWords } from '../words';
import { openPractice, showSkill, useCourse, useFront } from './front';
import { Grades } from './Grades';
import './front.css';

/** The steps of a skill in the learner's grade: the next one on the button, and any of them by its name. */
export default function Skill() {
  const { w } = useWords();
  const stepName = useStepName();
  const frame = useFresh<HTMLDivElement>('skill');
  const id = useFront((s) => s.skill);
  const steps = useFront((s) => s.steps);
  const filled = useFront((s) => s.filled);
  useEffect(() => () => useFront.setState({ filled: null }), []);
  const skill = SKILLS.find((s) => s.id === id) ?? SKILLS[0];
  const { grade, practice } = useCourse();
  const own = stepsIn(skill, grade);
  const next = own.find((s) => s.id === practice?.id) ?? nextIn(own, steps);
  // Once through, the one practised least comes round again.
  const times = (s: Step) => steps[s.id] ?? 0;
  const at = next ?? own.reduce((a, b) => (times(b) < times(a) ? b : a));
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="skill">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <Grades />
            <div className="ft-context">
              <p className="ft-overline">{w(...skill.name)}</p>
              <span className="ft-tally">
                {own.filter(times).length} / {own.length}
              </span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {stepName(at)}
            </h1>
            <button className="ft-go" data-call onClick={() => openPractice(at.id)}>
              {next
                ? w('Start', 'Começar', 'Empezar')
                : w('Practise again', 'Praticar outra vez', 'Practicar otra vez')}
            </button>
          </section>
          <ul className="ft-levels ft-steps">
            {own.map((s) => (
              <li key={s.id}>
                <button
                  className="ft-level"
                  data-here={s === at || undefined}
                  aria-label={
                    stepName(s) +
                    (times(s) ? w(', done', ', feito', ', hecho') : '') +
                    (s === at ? w(', you are here', ', estás aqui', ', estás aquí') : '')
                  }
                  onClick={() => openPractice(s.id)}
                >
                  <i
                    data-done={!!times(s) || undefined}
                    data-filled={s.id === filled || undefined}
                    aria-hidden="true"
                  />
                  <span>{stepName(s)}</span>
                  {s.sign && (
                    <Rhythm
                      tune={{ notes: s.sign.map((b) => (b < 0 ? null : 4)), beats: s.sign.map(Math.abs) }}
                    />
                  )}
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showSkill(null)}>
          <span aria-hidden="true">‹</span> {w('Home', 'Início', 'Inicio')}
        </button>
      </nav>
    </div>
  );
}
