import { useFresh } from '../lesson/fresh';
import { Rhythm } from '../lesson/Rhythm';
import { coreIn, nextIn, SKILLS, stepsIn, type Step } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { launchLesson } from '../actions';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { useWords } from '../words';
import { openPractice, showSkill, useCourse, useFilled, useFront } from './front';
import { Grades } from './Grades';
import './front.css';

/** The steps of a skill in the learner's grade: the next one on the button, and any of them by its name. */
export default function Skill() {
  const { w } = useWords();
  const player = usePlayer();
  const stepName = useStepName();
  const frame = useFresh<HTMLDivElement>('skill');
  const id = useFront((s) => s.skill);
  const steps = useFront((s) => s.steps);
  const filled = useFilled();
  const skill = SKILLS.find((s) => s.id === id) ?? SKILLS[0];
  const { grade, practice } = useCourse();
  const own = stepsIn(skill, grade);
  const next = own.find((s) => s.id === practice?.id) ?? nextIn(own, steps);
  // Once through, the one practised least comes round again.
  const times = (s: Step) => steps[s.id] ?? 0;
  const core = coreIn(skill, grade);
  const at = next ?? core.reduce((a, b) => (times(b) < times(a) ? b : a));
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="skill">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <Grades />
            <div className="ft-context">
              <p className="ft-overline">{w(...skill.name)}</p>
              <span className="ft-tally">
                {core.filter(times).length} / {core.length}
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
                    (s.extra ? ', extra' : '') +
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
                  <span>
                    {stepName(s)}
                    {s.extra && <small>Extra</small>}
                  </span>
                  {s.sign && (
                    <Rhythm
                      tune={{ notes: s.sign.map((b) => (b < 0 ? null : 4)), beats: s.sign.map(Math.abs) }}
                    />
                  )}
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            ))}
            {skill.id === 'ear' && grade === 5 && (
              // The same thing asked of every kind there is, in the theory lessons.
              <li>
                <button className="ft-level" onClick={() => launchLesson('l9u31m5')}>
                  <b aria-hidden="true">♪</b>
                  <span>
                    {w('All the 7th chords', 'Todos os acordes de 7.ª', 'Todos los acordes de 7.ª')}
                    <small>
                      {w('Extra: a theory lesson', 'Extra: aula de teoria', 'Extra: lección de teoría')}
                    </small>
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showSkill(null)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
