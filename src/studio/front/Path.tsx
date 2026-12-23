import { useState, type CSSProperties } from 'react';
import { Voice } from '../lesson/parts';
import { LESSONS, openLesson, useLesson } from '../lesson/place';
import { usePlayer } from '../lesson/usePlayer';
import { tone } from '../music';
import { showPath } from '../session';
import { useWords } from '../words';
import { CLIMB, FIRST_LEVEL, LEVELS, type Lesson, type Level } from './course';
import { showTune, useFront } from './front';
import './front.css';

function LevelLine({ n, level }: { n: number; level: Level }) {
  const { w } = useWords();
  return (
    <>
      <b>{n}</b>
      <span>
        {w(...level.name)}
        <small>{w(...level.end)}</small>
      </span>
    </>
  );
}

/** Learn's first screen: the next lesson, one button, and how far the climb has come. */
export default function Path() {
  const { w } = useWords();
  const player = usePlayer();
  const played = useFront((s) => s.played);
  const places = useLesson((s) => s.at);
  const done = ({ open }: Lesson) => (open === 'tune' ? played : !!open && !!places[open].done);
  const waiting = FIRST_LEVEL.findIndex((l) => !done(l));
  const next = waiting < 0 ? FIRST_LEVEL.length - 1 : waiting;
  const [picked, pick] = useState<number | null>(null);
  const at = picked ?? next;
  const lesson = FIRST_LEVEL[at];
  const { open } = lesson;
  const begun = open && open !== 'tune' ? places[open].step : 0;
  const steps = open && open !== 'tune' ? LESSONS[open].length : 0;
  const finished = FIRST_LEVEL.filter(done).length;
  const start = () => (open === 'tune' ? showTune(true) : open && openLesson(open));
  /** Every lesson of the level played, and none picked to play again. */
  const over = waiting < 0 && picked === null;
  return (
    <div className="ft-frame ft-lesson ft-front" data-step="path">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">
                {over
                  ? w('Level 1', 'Nível 1', 'Nivel 1')
                  : done(lesson)
                    ? w('Played', 'Já tocada', 'Ya tocada')
                    : at === next
                      ? w('Next', 'A seguir', 'Ahora')
                      : w('Later', 'Mais à frente', 'Más adelante')}
              </p>
              <span className="ft-tally">{`${finished} / ${FIRST_LEVEL.length}`}</span>
            </div>
            <h1 className="ft-question" tabIndex={-1} data-verdict={over ? 'right' : undefined}>
              {over && <i aria-hidden="true">✓</i>}
              {over ? w('You did all six', 'Fizeste as seis', 'Hiciste las seis') : w(...lesson.name)}
            </h1>
            <button
              className="ft-go"
              data-call={over || (open && !done(lesson)) || undefined}
              disabled={!open}
              onClick={over ? () => showPath('explore') : start}
            >
              {over
                ? w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
                : !open
                  ? w('Being written', 'A ser escrita', 'En preparación')
                  : done(lesson)
                    ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
                    : begun
                      ? w('Carry on', 'Continuar', 'Continuar') + ` · ${begun + 1} / ${steps}`
                      : w('Start', 'Começar', 'Empezar')}
            </button>
            <p className="ft-level">
              <LevelLine n={1} level={LEVELS[0]} />
            </p>
            <div className="ft-climb" role="group" aria-label={w(...LEVELS[0].name)}>
              {FIRST_LEVEL.map((l, i) => (
                <button
                  key={l.id}
                  style={{ '--x': (i + 0.5) / FIRST_LEVEL.length, '--up': i } as CSSProperties}
                  aria-label={w(...l.name) + (done(l) ? w(', played', ', já tocada', ', ya tocada') : '')}
                  aria-pressed={!over && i === at}
                  data-done={done(l) || undefined}
                  data-next={i === next || undefined}
                  onClick={() => {
                    pick(i);
                    player.note(tone((player.piano ? 60 : 48) + CLIMB[i]));
                  }}
                >
                  <i />
                </button>
              ))}
            </div>
          </section>
          <ol className="ft-levels" start={2}>
            {LEVELS.slice(1).map((level, i) => (
              <li key={i} className="ft-level">
                <LevelLine n={i + 2} level={level} />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Another way in', 'Outra entrada', 'Otra entrada')}>
        <button onClick={() => openLesson('key')}>
          {w(
            'I already play: start with chords',
            'Já sei tocar: começar por acordes',
            'Ya sé tocar: empezar por acordes',
          )}{' '}
          <span aria-hidden="true">›</span>
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
