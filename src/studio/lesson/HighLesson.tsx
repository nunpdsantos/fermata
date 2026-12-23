import { useState } from 'react';
import { useAppStore } from '../../state/store';
import { tone } from '../music';
import { showPath } from '../session';
import { useWords } from '../words';
import {
  fretsFor,
  HIGH,
  LOW,
  lowestC,
  moveTo,
  OCTAVE,
  PAIRS,
  placed,
  speed,
  TUNE,
  wavePath,
  type Move,
} from './highLow';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { startAgain, usePlace } from './place';
import { usePlayer, type Player } from './usePlayer';

/** Slow enough to compare two notes; the tune at a walking pace. */
const PAIR = { gap: 0.85, ring: 0.8 };
const TUNE_PACE = { gap: 0.52, ring: 0.5 };
const CLIMB = 4;

/** The octave the lesson uses on the learner's own instrument, and how to show it. */
function useOctave(player: Player) {
  const capo = useAppStore((s) => s.capoFret);
  const { piano, opens } = player;
  const low = lowestC(piano, opens, capo);
  const frets = fretsFor(low, opens, capo);
  return {
    low,
    capo,
    at: (offset: number) => low + offset,
    hold: piano ? ([low, low + OCTAVE] as const) : frets,
    show: (notes: readonly number[]) => placed(notes, piano ? null : opens, frets),
  };
}
function useMoves() {
  const { w } = useWords();
  return {
    higher: w('Higher', 'Mais aguda', 'Más aguda'),
    same: w('The same', 'Igual', 'Igual'),
    lower: w('Lower', 'Mais grave', 'Más grave'),
  } satisfies Record<Move, string>;
}

/** Notes as steps, each as high as it sounds: a tune's shape before any notation. */
function Shape({
  notes,
  slots,
  have,
  at,
}: {
  notes: number[];
  slots: number;
  have: number;
  at: number | null;
}) {
  const { w } = useWords();
  const moves = useMoves();
  const lo = Math.min(...notes);
  const span = Math.max(OCTAVE, Math.max(...notes) - lo);
  const said = notes.slice(1).map((n, i) => moves[moveTo(notes[i], n)].toLowerCase());
  return (
    <div
      className="ft-shape"
      role="img"
      aria-label={
        w('The shape of the notes', 'O desenho das notas', 'El dibujo de las notas') +
        (said.length ? ': ' + said.join(', ') : '')
      }
    >
      {Array.from({ length: slots }, (_, i) => (
        <i
          key={i}
          data-empty={i >= notes.length || undefined}
          data-have={i < have || undefined}
          data-on={at === i || undefined}
          style={{ '--up': i < notes.length ? (notes[i] - lo) / span : 0 } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function Hear({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const [heard, setHeard] = useState<number[]>([]);
  const notes = [octave.at(LOW), octave.at(HIGH)];
  const { now } = player;
  const on = now.id === 'both' ? now.at : now.id === 'low' ? 0 : now.id === 'high' ? 1 : null;
  const both = heard.length === 2;
  function hear(i: number) {
    player.line(i ? 'high' : 'low', [tone(notes[i])], { ring: 1.4 });
    if (heard.includes(i)) return;
    setHeard([...heard, i]);
    if (heard.length) done();
  }
  return (
    <Page
      label={w('Hear it', 'Ouve', 'Escucha')}
      title={w('Low and high', 'Grave e agudo', 'Grave y agudo')}
      copy={
        both
          ? w(
              'One is lower, the other is higher. Not louder: higher.',
              'Um é mais grave, o outro é mais agudo. Não é mais forte: é mais agudo.',
              'Uno es más grave, el otro es más agudo. No es más fuerte: es más agudo.',
            )
          : w('Tap each one and listen.', 'Carrega em cada um e ouve.', 'Pulsa cada uno y escucha.')
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(notes.filter((_, i) => heard.includes(i)))}
          lit={on === null ? [] : [notes[on]]}
        />
      }
    >
      <div className="ft-ear" data-two>
        {[w('Low', 'Grave', 'Grave'), w('High', 'Agudo', 'Agudo')].map((name, i) => (
          <button key={i} data-on={on === i || undefined} onClick={() => hear(i)}>
            {name}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        items={[
          {
            id: 'both',
            label: w('Hear both', 'Ouvir os dois', 'Oír los dos'),
            run: () => {
              player.line('both', notes.map(tone), PAIR, () => {
                setHeard([0, 1]);
                done();
              });
            },
          },
        ]}
      />
    </Page>
  );
}

function Ear({ player, done }: StepProps) {
  const { w } = useWords();
  const moves = useMoves();
  const octave = useOctave(player);
  const { runs } = usePlace('high');
  const [level, setLevel] = useState(0);
  /** Which pair of the level: a miss brings another. */
  const [turn, setTurn] = useState(runs);
  const [listened, listen] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const pairAt = (l: number, t: number) => PAIRS[l][t % PAIRS[l].length].map(octave.at);
  const pair = pairAt(level, turn);
  const up = pair[1] > pair[0];
  const higher = up ? 1 : 0;
  const answered = answer !== null;
  const right = answer === higher;
  const last = level === PAIRS.length - 1;
  const { now } = player;
  const on = now.id === 'pair' ? now.at : now.id === 'first' ? 0 : now.id === 'second' ? 1 : null;
  const play = (notes: number[]) => {
    listen(true);
    player.line('pair', notes.map(tone), PAIR);
  };
  function more() {
    const to = right ? { l: level + 1, t: runs } : { l: level, t: turn + 1 };
    setLevel(to.l);
    setTurn(to.t);
    setAnswer(null);
    play(pairAt(to.l, to.t));
  }
  const ask = [
    w(
      'Two notes, one after the other. Listen, then tap the higher one.',
      'Duas notas, uma depois da outra. Ouve e carrega na mais aguda.',
      'Dos notas, una después de otra. Escucha y pulsa la más aguda.',
    ),
    w(
      'A little closer together now. Which is higher?',
      'Agora um pouco mais próximas. Qual é a mais aguda?',
      'Ahora un poco más cercanas. ¿Cuál es la más aguda?',
    ),
    w(
      'Closer still. Which is higher?',
      'Ainda mais próximas. Qual é a mais aguda?',
      'Aún más cercanas. ¿Cuál es la más aguda?',
    ),
    w(
      'These two are neighbours: no note between them. Which is higher?',
      'Estas duas são vizinhas: não há nenhuma nota entre elas. Qual é a mais aguda?',
      'Estas dos son vecinas: no hay ninguna nota entre ellas. ¿Cuál es la más aguda?',
    ),
  ][level];
  const because = up
    ? w(
        'the sound went up, so the second is higher.',
        'o som subiu, por isso a segunda é mais aguda.',
        'el sonido subió, así que la segunda es más aguda.',
      )
    : w(
        'the sound went down, so the first is higher.',
        'o som desceu, por isso a primeira é mais aguda.',
        'el sonido bajó, así que la primera es más aguda.',
      );
  const again = {
    id: 'pair',
    label:
      listened || answered
        ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
        : w('Listen', 'Ouvir', 'Escuchar'),
    run: () => play(pair),
  };
  return (
    <Page
      label={`${w('Use your ears', 'De ouvido', 'De oído')} · ${level + 1} / ${PAIRS.length}`}
      title={w('Which is higher?', 'Qual é a mais aguda?', '¿Cuál es más aguda?')}
      copy={
        answered
          ? (right
              ? w('Yes: ', 'Certo: ', 'Correcto: ')
              : w('Not that one: ', 'Não é essa: ', 'No es esa: ')) + because
          : ask
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(answered ? pair : [])}
          target={answered ? pair[higher] : undefined}
          lit={answered && on !== null ? [pair[on]] : []}
        />
      }
    >
      <div className="ft-ear" data-two role="group" aria-label={w('Notes', 'Notas', 'Notas')}>
        {[w('First', 'Primeira', 'Primera'), w('Second', 'Segunda', 'Segunda')].map((name, i) => (
          <button
            key={i}
            data-on={on === i || undefined}
            data-found={(answered && i === higher) || undefined}
            disabled={!listened}
            onClick={() => {
              if (answered) {
                player.line(i ? 'second' : 'first', [tone(pair[i])], { ring: 1.4 });
                return;
              }
              setAnswer(i);
              if (i === higher && last) done();
            }}
          >
            {name}
            {answered && <small>{i === higher ? moves.higher : moves.lower}</small>}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        items={
          answered && !(right && last)
            ? [
                { id: 'more', label: w('Two more notes', 'Mais duas notas', 'Dos notas más'), run: more },
                again,
              ]
            : [again]
        }
      />
    </Page>
  );
}

function Climb({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const [down, setDown] = useState(false);
  const [notes, setNotes] = useState<number[]>([]);
  /** What the last note did, when it was not what was asked for. */
  const [slip, setSlip] = useState<Move | null>(null);
  const full = notes.length === CLIMB;
  const { now } = player;
  const at = now.id === 'mine' ? now.at : null;
  const wanted: Move = down ? 'lower' : 'higher';
  function tap(n: number) {
    player.stop();
    if (full && down) return;
    const from = full ? [] : notes;
    if (full) setDown(true);
    const move = from.length ? moveTo(from.at(-1)!, n) : null;
    const ok = !move || move === wanted;
    setSlip(ok ? null : move);
    if (move === 'same') return;
    // The other way: the climb starts again from there, so nobody is stuck at the top.
    const next = ok ? [...from, n] : [n];
    setNotes(next);
    if (down && next.length === CLIMB) done();
  }
  const copy = full
    ? down
      ? w(
          'Up and down, by ear. Which way did you move to go up?',
          'A subir e a descer, de ouvido. Para que lado foste para subir?',
          'Subir y bajar, de oído. ¿Hacia qué lado fuiste para subir?',
        )
      : w(
          'Four notes, each higher than the last. Now start high and come down.',
          'Quatro notas, cada uma mais aguda do que a anterior. Agora começa no agudo e desce.',
          'Cuatro notas, cada una más aguda que la anterior. Ahora empieza en lo agudo y baja.',
        )
    : slip === 'same'
      ? down
        ? w('The same note. Go lower.', 'É a mesma nota. Mais grave.', 'Es la misma nota. Más grave.')
        : w('The same note. Go higher.', 'É a mesma nota. Mais agudo.', 'Es la misma nota. Más agudo.')
      : slip
        ? down
          ? w(
              'That was higher. Come down from there.',
              'Essa era mais aguda. Desce a partir daí.',
              'Esa era más aguda. Baja desde ahí.',
            )
          : w(
              'That was lower. Climb from there.',
              'Essa era mais grave. Sobe a partir daí.',
              'Esa era más grave. Sube desde ahí.',
            )
        : notes.length > 1
          ? down
            ? w('Lower. Again.', 'Mais grave. Outra vez.', 'Más grave. Otra vez.')
            : w('Higher. Again.', 'Mais aguda. Outra vez.', 'Más aguda. Otra vez.')
          : notes.length
            ? down
              ? w('Now a lower one.', 'Agora uma mais grave.', 'Ahora una más grave.')
              : w('Now a higher one.', 'Agora uma mais aguda.', 'Ahora una más aguda.')
            : player.piano
              ? w(
                  'Tap any key. Then find one that sounds higher, and keep going.',
                  'Carrega numa tecla. Depois procura uma que soe mais aguda, e continua.',
                  'Pulsa una tecla. Luego busca una que suene más aguda, y sigue.',
                )
              : w(
                  'Tap a string anywhere on the neck. Then find a higher note, and keep going.',
                  'Carrega numa corda, em qualquer ponto do braço. Depois procura uma nota mais aguda, e continua.',
                  'Pulsa una cuerda en cualquier punto del mástil. Luego busca una nota más aguda, y sigue.',
                );
  return (
    <Page
      label={w('Find it', 'Procura', 'Busca')}
      title={
        full && down
          ? w('You found the way', 'Encontraste o caminho', 'Encontraste el camino')
          : down || full
            ? w('Now come down', 'Agora desce', 'Ahora baja')
            : w('Climb', 'Sobe', 'Sube')
      }
      copy={copy}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(notes)}
          lit={at === null ? [] : [notes[at]]}
          onTap={tap}
        />
      }
    >
      <Shape notes={notes} slots={CLIMB} have={notes.length} at={at} />
      <Actions
        player={player}
        items={[
          {
            id: 'mine',
            label: w('Hear your notes', 'Ouvir as tuas notas', 'Oír tus notas'),
            off: notes.length < 2,
            run: () => player.line('mine', notes.map(tone), TUNE_PACE),
          },
        ]}
      />
    </Page>
  );
}

function Why({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const { piano, opens, now } = player;
  const [seen, see] = useState(false);
  const runs: Record<string, number[]> = piano
    ? { along: Array.from({ length: OCTAVE + 1 }, (_, i) => octave.at(i)) }
    : {
        // One string, fret by fret as far as the picture goes; then the open strings, thick to thin.
        along: Array.from({ length: octave.hold[1] - octave.capo + 1 }, (_, i) => opens[2] + octave.capo + i),
        across: opens.map((n) => n + octave.capo),
      };
  const run = runs[now.id];
  const [still, setStill] = useState(octave.at(0));
  const note = run && now.at !== null ? run[now.at] : still;
  const hear = (id: string) => {
    see(true);
    setStill(runs[id].at(-1)!);
    player.line(id, runs[id].map(tone), { gap: piano ? 0.32 : 0.5, ring: piano ? 0.4 : 0.6 }, done);
  };
  return (
    <Page
      label={w('Why', 'Porquê', 'Por qué')}
      title={
        !seen
          ? w('What makes a note high?', 'O que torna uma nota aguda?', '¿Qué hace aguda a una nota?')
          : piano
            ? w('Higher is to the right', 'Mais agudo é para a direita', 'Más agudo es hacia la derecha')
            : w('Two ways to go higher', 'Duas formas de subir', 'Dos formas de subir')
      }
      copy={
        !seen
          ? w(
              'Sound is something shaking, very fast. The faster it shakes, the higher the note.',
              'O som é algo a vibrar, muito depressa. Quanto mais depressa vibra, mais aguda é a nota.',
              'El sonido es algo que vibra, muy rápido. Cuanto más rápido vibra, más aguda es la nota.',
            )
          : piano
            ? w(
                'Each key is a little higher than the one on its left, black keys too.',
                'Cada tecla é um pouco mais aguda do que a que tem à esquerda, as pretas também.',
                'Cada tecla es un poco más aguda que la que tiene a su izquierda, las negras también.',
              )
            : w(
                'Move along a string towards the guitar’s body, or cross to a thinner string.',
                'Avança pela corda em direção ao corpo da guitarra, ou passa para uma corda mais fina.',
                'Avanza por la cuerda hacia el cuerpo de la guitarra, o pasa a una cuerda más fina.',
              )
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([])}
          lit={run && now.at !== null ? [note] : []}
        />
      }
    >
      <figure className="ft-wave">
        <svg viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true">
          <path d={wavePath(note, 300, 56)} />
        </svg>
        <figcaption>
          {Math.round(speed(note))} {w('times a second', 'vezes por segundo', 'veces por segundo')}
        </figcaption>
      </figure>
      <Actions
        player={player}
        items={
          piano
            ? [
                {
                  id: 'along',
                  label: w('Hear them climb', 'Ouvir as notas a subir', 'Oír cómo suben'),
                  run: () => hear('along'),
                },
              ]
            : [
                {
                  id: 'along',
                  label: w('Along a string', 'Pela corda', 'Por la cuerda'),
                  run: () => hear('along'),
                },
                {
                  id: 'across',
                  label: w('Across the strings', 'De corda em corda', 'De cuerda en cuerda'),
                  run: () => hear('across'),
                },
              ]
        }
      />
    </Page>
  );
}

const useTitle = () => {
  const { w } = useWords();
  return (
    <cite>
      {w('Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?')}
    </cite>
  );
};

function Tune({ player, done }: StepProps) {
  const { w } = useWords();
  const moves = useMoves();
  const title = useTitle();
  const octave = useOctave(player);
  const tune = TUNE.map(octave.at);
  const end = tune.length - 1;
  const answer = moveTo(tune[end - 1], tune[end]);
  const [listened, listen] = useState(false);
  const [tried, setTried] = useState<Move[]>([]);
  const solved = tried.includes(answer);
  const { now } = player;
  const at = now.at === null ? null : now.id === 'tune' ? now.at : now.id === 'two' ? end - 1 + now.at : null;
  function pick(move: Move) {
    setTried([...tried, move]);
    if (move === answer) done();
    else player.line('two', tune.slice(-2).map(tone), PAIR);
  }
  return (
    <Page
      label={w('In a tune', 'Numa melodia', 'En una melodía')}
      title={w('Where does it go?', 'Para onde vai?', '¿Adónde va?')}
      copy={
        solved ? (
          w(
            'Yes, lower. The tune jumps up, steps up, then steps back down. That is its shape.',
            'Certo, mais grave. A melodia salta para cima, sobe mais um pouco e volta a descer. É esse o seu desenho.',
            'Correcto, más grave. La melodía salta hacia arriba, sube un poco más y vuelve a bajar. Ese es su dibujo.',
          )
        ) : tried.length ? (
          w(
            'Not that. Here are the last two notes again.',
            'Não é isso. Aqui estão outra vez as duas últimas notas.',
            'No es eso. Aquí están otra vez las dos últimas notas.',
          )
        ) : (
          <>
            {title}
            {w(
              ' starts like this. Is the last note higher, lower or the same as the one before it?',
              ' começa assim. A última nota é mais aguda, mais grave ou igual à anterior?',
              ' empieza así. ¿La última nota es más aguda, más grave o igual que la anterior?',
            )}
          </>
        )
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(solved ? tune : [])}
          // The last note's place would give the answer away.
          lit={at !== null && (solved || at < end) ? [tune[at]] : []}
        />
      }
    >
      <Shape notes={solved ? tune : tune.slice(0, end)} slots={tune.length} have={tune.length} at={at} />
      {!solved && (
        <div
          className="ft-choices"
          role="group"
          aria-label={w('The last note', 'A última nota', 'La última nota')}
        >
          {(['higher', 'same', 'lower'] as const).map((move) => (
            <button key={move} disabled={!listened || tried.includes(move)} onClick={() => pick(move)}>
              {moves[move]}
            </button>
          ))}
        </div>
      )}
      <Actions
        player={player}
        items={[
          {
            id: 'tune',
            label: listened
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () => {
              listen(true);
              player.line('tune', tune.map(tone), TUNE_PACE);
            },
          },
        ]}
      />
    </Page>
  );
}

function Use({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const tune = TUNE.map(octave.at);
  const [found, setFound] = useState(0);
  /** The wrong notes tried for the one being looked for. */
  const [misses, setMisses] = useState<Move[]>([]);
  const finished = found === tune.length;
  const shown = !finished && (!found || misses.length > 2);
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    if (n !== tune[found]) {
      setMisses([...misses, moveTo(n, tune[found])]);
      return;
    }
    setMisses([]);
    setFound(found + 1);
    if (found + 1 === tune.length) done();
  }
  const slip = misses.at(-1);
  const copy = finished
    ? w(
        'Seven notes, found by listening for higher and lower.',
        'Sete notas, encontradas só a ouvir o que sobe e o que desce.',
        'Siete notas, encontradas escuchando qué sube y qué baja.',
      )
    : slip
      ? (slip === 'higher'
          ? w('Too low. Go higher', 'Demasiado grave. Sobe', 'Demasiado grave. Sube')
          : w('Too high. Go lower', 'Demasiado aguda. Desce', 'Demasiado aguda. Baja')) +
        (shown && found
          ? w(', or take the marked note.', ', ou usa a nota marcada.', ', o usa la nota marcada.')
          : '.')
      : found
        ? w(
            `Yes, ${found} of ${tune.length}. What comes next?`,
            `Certo, ${found} de ${tune.length}. E a seguir?`,
            `Correcto, ${found} de ${tune.length}. ¿Y ahora?`,
          )
        : w(
            'Start on the marked note, then find the rest by ear.',
            'Começa na nota marcada e encontra as outras de ouvido.',
            'Empieza en la nota marcada y encuentra las demás de oído.',
          );
  return (
    <Page
      label={w('Play it', 'Toca', 'Toca')}
      title={
        finished
          ? w('You played it by ear', 'Tocaste de ouvido', 'Lo tocaste de oído')
          : w('Find the tune', 'Encontra a melodia', 'Encuentra la melodía')
      }
      copy={copy}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...tune.slice(0, found), ...(shown ? [tune[found]] : [])])}
          target={shown ? tune[found] : undefined}
          lit={at !== null && at < Math.max(1, found) ? [tune[at]] : []}
          onTap={tap}
        />
      }
    >
      <Shape notes={tune} slots={tune.length} have={found} at={at ?? (finished ? null : found)} />
      <Actions
        player={player}
        items={[
          {
            id: 'tune',
            label: w('Hear the tune', 'Ouvir a melodia', 'Oír la melodía'),
            run: () => player.line('tune', tune.map(tone), TUNE_PACE),
          },
        ]}
      />
      {finished && (
        <div className="ft-links">
          <button className="ft-link" onClick={() => showPath('explore')}>
            {w('Explore on your own', 'Explorar por tua conta', 'Explorar por tu cuenta')}{' '}
            <span aria-hidden="true">→</span>
          </button>
          <button className="ft-link" onClick={startAgain}>
            {w('Start again', 'Recomeçar', 'Empezar de nuevo')}
          </button>
        </div>
      )}
    </Page>
  );
}

export default function HighLesson() {
  const player = usePlayer();
  return (
    <LessonFrame
      id="high"
      player={player}
      screens={{
        hear: (props) => <Hear {...props} />,
        ear: (props) => <Ear {...props} />,
        climb: (props) => <Climb {...props} />,
        why: (props) => <Why {...props} />,
        tune: (props) => <Tune {...props} />,
        use: (props) => <Use {...props} />,
      }}
    />
  );
}
