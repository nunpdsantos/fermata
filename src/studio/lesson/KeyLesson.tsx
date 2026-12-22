import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getPitchClass as pc } from '../../core/constants/notes';
import { requestProgression } from '../../state/progressionRequest';
import { useAppStore } from '../../state/store';
import { Board } from '../Board';
import { chordSymbol, fromSymbol, midi, stepNotes, tone, type Voicing } from '../music';
import { useNewcomerSolfege } from '../newcomer';
import { Panels } from '../Panels';
import { setStudio, showPath, useStudio } from '../session';
import { useWords } from '../words';
import {
  brought,
  chipAt,
  CHOICES,
  COUNT,
  EAR,
  FAMILY,
  FITS,
  gathered,
  HAND,
  HOME,
  KEY_NOTES,
  keyNoteFor,
  LINE,
  NEW_SONG,
  notesOf,
  outside,
  SLOW,
  SONG,
  SONG_TITLE,
  TEMPO,
} from './harmony';
import { closeLesson, finishLesson, goToStep, startAgain, STEPS, useLesson } from './place';
import { usePlayer, type Player } from './usePlayer';
import './lesson.css';

const written = (symbol: string) => chordSymbol(fromSymbol(symbol).actual);

interface StepProps {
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
function Page({ label, title, copy, children, stage }: PageProps) {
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
function Instrument({
  player,
  grip,
  lit,
  changed,
  blank,
}: {
  player: Player;
  grip: Voicing;
  lit: number[];
  changed?: number;
  /** An empty instrument: the answer is for the ear to find. */
  blank?: boolean;
}) {
  return (
    <Board
      bare
      hold={player.piano ? HAND : undefined}
      free={null}
      grip={grip}
      opens={player.opens}
      sounding={lit}
      changedPitch={changed}
      canReveal={!blank}
      // A finger sounds the note by itself; the keyboard asks for it here.
      tap={(n, asked) => asked && player.note(tone(n))}
    />
  );
}
function Chords({
  symbols,
  active,
  onPick,
  off,
}: {
  symbols: readonly string[];
  active: number;
  onPick: (i: number) => void;
  off?: (i: number) => boolean;
}) {
  const { w } = useWords();
  return (
    <div className="ft-song" role="group" aria-label={w('Chords', 'Acordes', 'Acordes')}>
      {symbols.map((s, i) => (
        <button key={i} aria-pressed={active === i} disabled={off?.(i)} onClick={() => onPick(i)}>
          {written(s)}
        </button>
      ))}
    </div>
  );
}
interface Action {
  id: string;
  label: string;
  run: () => void;
  /** A switch that is on. */
  on?: boolean;
}
function Actions({ player, items }: { player: Player; items: Action[] }) {
  const { w } = useWords();
  return (
    <div className="ft-actions" data-single={items.length === 1 || undefined}>
      {items.map(({ id, label, run, on }, i) => {
        const playing = player.now.id === id;
        return (
          <button
            key={id}
            data-main={!i || undefined}
            aria-pressed={on}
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

function Song({ player, done, along }: StepProps & { along?: boolean }) {
  const { w } = useWords();
  const [shown, show] = useState(0);
  const [heard, setHeard] = useState(false);
  const [slow, setSlow] = useState(false);
  const { now } = player;
  const playing = now.id === 'song';
  const counting = playing && now.at !== null && now.at < 0;
  const at = playing && now.at !== null ? Math.max(0, now.at) : null;
  const active = at === null ? shown : chipAt(at);
  const next = LINE[(active + 1) % LINE.length];
  const grip = player.shape(LINE[active]);
  const song = <cite>{SONG_TITLE}</cite>;
  const start = (bpm = slow ? SLOW : TEMPO) => {
    show(0);
    if (along) {
      player.loop('song', SONG, bpm);
      done();
    } else
      player.song('song', SONG, { end: 'G' }, () => {
        setHeard(true);
        done();
      });
  };
  const copy = !along ? (
    heard ? (
      w(
        'They sound right together. Now play them yourself.',
        'Soam bem juntos. Agora toca-os tu.',
        'Suenan bien juntos. Ahora tócalos tú.',
      )
    ) : (
      <>
        {w('These are the chords of ', 'São os acordes de ', 'Son los acordes de ')}
        {song}
        {w(
          ', a Bob Dylan song from 1973.',
          ', uma canção de Bob Dylan, de 1973.',
          ', una canción de Bob Dylan de 1973.',
        )}
      </>
    )
  ) : playing ? (
    <span className="ft-count" aria-hidden="true">
      {counting ? (
        <b>{now.at! + COUNT + 1}</b>
      ) : (
        <>
          <b>{written(LINE[active])}</b> {w('then', 'depois', 'luego')} {written(next)}
        </>
      )}
    </span>
  ) : player.piano ? (
    w(
      'Play along on your piano, one chord on every beat. Or tap a chord here to hear it.',
      'Acompanha no teu piano, um acorde em cada tempo. Ou carrega num acorde para o ouvires.',
      'Acompaña con tu piano, un acorde en cada tiempo. O pulsa un acorde para oírlo.',
    )
  ) : (
    w(
      'Take your guitar and strum on every beat. Or tap a chord here to hear it.',
      'Pega na tua guitarra e toca em cada tempo. Ou carrega num acorde para o ouvires.',
      'Toma tu guitarra y rasguea en cada tiempo. O pulsa un acorde para oírlo.',
    )
  );
  return (
    <Page
      label={along ? w('Play it', 'Toca', 'Toca') : w('Hear it', 'Ouve', 'Escucha')}
      title={
        along
          ? w('Now you play it', 'Agora tocas tu', 'Ahora tocas tú')
          : w('Four chords, one song', 'Quatro acordes, uma canção', 'Cuatro acordes, una canción')
      }
      copy={copy}
      stage={
        <Instrument
          player={player}
          grip={grip}
          lit={(at !== null && !counting) || now.id === 'chord' ? grip.notes.map(midi) : []}
        />
      }
    >
      <Chords
        symbols={LINE}
        active={active}
        onPick={(i) => {
          show(i);
          player.chord('chord', LINE[i]);
          if (along) done();
        }}
      />
      <Actions
        player={player}
        items={[
          {
            id: 'song',
            label: along
              ? w('Play along', 'Acompanhar', 'Acompañar')
              : w('Hear the chords', 'Ouvir os acordes', 'Oír los acordes'),
            run: start,
          },
          ...(along
            ? [
                {
                  id: 'slow',
                  label: w('Slower', 'Mais devagar', 'Más lento'),
                  on: slow,
                  run: () => {
                    setSlow(!slow);
                    if (playing) start(slow ? TEMPO : SLOW);
                  },
                },
              ]
            : []),
        ]}
      />
    </Page>
  );
}

function Ear({ player, done, level }: StepProps & { level: 0 | 1 }) {
  const { w, noteName } = useWords();
  const runs = useLesson((s) => s.runs);
  const round = EAR[level][runs % EAR[level].length];
  const stranger = round.chords[round.at];
  const usual = FAMILY[round.at];
  const [listened, listen] = useState(false);
  const [tried, setTried] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [shown, show] = useState(round.at);
  const solved = last === round.at;
  const { now } = player;
  const at = now.id === 'ear' ? now.at : null;
  function pick(i: number) {
    if (solved) {
      show(i);
      player.chord('one', round.chords[i]);
      return;
    }
    setLast(i);
    if (i !== round.at) {
      setTried([...tried, i]);
      return;
    }
    done();
    player.chord('one', stranger);
  }
  const out = outside(stranger)[0];
  const name = written(stranger);
  const copy = solved
    ? level
      ? w(
          `Yes: ${name} instead of ${written(usual)}. One note moved, ${noteName(keyNoteFor(out))} to ${noteName(out)}, and the chord no longer belongs.`,
          `Certo: ${name} em vez de ${written(usual)}. Mudou uma só nota, de ${noteName(keyNoteFor(out))} para ${noteName(out)}, e o acorde já não pertence.`,
          `Correcto: ${name} en lugar de ${written(usual)}. Cambió una sola nota, de ${noteName(keyNoteFor(out))} a ${noteName(out)}, y el acorde ya no encaja.`,
        )
      : w(
          `Yes, ${name}. It shares no note with the others.`,
          `Certo, ${name}. Não tem nenhuma nota em comum com os outros.`,
          `Correcto, ${name}. No comparte ninguna nota con los demás.`,
        )
    : last !== null
      ? w(
          `Chord ${last + 1} belongs. Listen again.`,
          `O acorde ${last + 1} pertence. Ouve outra vez.`,
          `El acorde ${last + 1} encaja. Escucha otra vez.`,
        )
      : level
        ? w(
            'Harder now: only one note is out of place. Which chord has it?',
            'Agora mais difícil: só uma nota está fora do lugar. Que acorde a tem?',
            'Ahora más difícil: solo una nota está fuera de lugar. ¿Qué acorde la tiene?',
          )
        : w(
            'Three of these are from the song. One is not. Listen, then tap it.',
            'Três destes são da canção. Um não é. Ouve e carrega nele.',
            'Tres de estos son de la canción. Uno no. Escucha y púlsalo.',
          );
  const grip = player.shape(round.chords[shown]);
  const original: Action = {
    id: 'original',
    label: w('As in the song', 'Como na canção', 'Como en la canción'),
    run: () => player.song('original', FAMILY, { plain: true }),
  };
  return (
    <Page
      label={w('Use your ears', 'De ouvido', 'De oído')}
      title={
        level
          ? w('And this time?', 'E desta vez?', '¿Y esta vez?')
          : w('Find the stranger', 'Encontra o intruso', 'Encuentra al intruso')
      }
      copy={copy}
      stage={
        <Instrument
          player={player}
          grip={solved ? grip : player.shape(FAMILY[0])}
          blank={!solved}
          lit={now.id === 'one' ? grip.notes.map(midi) : []}
          changed={solved && level && shown === round.at ? pc(out) : undefined}
        />
      }
    >
      <div className="ft-ear" role="group" aria-label={w('Chords', 'Acordes', 'Acordes')}>
        {round.chords.map((c, i) => (
          <button
            key={i}
            aria-label={w('Chord ', 'Acorde ', 'Acorde ') + (i + 1) + (solved ? ': ' + written(c) : '')}
            aria-pressed={solved ? shown === i : undefined}
            data-on={at === i || (now.id === 'one' && shown === i) || undefined}
            data-found={(solved && i === round.at) || undefined}
            disabled={!solved && (!listened || tried.includes(i))}
            onClick={() => pick(i)}
          >
            {solved ? written(c) : i + 1}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        items={[
          {
            id: 'ear',
            label: listened
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () => {
              listen(true);
              player.song('ear', round.chords, { plain: true });
            },
          },
          ...(level ? [original] : []),
        ]}
      />
    </Page>
  );
}

/** The key's seven notes in their places, each written once a chord has brought it. */
function Seven({ have, fresh }: { have: boolean[]; fresh?: (i: number) => boolean }) {
  const { w, noteName } = useWords();
  return (
    <ol className="ft-seven" aria-label={w('Notes so far', 'Notas até agora', 'Notas hasta ahora')}>
      {KEY_NOTES.map((n, i) => (
        <li key={i} data-have={have[i] || undefined} data-fresh={fresh?.(i) || undefined}>
          {have[i] ? noteName(n) : <span aria-hidden="true">·</span>}
        </li>
      ))}
    </ol>
  );
}

function Why({ player, done }: StepProps) {
  const { w, noteName, keyName } = useWords();
  const [count, add] = useState(0);
  const [shown, show] = useState<number | 'key'>(0);
  const { now } = player;
  const complete = count === FAMILY.length;
  const capo = useAppStore((s) => s.capoFret);
  const low = player.piano ? HAND[0] : 43 < player.opens[0] + capo ? 55 : 43;
  const melody = stepNotes(HOME, 'major', null, low);
  // Where a beginner plays it: open strings, and the lowest fret of the rest.
  const first = player.opens.map((n) => n + capo);
  const stops = melody.map((note) => {
    const row = first.filter((n) => n <= midi(note)).length - 1;
    return { row, fret: midi(note) - player.opens[row], n: midi(note) };
  });
  const scale: Voicing = { notes: melody, stops: player.piano ? [] : stops };
  const grip = shown === 'key' ? scale : player.shape(FAMILY[shown]);
  const lit =
    now.id === 'key' && now.at !== null
      ? [midi(scale.notes[now.at])]
      : now.id === 'chord'
        ? grip.notes.map(midi)
        : [];
  const have = gathered(count);
  const before = gathered(count - 1);
  function next() {
    show(count);
    add(count + 1);
    player.chord('chord', FAMILY[count]);
    if (count + 1 === FAMILY.length) done();
  }
  const chord = count ? written(FAMILY[count - 1]) : '';
  const news = count
    ? brought(count - 1)
        .map(noteName)
        .join(' · ')
    : '';
  const copy = complete
    ? w(
        `C brings nothing new. Four chords, seven notes: that is the key of ${keyName(HOME, 'major')}. Any chord made only of those seven belongs to it.`,
        `C não traz nada de novo. Quatro acordes, sete notas: é a tonalidade de ${keyName(HOME, 'major')}. Qualquer acorde feito só com essas sete pertence-lhe.`,
        `C no trae nada nuevo. Cuatro acordes, siete notas: es la tonalidad de ${keyName(HOME, 'major')}. Todo acorde hecho solo con esas siete le pertenece.`,
      )
    : count
      ? w(`${chord} brings ${news}.`, `${chord} traz ${news}.`, `${chord} trae ${news}.`)
      : w(
          'Add the song’s chords one at a time and watch the notes.',
          'Junta os acordes da canção um a um e repara nas notas.',
          'Añade los acordes de la canción uno a uno y fíjate en las notas.',
        );
  return (
    <Page
      label={w('Why', 'Porquê', 'Por qué')}
      title={
        complete
          ? w('Seven notes: a key', 'Sete notas: uma tonalidade', 'Siete notas: una tonalidad')
          : w('What do they share?', 'O que têm em comum?', '¿Qué tienen en común?')
      }
      copy={copy}
      stage={<Instrument player={player} grip={grip} lit={lit} />}
    >
      <Seven have={have} fresh={(i) => !!count && have[i] && !before[i]} />
      <Chords
        symbols={FAMILY}
        active={shown === 'key' || !count ? -1 : shown}
        off={(i) => i >= count}
        onPick={(i) => {
          show(i);
          player.chord('chord', FAMILY[i]);
        }}
      />
      {complete ? (
        <Actions
          player={player}
          items={[
            {
              id: 'key',
              label: w('Hear the seven notes', 'Ouvir as sete notas', 'Oír las siete notas'),
              run: () => {
                show('key');
                player.line('key', scale.notes);
              },
            },
          ]}
        />
      ) : (
        <div className="ft-actions" data-single>
          <button data-main onClick={next}>
            <span aria-hidden="true">＋</span>
            {w('Add ', 'Juntar ', 'Añadir ') + written(FAMILY[count])}
          </button>
        </div>
      )}
    </Page>
  );
}

function Use({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const [tried, setTried] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const solved = last === FITS;
  const { now } = player;
  const at = now.id === 'new' ? now.at : null;
  const shown = at !== null ? [...NEW_SONG, 'G'][at] : (last ?? FAMILY[0]);
  const out = last && !solved ? outside(last)[0] : null;
  const grip = player.shape(shown);
  function pick(symbol: string) {
    setLast(symbol);
    player.chord('chord', symbol);
    if (symbol === FITS) done();
    else if (!tried.includes(symbol)) setTried([...tried, symbol]);
  }
  const copy = solved
    ? w(
        `Yes: every note of ${written(FITS)} is one of the seven. Hear it in place of Am.`,
        `Certo: todas as notas de ${written(FITS)} estão entre as sete. Ouve-o no lugar de Am.`,
        `Correcto: todas las notas de ${written(FITS)} están entre las siete. Escúchalo en lugar de Am.`,
      )
    : out
      ? w(
          `${noteName(out)} is not one of the seven. The key has ${noteName(keyNoteFor(out))}.`,
          `${noteName(out)} não é uma das sete. A tonalidade tem ${noteName(keyNoteFor(out))}.`,
          `${noteName(out)} no es una de las siete. La tonalidad tiene ${noteName(keyNoteFor(out))}.`,
        )
      : w(
          'One of these is made only of the seven notes. Which one?',
          'Um destes é feito só com as sete notas. Qual?',
          'Uno de estos está hecho solo con las siete notas. ¿Cuál?',
        );
  return (
    <Page
      label={w('Use it', 'Usa', 'Úsalo')}
      title={
        solved
          ? w(
              'Your chords live in a key',
              'Os teus acordes vivem numa tonalidade',
              'Tus acordes viven en una tonalidad',
            )
          : w('Which chord fits too?', 'Que acorde também serve?', '¿Qué otro acorde encaja?')
      }
      copy={copy}
      stage={
        <Instrument
          player={player}
          grip={grip}
          lit={at !== null || now.id === 'chord' ? grip.notes.map(midi) : []}
          changed={out && at === null ? pc(out) : undefined}
        />
      }
    >
      <Seven have={gathered(FAMILY.length)} />
      {!solved && (
        <div className="ft-choices" role="group" aria-label={w('Chords', 'Acordes', 'Acordes')}>
          {CHOICES.map((c) => (
            <button key={c} disabled={tried.includes(c)} onClick={() => pick(c)}>
              <b>{written(c)}</b>
              <small>{notesOf(c).map(noteName).join(' · ')}</small>
            </button>
          ))}
        </div>
      )}
      {solved && (
        <>
          <Actions
            player={player}
            items={[
              {
                id: 'new',
                label: w('Hear ', 'Ouvir ', 'Oír ') + NEW_SONG.map(written).join(' '),
                run: () => player.song('new', NEW_SONG, { end: 'G' }),
              },
            ]}
          />
          <div className="ft-links">
            <button
              className="ft-link"
              onClick={() => {
                requestProgression({ chords: LINE, bpm: TEMPO });
                showPath('explore');
              }}
            >
              {w('Open the song in Explore', 'Abrir a canção em Explorar', 'Abrir la canción en Explorar')}{' '}
              <span aria-hidden="true">→</span>
            </button>
            <button className="ft-link" onClick={startAgain}>
              {w('Start again', 'Recomeçar', 'Empezar de nuevo')}
            </button>
          </div>
        </>
      )}
    </Page>
  );
}

export default function KeyLesson() {
  const { w } = useWords();
  const { step, runs } = useLesson();
  const panel = useStudio((s) => s.panel);
  const player = usePlayer();
  const [done, setDone] = useState('');
  const page = useRef<HTMLDivElement>(null);
  const id = STEPS[step];
  const here = id + runs;
  const last = step === STEPS.length - 1;
  useNewcomerSolfege();
  // Explore may have moved along the neck; the lesson looks where its chords are.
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
    if (to === STEPS.length) finishLesson();
    else goToStep(to);
  };
  const props = { player, done: () => setDone(here) };
  const chord = fromSymbol('G');
  return (
    <div className="ft-frame ft-lesson" data-step={id}>
      <div className="ft-scroll" ref={page} key={here}>
        {id === 'hear' && <Song {...props} />}
        {id === 'play' && <Song {...props} along />}
        {id === 'ear' && <Ear {...props} level={0} />}
        {id === 'ear2' && <Ear {...props} level={1} />}
        {id === 'why' && <Why {...props} />}
        {id === 'use' && <Use {...props} />}
      </div>
      <nav className="ft-foot" aria-label={w('Lesson steps', 'Passos da aula', 'Pasos de la lección')}>
        <button disabled={!step} onClick={() => go(step - 1)}>
          <span aria-hidden="true">‹</span> {w('Back', 'Voltar', 'Atrás')}
        </button>
        <span
          className="ft-dots"
          role="img"
          aria-label={w('Step ', 'Passo ', 'Paso ') + (step + 1) + w(' of ', ' de ', ' de ') + STEPS.length}
        >
          {STEPS.map((s, i) => (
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
