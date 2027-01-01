import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { StaffNotation } from '../components/notation/StaffNotation';
import type { StaffLayoutInfo } from '../components/notation/useStaffNotation';
import { staffInkBounds, staffLayout, staffPlan } from '../utils/notationHelpers';
import { useAudio } from '../hooks/useAudio';
import { useAppStore } from '../state/store';
import { midi, nameOf, position, signsOf, tone, type Voicing } from './music';
import type { PitchedNote } from '../core/types/music';
import { stepFrom } from './along';
import { useCapo } from './lesson/neck';
import type { Sign } from './lesson/glyphs';
import { usePlaces } from './lesson/usePlaces';
import { useWords } from './words';
import { useStudio, setStudio } from './session';
import { solfegeName } from '../i18n/solfege';

const white = (n: number) => [0, 2, 4, 5, 7, 9, 11].includes(n % 12);
const whites = Array.from({ length: 88 }, (_, i) => i + 21).filter(white);
const STAFF_HEIGHT = 104;
/** On a black key a long name may stand in two lines, its sign underneath (studio.css): "Sol", "♯". */
const fitted = (name: string, narrow: boolean) =>
  narrow && /..[♯♭]$/.test(name) ? (
    <>
      <b>{name.slice(0, -1)}</b>
      <b>{name.slice(-1)}</b>
    </>
  ) : (
    name
  );
const clip = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
interface Props {
  free: PitchedNote | null;
  grip: Voicing;
  sounding: number[];
  opens: number[];
  target?: number | readonly number[];
  changedPitch?: number;
  /** `silent`: chosen without a finger on it, by the keyboard or on the staff, so whoever listens has it to sound; `staff`: on the staff; `at`: which string and fret. */
  tap: (n: number, silent: boolean, staff?: boolean, at?: { row: number; fret: number }) => void;
  /** The notes shown wear their names. */
  canReveal: boolean;
  /** The finger for the note to press, on its key instead of the name; for several notes, whose is which. */
  finger?: string | ((n: number) => string | undefined);
  /** A question waits for its answer: the notes shown are dots, and no key is named but the one being played. */
  quiet?: boolean;
  /** The notes sound together: written as one stacked chord. */
  stacked?: boolean;
  /** Give the empty room above the staff to the instrument (a small phone, or one held sideways). */
  tight?: boolean;
  /** VexFlow's name for the key signature the staff opens with ("G", "Em"). */
  signature?: string;
  /** The instrument alone, without the staff or the range buttons (a lesson for someone who reads neither). */
  bare?: boolean;
  /** The lowest and highest note (on the guitar, fret) to keep in view, so the board stays still while notes change. */
  hold?: readonly [number, number];
  /** What the last note played was: its sign stands on that key or fret instead of the name. */
  mark?: Mark | readonly Mark[];
  /** One touch is one note: sliding on to the next key plays nothing. */
  still?: boolean;
  /** What a key or fret is called that is not one of the notes shown; "F♯" and the like, unless a lesson writes flats. */
  named?: (n: number) => PitchedNote;
  /** Notes to find one's way from: named where they are. */
  guides?: Voicing;
  /** A scale: with "More frets", every place on the neck where one of its notes is. */
  whole?: boolean;
}
export interface Mark {
  n: number;
  sign: string;
  wrong?: boolean;
  /** Neither right nor wrong: counted on the way. */
  step?: boolean;
  /** Not where the note is asked for. */
  elsewhere?: boolean;
}
export function Board({
  free,
  grip,
  opens,
  sounding,
  target,
  changedPitch,
  tap,
  canReveal,
  finger: fingers,
  quiet,
  stacked,
  signature,
  tight,
  bare,
  hold,
  mark,
  still,
  named = tone,
  guides,
  whole,
}: Props) {
  const { w, lang } = useWords();
  const { notes, stops } = grip;
  const instrument = useAppStore((s) => s.instrument);
  const piano = instrument === 'piano',
    flip = useAppStore((s) => s.neckNutSide === 'right'),
    low = useAppStore((s) => s.neckTopString === 'low');
  const capo = useCapo(),
    held = useAppStore((s) => s.activeNotes),
    sol = useAppStore((s) => s.showSolfege);
  const { range, extra } = useStudio();
  const [layout, layoutChanged] = useState<StaffLayoutInfo | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useLayoutEffect(() => {
    if (!ref.current) return;
    // Known before the first picture: the observer speaks only after it, and the keys would change under the eye.
    if (ref.current.clientWidth) setWidth(ref.current.clientWidth);
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const ns = notes.map(midi);
  const wanted = target === undefined ? [] : [target].flat();
  const marks = mark ? [mark].flat() : [];
  const score = useMemo(() => (free ? [free] : notes), [free, notes]);
  // A chord is written as a chord; while one free note is shown, it stands alone.
  const asChord = !!stacked && !free && notes.length > 1;
  const octave = ns[0] + (ns[0] + 12 <= 108 ? 12 : -12);
  const windowNotes = hold ?? (ns.length === 1 ? [ns[0], octave] : ns);
  const [lo, hi] = [Math.min(...windowNotes), Math.max(...windowNotes)];
  const bottom = whites.filter((k) => k <= lo).length - 1,
    top = whites.findIndex((k) => k >= hi);
  const [minFret, maxFret] = [Math.min, Math.max].map((end) => end(...(hold ?? stops.map((s) => s.fret))));
  const keyCount = Math.min(
    52,
    Math.max(width > 800 ? 15 : width > 540 ? 11 : 8, top - bottom + 1, extra ? 15 : 0),
  );
  const count = piano
    ? keyCount
    : Math.min(23 - capo, Math.max(extra ? Math.max(8, Math.floor(width / 52)) : 4, maxFret - minFret + 1));
  const from = piano ? 0 : capo,
    end = (piano ? whites.length : 23) - count;
  const first = piano
    ? bottom - Math.floor((count - top + bottom - 1) / 2)
    : minFret - Math.floor((count - maxFret + minFret - 1) / 2);
  const start = clip(range ?? first, from, end);
  const visible = whites.slice(start, start + count);
  const frets = Array.from({ length: count }, (_, i) => start + (flip ? count - 1 - i : i));
  const openVisible = !piano && start === capo;
  const openLabel = w('Open', 'Solta', 'Al aire');
  const middle = ns.reduce((a, b) => a + b, 0) / notes.length;
  const { noteOn, noteOff } = useAudio();
  const touches = useRef(new Map<number, number>());
  /** The key or fret the keyboard is on: the instrument is one stop of Tab, and the arrows go along it. */
  const [focused, setFocused] = useState<string | null>(null);
  useEffect(() => {
    const active = touches.current;
    function release() {
      for (const n of active.values()) noteOff(n);
      active.clear();
    }
    window.addEventListener('blur', release);
    return () => {
      release();
      window.removeEventListener('blur', release);
    };
  }, [noteOff, instrument]);
  const release = (id: number) => {
    const n = touches.current.get(id);
    touches.current.delete(id);
    if (n !== undefined && ![...touches.current.values()].includes(n)) noteOff(n);
  };
  const placed = (row?: number, fret?: number) =>
    row === undefined || fret === undefined ? undefined : { row, fret };
  function hit(id: number, n: number, row?: number, fret?: number) {
    if (touches.current.get(id) === n) return;
    release(id);
    touches.current.set(id, n);
    const note = tone(n);
    tap(n, false, false, placed(row, fret));
    void noteOn(note, note.octave, row).then((k) => {
      if (![...touches.current.values()].includes(k)) noteOff(k);
    });
  }
  const idOf = (n: number, row?: number, fret?: number) => (row === undefined ? String(n) : row + '/' + fret);
  /** Where Tab comes in: where it was, or on what is asked for, or on the first note shown. */
  const tabStop = (() => {
    const within = (n: number, stop?: { row: number; fret: number }) =>
      stop ? frets.includes(stop.fret) : n >= visible[0] && n <= visible.at(-1)!;
    const shown = [...notes.keys()].filter((i) => within(ns[i], piano ? undefined : stops[i]));
    const i = shown.find((i) => wanted.includes(ns[i])) ?? shown[0];
    const [row, fret] = (focused ?? '').split('/').map(Number);
    if (focused && within(row, piano ? undefined : { row, fret })) return focused;
    if (i !== undefined) return piano ? idOf(ns[i]) : idOf(ns[i], stops[i].row, stops[i].fret);
    return piano ? idOf(visible[0]) : idOf(0, low ? 0 : 5, frets[0]);
  })();
  function walk(e: KeyboardEvent<HTMLElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('button[data-midi]')];
    const to = stepFrom(
      e.key,
      all.indexOf(e.target as HTMLElement),
      all.length,
      piano ? undefined : frets.length,
    );
    if (to === null) return;
    e.preventDefault();
    all[to].focus();
  }
  const keys = {
    onKeyDown: walk,
    onBlur: (e: React.FocusEvent<HTMLElement>) =>
      !e.currentTarget.contains(e.relatedTarget) && setFocused(null),
  };
  const written = (note: PitchedNote) => (sol && solfegeName(note, lang)) || nameOf(note);
  const openAt = openLabel + (capo ? ' · Capo ' + capo : '');
  /** A key, or a place on the neck, in words. The name written on it comes first, when that is not the letter. */
  const placeOf = (note: PitchedNote, row?: number, fret?: number) =>
    (written(note) === nameOf(note) ? '' : written(note) + ' · ') +
    position(note) +
    (row === undefined
      ? ''
      : ` · ${w('string ', 'corda ', 'cuerda ')}${6 - row} · ` +
        (fret === capo ? openAt : w('fret ', 'traste ', 'traste ') + fret));
  function key(n: number, row?: number, fret?: number) {
    const i = row === undefined ? ns.indexOf(n) : stops.findIndex((s) => s.row === row && s.fret === fret);
    const again = whole && extra && !piano ? notes.find((x) => (midi(x) - n) % 12 === 0) : undefined;
    const selected = i >= 0,
      note = selected
        ? notes[i]
        : again
          ? { ...again, octave: again.octave + (n - midi(again)) / 12 }
          : named(n);
    const text = written(note);
    const open = fret === capo;
    /** The same note, held at another place on the neck: only that one is heard. */
    const elsewhere = row !== undefined && !selected && ns.includes(n);
    const on = held.has(n) || (sounding.includes(n) && !elsewhere);
    const marked = marks.find((m) => m.n === n && !(m.elsewhere && selected));
    const finger = typeof fingers === 'function' ? fingers(n) : fingers;
    // With a finger to it, a note stands in one place only: where that finger goes.
    const asked = wanted.includes(n) && (finger === undefined || selected);
    // Struck again, a key says the next finger, and not the name it just had.
    const byFinger = asked && !!finger && !marked?.wrong;
    /** A name that a round dot has no room for. */
    const wide = (name: string) => !piano && /..[♯♭]?$|[♯♭]$/.test(name);
    const sign = byFinger ? finger : marked ? marked.sign : canReveal || on || wanted.includes(n) ? text : '';
    const guide =
      !!again ||
      (!!guides &&
        (row === undefined
          ? guides.notes.some((x) => midi(x) === n)
          : guides.stops.some((s) => s.row === row && s.fret === fret)));
    return (
      <button
        type="button"
        key={n}
        data-midi={n}
        data-row={row}
        data-chosen={selected || undefined}
        data-open={open || undefined}
        data-change={(selected && n % 12 === changedPitch) || undefined}
        data-on={on || undefined}
        // Lit before it was pressed, it shows the press all the same.
        data-held={(held.has(n) && sounding.includes(n)) || undefined}
        data-target={(selected && wanted.includes(n)) || undefined}
        data-mark={marked ? (marked.wrong ? 'wrong' : marked.step ? 'step' : 'right') : undefined}
        className={piano ? (white(n) ? 'ft-white' : 'ft-black') : 'ft-fret'}
        tabIndex={idOf(n, row, fret) === tabStop ? 0 : -1}
        onFocus={() => setFocused(idOf(n, row, fret))}
        aria-label={
          placeOf(note, row, fret) +
          (asked && finger && finger !== '0' ? ` · ${w('finger', 'dedo', 'dedo')} ${finger}` : '')
        }
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hit(e.pointerId, n, row, fret);
        }}
        onPointerMove={(e) => {
          if (still || !touches.current.has(e.pointerId)) return;
          const b = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLButtonElement>('button[data-midi]');
          if (b) hit(e.pointerId, Number(b.dataset.midi), row === undefined ? row : Number(b.dataset.row));
        }}
        onPointerUp={(e) => release(e.pointerId)}
        onLostPointerCapture={(e) => release(e.pointerId)}
        onPointerCancel={(e) => release(e.pointerId)}
        onClick={(e) => {
          if (e.detail === 0) tap(n, true, false, placed(row, fret));
        }}
      >
        {(selected && (canReveal || quiet)) || on || asked || marked ? (
          <span data-long={wide(sign) || undefined} data-finger={byFinger || undefined}>
            {fitted(sign, piano && !white(n))}
          </span>
        ) : guide ? (
          <em>{(typeof fingers === 'function' && fingers(n)) || text}</em>
        ) : open ? (
          <small data-long={wide(text) || undefined}>{text}</small>
        ) : piano && n % 12 === 0 && !quiet ? (
          <small>{bare || sol ? text : position(note)}</small>
        ) : null}
      </button>
    );
  }
  const colors = useMemo(
    () =>
      Object.fromEntries(
        notes.map((n, i) => [
          i,
          (
            free || changedPitch === undefined
              ? sounding.includes(midi(n)) || held.has(midi(n))
              : midi(n) % 12 === changedPitch
          )
            ? 'var(--ft-fire)'
            : 'var(--ft-green)',
        ]),
      ),
    [notes, sounding, held, changedPitch, free],
  );
  const clef = piano && (free ? midi(free) : middle) < 58 ? 'bass' : 'treble';
  const duration = asChord ? 'w' : 'q';
  const trim = useMemo(() => {
    if (!tight) return 0;
    const plan = staffPlan(score, clef, instrument, true);
    const ink = { annotation: plan.annotation, duration, keySignature: signature, chord: asChord };
    const { staveY } = staffLayout(plan.written, plan.clef, STAFF_HEIGHT, ink);
    return Math.max(0, staveY + staffInkBounds(plan.written, plan.clef, ink).top - 4);
  }, [tight, score, clef, instrument, duration, signature, asChord]);
  const playNote = w('Hear', 'Ouvir', 'Escuchar');
  const place = usePlaces();
  /** The staff, for whoever hears the screen: its clef, its signs, and where each note stands. */
  const described = useMemo(() => {
    const plan = staffPlan(score, clef, instrument, true);
    const signs = signsOf(signature);
    const bottom = plan.clef === 'treble' ? 30 : 18;
    const at = (x: PitchedNote) => ('CDEFGAB'.indexOf(x.natural) + 7 * x.octave - bottom) / 2;
    const sign = (x: PitchedNote) =>
      signature ? undefined : ({ '#': '♯', b: '♭' } as Record<string, Sign>)[x.accidental];
    return [
      w('Staff: ', 'Pauta: ', 'Pentagrama: ') +
        (plan.clef === 'treble'
          ? w('treble clef', 'clave de Sol', 'clave de Sol')
          : w('bass clef', 'clave de Fá', 'clave de Fa')),
      plan.annotation &&
        w(
          'sounds an octave lower than written',
          'soa uma oitava abaixo do que está escrito',
          'suena una octava por debajo de lo escrito',
        ),
      !!signs &&
        Math.abs(signs) +
          ' ' +
          (signs > 0
            ? w('sharp', 'sustenido', 'sostenido') + (signs > 1 ? 's' : '')
            : signs < -1
              ? w('flats', 'bemóis', 'bemoles')
              : w('flat', 'bemol', 'bemol')),
      plan.written.map((x) => place(at(x), sign(x))).join(asChord ? ' + ' : ', '),
    ]
      .filter(Boolean)
      .join('. ');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `w` and `place` change with the language only
  }, [score, clef, instrument, signature, asChord, lang]);
  const sideways = !piano && flip ? -1 : 1;
  /** The place to play next, for whoever does not see it lit. */
  const asked = notes.findIndex((x) => wanted.includes(midi(x)));
  const slide = (by: number) =>
    setStudio({ range: clip(start + by * Math.max(1, Math.floor(count / 2)), from, end) });
  return (
    <div className="ft-board" ref={ref}>
      <p className="sr-only" aria-live="polite">
        {asked >= 0 &&
          canReveal &&
          w('Next: ', 'A seguir: ', 'Ahora: ') + placeOf(notes[asked], stops[asked]?.row, stops[asked]?.fret)}
      </p>
      {!bare && (
        <div className="ft-score-scroll">
          <div
            className="ft-staff"
            style={{ minWidth: Math.min(700, 46 + notes.length * 33), marginTop: -trim }}
          >
            <StaffNotation
              described={described}
              notes={score}
              height={STAFF_HEIGHT}
              clef={clef}
              followInstrument
              noteColors={colors}
              onLayout={layoutChanged}
              chord={asChord}
              duration={duration}
              keySignature={signature}
              minNoteStartX={asChord ? width / 2 - 12 : undefined}
            />
            {score.map((note, i) => {
              // Under a stacked chord the names stand in a row, lowest note first.
              const spread = Math.min(56, (width - 24) / score.length);
              const middleX = clip(
                layout?.chordX ?? width / 2,
                (spread * score.length) / 2,
                width - (spread * score.length) / 2,
              );
              const x = asChord
                ? middleX + (i - (score.length - 1) / 2) * spread
                : (layout?.xs[i] ?? (width * (i + 0.5)) / score.length);
              const step = asChord
                ? spread
                : layout?.xs.length === score.length
                  ? Math.min(64, ...layout.xs.slice(1).map((v, k) => v - layout.xs[k]))
                  : 32;
              return (
                <button
                  type="button"
                  key={i}
                  data-score={midi(note)}
                  data-change={(!free && midi(note) % 12 === changedPitch) || undefined}
                  aria-label={playNote + ' ' + position(note)}
                  style={{ left: x, width: Math.max(23, step) }}
                  onClick={() => tap(midi(note), true, true)}
                >
                  <span>{quiet && !canReveal ? '' : (sol && solfegeName(note, lang)) || nameOf(note)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {piano ? (
        <div
          className="ft-piano"
          role="group"
          aria-label={w('Piano keys', 'Teclas do piano', 'Teclas del piano')}
          style={{ '--keys': visible.length } as React.CSSProperties}
          {...keys}
        >
          {visible.map((n, i) => (
            <div key={n}>
              {key(n)}
              {i < visible.length - 1 && !white(n + 1) && key(n + 1)}
            </div>
          ))}
        </div>
      ) : (
        <div className="ft-guitar" data-nut={openVisible ? (flip ? 'right' : 'left') : undefined}>
          <div className="ft-numbers">
            {frets.map((f) => (
              <span key={f} className={f === capo ? 'ft-open' : undefined}>
                {f === capo ? (capo ? 'Capo ' + capo : openLabel) : f}
              </span>
            ))}
          </div>
          <div
            className="ft-neck"
            role="group"
            aria-label={w('Guitar neck', 'Braço da guitarra', 'Mástil de la guitarra')}
            {...keys}
          >
            {opens.map((_, i) => {
              const row = low ? i : 5 - i;
              return (
                <div
                  key={row}
                  className="ft-string"
                  style={{ '--thread': 2.85 - 0.36 * row + 'px' } as React.CSSProperties}
                >
                  {!openVisible && <b>{nameOf(tone(opens[row] + capo))}</b>}
                  {frets.map((f) => (
                    <div
                      key={f}
                      className={f === capo ? 'ft-open' : 'ft-space'}
                      data-inlay={
                        (f !== capo && i === 3 && [3, 5, 7, 9, 12, 15, 17, 19, 21].includes(f)) || undefined
                      }
                    >
                      {key(opens[row] + f, row, f)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!bare && (
        <div className="ft-range">
          <button
            aria-label={w('Move left', 'Mover para a esquerda', 'Mover a la izquierda')}
            disabled={sideways === 1 ? start === from : start === end}
            onClick={() => slide(-sideways)}
          >
            ‹
          </button>
          <button
            aria-label={w('Centre on notes', 'Centrar nas notas', 'Centrar en las notas')}
            onClick={() => setStudio({ range: null })}
          >
            {range !== null ? '↺ ' : ''}
            {piano
              ? position(tone(visible[0])) + ' – ' + position(tone(visible.at(-1)!))
              : w('Frets', 'Trastes', 'Trastes') + ' ' + start + ' – ' + (start + count - 1)}
          </button>
          <button
            aria-label={w('Move right', 'Mover para a direita', 'Mover a la derecha')}
            disabled={sideways === 1 ? start === end : start === from}
            onClick={() => slide(sideways)}
          >
            ›
          </button>
          <button onClick={() => setStudio({ extra: !extra, range: null })}>
            {extra
              ? w('↤  Fit', '↤  Ajustar', '↤  Ajustar')
              : piano
                ? w('↔  More keys', '↔  Mais teclas', '↔  Más teclas')
                : w('↔  More frets', '↔  Mais trastes', '↔  Más trastes')}
          </button>
        </div>
      )}
    </div>
  );
}
