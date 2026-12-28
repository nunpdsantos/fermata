import { useEffect, useState } from 'react';
import { getPitchClass as pc } from '../../core/constants/notes';
import { requestProgression } from '../../state/progressionRequest';
import { chordSymbol, fromSymbol, midi, stepNotes, type Voicing } from '../music';
import { setStudio, showPath } from '../session';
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
import { Actions, Instrument, LessonFrame, Page, type Action, type StepProps } from './parts';
import { finishLesson, startAgain, usePlace } from './place';
import { useCapo } from './neck';
import { usePlayer } from './usePlayer';

const written = (symbol: string) => chordSymbol(fromSymbol(symbol).actual);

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
function Song({ player, done, along }: StepProps & { along?: boolean }) {
  const { w } = useWords();
  const [shown, show] = useState(0);
  const [heard, setHeard] = useState(false);
  const [slow, setSlow] = useState(false);
  const { now } = player;
  const playing = now.id === 'song';
  const counting = playing && now.at !== null && now.at < 0;
  /** Played along with: once through the song, or every chord of it by hand. */
  const [own, setOwn] = useState<readonly number[]>([]);
  const through = along && playing && now.at !== null && now.at % SONG.length === SONG.length - 1;
  useEffect(() => {
    if (through) done();
    // Only when it gets there: `done` is another function each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [through]);
  const at = playing && now.at !== null ? Math.max(0, now.at) : null;
  const active = at === null ? shown : chipAt(at);
  const next = LINE[(active + 1) % LINE.length];
  const grip = player.shape(LINE[active]);
  const start = (bpm = slow ? SLOW : TEMPO) => {
    show(0);
    if (along) player.loop('song', SONG, bpm);
    else
      player.song('song', SONG, { end: 'G' }, () => {
        setHeard(true);
        done();
      });
  };
  const count = playing && (
    <span className="ft-count" aria-hidden="true">
      {counting ? (
        <b>{now.at! + COUNT + 1}</b>
      ) : (
        <>
          <b>{written(LINE[active])}</b> {w('then', 'depois', 'luego')} {written(next)}
        </>
      )}
    </span>
  );
  return (
    <Page
      label={along ? w('Play it', 'Toca', 'Toca') : w('Hear it', 'Ouve', 'Escucha')}
      title={
        along
          ? w('Play along', 'Toca também', 'Toca tú también')
          : heard
            ? w('They fit together', 'Soam bem juntos', 'Suenan bien juntos')
            : w('Hear four chords', 'Ouve quatro acordes', 'Escucha cuatro acordes')
      }
      copy={
        along ? (
          count ||
          (player.piano
            ? w('One chord on every beat.', 'Um acorde em cada tempo.', 'Un acorde en cada tiempo.')
            : w(
                'Take your guitar and strum on every beat.',
                'Pega na guitarra e toca em cada tempo.',
                'Coge la guitarra y rasguea en cada tiempo.',
              ))
        ) : heard ? (
          w('Now play them yourself.', 'Agora toca-os tu.', 'Ahora tócalos tú.')
        ) : (
          <>
            {w('From ', 'De ', 'De ')}
            <cite>{SONG_TITLE}</cite>
            {w(', Bob Dylan, 1973.', ', Bob Dylan, 1973.', ', Bob Dylan, 1973.')}
          </>
        )
      }
      stage={
        <Instrument
          hold={player.piano ? HAND : undefined}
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
          if (!along || own.includes(i)) return;
          setOwn([...own, i]);
          if (own.length + 1 === LINE.length) done();
        }}
      />
      <Actions
        player={player}
        call={!playing && !heard}
        items={[
          {
            id: 'song',
            label: along ? w('Play along', 'Acompanhar', 'Acompañar') : w('Listen', 'Ouvir', 'Escuchar'),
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
  const { runs } = usePlace('key');
  const round = EAR[level][runs % EAR[level].length];
  const stranger = round.chords[round.at];
  const usual = FAMILY[round.at];
  const [listened, listen] = useState(false);
  /** All of them have been there: before that nothing can be the odd one. */
  const [heard, setHeard] = useState(false);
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
  const missed = !solved && last !== null;
  /** Heard to the end, and not answered yet. */
  const asking = heard && !solved && now.id !== 'ear';
  const copy = solved
    ? level
      ? w(
          `The song has ${written(usual)}. One note moved, ${noteName(keyNoteFor(out))} to ${noteName(out)}.`,
          `A canção tem ${written(usual)}. Mudou uma só nota, de ${noteName(keyNoteFor(out))} para ${noteName(out)}.`,
          `La canción tiene ${written(usual)}. Ha cambiado una sola nota, de ${noteName(keyNoteFor(out))} a ${noteName(out)}.`,
        )
      : w(
          'It shares no note with the others.',
          'Não tem nenhuma nota em comum com os outros.',
          'No comparte ninguna nota con los demás.',
        )
    : level
      ? w(
          'Harder: only one note is out of place.',
          'Mais difícil: só uma nota está fora do lugar.',
          'Más difícil: solo una nota está fuera de lugar.',
        )
      : w(
          'One of these is not in the song.',
          'Um destes não é da canção.',
          'Uno de estos no es de la canción.',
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
      verdict={solved ? 'right' : missed ? 'wrong' : undefined}
      title={
        solved
          ? w('Yes, ', 'Sim, ', 'Sí, ') + name
          : missed
            ? w('No, that one fits', 'Não, esse encaixa', 'No, ese encaja')
            : asking
              ? w('Tap the odd one out', 'Carrega no intruso', 'Pulsa el intruso')
              : listened
                ? w('Listen', 'Ouve', 'Escucha')
                : w('Listen: find the odd one', 'Ouve e procura o intruso', 'Escucha y busca al intruso')
      }
      copy={copy}
      stage={
        <Instrument
          hold={player.piano ? HAND : undefined}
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
            data-call={(asking && !tried.includes(i)) || undefined}
            data-verdict={solved && i === round.at ? 'right' : tried.includes(i) ? 'wrong' : undefined}
            disabled={!solved && (!heard || tried.includes(i))}
            onClick={() => pick(i)}
          >
            {solved ? written(c) : i + 1}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        call={!listened}
        items={[
          {
            id: 'ear',
            label: listened
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () => {
              listen(true);
              player.song('ear', round.chords, { plain: true }, () => setHeard(true));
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
  const capo = useCapo();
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
        `Together they make the key of ${keyName(HOME, 'major')}. Any chord made only of those seven belongs.`,
        `Juntas formam a tonalidade de ${keyName(HOME, 'major')}. Qualquer acorde feito só com essas sete encaixa.`,
        `Juntas forman la tonalidad de ${keyName(HOME, 'major')}. Todo acorde hecho solo con esas siete encaja.`,
      )
    : count
      ? w(`${chord} brings ${news}.`, `${chord} traz ${news}.`, `${chord} trae ${news}.`)
      : w('Watch the notes fill in.', 'Repara nas notas que aparecem.', 'Fíjate en las notas que aparecen.');
  return (
    <Page
      label={w('Why', 'Porquê', 'Por qué')}
      title={
        complete
          ? w('Seven notes: a key', 'Sete notas: uma tonalidade', 'Siete notas: una tonalidad')
          : w('Add chords one by one', 'Junta os acordes um a um', 'Añade acordes uno a uno')
      }
      copy={copy}
      stage={<Instrument hold={player.piano ? HAND : undefined} player={player} grip={grip} lit={lit} />}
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
          <button data-main data-call onClick={next}>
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
        'All its notes are among the seven. Your chords live in a key.',
        'Todas as suas notas estão entre as sete. Os teus acordes vivem numa tonalidade.',
        'Todas sus notas están entre las siete. Tus acordes viven en una tonalidad.',
      )
    : out
      ? w(
          `${noteName(out)} is not one of the seven.`,
          `${noteName(out)} não é uma das sete.`,
          `${noteName(out)} no es una de las siete.`,
        )
      : w('It uses only these seven notes.', 'Usa só estas sete notas.', 'Usa solo estas siete notas.');
  return (
    <Page
      label={w('Use it', 'Usa', 'Úsalo')}
      verdict={solved ? 'right' : last ? 'wrong' : undefined}
      title={
        solved
          ? w('Yes, ', 'Sim, ', 'Sí, ') + written(FITS) + w(' fits', ' encaixa', ' encaja')
          : last
            ? w('No, not ', 'Não, ', 'No, ') + written(last) + w('', ' não encaixa', ' no encaja')
            : w('Which chord fits?', 'Que acorde encaixa?', '¿Qué acorde encaja?')
      }
      copy={copy}
      stage={
        <Instrument
          hold={player.piano ? HAND : undefined}
          player={player}
          grip={grip}
          lit={at !== null || now.id === 'chord' ? grip.notes.map(midi) : []}
          changed={out && at === null ? pc(out) : undefined}
        />
      }
    >
      <Seven have={gathered(FAMILY.length)} />
      <div className="ft-choices" role="group" aria-label={w('Chords', 'Acordes', 'Acordes')}>
        {CHOICES.map((c) => (
          <button
            key={c}
            data-call={(!solved && !tried.includes(c)) || undefined}
            data-verdict={tried.includes(c) ? 'wrong' : solved && c === FITS ? 'right' : undefined}
            disabled={solved || tried.includes(c)}
            onClick={() => pick(c)}
          >
            <b>{written(c)}</b>
            <small>{notesOf(c).map(noteName).join(' · ')}</small>
          </button>
        ))}
      </div>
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
                setStudio({ tools: true });
                finishLesson();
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
  const player = usePlayer();
  return (
    <LessonFrame
      id="key"
      player={player}
      screens={{
        hear: (props) => <Song {...props} />,
        play: (props) => <Song {...props} along />,
        ear: (props) => <Ear {...props} level={0} />,
        ear2: (props) => <Ear {...props} level={1} />,
        why: (props) => <Why {...props} />,
        use: (props) => <Use {...props} />,
      }}
    />
  );
}
