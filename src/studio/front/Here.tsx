import { LESSONS } from '../lesson/place';
import { PRACTICES, READY, REVIEWS, skillOf } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { useWords } from '../words';
import { COURSE, FOR_PLAYERS, lessonsIn, levelAfter, LEVELS } from './course';
import {
  begin,
  openPractice,
  play,
  showGrade,
  showLevel,
  toTitle,
  useCourse,
  useForPlayers,
  useFront,
} from './front';
import { Grades } from './Grades';
import { ODE } from './ode';

/**
 * Where the learner is, with one button to go on from. Home: the next lesson,
 * or the exercises that go with the one just finished; after a level the next
 * one, and at the end of the grade what is left of it, its review and the grade
 * after. The map: the next lesson, or `picked`, the one touched there; all of
 * them played, the review.
 */
export function Here({ picked, tally }: { picked?: number | null; tally?: boolean }) {
  const { w } = useWords();
  const stepName = useStepName();
  const steps = useFront((s) => s.steps);
  const left = useFront((s) => s.left);
  const note = useFront((s) => s.note);
  const { level, grade, places, done, part, next, practice } = useCourse();
  const asked = useForPlayers();
  const home = picked === undefined;
  const players = home && asked;
  const step = home && !players ? practice : undefined;
  const at = picked ?? next;
  const lesson = players ? FOR_PLAYERS : step || at === undefined ? undefined : COURSE[at];
  const [begun, whole] = !lesson
    ? [0, 0]
    : lesson.open === 'tune'
      ? [note, ODE.length]
      : [places[lesson.open].step, LESSONS[lesson.open].length];
  /** Played, but for some screens that were gone past. */
  const some = lesson && !players ? part(lesson) : 0;
  const further = levelAfter(level, done);
  /** On the map, once all of its lessons have been played. */
  const review = home ? undefined : REVIEWS.find((x) => x.grade === grade && !steps[x.id]);
  /** The grade after this one. */
  const up = READY.find((g) => g > grade);
  const start = () => {
    if (step) return openPractice(step.id);
    if (lesson) return begin(lesson);
    if (further !== undefined) showLevel(further);
    else if (review) return openPractice(review.id);
    else if (up) showGrade(up, true);
    else return play('along');
    toTitle();
  };
  const of = LEVELS[lesson && !players ? COURSE.find((l) => l.id === lesson.id)!.level : level];
  const skill = step && skillOf(step.id);
  /** What was just finished, said once: its name, over what comes next. */
  const filled = useFront((s) => s.filled);
  const over = [...COURSE, FOR_PLAYERS].find((l) => l.open === filled);
  const drilled = PRACTICES.find((s) => s.id === filled);
  const won = over ? w(...over.name) : drilled && stepName(drilled);
  return (
    <section className="ft-controls">
      <Grades />
      <div className="ft-context">
        <p className="ft-overline">
          {won && (
            <span className="ft-won">
              <i aria-hidden="true">✓</i> {won}
              <span className="sr-only">
                {w(', done. Next: ', ', feito. A seguir: ', ', hecho. Ahora: ')}
              </span>
            </span>
          )}
          {players
            ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
            : step
              ? skill
                ? w(...skill.name)
                : w('To finish', 'Para terminar', 'Para terminar')
              : home || !lesson
                ? w(...of.name)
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
        {tally && (
          <span className="ft-tally">
            {lessonsIn(grade).filter(done).length}
            {w(' of ', ' de ', ' de ')}
            {lessonsIn(grade).length}
            {w(' done', ' feitas', ' hechas')}
          </span>
        )}
      </div>
      <h1 className="ft-question" tabIndex={-1} data-verdict={lesson || step ? undefined : 'right'}>
        {!lesson && !step && <i aria-hidden="true">✓</i>}
        {step
          ? stepName(step)
          : lesson
            ? w(...lesson.name)
            : further !== undefined
              ? w('You did all six', 'Fizeste as seis', 'Has hecho las seis')
              : home
                ? w('Grade done!', 'Grau concluído!', '¡Grado terminado!')
                : w('You played them all', 'Tocaste-as todas', '¡Las has tocado todas!')}
      </h1>
      {players && (
        <p className="ft-copy">
          {w(
            'Four chords of a song, and why they sound good together. On piano or guitar.',
            'Quatro acordes de uma canção, e porque soam bem juntos. No piano ou na guitarra.',
            'Cuatro acordes de una canción, y por qué suenan bien juntos. Con piano o guitarra.',
          )}
        </p>
      )}
      <button className="ft-go" data-call={!lesson || !done(lesson) || !!some || undefined} onClick={start}>
        {step
          ? left[step.id]
            ? w('Carry on', 'Continuar', 'Continuar')
            : w('Start', 'Começar', 'Empezar')
          : !lesson
            ? further !== undefined
              ? w('Next: ', 'A seguir: ', 'Siguiente: ') + w(...LEVELS[further].name)
              : review
                ? w('Start the review', 'Fazer a revisão', 'Hacer el repaso')
                : up
                  ? w('Go on to grade ', 'Seguir para o grau ', 'Pasar al grado ') + up
                  : w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
            : some
              ? w('Finish it', 'Acabar', 'Terminarla') + ` · ${some} / ${whole}`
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
