import { useLayoutEffect, useRef } from 'react';
import { useFresh } from '../lesson/fresh';
import { useWords } from '../words';
import { COURSE, lessonsIn, LEVELS } from './course';
import { begin, showNames, useCourse, useFront } from './front';
import './front.css';

/** The map in words: every lesson by its name, for whoever looks for one. A name opens it. */
export default function Names() {
  const { w } = useWords();
  const frame = useFresh<HTMLDivElement>('names');
  const { grade, level: mine, done, next } = useCourse();
  const course = useFront((s) => s.course);
  const here = next === undefined ? undefined : COURSE[next].id;
  // The list opens at the learner's level, with the lesson they are at in sight.
  const row = useRef<HTMLButtonElement>(null);
  const own = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // With all of them played there is no such lesson: at the level itself.
    const level = row.current?.closest('section') ?? own.current;
    // At the first one there is nothing to go past: scrolled to, its name was half under the title.
    if (level?.previousElementSibling) level.scrollIntoView?.();
    row.current?.scrollIntoView?.({ block: 'nearest' });
  }, []);
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="names">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">{w('Lessons', 'Aulas', 'Lecciones')}</p>
              <span className="ft-tally">
                {w('Grade ', 'Grau ', 'Grado ')}
                {grade}
                {' · '}
                {lessonsIn(grade).filter(done).length}
                {w(' of ', ' de ', ' de ')}
                {lessonsIn(grade).length}
                {w(' done', ' feitas', ' hechas')}
              </span>
            </div>
            <h1 className="ft-question" tabIndex={-1}>
              {w('Pick a lesson', 'Escolhe uma aula', 'Elige una lección')}
            </h1>
          </section>
          <div className="ft-names">
            {LEVELS.map(({ name, lessons, grade }, l) => (
              <section key={l} ref={l === mine ? own : undefined}>
                <h2>
                  {w(...name)}
                  <span>
                    {w('Grade ', 'Grau ', 'Grado ')}
                    {grade}
                  </span>
                </h2>
                <ul className="ft-levels">
                  {lessons.map((x) => (
                    <li key={x.id}>
                      <button
                        className="ft-level"
                        ref={x.id === here ? row : undefined}
                        data-here={x.id === here || undefined}
                        aria-label={
                          w(...x.name) +
                          (done(x) ? w(', done', ', feita', ', hecha') : '') +
                          (x.id === here ? w(', you are here', ', estás aqui', ', estás aquí') : '')
                        }
                        onClick={() => begin(x)}
                      >
                        <i data-done={done(x) || undefined} aria-hidden="true" />
                        <span>
                          {w(...x.name)}
                          {x.id === here && <small>{w('You are here', 'Estás aqui', 'Estás aquí')}</small>}
                        </span>
                        <span aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showNames(false)}>
          <span aria-hidden="true">‹</span>{' '}
          {course ? w('Map', 'Mapa', 'Mapa') : w('Home', 'Início', 'Inicio')}
        </button>
      </nav>
    </div>
  );
}
