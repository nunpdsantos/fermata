import { LESSONS } from '../lesson/place';
import { READY, skillOf } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { useWords } from '../words';
import { COURSE, FOR_PLAYERS, levelAfter, LEVELS } from './course';
import {
  begin,
  openPractice,
  play,
  showCourse,
  showGrade,
  showLevel,
  toTitle,
  useCourse,
  useForPlayers,
} from './front';
import { Grades } from './Grades';

/**
 * Where the learner is, with one button to go on from. Home: the next lesson,
 * or the exercises that go with the one just finished; after a level the next
 * one, and at the end of the grade what is left of it, its review and the grade
 * after. The map: the next lesson, or `picked`, the one touched there.
 */
export function Here({ picked, tally }: { picked?: number | null; tally?: boolean }) {
  const { w } = useWords();
  const stepName = useStepName();
  const { level, grade, places, done, next, practice } = useCourse();
  const asked = useForPlayers();
  const home = picked === undefined;
  const players = home && asked;
  const step = home && !players ? practice : undefined;
  const at = picked ?? next;
  const lesson = players ? FOR_PLAYERS : step || at === undefined ? undefined : COURSE[at];
  const begun = !lesson || lesson.open === 'tune' ? 0 : places[lesson.open].step;
  const further = levelAfter(level, done);
  /** The grade after this one. */
  const up = READY.find((g) => g > grade);
  const start = () => {
    if (step) return openPractice(step.id);
    if (lesson) return begin(lesson);
    if (further !== undefined) showLevel(further);
    else if (!home) return showCourse(false);
    else if (up) showGrade(up);
    else return play('along');
    toTitle();
  };
  const of = LEVELS[lesson && !players ? COURSE.find((l) => l.id === lesson.id)!.level : level];
  const skill = step && skillOf(step.id);
  return (
    <section className="ft-controls">
      <Grades />
      <div className="ft-context">
        <p className="ft-overline">
          {players
            ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
            : step
              ? skill
                ? w(...skill.name)
                : w('To finish', 'Para terminar', 'Para terminar')
              : home || !lesson
                ? w(...of.name)
                : done(lesson)
                  ? w('Played', 'Já tocada', 'Ya tocada')
                  : at === next
                    ? w('You are here', 'Estás aqui', 'Estás aquí')
                    : w('Later', 'Mais à frente', 'Más adelante')}
        </p>
        {tally && (
          <span className="ft-tally">
            {COURSE.filter(done).length}
            {w(' of ', ' de ', ' de ')}
            {COURSE.length}
            {w(' played', ' tocadas', ' tocadas')}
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
      <button className="ft-go" data-call={!lesson || !done(lesson) || undefined} onClick={start}>
        {step
          ? w('Start', 'Começar', 'Empezar')
          : !lesson
            ? further !== undefined
              ? w('Next: ', 'A seguir: ', 'Siguiente: ') + w(...LEVELS[further].name)
              : !home
                ? w('Home', 'Início', 'Inicio')
                : up
                  ? w('Go on to grade ', 'Seguir para o grau ', 'Pasar al grado ') + up
                  : w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
            : done(lesson)
              ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
              : begun && lesson.open !== 'tune'
                ? w('Carry on', 'Continuar', 'Continuar') + ` · ${begun + 1} / ${LESSONS[lesson.open].length}`
                : w('Start', 'Começar', 'Empezar')}
      </button>
    </section>
  );
}
