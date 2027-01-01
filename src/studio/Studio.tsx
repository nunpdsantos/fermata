import { useEffect, useMemo, useRef, useState } from 'react';
import { subscribeExternalNotes } from '../services/externalNotes';
import { useAppStore } from '../state/store';
import { CircleOfFifths } from '../components/theory/CircleOfFifths';
import { ProgressionHost } from '../components/explore/ProgressionHost';
import { useGlossaryUi } from '../glossary/glossaryUi';
import { keyFacts } from '../components/explore/keyFacts';
import {
  keyChords,
  keyLine,
  moveBy,
  panelKeyFor,
  presetKeyFor,
  readChords,
  readSymbol,
  relativeKey,
  symbolFor,
} from '../components/explore/progression/progressionModel';
import { keyLineSentences } from '../components/explore/progression/progressionText';
import { startLoop, stopLoop, useLoopState } from '../components/explore/progression/loopController';
import {
  useProgressionPanelOpen,
  closeProgressionPanel,
  useProgressionOffer,
  setProgressionOffer,
} from '../state/progressionPanel';
import { getPitchClass as pc } from '../core/constants/notes';
import type { Chord, PitchedNote } from '../core/types/music';
import { buildChord, getDiatonicChordsForScale } from '../core/constants/chords';
import { buildScale } from '../core/constants/scales';
import { preferredRootSpelling } from '../core/utils/degreeSpelling';
import { resumeAudio, playTimedNotes, cancelScheduledAudio, setMasterVolume } from '../core/services/audio';
import { getSynthConfig } from '../services/synthConfig';
import { qualityName } from '../utils/qualityName';
import { Back } from './Back';
import { Board } from './Board';
import { Explain } from './Explain';
import { explained } from './explained';
import { Panels } from './Panels';
import { remember, setStudio, useStudio, showPath, showTopic, subjects } from './session';
import { leaveTool } from './ways';
import { getKeySignatureForScale } from '../utils/notationHelpers';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  chordSymbol,
  fromSymbol,
  guitarVoicings,
  interpret,
  keyboardVoicings,
  comingDown,
  locate,
  midi,
  nameOf,
  nearestGrip,
  otherName,
  spelledNotes,
  position,
  roots,
  span,
  stepNotes,
  tone,
  tuningFor,
  base,
  mod,
  type Voicing,
} from './music';
import {
  compareMinor,
  EXAMPLE as example,
  openSubject,
  selectChord,
  selectScale,
  startSong,
} from './actions';
import { useWords } from './words';

/** From a minor second to an octave, in half steps. */
const DISTANCES = Array.from({ length: 12 }, (_, i) => i + 1);

/** The same notes from the same one, in whichever octave. */
const soundOf = (notes: readonly PitchedNote[]) =>
  notes.length ? [pc(notes[0]), ...new Set(notes.map(pc).sort((a, b) => a - b))].join() : '';

export default function Studio() {
  const { topic, path, panel, variant, symbol, single, interval, index } = useStudio();
  const words = useWords();
  const { w, t, lang, labels, distance, inversion, noteName, noteLabel, keyName, halfSteps } = words;
  const key = useAppStore((s) => s.selectedKey),
    scale = useAppStore((s) => s.selectedScale);
  const selected = useAppStore((s) => s.selectedChord),
    bass = useAppStore((s) => s.chordInversion);
  const voice = useAppStore((s) => s.instrument),
    piano = voice === 'piano';
  const tuning = useAppStore((s) => s.guitarTuningId),
    capo = useAppStore((s) => s.capoFret);
  const volume = useAppStore((s) => s.volume),
    preset = useAppStore((s) => s.synthPreset);
  const saved = useAppStore((s) => s.progression),
    song = saved ?? example;
  const loop = useLoopState(),
    panelOpen = useProgressionPanelOpen(),
    offer = useProgressionOffer();
  // A phone held sideways: the staff gives its empty room to the instrument.
  const sideways = useMediaQuery('(max-height: 525px) and (min-width: 555px)');
  const small = useMediaQuery('(max-height: 600px) and (orientation: portrait)');
  const notes = topic === 'notes',
    intervals = topic === 'intervals',
    chords = topic === 'chords',
    keys = topic === 'keys',
    scales = topic === 'scales',
    sequence = topic === 'progressions';
  const exploring = path === 'explore';
  const info = keyFacts(key, scale, t, noteLabel);
  const keyMode = panelKeyFor(key, scale).key;
  const progression = useMemo(() => readChords(song.chords), [song]);
  /** All its chords were taken out: there is nothing to hear, show or ask about until one is chosen. */
  const bare = sequence && !progression.length;
  // Come back to with none of one's own: the example, in the key that is on.
  useEffect(() => {
    if (sequence && !saved) startSong();
  }, [sequence, saved]);
  /** The key the chords are counted in, as their editor counts them: B♭m E♭m Fm is i–iv–v of B♭ minor, also from D♭ major. */
  const countKey = (sequence && presetKeyFor(song.chords, keyMode)) || keyMode;
  const cursor = Math.min(loop.index ?? index, Math.max(0, progression.length - 1));
  const {
    plain: chord,
    actual,
    inversion: inv,
  } = useMemo(() => {
    if (sequence && progression[cursor]) return interpret(progression[cursor]);
    return selected && chords ? interpret(selected, bass) : fromSymbol(symbol);
  }, [sequence, progression, cursor, selected, chords, bass, symbol]);
  const opens = useMemo(() => tuningFor(tuning), [tuning]);
  const [anchor, shift] = useState<{ topic: string; value: number } | null>(null);
  const tonic = chords ? chord.root : key;
  const centred = anchor?.topic === topic && mod(anchor.value) === pc(tonic) ? anchor.value : base(tonic);
  const rootPitch = piano
    ? centred
    : centred - 12 < opens[0] + capo
      ? centred < opens[0] + capo
        ? centred + 12
        : centred
      : centred - 12;
  const [low, high] = span(piano, opens, capo);
  const chosen = Math.max(low, Math.min(single, high));
  const voicings = useMemo((): Voicing[] => {
    if (bare) return [{ notes: [], stops: [] }];
    if (chords || sequence)
      return piano
        ? keyboardVoicings(actual, chords ? centred : base(actual.root))
        : guitarVoicings(actual, tuning, capo);
    const melody = notes ? [tone(chosen)] : stepNotes(key, scale, intervals ? interval : null, rootPitch);
    return [piano ? { notes: melody, stops: [] } : locate(melody, opens, capo)];
  }, [
    bare,
    chords,
    sequence,
    piano,
    actual,
    centred,
    tuning,
    capo,
    notes,
    chosen,
    key,
    scale,
    intervals,
    interval,
    rootPitch,
    opens,
  ]);
  const vi = chords ? Math.min(variant, voicings.length - 1) : 0,
    grip: Voicing = voicings[vi];
  const [flash, light] = useState<number[]>([]),
    [playing, mark] = useState('');
  const [attempt, answer] = useState({ id: '', i: 0, miss: '' });
  const [practice, practise] = useState(false);
  const [changedChord, setChangedChord] = useState('');
  // The answer given: which note was played, and whether it answers the question.
  const [response, reply] = useState({ id: '', value: '', played: 60 });
  const listen = (value: string, played = 60) => reply({ id: attemptId, value, played });
  // The shape a major / minor comparison started from, to come back to.
  const [pair, setPair] = useState<{ voice: string; symbol: string; variant: number } | null>(null);
  const [free, played] = useState<PitchedNote | null>(null);
  const attemptId = topic + '/' + voice + '/' + grip.notes.map(midi).join();
  const heard = response.id === attemptId ? response.value : '';
  const step = attempt.id === attemptId ? attempt.i : 0;
  const target = practice && !exploring ? grip.notes[step] : undefined;
  const shown = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      stopLoop('closed');
      cancelScheduledAudio();
      useGlossaryUi.getState().close();
    },
    [],
  );
  useEffect(() => {
    if (panelOpen) {
      showTopic('progressions');
      setStudio({ path: 'explore', index: 0, panel: null });
      closeProgressionPanel();
    }
  }, [panelOpen]);
  // The chords asked for arrive a moment after the panel. They take the place
  // of Studio's own example; a progression the learner made is only ever
  // replaced by their answer.
  useEffect(() => {
    if (!offer) return;
    const mine = useAppStore.getState().progression;
    if (mine && mine.chords.join(' ') === useStudio.getState().made) {
      const { take, ...theirs } = offer;
      take?.();
      useAppStore.getState().setProgression({ ...mine, ...theirs, chords: [...offer.chords] });
      setProgressionOffer(null);
    } else setStudio({ panel: 'song' });
  }, [offer]);
  // Closed without an answer: they keep their own.
  const editing = panel === 'song';
  useEffect(() => (editing ? () => setProgressionOffer(null) : undefined), [editing]);
  useEffect(() => {
    if (chords && selected) {
      const s = symbolFor(actual);
      if (s && s !== symbol) setStudio({ symbol: s });
    }
  }, [selected, actual, chords, symbol]);
  /** What sounds, as `soundOf` names it. */
  const sounds = useRef('');
  // Another scale, distance or chord was chosen while the one before was still being played, note by note.
  const shownNow = soundOf(grip.notes);
  useEffect(() => {
    if (!notes && !sequence && (playing === 'line' || playing === 'down') && sounds.current !== shownNow)
      stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- when what is shown changes
  }, [shownNow]);
  useEffect(() => {
    if (!free) return;
    const timeout = setTimeout(() => played(null), 1300);
    return () => clearTimeout(timeout);
  }, [free]);
  useEffect(() => {
    shown.current?.scrollTo(0, 0);
  }, [topic, path]);
  function stop() {
    stopLoop();
    cancelScheduledAudio();
    mark('');
    light([]);
    played(null);
  }
  function play(g: Voicing, kind = 'chord') {
    stop();
    sounds.current = soundOf(g.notes);
    const line = kind === 'line' || kind === 'down' || !!g.broken;
    const pitches = kind === 'down' ? [...g.notes].reverse() : g.notes;
    if (!pitches.length) return;
    setMasterVolume(volume);
    void resumeAudio().catch(() => undefined);
    mark(kind);
    playTimedNotes(
      pitches.map((note, i) => ({
        note,
        at: line ? i * 0.44 : piano ? 0 : i * 0.022,
        duration: line ? 0.72 : 1.4,
        // The shape on the neck: each note on the string it is shown on.
        string: g.stops[kind === 'down' ? pitches.length - 1 - i : i]?.row,
      })),
      getSynthConfig(preset),
      {
        onNotePlay: (i) => light(line ? [midi(pitches[i])] : pitches.map(midi)),
        onComplete: () => {
          light([]);
          mark('');
        },
      },
    );
  }
  const hear = (n: PitchedNote) => play({ notes: [n], stops: [] }, 'note');
  function chordGrips(c: Chord, octave = base(c.root)) {
    return piano ? keyboardVoicings(c, octave) : guitarVoicings(c, tuning, capo);
  }
  function choose(c: Chord, i = 0) {
    const data = interpret(c, i);
    shift(null);
    practise(false);
    setChangedChord('');
    selectChord(c, i);
    play(chordGrips(data.actual)[0]);
  }
  function changeVoicing(delta: number) {
    const v = (vi + delta + voicings.length) % voicings.length;
    setStudio({ variant: v, range: null });
    play(voicings[v]);
  }
  function runSong(list = progression) {
    const voices = new Map(list.map((c) => [c, chordGrips(interpret(c).actual)[0].notes]));
    startLoop(list, song.bpm, song.beats, (c) => voices.get(c)!);
  }
  function transpose(delta: -1 | 1) {
    const looping = loop.playing;
    stop();
    setStudio({ range: null });
    if (notes) {
      const value = Math.max(low, Math.min(high, chosen + delta));
      setStudio({ single: value });
      hear(tone(value));
      return;
    }
    const next = centred + delta;
    if (chords) {
      const src = symbolFor(actual);
      if (!src) return;
      const newKey = moveBy(
        chord.root,
        chord.quality.startsWith('minor') ? 'natural_minor' : 'major',
        [src],
        delta,
      );
      const moved = newKey.symbols[0] && readSymbol(newKey.symbols[0]);
      if (!moved) return;
      const nextGrips = chordGrips(interpret(moved).actual, next);
      const costs = nextGrips.map(
        (v) =>
          Math.abs(v.notes.length - grip.notes.length) * 14 +
          v.notes.reduce(
            (s, n, i) => s + Math.abs(midi(n) - midi(grip.notes[i] ?? n) - delta) * (i ? 1 : 3),
            0,
          ),
      );
      const which = piano ? Math.min(vi, nextGrips.length - 1) : costs.indexOf(Math.min(...costs));
      shift({ topic, value: next });
      selectChord(moved, 0, which);
      play(nextGrips[which]);
      return;
    }
    if (sequence) {
      const moved = moveBy(key, scale, song.chords, delta);
      if (moved.symbols.length !== song.chords.length) return;
      useAppStore.getState().setProgression({ ...song, chords: moved.symbols });
      selectScale(moved.root, scale);
      const list = readChords(moved.symbols);
      if (looping) runSong(list);
      else if (list.length) play(chordGrips(interpret(list[cursor]).actual)[0]);
      return;
    }
    const root = preferredRootSpelling(pc(key) + delta + 12, scale);
    selectScale(root, scale);
    shift({ topic, value: next });
    const line = stepNotes(
      root,
      scale,
      intervals ? interval : null,
      piano ? next : next - 12 < low ? next : next - 12,
    );
    play({ notes: line, stops: [] }, 'line');
  }
  function go(sub: typeof topic) {
    if (sub === topic) return;
    stop();
    practise(false);
    setChangedChord('');
    listen('');
    shift(null);
    openSubject(sub);
  }
  const compare = chords && !inv && !chord.bassNote && ['major', 'minor'].includes(chord.quality);
  const home = sequence ? countKey.root : key;
  /** Another question of the same kind, about something else. */
  const any = <T,>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)];
  /** The question, or the two chords side by side, about what is on the instrument: Back is that again. */
  function ask(about: 'question' | 'compare') {
    const over = remember();
    stop();
    listen('');
    practise(false);
    setChangedChord('');
    // Standing on its root there is nothing to find: the question is about its lowest note.
    if (about === 'question' && compare) selectChord(chord, any([1, 2]));
    showPath('try');
    setStudio({ over });
  }
  function another() {
    shown.current?.scrollTo(0, 0);
    stop();
    listen('');
    shift(null);
    practise(false);
    setChangedChord('');
    const root = any(roots.filter((n) => !n.accidental && pc(n) !== pc(tonic)));
    if (notes) {
      const near = Array.from({ length: 25 }, (_, i) => (piano ? 48 : low + 8) + i);
      setStudio({ single: any(near.filter((n) => n % 12 !== chosen % 12)), range: null });
    } else if (chords) selectChord(buildChord(root, any(['major', 'minor'])), any([1, 2]));
    else {
      if (intervals) setStudio({ interval: any(DISTANCES.filter((n) => n !== interval)) });
      selectScale(root, scales || keys ? any(['major', 'natural_minor']) : scale);
    }
  }
  function tap(value: number, silent: boolean, staff = false) {
    const n = grip.notes.find((x) => midi(x) === value) ?? tone(value);
    if (changedChord) setChangedChord('');
    if (silent) hear(n);
    else {
      stop();
      if (!grip.notes.includes(n)) played(n);
    }
    if (notes && !target && exploring) {
      setStudio({ single: value });
      return;
    }
    if (target && !staff) {
      const correct = value === midi(target);
      answer({ id: attemptId, i: correct ? step + 1 : step, miss: correct ? '' : position(n) });
    } else if (!exploring && !practice && !staff) {
      // The staff is there to be heard: only the instrument answers.
      // On the introductory triad the instrument is free to play, without a right or wrong answer.
      if (compare) return;
      const matching = chords
        ? // By ear, on an instrument without marks: the note is what is heard, wherever it is played.
          pc(n) === pc(grip.notes[0])
        : notes
          ? pc(n) === chosen % 12 && value !== chosen
          : intervals
            ? value === midi(grip.notes[1])
            : scales
              ? grip.notes.some(
                  (x, i) => i > 0 && midi(x) - midi(grip.notes[i - 1]) === gap && value === midi(x),
                )
              : pc(n) === pc(home);
      listen(matching ? 'yes' : 'no', value);
    }
  }

  useEffect(() =>
    subscribeExternalNotes((e) => {
      if (
        e.on &&
        !panel &&
        !useAppStore.getState().quickSearchOpen &&
        !document.querySelector('[role="dialog"]')
      )
        tap(e.midi, false);
    }),
  );
  const quality = (q: string) => ' ' + qualityName(q, lang).toLocaleLowerCase();
  const title = notes
    ? position(tone(chosen))
    : intervals
      ? grip.notes.map(noteName).join(' – ')
      : chords
        ? !inv && !chord.bassNote && ['major', 'minor'].includes(chord.quality)
          ? noteLabel(chord.root) + quality(chord.quality)
          : chordSymbol(actual)
        : sequence
          ? keyName(countKey.root, countKey.mode === 'major' ? 'major' : 'natural_minor')
          : keyName(key, scale);
  const gap = Math.min(...grip.notes.slice(1).map((n, i) => midi(n) - midi(grip.notes[i])));
  const fit = sequence ? keyLine(progression, countKey) : null;
  const other = notes ? otherName(tone(chosen)) : null;
  const songInfo = fit ? keyLineSentences(fit, progression, t, lang) : null;
  const facts = notes
    ? (440 * 2 ** ((chosen - 69) / 12)).toFixed(2) +
      ' Hz' +
      (chosen === 60 ? w(' · Middle C', ' · Dó central', ' · Do central') : '') +
      (other ? w(' · also ', ' · também ', ' · también ') + noteName(other) : '')
    : intervals
      ? distance(interval) + ' · ' + halfSteps(interval)
      : chords
        ? spelledNotes(actual, grip).map(noteName).join(' · ')
        : sequence
          ? songInfo?.current
          : keys
            ? [info.signatureText, info.relative].filter(Boolean).join(' · ')
            : (playing === 'down'
                ? [...comingDown(grip, key, scale, opens, capo).notes].reverse()
                : grip.notes
              )
                .map(noteName)
                .join(' · ');
  const canPlayBack = !sequence && !keys;
  const comparing = compare && !practice && !exploring;
  const changed = comparing && changedChord === chordSymbol(chord);
  const minor = chord.quality === 'minor';
  const compareText = changed ? (
    <>
      <strong>
        {noteName(compareMinor(chord).notes[1])} → {noteName(chord.notes[1])}
      </strong>
      {minor
        ? w('Down one half step', 'Desce meio-tom', 'Baja un semitono')
        : w('Up one half step', 'Sobe meio-tom', 'Sube un semitono')}
    </>
  ) : (
    chord.notes.map(noteName).join('  ·  ')
  );
  const firstNote = grip.notes[0] ?? tone(rootPitch);
  const inTheBass =
    noteName(firstNote) +
    w(' is in the bass. ', ' é o baixo. ', ' está en el bajo. ') +
    (chord.bassNote ? chordSymbol(actual) : inversion(inv)) +
    '.';
  const guide =
    practice && canPlayBack
      ? target
        ? w('Play it back', 'Toca de memória', 'Toca de memoria')
        : w('You played it!', 'Conseguiste!', '¡Lo has conseguido!')
      : compare
        ? title
        : chords
          ? w('Which note is lowest?', 'Qual é a nota mais grave?', '¿Cuál es la nota más grave?')
          : notes
            ? w('Find another ', 'Encontra outro ', 'Encuentra otro ') + noteName(firstNote)
            : intervals
              ? w('Which note is higher?', 'Qual é a nota mais aguda?', '¿Cuál es la nota más aguda?')
              : keys || sequence
                ? w('Which note feels like home?', 'Qual é a tónica?', '¿Cuál es la tónica?')
                : w('Find the smallest step', 'Encontra o menor passo', 'Encuentra el paso menor');
  const solved = heard === 'yes';
  // A question waits for its answer: until then nothing on screen may give it away.
  const answering = path === 'try';
  const asking = answering && !practice && !compare && !solved;
  /** The lowest note is asked for by ear: the chord is on the staff and the instrument only once it has been tried. */
  const unseen = asking && chords && !heard;
  const places = piano ? grip.notes.map(midi) : grip.stops.map((s) => s.fret);
  // What a right answer teaches: about the note just played, not the one shown.
  function confirmation() {
    const value = response.played;
    const at = grip.notes.findIndex((n) => midi(n) === value);
    if (notes) {
      const octaves = Math.abs(value - chosen) / 12;
      return (
        position(tone(value)) +
        w(' is the same note, ', ' é a mesma nota, ', ' es la misma nota, ') +
        octaves +
        ' ' +
        (octaves === 1 ? w('octave', 'oitava', 'octava') : w('octaves', 'oitavas', 'octavas')) +
        (value > chosen ? w(' higher.', ' acima.', ' más arriba.') : w(' lower.', ' abaixo.', ' más abajo.'))
      );
    }
    if (chords) return inTheBass;
    if (scales && at > 0)
      return (
        noteName(grip.notes[at - 1]) +
        ' → ' +
        noteName(grip.notes[at]) +
        w(' is the smallest step: ', ' é o menor passo: ', ' es el paso menor: ') +
        halfSteps(gap) +
        '.'
      );
    if (keys || sequence)
      return (
        noteName(home) +
        w(
          ' is the tonic, the note the key comes home to.',
          ' é a tónica, a nota a que a tonalidade regressa.',
          ' es la tónica, la nota a la que vuelve la tonalidad.',
        )
      );
    return facts + '.';
  }
  const message =
    practice && canPlayBack
      ? target
        ? (attempt.id === attemptId && attempt.miss ? attempt.miss + ' → ' : '') +
          w('Play ', 'Toca ', 'Toca ') +
          position(target) +
          ' · ' +
          (step + 1) +
          ' / ' +
          grip.notes.length
        : grip.notes.map(position).join(' · ')
      : compare
        ? compareText
        : solved
          ? w('Yes. ', 'Certo. ', 'Correcto. ') + confirmation()
          : heard === 'no'
            ? w(
                'Listen again and try another note.',
                'Ouve de novo e tenta outra nota.',
                'Escucha de nuevo y prueba otra nota.',
              )
            : chords
              ? // Without the note after the stroke: that is the answer.
                chordSymbol(chord.bassNote ? { ...chord, bassNote: undefined } : chord) +
                ' · ' +
                w(
                  'Play the chord. Tap the lowest note you hear.',
                  'Ouve o acorde. Toca na nota mais grave.',
                  'Escucha el acorde y toca la nota más grave.',
                )
              : notes
                ? w(
                    'Find the same note in another octave.',
                    'Encontra a mesma nota noutra oitava.',
                    'Busca la misma nota en otra octava.',
                  )
                : intervals
                  ? w(
                      'Play both, then tap the higher one.',
                      'Ouve as duas e toca na mais aguda.',
                      'Escucha las dos y toca la más aguda.',
                    )
                  : keys || sequence
                    ? w(
                        'Listen, then play the tonic on the instrument.',
                        'Ouve e toca a tónica no instrumento.',
                        'Escucha y toca la tónica en el instrumento.',
                      )
                    : w(
                        'Play the scale. Tap the higher note of the smallest step.',
                        'Ouve a escala e toca a nota superior do menor passo.',
                        'Escucha la escala y toca la nota superior del paso menor.',
                      );
  /** The chords of the scale on screen: harmonic and melodic minor raise notes, and with them some chords. */
  const inKey = ['harmonic_minor', 'melodic_minor'].includes(scale)
    ? getDiatonicChordsForScale(buildScale(key, scale))
    : keyChords(keyMode);
  const circle = keys && !asking && (
    <div className="ft-circle">
      <CircleOfFifths signatureInFacts />
      <div className="ft-degrees">
        {inKey.map(({ chord: c, numeral }) => (
          <button
            key={numeral}
            onClick={() => {
              choose(c);
              showPath('explore');
            }}
          >
            <span>{numeral}</span>
            {chordSymbol(c)}
          </button>
        ))}
      </div>
      <div className="ft-key-facts">
        {info.facts.map((f) => (
          <button
            key={f.id}
            disabled={f.id === 'signature'}
            onClick={() => {
              if (f.id === 'relative') {
                const r = relativeKey(keyMode);
                selectScale(r.root, r.mode === 'major' ? 'major' : 'natural_minor');
              } else if (f.id === 'parent') selectScale(keyMode.root, 'major');
              else selectScale(preferredRootSpelling(pc(key) + (f.id === 'dominant' ? 7 : 5), scale), scale);
            }}
          >
            <small>{f.label}</small>
            {f.value}
          </button>
        ))}
      </div>
    </div>
  );
  const missing = chords
    ? actual.notes.filter((n) => !grip.notes.some((x) => pc(x) === pc(n))).map(noteName)
    : [];
  const explanation = () =>
    explained(words, {
      topic,
      piano,
      asking,
      name: title,
      notes: grip.notes,
      key,
      scale,
      interval,
      chord,
      bass:
        inTheBass +
        (missing.length
          ? w(' This shape leaves out ', ' Esta forma deixa de fora ', ' Esta forma deja fuera ') +
            missing.join(' · ') +
            '.'
          : ''),
      chords: progression,
      chordsKey: countKey,
      fit: [songInfo?.current, songInfo?.better].filter(Boolean).join(' '),
    });
  const action = (i: number) => {
    if (sequence) return i ? song.bpm + ' bpm' : w('Loop chords', 'Repetir acordes', 'Repetir acordes');
    if (notes)
      return i
        ? chosen + 12 <= high
          ? w('Octave up', 'Oitava acima', 'Una octava más')
          : w('Octave down', 'Oitava abaixo', 'Una octava menos')
        : w('Play note', 'Ouvir nota', 'Oír nota');
    if (intervals) return i ? w('Together', 'Juntas', 'Juntas') : w('One by one', 'Uma a uma', 'Una a una');
    if (!chords) return i ? w('Descend', 'Descer', 'Descender') : w('Ascend', 'Subir', 'Ascender');
    if (comparing) {
      if (!i) return w('Play ', 'Ouvir ', 'Oír ') + nameOf(chord.root) + quality(chord.quality);
      return minor
        ? w('Try major', 'Ouvir maior', 'Probar mayor')
        : w('Try minor', 'Ouvir menor', 'Probar menor');
    }
    return i ? w('Arpeggio', 'Arpejo', 'Arpegio') : w('Play chord', 'Ouvir acorde', 'Oír acorde');
  };
  const active = sequence
    ? loop.playing
      ? 0
      : -1
    : playing === 'down' || (chords && playing === 'line') || (intervals && playing === 'chord')
      ? 1
      : playing && playing !== 'note'
        ? 0
        : -1;
  function act(i: number) {
    if (comparing) {
      if (i === 0) {
        play(grip);
      } else {
        const next = compareMinor(chord);
        const grips = chordGrips(next, centred);
        // On the neck, the shape where one finger moves; back again, the shape it came from.
        const back =
          pair?.voice === voice && pair.symbol === chordSymbol(next) && pair.variant < grips.length;
        const to = back ? pair.variant : piano ? 0 : nearestGrip(grip, grips);
        setPair({ voice, symbol: chordSymbol(chord), variant: vi });
        selectChord(next, 0, to);
        setChangedChord(chordSymbol(next));
        play(grips[to], 'compare');
      }
      return;
    }
    if (active === i) {
      stop();
      return;
    }
    if (sequence) {
      if (i) setStudio({ panel: 'song' });
      else {
        stop();
        runSong();
      }
      return;
    }
    if (notes && i) {
      const n = chosen + (chosen + 12 <= high ? 12 : -12);
      setStudio({ single: n, range: null });
      hear(tone(n));
      return;
    }
    play(
      scales && i ? comingDown(grip, key, scale, opens, capo) : grip,
      notes
        ? 'chord'
        : intervals
          ? i
            ? 'chord'
            : 'line'
          : chords
            ? i
              ? 'line'
              : 'chord'
            : i
              ? 'down'
              : 'line',
    );
  }
  const disable = (by: number) =>
    notes
      ? chosen + by < low || chosen + by > high
      : sequence
        ? false
        : centred + by < 40 || centred + by > 74 || (chords && !symbolFor(actual));
  const secondary = (label: string, onClick: () => void) => (
    <button className="ft-link" onClick={onClick}>
      {label} <span>→</span>
    </button>
  );
  return (
    <div className="ft-frame" data-topic={topic} data-path={path}>
      <div className="ft-scroll" ref={shown}>
        <div className="ft-page">
          <section className="ft-controls">
            <div className="ft-context">
              <Back onClick={leaveTool} />
              {secondary(w('Explain this', 'Explicar', 'Explícame'), () => setStudio({ panel: 'explain' }))}
            </div>
            {exploring ? (
              <>
                <div className="ft-head">
                  <h1>
                    <button
                      data-testid="studio-title"
                      onClick={() => setStudio({ panel: sequence ? 'song' : 'choose' })}
                      data-long={title.length > 11 || undefined}
                    >
                      {title}
                      <span>⌄</span>
                    </button>
                  </h1>
                  <div className="ft-transpose">
                    <button
                      disabled={disable(-1)}
                      aria-label={w('Transpose down', 'Transpor para baixo', 'Bajar un semitono')}
                      onClick={() => transpose(-1)}
                    >
                      −
                    </button>
                    <button
                      disabled={disable(1)}
                      aria-label={w('Transpose up', 'Transpor para cima', 'Subir un semitono')}
                      onClick={() => transpose(1)}
                    >
                      +
                    </button>
                    <small>{w('Transpose', 'Transpor', 'Transportar')}</small>
                  </div>
                </div>
                {chords ? (
                  <div className="ft-variants">
                    <button disabled={!!chord.bassNote} onClick={() => setStudio({ panel: 'bass' })}>
                      {chord.bassNote
                        ? nameOf(firstNote) + ' ' + w('bass', 'baixo', 'bajo')
                        : inversion(inv) + ' ⌄'}
                    </button>
                    <div>
                      <button
                        disabled={voicings.length <= 1}
                        aria-label={w('Previous voicing', 'Disposição anterior', 'Disposición anterior')}
                        onClick={() => changeVoicing(-1)}
                      >
                        ‹
                      </button>
                      <button onClick={() => setStudio({ panel: 'voicing' })}>
                        {w('Voicing', 'Forma', 'Forma')} {vi + 1} / {voicings.length}
                      </button>
                      <button
                        disabled={voicings.length <= 1}
                        aria-label={w('Next voicing', 'Próxima disposição', 'Disposición siguiente')}
                        onClick={() => changeVoicing(1)}
                      >
                        ›
                      </button>
                    </div>
                  </div>
                ) : (
                  !sequence && <p className="ft-facts">{facts}</p>
                )}
              </>
            ) : (
              <>
                <h1 className="ft-question">{guide}</h1>
                <p
                  className={comparing ? 'ft-copy ft-comparison' : 'ft-copy'}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {message}
                </p>
              </>
            )}
            {sequence && (
              <div className="ft-song">
                {progression.map((c, i) => (
                  <button
                    key={i}
                    aria-pressed={cursor === i}
                    onClick={() => {
                      setStudio({ index: i, range: null });
                      play(chordGrips(interpret(c).actual)[0]);
                    }}
                  >
                    {chordSymbol(c)}
                  </button>
                ))}
                {bare && <p>{w('No chords yet', 'Ainda sem acordes', 'Todavía sin acordes')}</p>}
                <button
                  className="ft-onscreen"
                  aria-label={w('Edit progression', 'Editar progressão', 'Editar progresión')}
                  onClick={() => setStudio({ panel: 'song' })}
                >
                  ＋
                </button>
              </div>
            )}
            <div className="ft-actions" data-comparing={comparing || undefined}>
              {bare && (
                <button data-main onClick={() => setStudio({ panel: 'song' })}>
                  {w('Choose the chords', 'Escolher os acordes', 'Elegir los acordes')}
                </button>
              )}
              {(bare ? [] : [0, 1]).map((i) => (
                <button
                  key={i}
                  disabled={chords && !i && grip.broken && !comparing}
                  data-main={(!comparing && (active === i || (active < 0 && i === 0))) || undefined}
                  onClick={() => act(i)}
                >
                  <span aria-hidden="true">
                    {comparing && i ? '↔' : active === i && !comparing ? '■' : sequence && i ? '♩' : '▶'}
                  </span>{' '}
                  {active === i && !comparing ? w('Stop', 'Parar', 'Parar') : action(i)}
                </button>
              ))}
            </div>
            {sequence && !bare && (
              // What the buttons say on the screen, for the sheet of paper: how fast, and which chord is drawn.
              <p className="ft-onlypaper">
                {song.bpm} bpm · {t('progression.beats')}: {song.beats} ·{' '}
                {w('Shown: ', 'Na imagem: ', 'En la imagen: ')}
                {chordSymbol(chord)}
              </p>
            )}
            {grip.broken && (
              <p>
                {w(
                  'This shape needs separate notes. Use the arpeggio.',
                  'Toca as notas em separado com o arpejo.',
                  'Toca las notas por separado con el arpegio.',
                )}
              </p>
            )}
            {!answering && circle}
          </section>
          <div className="ft-stage">
            <Board
              // Down the melodic minor its other two notes are written, too, while they sound.
              grip={
                unseen
                  ? { notes: [], stops: [] }
                  : playing === 'down' && scales
                    ? comingDown(grip, key, scale, opens, capo)
                    : grip
              }
              free={free}
              hold={
                bare
                  ? piano
                    ? [60, 72]
                    : [capo, capo + 4]
                  : // Where it will be, for nothing to move when it is shown.
                    unseen
                    ? [Math.min(...places), Math.max(...places)]
                    : undefined
              }
              changedPitch={changed ? pc(chord.notes[1]) : undefined}
              opens={opens}
              sounding={
                loop.playing && loop.index !== null
                  ? grip.notes.map(midi)
                  : playing === 'compare' || unseen
                    ? []
                    : flash
              }
              target={target ? midi(target) : undefined}
              tap={tap}
              canReveal={!target && (!asking || notes)}
              quiet={asking}
              stacked={chords || sequence}
              tight={sideways || small}
              whole={(scales || keys) && !target && !asking}
              signature={keys ? (getKeySignatureForScale(key, scale) ?? undefined) : undefined}
            />
            {/* Under the board: nothing may move under the finger that has just answered. */}
            {answering && circle}
            {(exploring || !sequence) && (
              <div className="ft-links">
                {exploring
                  ? // A single note has nothing more than its lessons, which are beside it.
                    topic !== 'notes' &&
                    secondary(
                      chords
                        ? w('Keys and scales', 'Tonalidades e escalas', 'Tonalidades y escalas')
                        : scales
                          ? w('Compare', 'Comparar', 'Comparar')
                          : sequence
                            ? w('Edit chords', 'Editar acordes', 'Editar acordes')
                            : w('More', 'Mais', 'Más'),
                      () => setStudio({ panel: scales ? 'compare' : sequence ? 'song' : 'related' }),
                    )
                  : canPlayBack
                    ? secondary(
                        practice
                          ? w('Back to question', 'Voltar à pergunta', 'Volver a la pregunta')
                          : w('Play it back', 'Repete', 'Repítelo'),
                        () => {
                          shown.current?.scrollTo(0, 0);
                          stop();
                          practise(!practice);
                          answer({ id: '', i: 0, miss: '' });
                        },
                      )
                    : keys && secondary(w('Another question', 'Outra pergunta', 'Otra pregunta'), another)}
                {exploring
                  ? secondary(w('Lessons', 'Aulas', 'Lecciones'), () => setStudio({ panel: 'course' }))
                  : canPlayBack &&
                    secondary(w('Another question', 'Outra pergunta', 'Otra pregunta'), another)}
              </div>
            )}
          </div>
        </div>
      </div>
      <nav className="ft-topics" aria-label={w('Subjects', 'Temas', 'Temas')}>
        {subjects.map((sub) => (
          <button key={sub} aria-pressed={sub === topic} onClick={() => go(sub)}>
            {labels[sub]}
          </button>
        ))}
      </nav>
      {panel === 'explain' && (
        <Explain
          name={asking ? labels[topic] : title}
          text={explanation()}
          hear={asking || sequence ? undefined : () => play(grip, chords && !grip.broken ? 'chord' : 'line')}
          onCompare={!answering && compare ? () => ask('compare') : undefined}
          onTry={answering || bare ? undefined : () => ask('question')}
          lessons
        />
      )}
      {panel && panel !== 'explain' && (
        <Panels
          key={panel}
          chord={chord}
          actual={actual}
          inv={inv}
          voicings={voicings}
          vi={vi}
          play={play}
          choose={choose}
        />
      )}
      <ProgressionHost />
    </div>
  );
}
