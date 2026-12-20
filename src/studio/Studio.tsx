import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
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
  readChords,
  readSymbol,
  relativeKey,
  symbolFor,
} from '../components/explore/progression/progressionModel';
import { keyLineSentences } from '../components/explore/progression/progressionText';
import { startLoop, stopLoop, useLoopState } from '../components/explore/progression/loopController';
import { useProgressionPanelOpen, closeProgressionPanel, useProgressionOffer } from '../state/progressionPanel';
import { DEFAULT_BPM, DEFAULT_BEATS } from '../state/progressionSave';
import { getPitchClass as pc } from '../core/constants/notes';
import type { Chord, Note, PitchedNote } from '../core/types/music';
import { preferredRootSpelling, scaleDegreeLabels } from '../core/utils/degreeSpelling';
import { resumeAudio, playTimedNotes, cancelScheduledAudio, setMasterVolume } from '../core/services/audio';
import { getSynthConfig } from '../services/synthConfig';
import { qualityName } from '../utils/qualityName';
import { useNoteLabel } from '../hooks/useSolfege';
import { Board } from './Board';
import { Panels } from './Panels';
import { setStudio, useStudio, showPath, showTopic, subjects } from './session';
import {
  chordSymbol,
  fromSymbol,
  guitarVoicings,
  interpret,
  keyboardVoicings,
  locate,
  midi,
  nameOf,
  position,
  stepNotes,
  tone,
  tuningFor,
  base,
  mod,
  type Voicing,
} from './music';
import { compareMinor, receiveSelection, selectChord, selectScale } from './actions';
import { useWords } from './words';

const Glossary = lazy(() => import('../glossary/GlossaryHost'));
const example = { chords: ['C', 'G', 'Am', 'F'], beats: DEFAULT_BEATS, bpm: DEFAULT_BPM };

export default function Studio() {
  const { topic, path, panel, variant, symbol, single, interval, index } = useStudio();
  const { w, t, lang, labels, distance, inversion } = useWords();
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
  const glossary = useGlossaryUi((s) => s.wanted);
  const notes = topic === 'notes',
    intervals = topic === 'intervals',
    chords = topic === 'chords',
    keys = topic === 'keys',
    scales = topic === 'scales',
    sequence = topic === 'progressions';
  const exploring = path === 'explore',
    explain = path === 'explain';
  const noteLabel = useNoteLabel();
  const info = keyFacts(key, scale, t, noteLabel);
  const keyMode = panelKeyFor(key, scale).key;
  const progression = useMemo(() => readChords(song.chords), [song]);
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
  const low = piano ? 21 : opens[0] + capo,
    high = piano ? 108 : opens[5] + 22;
  const chosen = Math.max(low, Math.min(single, high));
  const voicings = useMemo(() => {
    if (chords || sequence)
      return piano
        ? keyboardVoicings(actual, chords ? centred : base(actual.root))
        : guitarVoicings(actual, tuning, capo);
    const melody = notes ? [tone(chosen)] : stepNotes(key, scale, intervals ? interval : null, rootPitch);
    return [piano ? { notes: melody, stops: [] } : locate(melody, opens, capo)];
  }, [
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
  const [response, reply] = useState({ id: '', value: '' });
  const listen = (value: string) => reply({ id: attemptId, value });
  const [free, played] = useState<PitchedNote | null>(null);
  const attemptId = topic + '/' + voice + '/' + grip.notes.map(midi).join();
  const heard = response.id === attemptId ? response.value : '';
  const step = attempt.id === attemptId ? attempt.i : 0;
  const target = practice && !exploring && !explain ? grip.notes[step] : undefined;
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => receiveSelection(), []);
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
      setStudio({ path: 'explore', panel: offer ? 'song' : null });
      closeProgressionPanel();
    }
  }, [panelOpen, offer]);
  useEffect(() => {
    if (chords && selected) {
      const s = symbolFor(actual);
      if (s && s !== symbol) setStudio({ symbol: s });
    }
  }, [selected, actual, chords, symbol]);
  useEffect(() => {
    if (!free) return;
    const timeout = setTimeout(() => played(null), 1300);
    return () => clearTimeout(timeout);
  }, [free]);
  useEffect(() => {
    shown.current?.scrollTo(0, 0);
  }, [topic]);
  function stop() {
    stopLoop();
    cancelScheduledAudio();
    mark('');
    light([]);
    played(null);
  }
  function play(g: Voicing, kind = 'chord') {
    stop();
    const line = kind === 'line' || kind === 'down' || !!g.broken;
    const pitches = kind === 'down' ? [...g.notes].reverse() : g.notes;
    if (!pitches.length) return;
    setMasterVolume(volume);
    void resumeAudio();
    mark(kind);
    playTimedNotes(
      pitches.map((note, i) => ({
        note,
        at: line ? i * 0.44 : piano ? 0 : i * 0.022,
        duration: line ? 0.72 : 1.4,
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
      selectScale(moved.root, scale);
      useAppStore.getState().setProgression({ ...song, chords: moved.symbols });
      const list = readChords(moved.symbols);
      if (looping) runSong(list);
      else play(chordGrips(interpret(list[cursor]).actual)[0]);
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
    if (sub === 'progressions' && !saved) {
      const diatonic = keyChords(keyMode);
      const chords = [0, 4, 5, 3].map((i) => symbolFor(diatonic[i].chord));
      if (chords.every((x): x is string => !!x)) useAppStore.getState().setProgression({ ...example, chords });
    }
    if (sub === 'keys' && !['major', 'natural_minor'].includes(scale))
      selectScale(keyMode.root, keyMode.mode === 'minor' ? 'natural_minor' : 'major');
    showTopic(sub);
  }
  const compare = chords && vi === 0 && !inv && !chord.bassNote && ['major', 'minor'].includes(chord.quality);
  function tap(value: number, staff: boolean) {
    const n = grip.notes.find((x) => midi(x) === value) ?? tone(value);
    if (changedChord) setChangedChord('');
    if (staff) hear(n);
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
    } else if (!exploring && !explain && !practice) {
      // On the introductory triad the instrument is free to play, without a right or wrong answer.
      if (compare) return;
      const matching = chords
        ? value === midi(grip.notes[0])
        : notes
          ? pc(n) === chosen % 12 && value !== chosen
          : intervals
            ? value === midi(grip.notes[1])
            : scales
              ? grip.notes.some(
                  (x, i) => i > 0 && midi(x) - midi(grip.notes[i - 1]) === gap && value === midi(x),
                )
              : pc(n) === pc(key);
      listen(matching ? 'yes' : 'no');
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
  const typeName = (n: Note, q: string) => nameOf(n) + ' ' + qualityName(q, lang).toLocaleLowerCase();
  const title = notes
    ? position(tone(chosen))
    : intervals
      ? grip.notes.map(nameOf).join(' – ')
      : chords
        ? !inv && !chord.bassNote && ['major', 'minor'].includes(chord.quality)
          ? typeName(chord.root, chord.quality)
          : chordSymbol(actual)
        : sequence
          ? nameOf(keyMode.root) +
            ' ' +
            t('scaleName.' + (keyMode.mode === 'major' ? 'major' : 'natural_minor'))
          : nameOf(key) + ' ' + t('scaleName.' + scale);
  const gap = Math.min(...grip.notes.slice(1).map((n, i) => midi(n) - midi(grip.notes[i])));
  const fit = sequence ? keyLine(progression, keyMode) : null;
  const songInfo = fit ? keyLineSentences(fit, progression, t, lang) : null;
  const facts = notes
    ? (440 * 2 ** ((chosen - 69) / 12)).toFixed(2) +
      ' Hz' +
      (chosen === 60 ? w(' · Middle C', ' · Dó central', ' · Do central') : '')
    : intervals
      ? distance(interval) + ' · ' + interval + ' ' + w('half steps', 'meios-tons', 'semitonos')
      : chords
        ? grip.notes.map(nameOf).join(' · ')
        : sequence
          ? songInfo?.current
          : keys
            ? [info.signatureText, info.relative].filter(Boolean).join(' · ')
            : grip.notes.map(nameOf).join(' · ');
  const canPlayBack = !sequence && !keys;
  const comparing = compare && !practice && !exploring && !explain;
  const changed = comparing && changedChord === chordSymbol(chord);
  const minor = chord.quality === 'minor';
  const compareText = changed ? (
    <>
      <strong>
        {nameOf(compareMinor(chord).notes[1])} → {nameOf(chord.notes[1])}
      </strong>
      {minor
        ? w('Down one semitone', 'Desce um semitom', 'Baja un semitono')
        : w('Up one semitone', 'Sobe um semitom', 'Sube un semitono')}
    </>
  ) : (
    chord.notes.map(nameOf).join('  ·  ')
  );
  const firstNote = grip.notes[0];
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
            ? w('Find another ', 'Encontra outro ', 'Encuentra otro ') + nameOf(firstNote)
            : intervals
              ? w('How far apart?', 'Qual é a distância?', '¿A qué distancia están?')
              : keys || sequence
                ? w('Which note feels like home?', 'Qual é a tónica?', '¿Cuál es la tónica?')
                : w('Find the smallest step', 'Encontra o menor passo', 'Encuentra el paso menor');
  const solved = heard === 'yes';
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
          ? w('Yes. ', 'Certo. ', 'Correcto. ') + facts
          : heard === 'no'
            ? w(
                'Listen again and try another note.',
                'Ouve de novo e tenta outra nota.',
                'Escucha de nuevo y prueba otra nota.',
              )
            : chords
              ? chordSymbol(actual) +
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
                      'Count the half steps. Tap the higher note.',
                      'Conta os meios-tons. Toca na nota mais aguda.',
                      'Cuenta los semitonos y toca la nota más aguda.',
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
  const explanation = chords
    ? facts +
      ' · ' +
      nameOf(firstNote) +
      w(' is in the bass. ', ' é o baixo. ', ' está en el bajo. ') +
      (chord.bassNote ? chordSymbol(actual) : inversion(inv))
    : scales
      ? facts +
        ' · ' +
        scaleDegreeLabels(
          key,
          grip.notes.map((n) => n),
        ).join(' ')
      : sequence
        ? [songInfo?.current, songInfo?.better].filter(Boolean).join(' ')
        : facts;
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
      if (!i) return w('Play ', 'Ouvir ', 'Oír ') + title;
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
        selectChord(next);
        setChangedChord(chordSymbol(next));
        play(chordGrips(next, centred)[0], 'compare');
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
      grip,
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
              <button
                className="ft-overline"
                onClick={() => setStudio({ panel: sequence ? 'song' : 'choose' })}
              >
                {labels[topic]}
                {!exploring && ' ﹀'}
              </button>
              {exploring
                ? secondary(w('Explain this', 'Explicar', 'Explícame'), () => showPath('explain'))
                : secondary(w('Lessons', 'Aulas', 'Lecciones'), () => setStudio({ panel: 'course' }))}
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
                <h1 className="ft-question">{explain ? title : guide}</h1>
                <p
                  className={comparing ? 'ft-copy ft-comparison' : 'ft-copy'}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {explain ? explanation : message}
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
                <button
                  aria-label={w('Edit progression', 'Editar progressão', 'Editar progresión')}
                  onClick={() => setStudio({ panel: 'song' })}
                >
                  ＋
                </button>
              </div>
            )}
            <div className="ft-actions" data-comparing={comparing || undefined}>
              {[0, 1].map((i) => (
                <button
                  key={i}
                  disabled={chords && !i && grip.broken && !comparing}
                  aria-pressed={comparing ? undefined : active === i || (active < 0 && i === 0)}
                  onClick={() => act(i)}
                >
                  <span aria-hidden="true">
                    {comparing && i ? '↔' : active === i && !comparing ? '■' : sequence && i ? '♩' : '▶'}
                  </span>{' '}
                  {active === i && !comparing ? w('Stop', 'Parar', 'Parar') : action(i)}
                </button>
              ))}
            </div>
            {grip.broken && (
              <p>
                {w(
                  'This shape needs separate notes. Use the arpeggio.',
                  'Toca as notas em separado com o arpejo.',
                  'Toca las notas por separado con el arpegio.',
                )}
              </p>
            )}
            {keys && (
              <div className="ft-circle">
                <CircleOfFifths signatureInFacts />
                <div className="ft-degrees">
                  {keyChords(keyMode).map(({ chord: c, numeral }) => (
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
                        else
                          selectScale(
                            preferredRootSpelling(pc(key) + (f.id === 'dominant' ? 7 : 5), scale),
                            scale,
                          );
                      }}
                    >
                      <small>{f.label}</small>
                      {f.value}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
          <div className="ft-stage">
            <Board
              grip={grip}
              free={free}
              changedPitch={changed ? pc(chord.notes[1]) : undefined}
              opens={opens}
              sounding={
                loop.playing && loop.index !== null ? grip.notes.map(midi) : playing === 'compare' ? [] : flash
              }
              target={target ? midi(target) : undefined}
              tap={tap}
              canReveal={!target}
            />
            <div className="ft-links">
              {exploring || explain
                ? secondary(
                    chords
                      ? w('Related keys', 'Tonalidades', 'Tonalidades')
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
                        stop();
                        practise(!practice);
                        answer({ id: '', i: 0, miss: '' });
                      },
                    )
                  : secondary(w('Practise', 'Praticar', 'Practicar'), () =>
                      useAppStore.getState().setView('drill'),
                    )}
              {explain
                ? secondary(w('Try it', 'Experimentar', 'Practicar'), () => showPath('learn'))
                : exploring
                  ? secondary(w('Lessons', 'Aulas', 'Lecciones'), () => setStudio({ panel: 'course' }))
                  : canPlayBack
                    ? secondary(w('Practise', 'Praticar', 'Practicar'), () =>
                        useAppStore.getState().setView('drill'),
                      )
                    : secondary(w('Explore', 'Explorar', 'Explorar'), () => showPath('explore'))}
            </div>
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
      {panel && (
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
      {glossary && (
        <Suspense fallback={null}>
          <Glossary />
        </Suspense>
      )}
    </div>
  );
}
