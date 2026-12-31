import { useEffect, useRef, useState } from 'react';
import { useAudio } from '../../hooks/useAudio';
import { tone } from '../music';
import { useWords } from '../words';
import { Bars } from './Bars';
import { Drum } from './Drum';
import { NoteSign } from './NoteSign';
import { Actions, LessonFrame, Page, type StepProps } from './parts';
import { GAP, held, heldFor, judge, LINE, MIDDLE_C, pulse, starts, TWINKLE, type Judged } from './pulse';
import { usePlace } from './place';
import { useNearly } from './useNearly';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRounds } from './useRounds';

const SHORT = 1;
const LONG = 2;
/** The beats a picture has room for. */
const ROOM = 4;
/** How long a note to hold, one after another. */
const HOLD: readonly number[] = [2, 1, 4];
/** How many beats a note lasts, from these three. */
const SIZES = [1, 2, 4] as const;
const COUNT: readonly (readonly number[])[] = [
  [2, 4, 1],
  [4, 1, 2],
];

/** "2 beats" */
function useBeats() {
  const { w } = useWords();
  return (n: number) => n + ' ' + (n === 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
}

function Hear({ player, done }: StepProps) {
  const { w } = useWords();
  const say = usePhrases();
  const beats = useBeats();
  const [heard, setHeard] = useState<number[]>([]);
  const { now } = player;
  const both = heard.length === 2;
  const sizes = [SHORT, LONG];
  const names = [w('Short', 'Curta', 'Corta'), w('Long', 'Longa', 'Larga')];
  /** The first not heard yet: one thing to press at a time. */
  const next = heard.includes(0) ? 1 : 0;
  function hear(i: number) {
    player.phrase('size' + i, held(sizes[i], ROOM));
    if (heard.includes(i)) return;
    setHeard([...heard, i]);
    if (heard.length) done();
  }
  const on = sizes.findIndex((_, i) => now.id === 'size' + i);
  return (
    <Page
      label={w('Hear it', 'Ouve', 'Escucha')}
      title={
        both
          ? w('Long lasts two beats', 'A longa dura dois tempos', 'La larga dura dos tiempos')
          : say.press(names[next], !!heard.length)
      }
      copy={
        both &&
        w(
          'Short lasts one.',
          'A curta dura um. Um tempo é uma pulsação.',
          'La corta dura uno. Un tiempo es un pulso.',
        )
      }
      stage={
        <Bars
          beats={ROOM}
          at={now.at}
          rows={sizes.map((size, i) => [
            {
              beats: size,
              hidden: !heard.includes(i),
              have: heard.includes(i),
              on: on === i && (now.at ?? 0) < size,
            },
          ])}
        />
      }
    >
      <div className="ft-ear" data-two>
        {names.map((name, i) => (
          <button
            key={i}
            data-on={on === i || undefined}
            data-call={(!both && i === next) || undefined}
            aria-label={name + (heard.includes(i) ? ', ' + beats(sizes[i]) : '')}
            onClick={() => hear(i)}
          >
            <i aria-hidden="true">▶</i> {name}
          </button>
        ))}
      </div>
    </Page>
  );
}

function Hold({ player, done }: StepProps) {
  const { w } = useWords();
  const beats = useBeats();
  const { noteOn, noteOff } = useAudio();
  const [round, setRound] = useState(0);
  const [last, setLast] = useState<ReturnType<typeof heldFor> | null>(null);
  const from = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);
  const { now } = player;
  const finished = round === HOLD.length;
  const want = HOLD[Math.min(round, HOLD.length - 1)];
  const pitch = tone(MIDDLE_C);
  // Left with the finger still down.
  useEffect(() => () => noteOff(MIDDLE_C), [noteOff]);
  function press(at: number) {
    player.phrase('hold', held(0, ROOM + 2), () => undefined);
    void noteOn(pitch, pitch.octave).then((n) => {
      if (from.current === null) noteOff(n);
    });
    from.current = at;
    setHolding(true);
  }
  function lift(at: number) {
    if (from.current === null) return;
    const how = heldFor((at - from.current) / 1000, want);
    from.current = null;
    setHolding(false);
    player.stop();
    noteOff(MIDDLE_C);
    if (finished) return;
    setLast(how);
    if (how !== 'right') return;
    setRound(round + 1);
    if (round + 1 === HOLD.length) done();
  }
  const count = holding && now.id === 'hold' && now.at !== null ? now.at + 1 : null;
  const ask = w('Hold it for ', 'Segura durante ', 'Mantén ') + beats(want);
  return (
    <Page
      label={`${w('Hold it', 'Segura', 'Mantén')} · ${round} / ${HOLD.length}`}
      verdict={holding ? undefined : last === null ? undefined : last === 'right' ? 'right' : 'wrong'}
      title={
        finished
          ? w('You held all three', 'Seguraste as três', 'Las has mantenido')
          : holding || last === null
            ? ask
            : last === 'right'
              ? w('Yes! Now ', 'Sim! Agora ', '¡Sí! Ahora ') + beats(want)
              : last === 'short'
                ? w('Too short', 'Curta demais', 'Demasiado corta')
                : w('Too long', 'Longa demais', 'Demasiado larga')
      }
      copy={
        finished
          ? w(
              'A note is as long as its beats.',
              'Os tempos dizem quanto dura.',
              'Los tiempos dicen cuánto dura.',
            )
          : last && last !== 'right' && !holding
            ? ask
            : w('Press, count, let go.', 'Carrega, conta, larga.', 'Pulsa, cuenta, suelta.')
      }
      stage={
        <Drum
          call={!finished}
          hit={press}
          release={lift}
          label={w('Press and hold', 'Carrega e segura', 'Mantén pulsado')}
        >
          {count ?? w('Hold', 'Segura', 'Mantén')}
        </Drum>
      }
    >
      <Bars
        beats={ROOM}
        at={holding ? now.at : null}
        rows={[[{ beats: want, have: finished, on: holding }]]}
      />
    </Page>
  );
}

function Count({ player, done, runs }: StepProps & { runs: number }) {
  const { w } = useWords();
  const beats = useBeats();
  const { back } = usePhrases();
  const order = COUNT[runs % COUNT.length];
  const rounds = useRounds(order.length);
  /** It has been heard to its end: before that there is nothing to count. */
  const [heard, setHeard] = useState(false);
  const [listened, listen] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const size = order[rounds.at];
  const right = answer === size;
  const { now } = player;
  const playing = now.id === 'size';
  const asking = heard && answer === null && !playing;
  const { last } = rounds;
  const play = (n: number) => {
    listen(true);
    player.phrase('size', held(n, ROOM + 1), () => setHeard(true));
  };
  function pick(n: number) {
    player.stop();
    setAnswer(n);
    if (rounds.answer(n === size)) done();
  }
  const again = {
    id: 'size',
    label: listened
      ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
      : w('Listen', 'Ouvir', 'Escuchar'),
    run: () => play(size),
  };
  const more = {
    id: 'more',
    label: w('Another note', 'Outra nota', 'Otra nota'),
    run: () => {
      rounds.go();
      setAnswer(null);
      setHeard(false);
      play(order[rounds.then!]);
    },
  };
  return (
    <Page
      label={`${w('Use your ears', 'De ouvido', 'De oído')} · ${rounds.known} / ${order.length}`}
      verdict={answer === null ? undefined : right ? 'right' : 'wrong'}
      title={
        answer !== null
          ? (right
              ? w('Yes, ', 'Sim, ', 'Sí, ')
              : size === 1
                ? w('No, it was ', 'Não, foi ', 'No, era ')
                : w('No, it was ', 'Não, foram ', 'No, eran ')) + beats(size)
          : asking
            ? w('How many beats?', 'Quantos tempos?', '¿Cuántos tiempos?')
            : w('Listen and count', 'Ouve e conta', 'Escucha y cuenta')
      }
      copy={
        answer === null
          ? w('The clicks are the beat.', 'Os cliques marcam os tempos.', 'Los clics marcan los tiempos.')
          : !right && back
      }
      stage={
        <Bars
          beats={ROOM}
          at={now.at}
          rows={[[{ beats: size, hidden: answer === null, have: true, on: playing && (now.at ?? 0) < size }]]}
        />
      }
    >
      <div
        className="ft-choices"
        role="group"
        aria-label={w('How many beats?', 'Quantos tempos?', '¿Cuántos tiempos?')}
      >
        {SIZES.map((n) => (
          <button
            key={n}
            data-call={asking || undefined}
            data-verdict={answer === n ? (right ? 'right' : 'wrong') : undefined}
            data-answer={(answer !== null && !right && n === size) || undefined}
            disabled={!heard || answer !== null}
            onClick={() => pick(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        call={!listened || (answer !== null && !last)}
        items={answer !== null && !last ? [more, again] : [again]}
      />
    </Page>
  );
}

function Signs({ player, done }: StepProps) {
  const { w } = useWords();
  const beats = useBeats();
  const [seen, setSeen] = useState<number[]>([]);
  const [shown, show] = useState<number | null>(null);
  const { now } = player;
  const names: Record<number, string> = {
    1: w('Quarter note', 'Semínima', 'Negra'),
    2: w('Half note', 'Mínima', 'Blanca'),
    4: w('Whole note', 'Semibreve', 'Redonda'),
  };
  const next = SIZES.find((n) => !seen.includes(n));
  function hear(n: number) {
    show(n);
    player.phrase('size', held(n, ROOM + 1));
    if (seen.includes(n)) return;
    setSeen([...seen, n]);
    if (seen.length + 1 === SIZES.length) done();
  }
  return (
    <Page
      label={w('On paper', 'No papel', 'En el papel')}
      title={
        shown === null
          ? w('Tap the ', 'Carrega nos ', 'Pulsa los ') + SIZES.length + w(' signs', ' sinais', ' signos')
          : names[shown]
      }
      copy={
        shown === null
          ? w(
              'A note’s look says how long it is.',
              'O desenho da nota diz quanto dura.',
              'El dibujo de la nota dice cuánto dura.',
            )
          : beats(shown)
      }
      stage={
        <Bars
          beats={ROOM}
          at={now.at}
          rows={SIZES.map((n) => [
            {
              beats: n,
              hidden: !seen.includes(n),
              have: seen.includes(n),
              on: now.id === 'size' && shown === n && (now.at ?? 0) < n,
            },
          ])}
        />
      }
    >
      <div className="ft-choices">
        {SIZES.map((n) => (
          <button
            key={n}
            data-call={n === next || undefined}
            data-on={(now.id === 'size' && shown === n) || undefined}
            aria-label={names[n] + ', ' + beats(n)}
            onClick={() => hear(n)}
          >
            <NoteSign beats={n} />
            {seen.includes(n) && <small>{beats(n)}</small>}
          </button>
        ))}
      </div>
    </Page>
  );
}

function Tap({ player, done }: StepProps) {
  const { w } = useWords();
  const nearly = useNearly();
  const taps = useRef<number[]>([]);
  const [judged, setJudged] = useState<Judged | null>(null);
  const [over, setOver] = useState(false);
  /** The tune's first line, then its second: the same rhythm. */
  const [line, setLine] = useState(0);
  const [won, setWon] = useState(0);
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const good = over && !!judged?.good;
  const from = starts(LINE);
  const beats = from.at(-1)! + LINE.at(-1)!;
  const times = Array.from({ length: beats }, (_, i) => (i + ROOM) * GAP);
  const notes = TWINKLE.slice(line * LINE.length, (line + 1) * LINE.length);
  const tell = () => {
    const result = judge(taps.current, times, { wanted: (beat) => from.includes(beat) });
    setJudged(result);
    return result;
  };
  function start(which: number) {
    nearly.begin();
    taps.current = [];
    setJudged(null);
    setOver(false);
    setLine(which);
    player.phrase('round', pulse({ beats, lead: ROOM, under: true }), () => {
      setOver(true);
      if (!tell().good) return;
      setWon(which + 1);
      if (which) done();
    });
  }
  function hit(when: number) {
    const t = (when - player.began()) / 1000;
    if (!on || t < times[0] - GAP / 2) {
      player.strike(tone(MIDDLE_C + notes[0]), 0.4);
      if (on) nearly.soon();
      return;
    }
    taps.current = [...taps.current, t];
    const beat = tell().hits.at(-1)?.beat ?? 0;
    // The tap plays the tune's own note, for as long as it lasts.
    const i = from.filter((b) => b <= beat).length - 1;
    player.strike(tone(MIDDLE_C + notes[i]), LINE[i] * GAP, 0.75);
  }
  const met = (beat: number) => judged?.hits.find((h) => h.beat === beat);
  return (
    <Page
      label={w('Tap it', 'Bate', 'Tócalo')}
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over
          ? good
            ? won === 2
              ? w('You tapped a tune', 'Tocaste uma melodia', 'Has tocado una melodía')
              : w('Yes! Now the next line', 'Sim! Agora a outra linha', '¡Sí! Ahora la otra línea')
            : nearly.say(judged).title
          : !on
            ? w('Tap this rhythm', 'Bate este ritmo', 'Marca este ritmo')
            : listening
              ? w('Listen', 'Ouve', 'Escucha')
              : w('Tap each note', 'Bate o ritmo', 'Marca el ritmo')
      }
      copy={
        won && !(over && !good) ? (
          <cite>
            {w('Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?')}
          </cite>
        ) : (
          ((over && nearly.say(judged).why) ??
          w('Six short, and one long.', 'Seis curtas e uma longa.', 'Seis cortas y una larga.'))
        )
      }
      stage={
        <Drum call={on && !listening} hit={hit}>
          {at === null ? w('Tap', 'Bate', 'Toca') : ((at + ROOM) % ROOM) + 1}
        </Drum>
      }
    >
      <div
        className="ft-rhythm"
        role="img"
        aria-label={w(
          'Six quarter notes and a half note',
          'Seis semínimas e uma mínima',
          'Seis negras y una blanca',
        )}
      >
        {LINE.map((n, i) => {
          const hit = met(from[i]);
          return (
            <i
              key={i}
              data-on={(at !== null && at >= from[i] && at < from[i] + n) || undefined}
              data-verdict={hit ? (hit.ok ? 'right' : 'wrong') : over ? 'wrong' : undefined}
              style={{ flexGrow: n }}
            >
              <NoteSign beats={n} />
            </i>
          );
        })}
      </div>
      <Actions
        player={player}
        call={won < 2}
        items={[
          {
            id: 'round',
            label: !over
              ? w('Start', 'Começar', 'Empezar')
              : good && won < 2
                ? w('The next line', 'A outra linha', 'La otra línea')
                : w('Again', 'Outra vez', 'Otra vez'),
            run: () => start(good && won < 2 ? 1 : line),
          },
        ]}
      />
    </Page>
  );
}

/** "Long and short": length heard, held, counted, then read and tapped. */
export default function LongLesson() {
  const player = usePlayer();
  const { runs } = usePlace('long');
  return (
    <LessonFrame
      id="long"
      player={player}
      screens={{
        hear: (props) => <Hear {...props} />,
        hold: (props) => <Hold {...props} />,
        count: (props) => <Count {...props} runs={runs} />,
        signs: (props) => <Signs {...props} />,
        tap: (props) => <Tap {...props} />,
      }}
    />
  );
}
