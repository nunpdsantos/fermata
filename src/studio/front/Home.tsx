import { useRef } from 'react';
import { useToastAvoid } from '../../components/layout/toastLayout';
import { useInstall } from '../../hooks/usePWA';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { usePlayer } from '../lesson/usePlayer';
import { openExplore } from '../session';
import { useWords } from '../words';
import {
  offerChords,
  showCourse,
  showDrills,
  showNames,
  showPlacing,
  showSong,
  toTitle,
  useFilled,
  useForPlayers,
} from './front';
import { Today } from './Today';
import './front.css';

/**
 * Home, Learn's first screen and the way back from everything: the grade the
 * learner is in, today's few things with one button to go on from, and four
 * doors: the lessons, the exercises, the songs, and Explore for everything
 * else. It always fits one phone screen.
 */
export default function Home() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('home');
  // It stands where a lesson's "Done" was: a hurried second tap there is not meant for it.
  const list = useFresh<HTMLButtonElement>('home', 800);
  const players = useForPlayers();
  const install = useInstall();
  useFilled();
  const more = useRef<HTMLElement>(null);
  useToastAvoid(more);
  /** What each is for: a tall enough screen says it under the name. */
  const doors: readonly [string, string, () => void][] = [
    [
      w('Lessons', 'Aulas', 'Lecciones'),
      w('The course, step by step', 'O curso, passo a passo', 'El curso, paso a paso'),
      () => showCourse(true),
    ],
    [
      w('Exercises', 'Exercícios', 'Ejercicios'),
      w('One skill at a time', 'Uma coisa de cada vez', 'Una cosa cada vez'),
      () => showDrills(true),
    ],
    [
      w('Songs', 'Canções', 'Canciones'),
      w('Pieces to play', 'Peças para tocar', 'Piezas para tocar'),
      () => showSong('list'),
    ],
    [
      w('Explore', 'Explorar', 'Explorar'),
      w('Chords, scales, a band', 'Acordes, escalas, uma banda', 'Acordes, escalas, una banda'),
      () => openExplore(),
    ],
  ];
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="home">
      <div className="ft-scroll">
        <div className="ft-page">
          <Today />
          <section
            className="ft-more"
            ref={more}
            aria-label={w('More to explore', 'Mais para explorar', 'Más para explorar')}
          >
            {doors.map(([label, what, go]) => (
              <button key={label} onClick={go}>
                {label}
                <small className="ft-what">{what}</small>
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
          </section>
        </div>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Another way in', 'Outra entrada', 'Otra entrada')}>
        <button
          onClick={() => {
            if (!players) return showPlacing(true);
            offerChords(false);
            toTitle();
          }}
        >
          {players
            ? w('Back to the lessons', 'Voltar às aulas', 'Volver a las lecciones')
            : w('Find my level', 'Encontrar o meu nível', 'Encontrar mi nivel')}{' '}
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
