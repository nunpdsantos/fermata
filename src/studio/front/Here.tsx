import { LESSONS } from '../lesson/place';
import { nextIn, skillOf, SKILLS } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { useWords } from '../words';
import { COURSE, FOR_PLAYERS, levelAfter, LEVELS } from './course';
import { begin, openPractice, play, showLevel, toTitle, useCourse, useForPlayers, useFront } from './front';

/**
 * Where the learner is, with one button to go on from: the next lesson, the
 * next level once this one is done, and after the whole course the next thing
 * to practise. `picked`: another lesson, touched on the map.
 */
export function Here({ picked, tally }: { picked?: number | null; tally?: boolean }) {
  const { w } = useWords();
  const stepName = useStepName();
  const { level, places, done, next } = useCourse();
  const practised = useFront((s) => s.steps);
  const asked = useForPlayers();
  const players = picked === undefined && asked;
  const at = picked ?? next;
  const lesson = players ? FOR_PLAYERS : at === undefined ? undefined : COURSE[at];
  const begun = !lesson || lesson.open === 'tune' ? 0 : places[lesson.open].step;
  const further = levelAfter(level, done);
  /** After the last lesson: the first step still to do. */
  const step =
    lesson || further !== undefined ? undefined : SKILLS.map((s) => nextIn(s, practised)).find((s) => s);
  const start = () => {
    if (lesson) return begin(lesson);
    if (step) return openPractice(step.id);
    if (further === undefined) return play('along');
    showLevel(further);
    toTitle();
  };
  return (
    <section className="ft-controls">
      <div className="ft-context">
        <p className="ft-overline">
          {players
            ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
            : step
              ? w(...skillOf(step.id).name)
              : !lesson
                ? w('Level ', 'Nível ', 'Nivel ') + (level + 1)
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
        {lesson
          ? w(...lesson.name)
          : step
            ? stepName(step)
            : further === undefined
              ? w('You played them all', 'Tocaste-as todas', '¡Las has tocado todas!')
              : w('You did all six', 'Fizeste as seis', 'Has hecho las seis')}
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
            ? further === undefined
              ? w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
              : `${w('Level ', 'Nível ', 'Nivel ')}${further + 1}: ${w(...LEVELS[further].name)}`
            : done(lesson)
              ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
              : begun && lesson.open !== 'tune'
                ? w('Carry on', 'Continuar', 'Continuar') + ` · ${begun + 1} / ${LESSONS[lesson.open].length}`
                : w('Start', 'Começar', 'Empezar')}
      </button>
    </section>
  );
}
