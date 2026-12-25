import { useEffect, useState, type CSSProperties } from 'react';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { LESSONS } from '../lesson/place';
import { usePlayer } from '../lesson/usePlayer';
import { tone } from '../music';
import { exploreFromMap } from '../session';
import { useAppStore } from '../../state/store';
import { useInstall } from '../../hooks/usePWA';
import { useWords } from '../words';
import { CLIMB, COURSE, FOR_PLAYERS, levelAfter, LEVELS } from './course';
import { begin, offerChords, showFree, showLevel, showNames, showSong, useCourse, useFront } from './front';
import './front.css';

/**
 * Learn's first screen, the map: where the learner is with one button to go on
 * from, the whole course as six lines of music with a note for each lesson,
 * filled once it has been played, and everything else there is to do here.
 */
export default function Path() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('path');
  // It stands where a lesson's "Done" was: a hurried second tap there is not meant for it.
  const list = useFresh<HTMLButtonElement>('path', 800);
  const { level, places, done, next } = useCourse();
  const [picked, pick] = useState<number | null>(null);
  const install = useInstall();
  const filled = useFront((s) => s.filled);
  useEffect(() => () => useFront.setState({ filled: null }), []);
  /** "I already play" was tapped: what that lesson is about, before it opens. */
  const players = useFront((s) => s.chords) === places.key.runs;
  const at = picked ?? next;
  const lesson = players ? FOR_PLAYERS : at === undefined ? undefined : COURSE[at];
  const begun = !lesson || lesson.open === 'tune' ? 0 : places[lesson.open].step;
  const further = levelAfter(level, done);
  // The button pressed is gone, or says something else: the keyboard goes on from the title.
  const toTitle = () => document.querySelector<HTMLElement>('.ft-front h1')?.focus();
  const start = () => {
    if (!lesson) {
      if (further === undefined) return play('along');
      showLevel(further);
      toTitle();
    } else begin(lesson);
  };
  const play = (free: 'along' | 'chords') => {
    showFree(free);
    exploreFromMap(false);
  };
  const more: readonly [string, () => void][] = [
    [w('Band', 'Banda', 'Banda'), () => play('along')],
    [w('Chords', 'Acordes', 'Acordes'), () => play('chords')],
    [w('Songs', 'Canções', 'Canciones'), () => showSong('list')],
    [w('Practise', 'Praticar', 'Practicar'), () => useAppStore.getState().setView('drill')],
    [w('Theory', 'Teoria', 'Teoría'), () => useAppStore.getState().setView('learn')],
    [w('All tools', 'Ferramentas', 'Herramientas'), () => exploreFromMap(true)],
  ];
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="path">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">
                {players
                  ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
                  : !lesson
                    ? w('Level ', 'Nível ', 'Nivel ') + (level + 1)
                    : done(lesson)
                      ? w('Played', 'Já tocada', 'Ya tocada')
                      : at === next
                        ? w('You are here', 'Estás aqui', 'Estás aquí')
                        : w('Later', 'Mais à frente', 'Más adelante')}
              </p>
              <span className="ft-tally">
                {COURSE.filter(done).length}
                {w(' of ', ' de ', ' de ')}
                {COURSE.length}
                {w(' played', ' tocadas', ' tocadas')}
              </span>
            </div>
            <h1 className="ft-question" tabIndex={-1} data-verdict={lesson ? undefined : 'right'}>
              {!lesson && <i aria-hidden="true">✓</i>}
              {lesson
                ? w(...lesson.name)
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
              {!lesson
                ? further === undefined
                  ? w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
                  : `${w('Level ', 'Nível ', 'Nivel ')}${further + 1}: ${w(...LEVELS[further].name)}`
                : done(lesson)
                  ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
                  : begun && lesson.open !== 'tune'
                    ? w('Carry on', 'Continuar', 'Continuar') +
                      ` · ${begun + 1} / ${LESSONS[lesson.open].length}`
                    : w('Start', 'Começar', 'Empezar')}
            </button>
          </section>
          <div className="ft-map">
            {LEVELS.map(({ name, lessons }, l) => {
              const played = lessons.filter(done).length;
              return (
                <section
                  key={l}
                  data-now={
                    (!players && lesson && LEVELS[l].lessons.some((x) => x.id === lesson.id)) || undefined
                  }
                >
                  <h2>
                    <b>{l + 1}</b> {w(...name)}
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
                  <div className="ft-climb" role="group" aria-label={w(...name)}>
                    {lessons.map((x, i) => {
                      const n = COURSE.findIndex((c) => c.id === x.id);
                      return (
                        <button
                          key={x.id}
                          style={{ '--up': i } as CSSProperties}
                          aria-label={
                            w(...x.name) + (done(x) ? w(', played', ', já tocada', ', ya tocada') : '')
                          }
                          aria-pressed={!players && n === at}
                          data-done={done(x) || undefined}
                          data-next={n === next || undefined}
                          data-filled={x.open === filled || undefined}
                          onClick={() => {
                            pick(n);
                            offerChords(false);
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
          </div>
          <section className="ft-more">
            <h2>{w('More to explore', 'Mais para explorar', 'Más para explorar')}</h2>
            <div>
              {more.map(([label, go]) => (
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
            pick(null);
            offerChords(!players);
            toTitle();
          }}
        >
          {players
            ? w('New to music: start at the beginning', 'Começar do princípio', 'Empezar desde el principio')
            : w(
                'I already play: start with chords',
                'Já sei tocar: começar por acordes',
                'Ya sé tocar: empezar por acordes',
              )}{' '}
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
