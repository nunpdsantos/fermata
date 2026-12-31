import { useRef, type CSSProperties } from 'react';
import { useToastUnder } from '../../components/layout/toastLayout';
import { READY } from '../practice/skills';
import { openExplore } from '../session';
import { useWords } from '../words';
import { COURSE, FOR_PLAYERS, lessonsIn, LEVELS } from './course';
import { DUETS } from './duets';
import {
  begin,
  learner,
  makeToday,
  showGrade,
  showShelf,
  showSong,
  toTitle,
  useCourse,
  useForPlayers,
  useFront,
  useSteps,
} from './front';
import { Grades } from './Grades';
import { LESSONS } from '../lesson/place';
import { rowsOf } from './dayPlan';
import { PART } from './opening';
import { SONGS } from './tunes';
import { useThing, useToday, useWon } from './useToday';

/**
 * Today: three or four things, about a quarter of an hour, each with its ✓ once
 * it has been done, and one button, to what was left half-way, else to the first that has not. Any of them can
 * be opened, and nothing waits behind another. Whoever has only played the
 * first tune sees the button alone.
 */
export function Today() {
  const { w } = useWords();
  const rows = useToday();
  const thing = useThing();
  const won = useWon();
  const players = useForPlayers();
  const steps = useSteps();
  const filled = useFront((s) => s.filled);
  const { level, grade, done, places, practice } = useCourse();
  const open = rows.filter((r) => !r.done);
  /** What was left half-way first, then as they stand. */
  const next = open.find((r) => thing(r).on) ?? open[0];
  const now = next && thing(next);
  const ticks = rows.filter((r) => r.done).length;
  const up = READY.find((g) => g > grade);
  /** The piece it ends with, played already or still to choose. */
  const concert = useFront((s) => s.concerts)[grade];
  /** Everything in the grade has been done, today or before. After the last concert there is still something for each day (`daily` in dayPlan.ts). */
  const all = lessonsIn(grade).every(done) && !practice && !(concert && !up && rows.length);
  const part = concert && PART[concert];
  const ending = [...SONGS, ...DUETS].find((s) => s.id === concert)?.name;
  const name = !ending ? '' : typeof ending === 'string' ? ending : w(...ending);
  /** The way in for those who play: how far that lesson was left. */
  const { step, runs, done: played } = places.key;
  const carry = w('Carry on', 'Continuar', 'Continuar');
  const onwards = () => {
    if (!up) return openExplore('along');
    showGrade(up, true);
    toTitle();
  };
  const head = useRef<HTMLElement>(null);
  useToastUnder(head);
  const start = () => {
    if (players) return begin(FOR_PLAYERS);
    if (all) {
      if (concert) return onwards();
      showSong('list');
      return showShelf(grade);
    }
    if (now) return now.open();
    // Whoever wants more: the next few things, and straight into the first.
    const [first] = rowsOf(makeToday(), learner());
    if (first) thing(first).open();
  };
  /** Nothing but the first tune has been played yet: one thing to do is enough. */
  const fresh = !level && !Object.keys(steps).length && COURSE.every((l) => l.open === 'tune' || !done(l));
  const listed = !players && !fresh && rows.length > 1;
  const further = up
    ? w('Go on to grade ', 'Seguir para o grau ', 'Pasar al grado ') + up
    : w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda');
  const title = players
    ? w(...FOR_PLAYERS.name)
    : all
      ? w('Grade done!', 'Grau concluído!', '¡Grado terminado!')
      : now
        ? now.name
        : w('That is today done', 'Por hoje está feito', 'Lo de hoy está hecho');
  return (
    <>
      <section className="ft-controls" ref={head}>
        <Grades />
        <div className="ft-context">
          <p className="ft-overline">
            {won && (
              <span className="ft-won">
                {!won.some && <i aria-hidden="true">✓ </i>}
                {won.name}
                {won.some && ` · ${won.some}`}
                <span className="sr-only">
                  {won.some
                    ? w(
                        '. The rest is still to play. Next: ',
                        '. O resto ainda está por tocar. A seguir: ',
                        '. El resto está aún por tocar. Ahora: ',
                      )
                    : w('. That is done. Next: ', '. Está feito. A seguir: ', '. Ya está. Ahora: ')}
                </span>
              </span>
            )}
            {players
              ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
              : all
                ? w('Grade ', 'Grau ', 'Grado ') + grade
                : now
                  ? now.over
                  : w('Today', 'Hoje', 'Hoy')}
          </p>
          {listed && (
            <span className="ft-tally">
              {w('Today ', 'Hoje ', 'Hoy ')}
              {ticks}
              {w(' of ', ' de ', ' de ')}
              {rows.length}
            </span>
          )}
        </div>
        <h1
          className="ft-question"
          tabIndex={-1}
          data-verdict={!players && (all || !now) ? 'right' : undefined}
        >
          {!players && (all || !now) && <i aria-hidden="true">✓</i>}
          {title}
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
        {!players && all && (
          <p className="ft-copy">
            {ending ? (
              <>
                {w('You ended it with ', 'Acabaste-o com ', 'Lo has terminado con ')}
                <cite>{name}</cite>
                {part && ', ' + w(...part)}
                {(part || !/[?!.]$/.test(name)) && '.'}
              </>
            ) : (
              w(
                'End it with a concert: one piece, played for someone.',
                'Acaba com um concerto: uma peça, tocada para alguém.',
                'Termina con un concierto: una pieza, tocada para alguien.',
              )
            )}
          </p>
        )}
        <button className="ft-go" data-call={!players || !played || undefined} onClick={start}>
          {players
            ? played
              ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
              : step && !runs
                ? `${carry} · ${step + 1} / ${LESSONS.key.length}`
                : w('Start', 'Começar', 'Empezar')
            : all
              ? concert
                ? further
                : w('Choose a concert piece', 'Escolher a peça do concerto', 'Elegir la pieza del concierto')
              : now
                ? now.on || w('Start', 'Começar', 'Empezar')
                : carry}
        </button>
        {!players && all && !concert && (
          <button className="ft-go" onClick={onwards}>
            {further}
          </button>
        )}
      </section>
      {!players && fresh && (
        <div className="ft-map" aria-hidden="true">
          <div className="ft-climb" style={{ '--notes': LEVELS[0].lessons.length } as CSSProperties}>
            {LEVELS[0].lessons.map((l, i) => (
              <span
                key={l.id}
                style={{ '--up': i } as CSSProperties}
                data-done={done(l) || undefined}
                data-next={l.open === next?.id || undefined}
                data-here={l.open === next?.id || undefined}
                data-filled={l.open === filled || undefined}
              >
                <i />
              </span>
            ))}
          </div>
        </div>
      )}
      {listed && (
        <ul className="ft-today" aria-label={w('Today', 'Hoje', 'Hoy')}>
          {rows.map((row) => {
            const { name, kind, open } = thing(row);
            return (
              <li key={row.slot + row.id}>
                <button
                  aria-label={`${name}, ${kind}${row.done ? w(', done', ', feito', ', hecho') : ''}`}
                  data-done={row.done}
                  data-next={row === next || undefined}
                  onClick={open}
                >
                  <i aria-hidden="true">{row.done && '✓'}</i>
                  <span>{name}</span>
                  <small>{kind}</small>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
