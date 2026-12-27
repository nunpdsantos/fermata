import type { CSSProperties } from 'react';
import { useInstall } from '../../hooks/usePWA';
import { useAppStore } from '../../state/store';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { nextIn, SKILLS, stepsIn } from '../practice/skills';
import { exploreFromMap } from '../session';
import { useWords } from '../words';
import { COURSE, lessonsIn, LEVELS } from './course';
import {
  offerChords,
  play,
  showCourse,
  showNames,
  showSkill,
  showSong,
  toTitle,
  useCourse,
  useFilled,
  useForPlayers,
  useFront,
} from './front';
import { Here } from './Here';
import './front.css';

interface LineProps {
  name: string;
  /** What it is called in half the width of a small phone. */
  short?: string;
  done: number;
  all: number;
  /** One for each lesson of the level, or each step of the skill. */
  notes: readonly { id: string; done: boolean; next: boolean; filled: boolean }[];
  /** The big button goes on from here. */
  here?: boolean;
  open: () => void;
}
/** One line of music for each thing to learn, a note for each step, filled once it has been done. It opens its own map. */
function Line({ name, short, done, all, notes, here, open }: LineProps) {
  const { w } = useWords();
  return (
    <button
      className="ft-line"
      onClick={open}
      aria-label={`${name}, ${done}${w(' of ', ' de ', ' de ')}${all}`}
      data-now={here || undefined}
    >
      <span className="ft-line-name">
        {short ? (
          <>
            <b>{name}</b>
            <b>{short}</b>
          </>
        ) : (
          name
        )}
        <span>
          {done === all ? <i>✓</i> : `${done} / ${all}`} <i>›</i>
        </span>
      </span>
      <span className="ft-climb" style={{ '--notes': notes.length } as CSSProperties}>
        {notes.map((x, i) => (
          <span
            key={x.id}
            style={{ '--up': i } as CSSProperties}
            data-done={x.done || undefined}
            data-next={x.next || undefined}
            data-here={(here && x.next) || undefined}
            data-filled={x.filled || undefined}
          >
            <i />
          </span>
        ))}
      </span>
    </button>
  );
}

/**
 * Home, Learn's first screen and the way back from everything: the grade the
 * learner is in, one button to go on from, how far they are in its lessons and
 * in each skill, and the doors to the rest. It always fits one phone screen.
 */
export default function Home() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('home');
  // It stands where a lesson's "Done" was: a hurried second tap there is not meant for it.
  const list = useFresh<HTMLButtonElement>('home', 800);
  const { level, grade, done, next, practice } = useCourse();
  const steps = useFront((s) => s.steps);
  const filled = useFilled();
  const players = useForPlayers();
  const install = useInstall();
  const doors: readonly [string, () => void][] = [
    [w('Band', 'Banda', 'Banda'), () => play('along')],
    [w('Chords', 'Acordes', 'Acordes'), () => play('chords')],
    [w('Songs', 'Canções', 'Canciones'), () => showSong('list')],
    [w('Theory', 'Teoria', 'Teoría'), () => useAppStore.getState().setView('learn')],
    [w('Quiz', 'Quiz', 'Quiz'), () => useAppStore.getState().setView('drill')],
    [w('All tools', 'Ferramentas', 'Herramientas'), () => exploreFromMap(true)],
  ];
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="home">
      <div className="ft-scroll">
        <div className="ft-page">
          <Here />
          <div className="ft-map">
            <Line
              name={w('Lessons', 'Aulas', 'Lecciones')}
              done={lessonsIn(grade).filter(done).length}
              all={lessonsIn(grade).length}
              notes={LEVELS[level].lessons.map((x) => ({
                id: x.id,
                done: done(x),
                next: next !== undefined && COURSE[next].id === x.id,
                filled: x.open === filled,
              }))}
              here={!players && !practice}
              open={() => showCourse(true)}
            />
            <div className="ft-skills">
              {SKILLS.map((skill) => {
                const own = stepsIn(skill, grade);
                const here = !players && own.some((x) => x.id === practice?.id);
                return (
                  <Line
                    key={skill.id}
                    name={w(...skill.name)}
                    short={skill.short && w(...skill.short)}
                    done={own.filter((x) => steps[x.id]).length}
                    all={own.length}
                    notes={own.map(({ id }) => ({
                      id,
                      done: !!steps[id],
                      next: (here ? practice!.id : nextIn(own, steps)?.id) === id,
                      filled: id === filled,
                    }))}
                    here={here}
                    open={() => showSkill(skill.id)}
                  />
                );
              })}
            </div>
          </div>
          <section
            className="ft-more"
            aria-label={w('More to explore', 'Mais para explorar', 'Más para explorar')}
          >
            <div>
              {doors.map(([label, go]) => (
                <button key={label} onClick={go}>
                  {label}
                </button>
              ))}
              {install && (
                <button data-wide onClick={install}>
                  {w('Install Fermatina', 'Instalar a Fermatina', 'Instalar Fermatina')}
                  <small>
                    {w('It works without internet', 'Funciona sem internet', 'Funciona sin internet')}
                  </small>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Another way in', 'Outra entrada', 'Otra entrada')}>
        <button
          onClick={() => {
            offerChords(!players);
            toTitle();
          }}
        >
          {players
            ? w('Back to the lessons', 'Voltar às aulas', 'Volver a las lecciones')
            : w('I already play', 'Já sei tocar', 'Ya sé tocar')}{' '}
          <span aria-hidden="true">›</span>
        </button>
        <button
          className="ft-tonames"
          ref={list}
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
