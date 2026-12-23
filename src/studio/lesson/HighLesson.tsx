import { useState, type CSSProperties } from 'react';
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
const ARROW = { higher: '↑', same: '=', lower: '↓' } as const satisfies Record<Move, string>;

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

interface ShapeProps {
  notes: number[];
  slots: number;
  /** How many of the steps are there already. */
  have: number;
  at: number | null;
  /** The sign on the step still to come: which way to go, or a question. */
  next?: string;
}
/** Notes as steps, each as high as it sounds: a tune's shape before any notation. */
function Shape({ notes, slots, have, at, next }: ShapeProps) {
  const { w } = useWords();
  const moves: Record<Move, string> = {
    higher: w('up', 'sobe', 'sube'),
    same: w('the same', 'igual', 'igual'),
    lower: w('down', 'desce', 'baja'),
  };
  const lo = Math.min(...notes);
  const span = Math.max(OCTAVE, Math.max(...notes) - lo);
  const said = notes.slice(1).map((n, i) => moves[moveTo(notes[i], n)]);
  /** A step still to come stands by the last one, until it is known. */
  const height = (i: number) => (notes.length ? (notes[Math.min(i, notes.length - 1)] - lo) / span : 0);
  return (
    <div
      className="ft-shape"
      role="img"
      aria-label={
        w('The shape of the notes', 'O desenho das notas', 'El dibujo de las notas') +
        (said.length ? ': ' + said.join(', ') : '')
      }
    >
      {Array.from({ length: slots }, (_, i) => {
        const coming = next !== undefined && i === have;
        return (
          <i
            key={i}
            data-empty={i >= notes.length || undefined}
            data-have={i < have || undefined}
            data-on={at === i || undefined}
            data-next={coming || undefined}
            style={{ '--up': i < notes.length || coming ? height(i) : 0 } as CSSProperties}
          >
            {coming && <b>{next}</b>}
          </i>
        );
      })}
    </div>
  );
}

function Hear({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const [heard, setHeard] = useState<number[]>([]);
  const notes = [octave.at(LOW), octave.at(HIGH)];
  const { now } = player;
  const on = now.id === 'low' ? 0 : now.id === 'high' ? 1 : null;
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
      title={
        both
          ? w('Low and high', 'Grave e agudo', 'Grave y agudo')
          : w('Tap both', 'Carrega nos dois', 'Pulsa los dos')
      }
      copy={
        both && w('Not louder: higher.', 'Não é mais forte: é mais agudo.', 'No es más fuerte: es más agudo.')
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
          <button
            key={i}
            data-on={on === i || undefined}
            // One at a time: the low one, then the high one.
            data-call={(!heard.includes(i) && heard.includes(0) === !!i) || undefined}
            onClick={() => hear(i)}
          >
            <i aria-hidden="true">▶</i> {name}
          </button>
        ))}
      </div>
    </Page>
  );
}

function Ear({ player, done }: StepProps) {
  const { w } = useWords();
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
  const over = right && level === PAIRS.length - 1;
  const { now } = player;
  const on = now.id === 'pair' ? now.at : now.id === 'first' ? 0 : now.id === 'second' ? 1 : null;
  /** Heard to the end, and not answered yet. */
  const asking = listened && !answered && now.id !== 'pair';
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
  function pick(i: number) {
    if (answered) {
      player.line(i ? 'second' : 'first', [tone(pair[i])], { ring: 1.4 });
      return;
    }
    player.stop();
    setAnswer(i);
    if (i === higher && level === PAIRS.length - 1) done();
  }
  const closer = [
    '',
    w('A little closer together now.', 'Agora um pouco mais próximas.', 'Ahora un poco más cercanas.'),
    w('Closer still.', 'Ainda mais próximas.', 'Aún más cercanas.'),
    w(
      'Neighbours: no note between them.',
      'São vizinhas: não há nenhuma nota entre elas.',
      'Son vecinas: no hay ninguna nota entre ellas.',
    ),
  ][level];
  const again = {
    id: 'pair',
    label: listened
      ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
      : w('Listen', 'Ouvir', 'Escuchar'),
    run: () => play(pair),
  };
  return (
    <Page
      label={`${w('Use your ears', 'De ouvido', 'De oído')} · ${level + 1} / ${PAIRS.length}`}
      verdict={answered ? (right ? 'right' : 'wrong') : undefined}
      title={
        answered
          ? right
            ? up
              ? w('Yes, it went up', 'Sim, subiu', 'Sí, subió')
              : w('Yes, it went down', 'Sim, desceu', 'Sí, bajó')
            : up
              ? w('No, it went up', 'Não, subiu', 'No, subió')
              : w('No, it went down', 'Não, desceu', 'No, bajó')
          : asking
            ? w('Tap the higher one', 'Carrega na mais aguda', 'Pulsa la más aguda')
            : w('Listen', 'Ouve', 'Escucha')
      }
      copy={
        answered
          ? up
            ? w('The second is higher.', 'A segunda é mais aguda.', 'La segunda es más aguda.')
            : w('The first is higher.', 'A primeira é mais aguda.', 'La primera es más aguda.')
          : closer
      }
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(answered ? pair : [])}
          lit={answered && on !== null ? [pair[on]] : []}
        />
      }
    >
      <div className="ft-ear" data-two role="group" aria-label={w('Notes', 'Notas', 'Notas')}>
        {[w('First', 'Primeira', 'Primera'), w('Second', 'Segunda', 'Segunda')].map((name, i) => (
          <button
            key={i}
            data-on={on === i || undefined}
            data-call={asking || undefined}
            data-verdict={answered && i === answer ? (right ? 'right' : 'wrong') : undefined}
            data-answer={(answered && !right && i === higher) || undefined}
            disabled={!listened}
            onClick={() => pick(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        call={!listened || (answered && !over)}
        items={
          answered && !over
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
  /** The last note played, and what it did if that was not what was asked for. */
  const [last, setLast] = useState<{ n: number; slip?: Move } | null>(null);
  const full = notes.length === CLIMB;
  const finished = full && down;
  const { now } = player;
  const at = now.id === 'mine' ? now.at : null;
  const wanted: Move = down ? 'lower' : 'higher';
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const from = full ? [] : notes;
    if (full) setDown(true);
    const move = from.length ? moveTo(from.at(-1)!, n) : wanted;
    setLast({ n, slip: move === wanted ? undefined : move });
    if (move === 'same') return;
    // The other way: the climb starts again from there, so nobody is stuck at the top.
    const next = move === wanted ? [...from, n] : [n];
    setNotes(next);
    if (down && next.length === CLIMB) done();
  }
  const slip = last?.slip;
  const title = finished
    ? w('Up and down, by ear', 'Subiste e desceste', 'Subiste y bajaste')
    : full
      ? w('Great! Now go down', 'Boa! Agora desce', '¡Bien! Ahora baja')
      : slip === 'same'
        ? w('The same note', 'É a mesma nota', 'Es la misma nota')
        : slip
          ? down
            ? w('That was higher', 'Essa é mais aguda', 'Esa es más aguda')
            : w('That was lower', 'Essa é mais grave', 'Esa es más grave')
          : !notes.length
            ? player.piano
              ? w('Tap any key', 'Carrega numa tecla', 'Pulsa una tecla')
              : w('Tap any string', 'Carrega numa corda', 'Pulsa una cuerda')
            : notes.length === 1
              ? down
                ? w('Now a lower one', 'Agora mais grave', 'Ahora más grave')
                : w('Now a higher one', 'Agora mais agudo', 'Ahora más agudo')
              : down
                ? w('Lower still', 'Ainda mais grave', 'Aún más grave')
                : w('Higher still', 'Ainda mais agudo', 'Aún más agudo');
  const copy = finished
    ? w(
        'Which way did you move to go up?',
        'Para que lado foste para subir?',
        '¿Hacia qué lado fuiste para subir?',
      )
    : full
      ? w('Start on a high one.', 'Começa numa aguda.', 'Empieza en una aguda.')
      : slip === 'same'
        ? down
          ? w('Go lower.', 'Mais grave.', 'Más grave.')
          : w('Go higher.', 'Mais agudo.', 'Más agudo.')
        : slip
          ? down
            ? w('Go down from there.', 'Desce a partir daí.', 'Baja desde ahí.')
            : w('Go up from there.', 'Sobe a partir daí.', 'Sube desde ahí.')
          : null;
  return (
    <Page
      label={w('Find it', 'Procura', 'Busca')}
      verdict={slip ? 'wrong' : full ? 'right' : undefined}
      title={title}
      copy={copy}
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(notes)}
          lit={at === null ? [] : [notes[at]]}
          mark={last && now.id !== 'mine' ? { n: last.n, sign: slip ? '✗' : '✓', wrong: !!slip } : undefined}
          onTap={tap}
        />
      }
    >
      <Shape
        notes={notes}
        slots={CLIMB}
        have={notes.length}
        at={at}
        next={notes.length ? ARROW[wanted] : undefined}
      />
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
  const along = {
    id: 'along',
    label: piano ? w('Listen', 'Ouvir', 'Escuchar') : w('Along a string', 'Pela corda', 'Por la cuerda'),
    run: () => hear('along'),
  };
  const across = {
    id: 'across',
    label: w('Across the strings', 'De corda em corda', 'De cuerda en cuerda'),
    run: () => hear('across'),
  };
  return (
    <Page
      label={w('Why', 'Porquê', 'Por qué')}
      title={
        !seen
          ? w('Hear them climb', 'Ouve como sobem', 'Oye cómo suben')
          : piano
            ? w('Higher is to the right', 'Agudo é para a direita', 'Agudo es a la derecha')
            : w('Two ways up', 'Duas formas de subir', 'Dos formas de subir')
      }
      copy={
        !seen
          ? w(
              'The faster a sound shakes, the higher it is.',
              'Quanto mais depressa o som vibra, mais agudo é.',
              'Cuanto más rápido vibra el sonido, más agudo es.',
            )
          : piano
            ? w(
                'Every key, white or black, is a little higher than the one before.',
                'Cada tecla, branca ou preta, é um pouco mais aguda do que a anterior.',
                'Cada tecla, blanca o negra, es un poco más aguda que la anterior.',
              )
            : w(
                'Along a string towards the body, or across to a thinner string.',
                'Pela corda em direção ao corpo, ou para uma corda mais fina.',
                'Por la cuerda hacia el cuerpo, o a una cuerda más fina.',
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
      <Actions player={player} call={!seen} items={piano ? [along] : [along, across]} />
    </Page>
  );
}

function Tune({ player, done }: StepProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const tune = TUNE.map(octave.at);
  const end = tune.length - 1;
  const answer = moveTo(tune[end - 1], tune[end]);
  const [listened, listen] = useState(false);
  const [tried, setTried] = useState<Move[]>([]);
  const solved = tried.includes(answer);
  const missed = !solved && tried.length > 0;
  const { now } = player;
  const asking = listened && !solved && now.id !== 'tune';
  const at = now.at === null ? null : now.id === 'tune' ? now.at : now.id === 'two' ? end - 1 + now.at : null;
  function pick(move: Move) {
    setTried([...tried, move]);
    if (move === answer) {
      player.stop();
      done();
    } else player.line('two', tune.slice(-2).map(tone), PAIR);
  }
  return (
    <Page
      label={w('In a tune', 'Numa melodia', 'En una melodía')}
      verdict={solved ? 'right' : missed ? 'wrong' : undefined}
      title={
        solved
          ? w('Yes, it goes down', 'Sim, desce', 'Sí, baja')
          : missed
            ? w('No, listen again', 'Não, ouve outra vez', 'No, escucha otra vez')
            : asking
              ? w('The last note goes…', 'A última nota…', 'La última nota…')
              : w('Listen to the end', 'Ouve até ao fim', 'Escucha hasta el final')
      }
      copy={
        solved ? (
          w(
            'A jump up, a step up, a step back down: that is the tune’s shape.',
            'Um salto para cima, mais um passo e volta a descer: é o desenho da melodia.',
            'Un salto hacia arriba, un paso más y vuelve a bajar: es el dibujo de la melodía.',
          )
        ) : (
          <cite>
            {w('Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?')}
          </cite>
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
      <Shape
        notes={solved ? tune : tune.slice(0, end)}
        slots={tune.length}
        have={solved ? tune.length : end}
        at={at}
        next={solved ? undefined : '?'}
      />
      <div
        className="ft-choices"
        role="group"
        aria-label={w('The last note', 'A última nota', 'La última nota')}
      >
        {(
          [
            ['higher', w('goes up', 'sobe', 'sube')],
            ['same', w('stays', 'fica igual', 'sigue igual')],
            ['lower', w('goes down', 'desce', 'baja')],
          ] as const
        ).map(([move, name]) => (
          <button
            key={move}
            data-call={(asking && !tried.includes(move)) || undefined}
            data-verdict={tried.includes(move) ? (move === answer ? 'right' : 'wrong') : undefined}
            disabled={!listened || solved || tried.includes(move)}
            onClick={() => pick(move)}
          >
            <i aria-hidden="true">{ARROW[move]}</i> {name}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        call={!listened}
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
  /** Wrong notes in a row, and the last note played with the way to go from it. */
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; go?: Move } | null>(null);
  const finished = found === tune.length;
  const shown = !finished && (!found || misses > 2);
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const right = n === tune[found];
    setLast({ n, go: right ? undefined : moveTo(n, tune[found]) });
    setMisses(right ? 0 : misses + 1);
    if (!right) return;
    setFound(found + 1);
    if (found + 1 === tune.length) done();
  }
  const go = last?.go;
  return (
    <Page
      label={`${w('Play it', 'Toca', 'Toca')} · ${found} / ${tune.length}`}
      verdict={finished ? 'right' : go ? 'wrong' : undefined}
      sign={go && ARROW[go]}
      title={
        finished
          ? w('You played it by ear', 'Tocaste de ouvido', 'Lo tocaste de oído')
          : go
            ? go === 'higher'
              ? w('Go higher', 'Mais agudo', 'Más agudo')
              : w('Go lower', 'Mais grave', 'Más grave')
            : found
              ? w('Find the next one', 'Encontra a próxima', 'Busca la siguiente')
              : w('Tap the marked note', 'Carrega na marcada', 'Pulsa la marcada')
      }
      copy={
        finished
          ? null
          : go
            ? shown && found
              ? w('Or tap the marked note.', 'Ou carrega na nota marcada.', 'O pulsa la nota marcada.')
              : null
            : !found &&
              w('Then find the rest of the tune.', 'Depois encontra o resto.', 'Luego busca el resto.')
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...tune.slice(0, found), ...(shown ? [tune[found]] : [])])}
          target={shown ? tune[found] : undefined}
          lit={at !== null && at < Math.max(1, found) ? [tune[at]] : []}
          mark={
            last && now.id !== 'tune' ? { n: last.n, sign: go ? ARROW[go] : '✓', wrong: !!go } : undefined
          }
          onTap={tap}
        />
      }
    >
      <Shape
        notes={tune}
        slots={tune.length}
        have={found}
        at={at}
        next={finished ? undefined : go ? ARROW[go] : '?'}
      />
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
