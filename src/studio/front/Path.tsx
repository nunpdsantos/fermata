import { useEffect, useState, type CSSProperties } from 'react';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { tone } from '../music';
import { useWords } from '../words';
import { REVIEWS } from '../practice/skills';
import { CLIMB, COURSE, LEVELS } from './course';
import { openPractice, showCourse, showNames, useCourse, useFront } from './front';
import { Here } from './Here';
import './front.css';

/**
 * The lessons of a grade, one tap from home: its levels as lines of music with
 * a note for each lesson, filled once it has been played. A note touched
 * says its lesson's name, and the button opens it. Under them, the review.
 */
export default function Path() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('path');
  const { grade, done, next } = useCourse();
  const levels = LEVELS.map((level, l) => ({ ...level, l })).filter((x) => x.grade === grade);
  const [touched, pick] = useState<number | null>(null);
  /** One touched in another grade is not here. */
  const picked = touched !== null && LEVELS[COURSE[touched].level].grade === grade ? touched : null;
  const filled = useFront((s) => s.filled);
  const steps = useFront((s) => s.steps);
  const review = REVIEWS.find((x) => x.grade === grade)!;
  useEffect(() => () => useFront.setState({ filled: null }), []);
  const at = picked ?? next;
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="path">
      <div className="ft-scroll">
        <div className="ft-page">
          <Here picked={picked} tally />
          <div className="ft-map" style={{ '--lines': levels.length } as CSSProperties}>
            {levels.map(({ name, lessons, l }, i) => {
              const played = lessons.filter(done).length;
              return (
                <section key={l} data-now={(at !== undefined && COURSE[at].level === l) || undefined}>
                  <h2>
                    <b>{i + 1}</b> {w(...name)}
                    <span data-all={played === lessons.length || undefined}>
                      {played === lessons.length ? (
                        <i role="img" aria-label={w('done', 'feito', 'hecho')}>
                          ✓
                        </i>
                      ) : (
                        `${played} / ${lessons.length}`
                      )}
                    </span>
                  </h2>
                  <div
                    className="ft-climb"
                    style={{ '--notes': lessons.length } as CSSProperties}
                    role="group"
                    aria-label={w(...name)}
                  >
                    {lessons.map((x, i) => {
                      const n = COURSE.findIndex((c) => c.id === x.id);
                      return (
                        <button
                          key={x.id}
                          style={{ '--up': i } as CSSProperties}
                          aria-label={
                            w(...x.name) + (done(x) ? w(', played', ', já tocada', ', ya tocada') : '')
                          }
                          aria-pressed={n === at}
                          data-here={n === at || undefined}
                          data-done={done(x) || undefined}
                          data-next={n === next || undefined}
                          data-filled={x.open === filled || undefined}
                          onClick={() => {
                            pick(n);
                            player.note(tone((player.piano ? 60 : 48) + CLIMB[i]));
                          }}
                        >
                          <i />
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
            <button
              className="ft-review"
              data-done={!!steps[review.id] || undefined}
              data-filled={review.id === filled || undefined}
              onClick={() => openPractice(review.id)}
            >
              <i aria-hidden="true" />
              {w(...review.name)}
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={() => showCourse(false)}>
          <span aria-hidden="true">‹</span> {w('Home', 'Início', 'Inicio')}
        </button>
        <button
          className="ft-tonames"
          aria-label={w('List of lessons', 'Lista de aulas', 'Lista de lecciones')}
          onClick={() => showNames(true)}
        >
          <i aria-hidden="true" />
          {w('List', 'Lista', 'Lista')}
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
