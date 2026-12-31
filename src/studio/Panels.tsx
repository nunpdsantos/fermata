import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { Sheet } from '../components/ui/Sheet';
import { ChordBuilderPanel } from '../components/theory/ChordBuilderPanel';
import { ScaleComparison } from '../components/theory/ScaleComparison';
import { CapoOptions } from '../components/instruments/CapoOptions';
import { GUITAR_TUNINGS } from '../core/constants/guitarTunings';
import { useAppStore } from '../state/store';
import { setCapoFret } from '../state/capo';
import { buildChord, CHORD_FORMULAS } from '../core/constants/chords';
import { preferredRootSpelling } from '../core/utils/degreeSpelling';
import { getPitchClass as pc } from '../core/constants/notes';
import { buildScale } from '../core/constants/scales';
import { getKeyScaleSuggestions } from '../core/constants/chordScaleRelationships';
import { SCALE_GROUPS } from '../components/navigation/keyChoice';

import { MODULE_INDEX } from '../data/moduleIndex';
import { getModuleTitle, loadModuleIndex } from '../data/moduleIndexI18n';
import { QUALITY_TO_MODULE } from '../data/qualityToModule';
import { SCALE_TO_MODULE } from '../data/scaleToModule';
import { qualityName } from '../utils/qualityName';
import type { Chord, ChordQuality, Note } from '../core/types/music';
import { DEFAULT_BEATS, DEFAULT_BPM, MAX_PROGRESSION_CHORDS } from '../state/progressionSave';
import { shareExploreLink } from '../services/shareLinkMake';
import {
  addChord,
  readSymbol,
  symbolFor,
  CHORD_KINDS,
} from '../components/explore/progression/progressionModel';
import { useLearnSessionStore, isFresh } from '../state/learnSessionStore';
import { useProgressStore } from '../state/progressStore';
import { getProgressionOffer, openProgressionPanel } from '../state/progressionPanel';
import { SoundChoice } from './SoundChoice';
import { useWords } from './words';
import { remember, useStudio, setStudio, showTopic, type Subject } from './session';
import { launchLesson, openLibrary, selectChord, selectScale, cleanChord } from './actions';
import {
  fits,
  chordSymbol,
  otherName,
  roots,
  nameOf,
  position,
  span,
  tone,
  tuningFor,
  type Voicing,
} from './music';

const ProgressionPanel = lazy(() => import('../components/explore/progression/ProgressionPanel'));
const GuitarPractice = lazy(() => import('../components/practice/GuitarPractice'));
const qualities = Array.from(
  new Set<ChordQuality>([...CHORD_KINDS, ...(Object.keys(CHORD_FORMULAS) as ChordQuality[])]),
);
const SCALES = SCALE_GROUPS.flatMap((g) => g.options);
const close = () => setStudio({ panel: null });
type PanelProps = {
  chord: Chord;
  actual: Chord;
  inv: number;
  voicings: Voicing[];
  vi: number;
  play: (grip: Voicing) => void;
  choose: (c: Chord, i?: number) => void;
};
const jump = (topic: Subject) => {
  showTopic(topic);
  setStudio({ path: 'explore' });
};
/** Something found on this sheet, put on the instrument: Back is the sheet again, over the chord it was about. */
const look = (topic: Subject, show: () => void) => {
  const over = remember('related');
  show();
  jump(topic);
  setStudio({ over });
};
function Library({ chord, inv }: { chord: Chord; inv: number }) {
  const { w, lang } = useWords();
  const { topic } = useStudio();
  const app = useAppStore.getState();
  const scale = useAppStore((s) => s.selectedScale);
  const last = useLearnSessionStore((s) => s.screen);
  const done = useProgressStore((s) => s.progress.completedModules);
  const [, ready] = useState(false);
  const [query, setQuery] = useState('');
  useEffect(() => {
    void loadModuleIndex(lang)
      .then(() => ready(true))
      .catch(() => undefined);
  }, [lang]);
  const related: Record<Subject, (string | null)[]> = {
    notes: ['l1u34m1', 'l1u1m1', 'l1u1m3'],
    intervals: ['l1u3m3', 'l2u7m4'],
    chords: [
      inv ? (chord.notes.length === 4 ? 'l3u9m2' : 'l2u7m4') : null,
      QUALITY_TO_MODULE[chord.quality],
      'l1u35m1',
    ],
    keys: ['l2u4m1', 'l1u3m2', 'l2u5m3'],
    // The one about this very scale first.
    scales: [SCALE_TO_MODULE[scale] ?? null, 'l1u3m1', 'l2u5m3', 'l7u22m4'],
    progressions: ['l1u35m8', 'l3u11m5', 'l7u21m3'],
  };
  const list = MODULE_INDEX.map((m) => ({ ...m, title: getModuleTitle(m.id, lang) ?? m.title }));
  const open = (id: string) => launchLesson(id);
  /** By every word that was typed, in the title or among its keywords, whatever the accents. */
  const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = list.filter((m) => {
    const text = plain(m.title + ' ' + m.keywords.join(' '));
    return words.every((word) => text.includes(word));
  });
  const resume = last && isFresh(last.at) && list.find((m) => m.id === last.moduleId);
  const row = (m: (typeof list)[number]) => (
    <button key={m.id} className="ft-list" onClick={() => open(m.id)}>
      <span>{m.title}</span>
      <b>{done.includes(m.id) ? '✓' : '→'}</b>
    </button>
  );
  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={w('Search lessons', 'Pesquisar aulas', 'Buscar lecciones')}
        placeholder={w('Search lessons', 'Pesquisar aulas', 'Buscar lecciones')}
      />
      {!query.trim() ? (
        <>
          {resume && (
            <button
              className="ft-list"
              onClick={() => {
                close();
                app.setView('learn');
              }}
            >
              <span>
                {w('Continue', 'Continuar', 'Continuar')} · {resume.title}
              </span>
              <b>→</b>
            </button>
          )}
          <h3>{w('For this example', 'Para este exemplo', 'Para este ejemplo')}</h3>
          {Array.from(new Set(related[topic]))
            .map((id) => list.find((m) => m.id === id))
            .map((m) => (m ? row(m) : null))}
          <h3>{w('Your learning', 'Aprendizagem', 'Tu aprendizaje')}</h3>
          <button
            className="ft-list"
            onClick={() => {
              close();
              openLibrary();
            }}
          >
            {w('Theory lessons', 'Aulas de teoria', 'Lecciones de teoría')}
            <b>→</b>
          </button>
          <button
            className="ft-list"
            onClick={() => {
              close();
              app.setView('drill');
            }}
          >
            Quiz
            <b>→</b>
          </button>
          <button className="ft-list" onClick={() => open('l1u34m1')}>
            {w('Start with sound', 'Começar pelo som', 'Empezar con el sonido')}
            <b>→</b>
          </button>
          <button className="ft-list" onClick={() => open('l1u35m1')}>
            {w(
              'From the chords you know',
              'A partir dos acordes que conheces',
              'Desde los acordes que conoces',
            )}
            <b>→</b>
          </button>
          <h3>
            {w('All lessons', 'Todas as aulas', 'Todas las lecciones')} · {list.length}
          </h3>
          {Array.from({ length: 9 }, (_, i) => (
            <details key={i}>
              <summary>
                {w('Level', 'Nível', 'Nivel')} {i + 1}
              </summary>
              {list.filter((m) => m.level === 'l' + (i + 1)).map(row)}
            </details>
          ))}
        </>
      ) : (
        <>
          {found.map(row)}
          {!found.length && (
            <>
              <p role="status">
                {w(
                  `No lesson with “${query.trim()}”. Try one word, such as “scale”.`,
                  `Nenhuma aula com «${query.trim()}». Tenta uma só palavra, como «escala».`,
                  `Ninguna lección con «${query.trim()}». Prueba con una sola palabra, como «escala».`,
                )}
              </p>
              <button className="ft-list" onClick={() => setQuery('')}>
                {w('See all lessons', 'Ver todas as aulas', 'Ver todas las lecciones')} <b>→</b>
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}

function Chooser({ chord, choose }: PanelProps) {
  const { topic, interval, single } = useStudio();
  const { w, t, lang, distance, scaleWords, keyName } = useWords();
  const key = useAppStore((s) => s.selectedKey),
    scale = useAppStore((s) => s.selectedScale);
  const instrument = useAppStore((s) => s.instrument),
    tuning = useAppStore((s) => s.guitarTuningId),
    capo = useAppStore((s) => s.capoFret);
  const [min, max] = span(instrument === 'piano', tuningFor(tuning), capo);
  /** The note on screen: what was chosen on the other instrument may lie beyond this one. */
  const shown = Math.max(min, Math.min(single, max));
  const [root, setRoot] = useState<Note>(
    topic === 'chords' ? chord.root : topic === 'notes' ? tone(shown) : key,
  );
  const [symbol, write] = useState('');
  const [bad, invalid] = useState(false);
  const [oct, setOct] = useState(Math.floor(shown / 12) - 1);
  const select = (n: Note) => {
    setRoot(n);
    write('');
    invalid(false);
    if (topic === 'notes') {
      setStudio({ single: (oct + 1) * 12 + pc(n), range: null });
      close();
    }
    if (topic === 'keys') selectScale(n, scale);
  };
  return (
    <>
      {topic === 'chords' && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const c = readSymbol(symbol.trim());
              if (c) choose(c);
              else invalid(true);
            }}
          >
            <input
              value={symbol}
              onChange={(e) => {
                write(e.target.value);
                invalid(false);
              }}
              autoCapitalize="off"
              spellCheck={false}
              maxLength={50}
              aria-label={w('Chord symbol', 'Símbolo do acorde', 'Símbolo del acorde')}
              placeholder="Cmaj7/E, B♭maj9, G7♭9…"
            />
            <button type="submit">{t('nav.play')} ▸</button>
          </form>
          {bad && (
            <p role="alert">
              {w(
                'Check the chord symbol. Try',
                'Confirma o símbolo. Experimenta',
                'Comprueba el símbolo. Prueba',
              )}{' '}
              Cmaj7/E.
            </p>
          )}
          <button className="ft-list" onClick={() => setStudio({ panel: 'builder' })}>
            {w('Identify a chord from notes', 'Identificar pelas notas', 'Identificar por las notas')}{' '}
            <b>→</b>
          </button>
        </>
      )}
      {topic === 'notes' && (
        <label>
          {w('Octave', 'Oitava', 'Octava')}
          <select value={oct} onChange={(e) => setOct(+e.target.value)}>
            {Array.from({ length: 9 }, (_, i) => i)
              .filter((i) => 12 * i + 23 >= min && 12 * i + 12 <= max)
              .map((i) => (
                <option key={i}>{i}</option>
              ))}
          </select>
        </label>
      )}
      <h3>{w('Start on', 'Começar em', 'Empezar en')}</h3>
      <div className="ft-grid">
        {roots.map((_, i) => {
          const n =
            topic === 'notes'
              ? roots[i]
              : pc(root) === i
                ? root
                : preferredRootSpelling(i, topic === 'chords' ? 'major' : scale);
          // A black key has two names: the one it is shown under, and the other.
          const also = topic === 'notes' ? otherName({ ...n, octave: 4 }) : null;
          return (
            <button
              key={i}
              aria-pressed={pc(root) === i}
              disabled={topic === 'notes' && ((oct + 1) * 12 + i < min || (oct + 1) * 12 + i > max)}
              onClick={() => select(n)}
            >
              {nameOf(n)}
              {also && <small>{nameOf(also)}</small>}
            </button>
          );
        })}
      </div>
      {topic === 'intervals' && (
        <>
          <h3>{w('Distance', 'Distância', 'Distancia')}</h3>
          <div className="ft-pairs">
            {Array.from({ length: 12 }, (_, i) => (
              <button
                key={i}
                aria-pressed={i + 1 === interval}
                onClick={() => {
                  selectScale(root, scale);
                  setStudio({ interval: i + 1 });
                }}
              >
                {distance(i + 1)}
              </button>
            ))}
          </div>
        </>
      )}
      {topic === 'chords' && (
        <>
          <h3>{w('Chord type', 'Tipo de acorde', 'Tipo de acorde')}</h3>
          <div className="ft-pairs">
            {qualities.map((q) => {
              const c = buildChord(root, q);
              return (
                <button key={q} aria-pressed={q === chord.quality} onClick={() => choose(c)}>
                  <b>{chordSymbol(c)}</b>
                  <small>{qualityName(q, lang)}</small>
                </button>
              );
            })}
          </div>
        </>
      )}
      {topic === 'scales' &&
        SCALE_GROUPS.map((group) => (
          <div key={group.id}>
            <h3>{t('scaleGroup.' + group.id)}</h3>
            <div className="ft-pairs">
              {group.options.map((k) => (
                <button
                  key={k}
                  aria-pressed={k === scale}
                  onClick={() => {
                    selectScale(preferredRootSpelling(pc(root), k), k);
                  }}
                >
                  {scaleWords(k)}
                </button>
              ))}
            </div>
          </div>
        ))}
      {topic === 'keys' && (
        <div className="ft-pairs">
          {(['major', 'natural_minor'] as const).map((k) => (
            <button key={k} onClick={() => selectScale(root, k)}>
              {keyName(root, k)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
function Song() {
  const saved = useAppStore((s) => s.progression);
  const { w } = useWords();
  const [input, set] = useState(''),
    [bad, error] = useState(false);
  return (
    <>
      {!getProgressionOffer() && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const list = input
              .trim()
              .split(/[\s,|]+/)
              .map((s) => {
                const chord = readSymbol(s);
                return chord && symbolFor(chord);
              });
            if (!list.every((s): s is string => !!s) || list.length > MAX_PROGRESSION_CHORDS) {
              error(true);
              return;
            }
            useAppStore.getState().setProgression({
              chords: list,
              bpm: saved?.bpm ?? DEFAULT_BPM,
              beats: saved?.beats ?? DEFAULT_BEATS,
            });
            setStudio({ index: 0, range: null });
            close();
          }}
        >
          <input
            placeholder={saved?.chords.join(' ') || 'Dm7 G7 Cmaj7'}
            autoCapitalize="off"
            aria-label={w('Enter chords', 'Inserir acordes', 'Escribir acordes')}
            value={input}
            onChange={(e) => {
              set(e.target.value);
              error(false);
            }}
          />
          <button>
            {saved ? w('Replace', 'Substituir', 'Sustituir') : w('Apply', 'Aplicar', 'Aplicar')}
          </button>
        </form>
      )}
      {bad && (
        <p role="alert">
          {w(
            'Enter up to 16 valid chord symbols.',
            'Insere até 16 símbolos válidos.',
            'Introduce hasta 16 símbolos válidos.',
          )}
        </p>
      )}
      <ProgressionPanel />
      {!!saved?.chords.length && <Share before={openProgressionPanel} />}
    </>
  );
}
/** The link to what is on screen; `before` puts it where the link is made from. */
function Share({ before }: { before: () => void }) {
  const { w } = useWords();
  return (
    <button
      className="ft-list"
      onClick={() => {
        before();
        close();
        void shareExploreLink();
      }}
    >
      {w('Share', 'Partilhar', 'Compartir')} →
    </button>
  );
}
/** The ways a neck is drawn: as on somebody who sits facing you, right-handed or left-handed, or as in tab and in books. */
const NECKS = [
  { nut: 'right', top: 'low', name: ['Facing you', 'De frente para ti', 'De frente a ti'] },
  { nut: 'left', top: 'high', name: ['As in guitar books', 'Como nos livros', 'Como en los libros'] },
  { nut: 'left', top: 'low', name: ['Left-handed', 'Para canhotos', 'Para zurdos'] },
] as const;
/** The scales that go with a chord, from its own root, the nearest first: Classic had them beside the chord. */
function ScalesOver({ chord }: { chord: Chord }) {
  const { w, keyName } = useWords();
  const key = useAppStore((s) => s.selectedKey);
  const scale = useAppStore((s) => s.selectedScale);
  const found = useMemo(() => {
    const near = { primary: 0, secondary: 1, color: 2 };
    return [...getKeyScaleSuggestions(chord, buildScale(key, scale), SCALES)].sort(
      (a, b) => Number(!!b.keyNotes) - Number(!!a.keyNotes) || near[a.fit] - near[b.fit],
    );
  }, [chord, key, scale]);
  return found.length ? (
    <>
      <h3>{w('Scales that go with it', 'Escalas que combinam', 'Escalas que combinan')}</h3>
      <div className="ft-pairs" data-testid="scales-over">
        {found.map((s) => {
          const root = preferredRootSpelling(pc(chord.root), s.scale);
          return (
            <button
              key={s.scale}
              onClick={() => {
                look('scales', () => selectScale(root, s.scale));
              }}
            >
              {keyName(root, s.scale)}
            </button>
          );
        })}
      </div>
    </>
  ) : null;
}
/** The neck both ways round, to choose by looking: one press turns the frets and the strings. */
function NeckWays() {
  const { w } = useWords();
  const nut = useAppStore((s) => s.neckNutSide),
    top = useAppStore((s) => s.neckTopString);
  const { setNeckNutSide, setNeckTopString } = useAppStore.getState();
  return (
    <>
      <h3>{w('How do you see the neck?', 'Como vês o braço?', '¿Cómo ves el mástil?')}</h3>
      <div className="ft-pairs ft-necks">
        {NECKS.map((way) => (
          <button
            key={way.nut + way.top}
            aria-pressed={nut === way.nut && top === way.top}
            onClick={() => {
              setNeckNutSide(way.nut);
              setNeckTopString(way.top);
              close();
            }}
          >
            <svg viewBox="0 0 132 60" aria-hidden="true">
              <g transform={way.nut === 'right' ? 'matrix(-1 0 0 1 132 0)' : undefined}>
                <path className="ft-wood" d="M22 5H132V55H22L14 59H2Q5 30 2 1H14Z" />
                <path className="ft-frets" d="M53 5V55M81 5V55M109 5V55" />
                <circle className="ft-inlay" cx="95" cy="30" r="2.6" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <path
                    key={i}
                    className="ft-strings"
                    strokeWidth={2.9 - 0.42 * (way.top === 'low' ? i : 5 - i)}
                    d={`M22 ${10 + 8 * i}H132`}
                  />
                ))}
                <path className="ft-nut" d="M22 4V56" />
              </g>
            </svg>
            {w(way.name[0], way.name[1], way.name[2])}
          </button>
        ))}
      </div>
    </>
  );
}
export function Panels(props: PanelProps) {
  const { chord, actual, inv, voicings, vi, choose, play } = props;
  const { topic, panel } = useStudio();
  const { labels, w, t, inversion, keyName } = useWords();
  const instrument = useAppStore((s) => s.instrument),
    side = useAppStore((s) => s.neckNutSide),
    top = useAppStore((s) => s.neckTopString);
  const tuning = useAppStore((s) => s.guitarTuningId),
    capo = useAppStore((s) => s.capoFret);
  const key = useAppStore((s) => s.selectedKey),
    scale = useAppStore((s) => s.selectedScale);
  const app = useAppStore.getState();
  /** The guitar was taken for the first time just now: only how to see its neck is asked. */
  const [first, setFirst] = useState(false);
  if (!panel || panel === 'explain') return null;
  const titles = {
    choose: labels[topic],
    bass: w('Choose the bass', 'Escolher o baixo', 'Elegir el bajo'),
    voicing: w('Voicings', 'Disposições', 'Disposiciones'),
    instrument: w('Instrument', 'Instrumento', 'Instrumento'),
    course: w('Lessons', 'Aulas', 'Lecciones'),
    builder: w('Build a chord', 'Construir um acorde', 'Construir un acorde'),
    compare: w('Compare scales', 'Comparar escalas', 'Comparar escalas'),
    song: labels.progressions,
    guitar: t('practice.title'),
    related: labels[topic],
    chords: labels.chords,
  };
  const audible = fits(actual);
  const sym = symbolFor(actual);
  const save = app.progression;
  return (
    <Sheet
      open
      onClose={close}
      title={titles[panel]}
      closeLabel={w('Close', 'Fechar', 'Cerrar')}
      // The practice sheet has a width of its own (index.css).
      testId={panel === 'guitar' ? 'practice-sheet' : 'studio-sheet'}
      companions={panel === 'guitar'}
    >
      <div className="ft-sheet">
        <Suspense fallback={<div role="status">…</div>}>
          {panel === 'choose' && <Chooser {...props} />}
          {panel === 'instrument' && (
            <>
              <div className="ft-pairs">
                {(['piano', 'guitar'] as const).map((v) => (
                  <button
                    key={v}
                    aria-pressed={instrument === v}
                    onClick={() => {
                      app.setInstrument(v);
                      // The first time somebody takes the guitar, which way round it is stays to be seen.
                      if (v === 'piano' || instrument === v || useStudio.getState().neck) close();
                      else {
                        setFirst(true);
                        setStudio({ neck: true });
                      }
                    }}
                  >
                    {v === 'piano' ? 'Piano' : w('Guitar', 'Guitarra', 'Guitarra')}
                  </button>
                ))}
              </div>
              {!first && <SoundChoice key={instrument} />}
              {instrument === 'guitar' && <NeckWays />}
              {instrument === 'guitar' && !first && (
                <>
                  <h3>{w('Nut position', 'Posição da pestana', 'Posición de la cejuela')}</h3>
                  <div className="ft-pairs">
                    {(['left', 'right'] as const).map((v) => (
                      <button key={v} aria-pressed={side === v} onClick={() => app.setNeckNutSide(v)}>
                        {v === 'left' ? w('Left', 'Esquerda', 'Izquierda') : w('Right', 'Direita', 'Derecha')}
                      </button>
                    ))}
                  </div>
                  <h3>{w('Top string', 'Corda em cima', 'Cuerda superior')}</h3>
                  <div className="ft-pairs">
                    {(['low', 'high'] as const).map((v) => (
                      <button key={v} aria-pressed={top === v} onClick={() => app.setNeckTopString(v)}>
                        {v === 'low'
                          ? w('6th · Low', '6.ª · Grave', '6.ª · Grave')
                          : w('1st · High', '1.ª · Aguda', '1.ª · Aguda')}
                      </button>
                    ))}
                  </div>
                  <label>
                    {w('Tuning', 'Afinação', 'Afinación')}
                    <select value={tuning} onChange={(e) => app.setGuitarTuningId(e.target.value)}>
                      {GUITAR_TUNINGS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.shortName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Capo
                    <select value={capo} onChange={(e) => setCapoFret(+e.target.value)}>
                      <CapoOptions />
                    </select>
                  </label>
                  <button className="ft-list" onClick={() => setStudio({ panel: 'guitar' })}>
                    {t('practice.title')} <b>→</b>
                  </button>
                </>
              )}
            </>
          )}
          {panel === 'bass' &&
            cleanChord(chord).map((n, i) => (
              <button key={i} className="ft-list" aria-pressed={inv === i} onClick={() => choose(chord, i)}>
                <span>▸ {inversion(i)}</span>
                <b>{nameOf(n)}</b>
              </button>
            ))}
          {panel === 'voicing' &&
            voicings.map((v, i) => (
              <button
                className="ft-list"
                key={i}
                aria-pressed={i === vi}
                onClick={() => {
                  setStudio({ variant: i, range: null });
                  close();
                  play(v);
                }}
              >
                <span>
                  ▸ {i + 1} {v.notes.map(position).join(' · ')}
                </span>
                {instrument === 'guitar' && (
                  <small>
                    {Array.from({ length: 6 }, (_, r) => v.stops.find((x) => x.row === r)?.fret ?? '×').join(
                      ' ',
                    )}
                  </small>
                )}
              </button>
            ))}
          {panel === 'course' && <Library chord={chord} inv={inv} />}
          {panel === 'builder' && (
            <>
              <ChordBuilderPanel shown={topic === 'chords' ? actual : undefined} />
              <button className="ft-list" onClick={close}>
                {w('Back to the instrument', 'Voltar ao instrumento', 'Volver al instrumento')} →
              </button>
            </>
          )}
          {panel === 'compare' && <ScaleComparison inSheet />}
          {panel === 'guitar' && <GuitarPractice />}
          {panel === 'song' && <Song />}
          {panel === 'related' && (
            <>
              {topic === 'chords' && (
                <>
                  <h3>
                    {w('Keys containing', 'Tonalidades que incluem', 'Tonalidades que incluyen')}{' '}
                    {chordSymbol(actual)}
                  </h3>
                  {audible.length ? (
                    <div className="ft-pairs">
                      {audible.map(({ root, scale }) => (
                        <button
                          key={nameOf(root) + scale}
                          onClick={() => {
                            look('keys', () => selectScale(root, scale));
                          }}
                        >
                          {keyName(root, scale)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p>
                      {w(
                        'No major or natural minor scale contains every note.',
                        'Nenhuma escala maior ou menor natural contém todas as notas.',
                        'Ninguna escala mayor o menor natural contiene todas las notas.',
                      )}
                    </p>
                  )}
                  <ScalesOver chord={actual} />
                  {sym && (
                    <button
                      className="ft-list"
                      onClick={() => {
                        if ((save?.chords.length ?? 0) >= MAX_PROGRESSION_CHORDS) {
                          jump('progressions');
                          setStudio({ panel: 'song' });
                          return;
                        }
                        const chords = addChord(save?.chords ?? [], actual);
                        app.setProgression({
                          chords,
                          bpm: save?.bpm ?? DEFAULT_BPM,
                          beats: save?.beats ?? DEFAULT_BEATS,
                        });
                        setStudio({ index: chords.length - 1 });
                        jump('progressions');
                      }}
                    >
                      {(save?.chords.length ?? 0) >= MAX_PROGRESSION_CHORDS ? (
                        w(
                          'Your progression has its 16 chords. Edit it →',
                          'A tua progressão já tem os 16 acordes. Editar →',
                          'Tu progresión ya tiene sus 16 acordes. Editar →',
                        )
                      ) : (
                        <>
                          {w('Add to progression', 'Juntar à progressão', 'Añadir a la progresión')} <b>＋</b>
                        </>
                      )}
                    </button>
                  )}
                  <button className="ft-list" onClick={() => setStudio({ panel: 'builder' })}>
                    {w('Identify a chord', 'Identificar um acorde', 'Identificar un acorde')} →
                  </button>
                </>
              )}
              {topic === 'scales' && (
                <button className="ft-list" onClick={() => setStudio({ panel: 'compare' })}>
                  {titles.compare} →
                </button>
              )}
              <button className="ft-list" onClick={() => setStudio({ panel: 'course' })}>
                {titles.course} →
              </button>
              {['chords', 'scales', 'keys'].includes(topic) && (
                <Share
                  before={() => {
                    if (topic === 'chords') selectChord(chord, inv, useStudio.getState().variant);
                    else {
                      app.setKey(key);
                      app.setScale(scale);
                    }
                  }}
                />
              )}
            </>
          )}
        </Suspense>
      </div>
    </Sheet>
  );
}
