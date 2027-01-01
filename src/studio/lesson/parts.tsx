import { Choice } from './choice';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { subscribeExternalNotes } from '../../services/externalNotes';
import { Back } from '../Back';
import { Board, type Mark } from '../Board';
import { fromSymbol, tone, type Voicing } from '../music';
import { useNewcomerSolfege } from '../newcomer';
import { Panels } from '../Panels';
import { setStudio, useStudio } from '../session';
import { leaveView } from '../ways';
import { useWords } from '../words';
import { freshen, useFresh } from './fresh';
import {
  Bookmark,
  closeLesson,
  finishLesson,
  goToStep,
  keepNote,
  LESSONS,
  Slips,
  tried,
  usePlace,
  type LessonId,
  Where,
} from './place';
import { spelled } from './spelling';
import type { Player } from './usePlayer';
import './lesson.css';

/** What Studio's lessons are made of. */
export interface StepProps {
  player: Player;
  /** The step has been done: "Next" steps forward. */
  done: () => void;
  /** What had been ticked no longer is. */
  undone?: () => void;
}
export type Verdict = 'right' | 'wrong';
interface PageProps {
  label?: string;
  /** What to do now, or how it went: the one line everybody reads. */
  title: ReactNode;
  verdict?: Verdict;
  /** The sign before the title: ✓ or ✗, unless the way to go says more. */
  sign?: string;
  /** What helps but is not needed to go on. */
  copy?: ReactNode;
  children: ReactNode;
  stage: ReactNode;
  /** The instrument is what to touch now. */
  call?: boolean;
  /** What stands where the way to the map does, on a screen that has none. */
  corner?: ReactNode;
  /** How far along it is, where the label does not end in it. */
  far?: string;
  /** A page of Explore has its way back here, where every tool of Explore has it. */
  back?: () => void;
}
/** The screen was done on an earlier visit, and is there to be done again. */
const Before = createContext(false);
const COUNTED = /\d+ \/ \d+$/;
/** What a page shows beside its words. There is one page on the screen. */
export const STAGE = 'ft-stage';
export function Page({
  label = '',
  title,
  verdict,
  sign,
  copy,
  children,
  stage,
  call,
  corner,
  far,
  back,
}: PageProps) {
  const { w } = useWords();
  const where = useContext(Where);
  const choice = useContext(Choice);
  const before = useContext(Before);
  const slip = useContext(Slips);
  useEffect(() => {
    if (verdict === 'wrong') slip();
  }, [verdict, slip]);
  /** By keyboard, what was pressed may be gone or off now ("Another note"): the way goes on from the question. */
  const kept = ({ detail, currentTarget }: MouseEvent<HTMLElement>) => {
    if (detail) return;
    requestAnimationFrame(() => {
      const { activeElement: at } = document;
      if (currentTarget.isConnected && (!at || at === document.body || at.matches(':disabled')))
        currentTarget.querySelector('h1')?.focus({ preventScroll: true });
    });
  };
  const count = far ?? COUNTED.exec(label)?.[0];
  return (
    <div className="ft-page" onClick={kept}>
      <section className="ft-controls">
        <div className="ft-context">
          {back ? (
            <Back onClick={back} />
          ) : (
            <p className="ft-overline">
              {before && verdict !== 'right' && (
                <i className="ft-before" role="img" aria-label={w('Played before', 'Já tocado', 'Ya tocado')}>
                  ✓
                </i>
              )}
              {/* "0 / 7" stays in one piece, whatever the width. */}
              {label.replace(COUNTED, (count) => count.replaceAll(' ', '\u00a0'))}
            </p>
          )}
          {corner === undefined ? choice || (where && <span className="ft-where">{where}</span>) : corner}
        </div>
        <div className="ft-ask" aria-live="polite" aria-atomic="true">
          <h1 className="ft-question" tabIndex={-1} data-verdict={verdict}>
            {verdict && <i aria-hidden="true">{sign ?? (verdict === 'right' ? '✓' : '✗')}</i>}
            {title}
          </h1>
          <p className="ft-copy">{copy}</p>
          {/* "And the next" twice running would not be read out twice: the count is said with it. */}
          {count && <span className="sr-only">{count}</span>}
        </div>
        {children}
      </section>
      <div id={STAGE} className="ft-stage" data-call={call || undefined}>
        {stage}
      </div>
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
  finger,
  mark,
  flats,
  guides,
  onTap,
  strict,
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
  /** And the finger for it; of a chord put down whole, for each of its notes. */
  finger?: string | ((n: number) => string | undefined);
  /** How the last note played went. */
  mark?: Mark;
  /** The black keys, from C, that are named after the note above. */
  flats?: readonly number[];
  /** Notes to find one's way from. */
  guides?: Voicing;
  /** A key or fret was played; `elsewhere`: the note to play next, but not where it is asked for. */
  onTap?: (n: number, elsewhere?: boolean) => void;
  /** Where on the neck is what is being learnt: the same note on another string is not it. */
  strict?: boolean;
}) {
  // A real instrument answers too: a MIDI keyboard, or the microphone while its switch is on.
  const played = useRef(onTap);
  useEffect(() => {
    played.current = onTap;
  });
  useEffect(
    () =>
      subscribeExternalNotes(({ midi, on }) => {
        if (on && !document.querySelector('[role="dialog"]')) played.current?.(midi);
      }),
    [],
  );
  return (
    <Board
      bare
      hold={hold}
      free={null}
      // A finger that rolls on to the next key has not answered twice.
      still={!!onTap}
      grip={grip}
      opens={player.opens}
      sounding={lit}
      changedPitch={changed}
      target={target}
      finger={finger}
      mark={mark}
      named={spelled(flats)}
      canReveal={!blank}
      guides={guides}
      tap={(n, asked, _, at) => {
        const stop = strict && at && n === target ? grip.stops[0] : undefined;
        onTap?.(n, !!stop && (stop.row !== at!.row || stop.fret !== at!.fret));
        // A finger sounds the note by itself; the keyboard asks for it here.
        if (asked) player.strike(tone(n), 0.8);
      }}
    />
  );
}
export interface Action {
  id: string;
  label: string;
  run: () => void;
  /** A switch, on or off, and the sign on it. */
  on?: boolean;
  sign?: ReactNode;
  off?: boolean;
}
/** Buttons that play. The first is filled while it is the thing to press, and only then. */
export function Actions({ player, items, call }: { player: Player; items: Action[]; call?: boolean }) {
  const { w } = useWords();
  return (
    <div className="ft-actions" data-single={items.length === 1 || undefined}>
      {items.map(({ id, label, run, on, sign, off }, i) => {
        const playing = player.now.id === id;
        return (
          <button
            key={id}
            data-main={!i || undefined}
            data-call={(call && !i && !playing) || undefined}
            aria-pressed={on}
            disabled={off}
            onClick={(e) => {
              if (playing) return player.stop();
              // "Start" is about to become "Stop".
              freshen(e.currentTarget.parentElement!);
              run();
            }}
          >
            {on === undefined && sign === undefined ? (
              <span aria-hidden="true">{playing ? '■' : '▶'}</span>
            ) : (
              sign
            )}
            {playing ? w('Stop', 'Parar', 'Parar') : label}
          </button>
        );
      })}
    </div>
  );
}

/** Piano or guitar, asked for from the top bar; and a word when no sound came. */
export function Voice({ player }: { player: Player }) {
  const { w } = useWords();
  const panel = useStudio((s) => s.panel);
  const chord = fromSymbol('G');
  return (
    <>
      {player.mute && (
        <p className="ft-mute" role="status">
          {w(
            'The sound did not start. Tap again.',
            'O som não começou. Carrega outra vez.',
            'El sonido no ha empezado. Pulsa otra vez.',
          )}
        </p>
      )}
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
    </>
  );
}

type Screens = Record<string, (props: StepProps) => ReactNode>;
interface StepsProps {
  /** What it is a lesson of, for the styles and the tests. */
  lesson: string;
  /** Its screens in order, and the one that is on. */
  steps: readonly string[];
  step: number;
  /** Another time through is another go at every screen. */
  runs?: number;
  player: Player;
  /** One screen per step, by the step's name. */
  screens: Screens;
  /** What its row of dots is called. */
  label: string;
  /** To a screen of it, or past the last one. */
  go: (to: number) => void;
  /** Back from the first one, to where it was opened from. */
  leave: () => void;
  /** A screen has been done; and it has not, after all. */
  done: (last: boolean) => void;
  undone?: () => void;
  /** The screens played this time through: the others before this one were gone past. */
  played: (step: number) => boolean;
}
/** One screen at a time, the way back and on, and how far along it is: a lesson, or something to practise. */
export function Steps({
  lesson,
  steps,
  step,
  runs = 0,
  player,
  screens,
  label,
  go,
  leave,
  done: did,
  undone,
  played,
}: StepsProps) {
  const { w } = useWords();
  const [done, setDone] = useState('');
  const page = useRef<HTMLDivElement>(null);
  const id = steps[step];
  const here = id + runs;
  const frame = useFresh<HTMLDivElement>(here);
  const last = step === steps.length - 1;
  /** The one way on, green once the screen has been done; until then the same word, quietly. */
  const ready = done === here || played(step);
  const left = steps.filter((_, i) => i < step && !played(i)).length;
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
  const move = (to: number) => {
    stop();
    // Before the first screen is where it was opened from.
    if (to < 0) leave();
    else go(to);
  };
  const props = {
    player,
    done: () => {
      setDone(here);
      did(last);
    },
    undone: () => {
      setDone('');
      undone?.();
    },
  };
  return (
    <div className="ft-frame ft-lesson" ref={frame} data-lesson={lesson} data-step={id}>
      <div className="ft-scroll" ref={page} key={here}>
        <Before.Provider value={ready}>{screens[id](props)}</Before.Provider>
      </div>
      <nav className="ft-foot" aria-label={label}>
        <button onClick={() => move(step - 1)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
        <span
          className="ft-dots"
          role="img"
          aria-label={
            w('Step ', 'Passo ', 'Paso ') +
            (step + 1) +
            w(' of ', ' de ', ' de ') +
            steps.length +
            (left ? ', ' + left + w(' not played yet', ' por tocar', ' sin tocar') : '')
          }
        >
          {steps.map((s, i) => (
            <i
              key={s}
              data-on={played(i) || undefined}
              data-here={i === step || undefined}
              data-left={(i < step && !played(i)) || undefined}
            />
          ))}
        </span>
        <button
          data-ready={ready || undefined}
          data-skip={!ready || undefined}
          onClick={() => move(step + 1)}
        >
          {last ? w('Done', 'Concluir', 'Terminar') : w('Next', 'Seguinte', 'Siguiente')}{' '}
          <span aria-hidden="true">›</span>
        </button>
      </nav>
      <Voice player={player} />
    </div>
  );
}
/** A lesson of the course: where the learner is in it is kept (place.ts). */
export function LessonFrame({ id, player, screens }: { id: LessonId; player: Player; screens: Screens }) {
  const { w } = useWords();
  const { step, runs, screens: played = 0, note: kept = 0, guitar } = usePlace(id);
  // Some lessons have other music for each instrument: a place in the one is none in the other.
  const note = !!guitar === !player.piano ? kept : 0;
  const steps = LESSONS[id];
  const mark = useMemo(() => ({ from: note, keep: keepNote }), [note]);
  return (
    <Bookmark.Provider value={mark}>
      <Steps
        lesson={id}
        steps={steps}
        step={step}
        runs={runs}
        player={player}
        screens={screens}
        label={w('Lesson steps', 'Passos da aula', 'Pasos de la lección')}
        go={(to) => (to === steps.length ? finishLesson() : goToStep(to))}
        // Opened from the Quiz, its first screen leads back there, as the phone's Back does.
        leave={() => (useStudio.getState().away === id ? leaveView() : closeLesson())}
        done={tried}
        played={(i) => !!((played >> i) & 1)}
      />
    </Bookmark.Provider>
  );
}
