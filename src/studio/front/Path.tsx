import { useState, type CSSProperties } from 'react';
import { useFresh } from '../lesson/fresh';
import { Voice } from '../lesson/parts';
import { LESSONS, openLesson, useLesson } from '../lesson/place';
import { usePlayer } from '../lesson/usePlayer';
import { tone } from '../music';
import { setStudio, showPath } from '../session';
import { useAppStore } from '../../state/store';
import { useInstall } from '../../hooks/usePWA';
import { useOlderLesson } from './older';
import { useWords } from '../words';
import { CLIMB, EARNED, FOR_PLAYERS, LEVELS, type Lesson } from './course';
import { offerChords, showLevel, showSong, showTune, useFront } from './front';
import './front.css';

function LevelLine({ i, done }: { i: number; done?: boolean }) {
  const { w } = useWords();
  const { name, end } = LEVELS[i];
  return (
    <>
      <b>{i + 1}</b>
      <span>
        {w(...name)}
        {done && <i aria-label={w(', done', ', feito', ', hecho')}> ✓</i>}
        <small>{w(...end)}</small>
      </span>
    </>
  );
}

/** Learn's first screen: the next lesson, one button, and how far the climb has come. */
export default function Path() {
  const { w } = useWords();
  const player = usePlayer();
  const frame = useFresh<HTMLDivElement>('path');
  const level = useFront((s) => s.level);
  const played = useFront((s) => s.played);
  const places = useLesson((s) => s.at);
  const lessons = LEVELS[level].lessons!;
  const done = ({ open }: Lesson) => (open === 'tune' ? played : !!places[open].done);
  const songs = Object.values(EARNED).filter((id) => places[id].done).length;
  const waiting = lessons.findIndex((l) => !done(l));
  const next = waiting < 0 ? lessons.length - 1 : waiting;
  const [picked, pick] = useState<number | null>(null);
  const older = useOlderLesson();
  const install = useInstall();
  const at = picked ?? next;
  /** "I already play" was tapped: what that lesson is about, before it opens. */
  const players = useFront((s) => s.chords) === places.key.runs;
  const lesson = players ? FOR_PLAYERS : lessons[at];
  const { open } = lesson;
  const begun = open === 'tune' ? 0 : places[open].step;
  const steps = open === 'tune' ? 0 : LESSONS[open].length;
  /** Every lesson of the level played, and none picked to play again. */
  const over = !players && waiting < 0 && picked === null;
  /** The level after this one, once it is written. */
  const further = LEVELS[level + 1]?.lessons ? level + 1 : undefined;
  // The button pressed is gone, or says something else: the keyboard goes on from the title.
  const toTitle = () => document.querySelector<HTMLElement>('.ft-front h1')?.focus();
  const to = (i: number) => {
    pick(null);
    offerChords(false);
    showLevel(i);
    toTitle();
  };
  const start = () => {
    if (over && further !== undefined) to(further);
    else if (over) {
      setStudio({ tools: false });
      showPath('explore');
    }
    else if (open === 'tune') showTune(true);
    else openLesson(open);
  };
  return (
    <div className="ft-frame ft-lesson ft-front" ref={frame} data-step="path">
      <div className="ft-scroll">
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <p className="ft-overline">
                {over
                  ? w('Level ', 'Nível ', 'Nivel ') + (level + 1)
                  : players
                    ? w('For people who play', 'Para quem já toca', 'Para quien ya toca')
                    : done(lesson)
                      ? w('Played', 'Já tocada', 'Ya tocada')
                    : at === next
                      ? w('Next', 'A seguir', 'Ahora')
                      : w('Later', 'Mais à frente', 'Más adelante')}
              </p>
              {!players && (
                <span className="ft-tally">{`${lessons.filter(done).length} / ${lessons.length}`}</span>
              )}
            </div>
            <h1 className="ft-question" tabIndex={-1} data-verdict={over ? 'right' : undefined}>
              {over && <i aria-hidden="true">✓</i>}
              {over ? w('You did all six', 'Fizeste as seis', 'Has hecho las seis') : w(...lesson.name)}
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
            <button className="ft-go" data-call={over || !done(lesson) || undefined} onClick={start}>
              {over
                ? further !== undefined
                  ? `${w('Level ', 'Nível ', 'Nivel ')}${further + 1}: ${w(...LEVELS[further].name)}`
                  : w('Now play with a band', 'Agora toca com uma banda', 'Ahora toca con una banda')
                : done(lesson)
                  ? w('Play it again', 'Tocar outra vez', 'Tocar otra vez')
                  : begun
                    ? w('Carry on', 'Continuar', 'Continuar') + ` · ${begun + 1} / ${steps}`
                    : w('Start', 'Começar', 'Empezar')}
            </button>
            <p className="ft-level">
              <LevelLine i={level} />
            </p>
            <div className="ft-climb" role="group" aria-label={w(...LEVELS[level].name)}>
              {lessons.map((l, i) => (
                <button
                  key={l.id}
                  style={{ '--x': (i + 0.5) / lessons.length, '--up': i } as CSSProperties}
                  aria-label={w(...l.name) + (done(l) ? w(', played', ', já tocada', ', ya tocada') : '')}
                  aria-pressed={!over && !players && i === at}
                  data-done={done(l) || undefined}
                  data-next={i === next || undefined}
                  onClick={() => {
                    pick(i);
                    offerChords(false);
                    player.note(tone((player.piano ? 60 : 48) + CLIMB[i]));
                  }}
                >
                  <i />
                </button>
              ))}
            </div>
          </section>
          <ul className="ft-levels">
            {songs > 0 && (
              <li>
                <button className="ft-level" onClick={() => showSong('list')}>
                  <b aria-hidden="true">♪</b>
                  <span>
                    {w('Songs you can play', 'O que já sabes tocar', 'Lo que ya sabes tocar')} · {songs}
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            )}
            {LEVELS.map(({ lessons: written }, i) =>
              i === level ? null : (
                <li key={i}>
                  {written ? (
                    <button className="ft-level" onClick={() => to(i)}>
                      <LevelLine i={i} done={written.every(done)} />
                      <span aria-hidden="true">›</span>
                    </button>
                  ) : (
                    <p className="ft-level">
                      <LevelLine i={i} />
                    </p>
                  )}
                </li>
              ),
            )}
            <li>
              <button className="ft-level" onClick={() => useAppStore.getState().setView('learn')}>
                <b aria-hidden="true">+</b>
                <span>
                  {w('Theory lessons', 'Aulas de teoria', 'Lecciones de teoría')}
                  <small>
                    {older
                      ? `${w('Carry on', 'Continuar', 'Continuar')} · ${older}`
                      : w('To read, with questions', 'Para ler, com perguntas', 'Para leer, con preguntas')}
                  </small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
            {install && (
              <li>
                <button className="ft-level" onClick={install}>
                  <b aria-hidden="true">↓</b>
                  <span>
                    {w('Install Fermatina', 'Instalar a Fermatina', 'Instalar Fermatina')}
                    <small>
                      {w('It works without internet', 'Funciona sem internet', 'Funciona sin internet')}
                    </small>
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              </li>
            )}
          </ul>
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
      </nav>
      <Voice player={player} />
    </div>
  );
}
