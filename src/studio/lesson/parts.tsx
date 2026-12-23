import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Board } from '../Board';
import { fromSymbol, tone, type Voicing } from '../music';
import { useNewcomerSolfege } from '../newcomer';
import { Panels } from '../Panels';
import { setStudio, useStudio } from '../session';
import { useWords } from '../words';
import { closeLesson, finishLesson, goToStep, LESSONS, usePlace, type LessonId } from './place';
import type { Player } from './usePlayer';
import './lesson.css';

/** What Studio's lessons are made of. */
export interface StepProps {
  player: Player;
  /** The step has been done: "Next" steps forward. */
  done: () => void;
}
interface PageProps {
  label: string;
  title: string;
  copy: ReactNode;
  children: ReactNode;
  stage: ReactNode;
}
export function Page({ label, title, copy, children, stage }: PageProps) {
  const { w } = useWords();
  return (
    <div className="ft-page">
      <section className="ft-controls">
        <div className="ft-context">
          <p className="ft-overline">{label}</p>
          <button className="ft-link" onClick={closeLesson}>
            {w('Close', 'Fechar', 'Cerrar')} <span aria-hidden="true">×</span>
          </button>
        </div>
        <h1 className="ft-question" tabIndex={-1}>
          {title}
        </h1>
        <p className="ft-copy" aria-live="polite" aria-atomic="true">
          {copy}
        </p>
        {children}
      </section>
      <div className="ft-stage">{stage}</div>
    </div>
  );
}
/** The learner's instrument, without staff or range buttons. */
export function Instrument({
  player,
  grip,
  lit,
  changed,
  blank,
  hold,
  target,
  onTap,
}: {
  player: Player;
  grip: Voicing;
  lit: number[];
  changed?: number;
  /** An empty instrument: the answer is for the ear to find. */
  blank?: boolean;
  /** The lowest and highest key, or fret, to keep in view. */
  hold?: readonly [number, number];
  /** The note to play next. */
  target?: number;
  /** A key or fret was played. */
  onTap?: (n: number) => void;
}) {
  return (
    <Board
      bare
      hold={hold}
      free={null}
      grip={grip}
      opens={player.opens}
      sounding={lit}
      changedPitch={changed}
      target={target}
      canReveal={!blank}
      tap={(n, asked) => {
        onTap?.(n);
        // A finger sounds the note by itself; the keyboard asks for it here.
        if (asked) player.note(tone(n));
      }}
    />
  );
}
export interface Action {
  id: string;
  label: string;
  run: () => void;
  /** A switch that is on. */
  on?: boolean;
  off?: boolean;
}
export function Actions({ player, items }: { player: Player; items: Action[] }) {
  const { w } = useWords();
  return (
    <div className="ft-actions" data-single={items.length === 1 || undefined}>
      {items.map(({ id, label, run, on, off }, i) => {
        const playing = player.now.id === id;
        return (
          <button
            key={id}
            data-main={!i || undefined}
            aria-pressed={on}
            disabled={off}
            onClick={() => (playing ? player.stop() : run())}
          >
            {on === undefined && <span aria-hidden="true">{playing ? '■' : '▶'}</span>}
            {playing ? w('Stop', 'Parar', 'Parar') : label}
          </button>
        );
      })}
    </div>
  );
}

interface FrameProps {
  id: LessonId;
  player: Player;
  /** One screen per step of the lesson, by the step's name. */
  screens: Record<string, (props: StepProps) => ReactNode>;
}
/** A lesson: one screen at a time, the way back and on, and how far along it is. */
export function LessonFrame({ id: lesson, player, screens }: FrameProps) {
  const { w } = useWords();
  const { step, runs } = usePlace(lesson);
  const steps = LESSONS[lesson];
  const panel = useStudio((s) => s.panel);
  const [done, setDone] = useState('');
  const page = useRef<HTMLDivElement>(null);
  const id = steps[step];
  const here = id + runs;
  const last = step === steps.length - 1;
  useNewcomerSolfege();
  // Explore may have moved along the neck; the lesson looks where its notes are.
  useEffect(() => setStudio({ range: null, extra: false }), []);
  const arrived = useRef(here);
  useEffect(() => {
    if (arrived.current === here) return;
    arrived.current = here;
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [here]);
  const { stop } = player;
  const go = (to: number) => {
    stop();
    if (to === steps.length) finishLesson();
    else goToStep(to);
  };
  const props = { player, done: () => setDone(here) };
  const chord = fromSymbol('G');
  return (
    <div className="ft-frame ft-lesson" data-lesson={lesson} data-step={id}>
      <div className="ft-scroll" ref={page} key={here}>
        {screens[id](props)}
      </div>
      <nav className="ft-foot" aria-label={w('Lesson steps', 'Passos da aula', 'Pasos de la lección')}>
        <button disabled={!step} onClick={() => go(step - 1)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
        <span
          className="ft-dots"
          role="img"
          aria-label={w('Step ', 'Passo ', 'Paso ') + (step + 1) + w(' of ', ' de ', ' de ') + steps.length}
        >
          {steps.map((s, i) => (
            <i key={s} data-on={i <= step || undefined} />
          ))}
        </span>
        <button data-ready={done === here || undefined} onClick={() => go(step + 1)}>
          {last ? w('Done', 'Concluir', 'Terminar') : w('Next', 'Seguinte', 'Siguiente')}{' '}
          <span aria-hidden="true">›</span>
        </button>
      </nav>
      {(panel === 'instrument' || panel === 'guitar') && (
        <Panels
          key={panel}
          chord={chord.plain}
          actual={chord.actual}
          inv={0}
          voicings={[player.shape('G')]}
          vi={0}
          play={() => player.chord('chord', 'G')}
          choose={() => undefined}
        />
      )}
    </div>
  );
}
