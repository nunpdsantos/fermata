import { LESSONS } from '../lesson/place';
import { READY, REVIEWS } from '../practice/skills';
import { openExplore } from '../session';
import { useWords } from '../words';
import { COURSE, lessonsIn, levelAfter, LEVELS } from './course';
import {
  begin,
  openPractice,
  showGrade,
  showLevel,
  toTitle,
  useCourse,
  useFront,
  useSteps,
} from './front';
import { Grades } from './Grades';
import { ODE } from './ode';

/**
 * On the map, the lesson the button opens: the next one, or `picked`, the one
 * touched there; all of a level played, the next level, and all of the grade,
 * its review and the grade after.
 */
export function Here({ picked }: { picked: number | null }) {
  const { w } = useWords();
  const steps = useSteps();
  const note = useFront((s) => s.note);
  const { level, grade, places, done, part, next } = useCourse();
  const at = picked ?? next;
  const lesson = at === undefined ? undefined : COURSE[at];
  /** The screen it opens at, as its own row of dots counts them; of the first tune the notes played, as it says too. */
  const [begun, whole] = !lesson
    ? [0, 0]
    : lesson.open === 'tune'
      ? [note, ODE.length]
      : [places[lesson.open].step, LESSONS[lesson.open].length];
  /** Played, but for some screens that were gone past. */
  const some = lesson ? part(lesson) : 0;
  const further = levelAfter(level, done);
  const review = REVIEWS.find((x) => x.grade === grade && !steps[x.id]);
  /** The grade after this one. */
  const up = READY.find((g) => g > grade);
  const start = () => {
    if (lesson) return begin(lesson);
    if (further !== undefined) showLevel(further);
    else if (review) return openPractice(review.id);
    else if (up) showGrade(up, true);
    else return openExplore('along');
    toTitle();
  };
  return (
    <section className="ft-controls">
      <Grades />
      <div className="ft-context">
        <p className="ft-overline">
          {!lesson
            ? w(...LEVELS[level].name)
            : some
              ? w('Almost all played', 'Quase toda tocada', 'Casi toda tocada')
              : done(lesson)
                ? w('Played', 'Já tocada', 'Ya tocada')
                : at === next
                  ? w('You are here', 'Estás aqui', 'Estás aquí')
                  : begun
                    ? w('Half-way', 'A meio', 'A medias')
                    : at! < (next ?? COURSE.length)
                      ? w('Not played yet', 'Ainda por tocar', 'Aún sin tocar')
                      : w('Later', 'Mais à frente', 'Más adelante')}
        </p>
        <span className="ft-tally">
          {lessonsIn(grade).filter(done).length}
          {w(' of ', ' de ', ' de ')}
          {lessonsIn(grade).length}
          {w(' done', ' feitas', ' hechas')}
        </span>
      </div>
      <h1 className="ft-question" tabIndex={-1} data-verdict={lesson ? undefined : 'right'}>
        {!lesson && <i aria-hidden="true">✓</i>}
        {lesson
          ? w(...lesson.name)
          : further !== undefined
            ? w('You did all six', 'Fizeste as seis', 'Has hecho las seis')
            : w('You played them all', 'Tocaste-as todas', '¡Las has tocado todas!')}
      </h1>
      <button className="ft-go" data-call={!lesson || !done(lesson) || !!some || undefined} onClick={start}>
        {!lesson
          ? further !== undefined
            ? w('Next: ', 'A seguir: ', 'Siguiente: ') + w(...LEVELS[further].name)
            : review
              ? w('Start the review', 'Fazer a revisão', 'Hacer el repaso')
              : up
                ? w('Go on to grade ', 'Seguir para o grau ', 'Pasar al grado ') + up
                : w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
          : some
            ? // Of screens played, in words: "3 / 4" on this button is the screen it opens at.
              w('Finish it', 'Acabar', 'Terminarla') +
              ` · ${some}${w(' of ', ' de ', ' de ')}${whole}` +
              w(' played', ' tocados', ' tocados')
            : done(lesson)
              ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
              : begun
                ? w('Carry on', 'Continuar', 'Continuar') +
                  ` · ${lesson.open === 'tune' ? begun : begun + 1} / ${whole}`
                : w('Start', 'Começar', 'Empezar')}
      </button>
    </section>
  );
}
