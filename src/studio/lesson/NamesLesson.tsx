import { useState } from 'react';
import { atMidi, tone } from '../music';
import { useWords } from '../words';
import { ASKED, BOTH, FIND, SAY, SEVEN, UP } from './names';
import { Actions, Instrument, LessonFrame, Page, type StepProps } from './parts';
import { usePlace } from './place';
import { GAP, LINE, TWINKLE } from './pulse';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer, type Player } from './usePlayer';
import { useRounds } from './useRounds';

/** Room above the upper C for the two black keys that point at it. */
const TWO_BLACK = 16;
const same = (a: number, b: number) => (a - b) % 12 === 0;

/** Names in a row: known, next, or still to come. */
function Names({
  notes,
  have,
  next,
}: {
  notes: readonly number[];
  have: (i: number) => boolean;
  next?: number;
}) {
  const { noteName } = useWords();
  return (
    <ol className="ft-seven">
      {notes.map((n, i) => (
        <li key={i} data-have={have(i) || undefined} data-next={i === next || undefined}>
          {noteName(atMidi(n))}
        </li>
      ))}
    </ol>
  );
}
/** "the next key" on the piano, "the next dot" on the guitar's neck. */
const useGreen = (player: Player) => {
  const { w } = useWords();
  return player.piano
    ? w('Tap the green key', 'Carrega na tecla verde', 'Pulsa la tecla verde')
    : w('Tap the green dot', 'Carrega no ponto verde', 'Pulsa el punto verde');
};

function Up({ player, done }: StepProps) {
  const { w, noteName, lang } = useWords();
  const octave = useOctave(player);
  const green = useGreen(player);
  const say = usePhrases();
  const [found, setFound] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  const run = UP.map(octave.at);
  const finished = found === run.length;
  const { now } = player;
  const at = now.id === 'up' ? now.at : null;
  const c = noteName(atMidi(0));
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const right = n === run[found];
    setMiss(right ? null : n);
    if (!right) return;
    setFound(found + 1);
    if (found + 1 === run.length) done();
  }
  return (
    <Page
      label={`${w('Going up', 'A subir', 'Hacia arriba')} · ${found} / ${run.length}`}
      verdict={finished ? 'right' : miss !== null ? 'wrong' : undefined}
      title={
        finished
          ? w('Seven names, then ', 'Sete nomes, e outra vez ', 'Siete nombres, y otra vez ') + c
          : miss !== null
            ? say.green(noteName(atMidi(run[found])))
            : !found
              ? green
              : w('That was ', 'Esse era o ', 'Ese era ') + noteName(atMidi(run[found - 1]))
      }
      copy={
        finished
          ? lang !== 'en' && c !== 'C'
            ? w('', 'Em letras: C, D, E, F, G, A, B.', 'En letras: C, D, E, F, G, A, B.')
            : w('Then they start again.', 'E recomeçam.', 'Y vuelven a empezar.')
          : found > 0 && miss === null && w('And the next.', 'E o seguinte.', 'Y el siguiente.')
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(run.slice(0, found + 1))}
          target={finished ? undefined : run[found]}
          lit={at !== null ? [run[at]] : []}
          mark={miss !== null ? { n: miss, sign: '✗', wrong: true } : undefined}
          onTap={tap}
        />
      }
    >
      <Names notes={SEVEN} have={(i) => i < found} next={found < 7 ? found : undefined} />
      <Actions
        player={player}
        items={[
          {
            id: 'up',
            label: w('Hear them all', 'Ouvir todas', 'Oírlas todas'),
            off: !finished,
            run: () => player.line('up', run.map(tone), { gap: 0.42, ring: 0.5 }),
          },
        ]}
      />
    </Page>
  );
}

function Find({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player, { over: TWO_BLACK });
  const both = BOTH.map(octave.at);
  const [found, setFound] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const finished = found.length === both.length;
  const c = noteName(atMidi(0));
  const right = last !== null && both.includes(last);
  const { now } = player;
  const left = both.filter((n) => !found.includes(n));
  const shown = misses > 2 ? left[0] : undefined;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    setLast(n);
    if (!both.includes(n)) return setMisses(misses + 1);
    setMisses(0);
    if (found.includes(n)) return;
    setFound([...found, n]);
    if (found.length + 1 === both.length) done();
  }
  return (
    <Page
      label={`${w('Find it', 'Procura', 'Busca')} · ${found.length} / ${both.length}`}
      verdict={finished ? 'right' : last !== null && !right ? 'wrong' : undefined}
      title={
        finished
          ? w('Two notes, one name', 'Duas notas, um nome', 'Dos notas, un nombre')
          : found.length
            ? w('Now the other ', 'Agora o outro ', 'Ahora el otro ') + c
            : w('Find two notes called ', 'Encontra os dois ', 'Busca los dos ') + c
      }
      copy={
        finished
          ? w(
              'One low, one high: an octave.',
              'Uma grave, outra aguda: uma oitava.',
              'Una grave, otra aguda: una octava.',
            )
          : player.piano
            ? w(
                'Each is just left of two black keys.',
                'Cada um fica à esquerda de duas teclas pretas.',
                'Cada uno está a la izquierda de dos teclas negras.',
              )
            : w('You just played both.', 'Acabaste de tocar os dois.', 'Acabas de tocar los dos.')
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...found, ...(shown !== undefined ? [shown] : [])])}
          target={shown}
          lit={now.id === 'both' && now.at !== null ? [both[now.at]] : []}
          mark={last !== null && !right ? { n: last, sign: noteName(atMidi(last)), wrong: true } : undefined}
          onTap={tap}
        />
      }
    >
      <Actions
        player={player}
        items={[
          {
            id: 'both',
            label: w('Hear both', 'Ouvir os dois', 'Oír los dos'),
            off: !finished,
            run: () => player.line('both', both.map(tone), { gap: 0.8, ring: 0.9 }),
          },
        ]}
      />
    </Page>
  );
}

function Name({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const { runs } = usePlace('names');
  const order = FIND[runs % FIND.length];
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const finished = found === order.length;
  const want = finished ? null : order[found];
  const known = [0, ...order.slice(0, found)];
  const shown = want !== null && misses > 2;
  function tap(n: number) {
    if (want === null) return;
    const ok = same(n, octave.at(want));
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === order.length) done();
  }
  const slip = last && !last.ok ? noteName(atMidi(last.n)) : null;
  return (
    <Page
      label={`${w('By name', 'Pelo nome', 'Por su nombre')} · ${found} / ${order.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        finished
          ? w('You know all seven', 'Já sabes os sete', 'Ya sabes los siete')
          : w('Tap ', 'Carrega no ', 'Pulsa ') + noteName(atMidi(want!))
      }
      copy={
        finished
          ? null
          : slip
            ? w('That was ', 'Esse era o ', 'Ese era ') + slip + '.'
            : !found && w('Count up from ', 'Conta a partir do ', 'Cuenta desde ') + noteName(atMidi(0)) + '.'
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(
            [...known, ...(shown ? [want] : [])].flatMap((n) => (n ? [n] : BOTH)).map(octave.at),
          )}
          target={shown ? octave.at(want) : undefined}
          lit={[]}
          mark={
            last ? { n: last.n, sign: last.ok ? '✓' : noteName(atMidi(last.n)), wrong: !last.ok } : undefined
          }
          onTap={tap}
        />
      }
    >
      <Names
        notes={SEVEN}
        have={(i) => known.includes(SEVEN[i])}
        next={want === null ? undefined : SEVEN.indexOf(want)}
      />
    </Page>
  );
}

function Say({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const { runs } = usePlace('names');
  const { back } = usePhrases();
  const rounds = useRounds(ASKED);
  const [answer, setAnswer] = useState<number | null>(null);
  const { note, from } = SAY[(rounds.at + runs * ASKED) % SAY.length];
  const right = answer === note;
  const { last } = rounds;
  const name = noteName(atMidi(note));
  function pick(n: number) {
    setAnswer(n);
    player.line('it', [tone(octave.at(note))], { ring: 1 });
    if (rounds.answer(n === note)) done();
  }
  return (
    <Page
      label={`${w('Name it', 'Diz o nome', 'Di el nombre')} · ${rounds.known} / ${ASKED}`}
      verdict={answer === null ? undefined : right ? 'right' : 'wrong'}
      title={
        answer === null
          ? w('What is this note?', 'Que nota é esta?', '¿Qué nota es esta?')
          : (right ? w('Yes, ', 'Sim, ', 'Sí, ') : w('No, this is ', 'Não, é ', 'No, es ')) + name
      }
      copy={answer !== null && !right && back}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([octave.at(note)])}
          lit={player.now.id === 'it' ? [octave.at(note)] : []}
          mark={answer === null ? { n: octave.at(note), sign: '?' } : undefined}
        />
      }
    >
      <div className="ft-choices" role="group" aria-label={w('Names', 'Nomes', 'Nombres')}>
        {from.map((n) => (
          <button
            key={n}
            data-call={answer === null || undefined}
            data-verdict={answer === n ? (right ? 'right' : 'wrong') : undefined}
            data-answer={(answer !== null && !right && n === note) || undefined}
            disabled={answer !== null}
            onClick={() => pick(n)}
          >
            {noteName(atMidi(n))}
          </button>
        ))}
      </div>
      <Actions
        player={player}
        call={answer !== null && !last}
        items={[
          answer !== null && !last
            ? {
                id: 'more',
                label: w('Another note', 'Outra nota', 'Otra nota'),
                run: () => {
                  player.stop();
                  rounds.go();
                  setAnswer(null);
                },
              }
            : {
                id: 'it',
                label: w('Hear it', 'Ouvir', 'Oírla'),
                run: () => player.line('it', [tone(octave.at(note))], { ring: 1 }),
              },
        ]}
      />
    </Page>
  );
}

function Read({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const tune = TWINKLE.map(octave.at);
  const finished = found === tune.length;
  const shown = !finished && misses > 2;
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    // A tune has its own octave: the name alone is not the note.
    const ok = n === tune[found];
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === tune.length) done();
  }
  const slip = last && !last.ok;
  const octaveOff = slip && !finished && same(last.n, tune[found]);
  return (
    <Page
      label={`${w('Read and play', 'Lê e toca', 'Lee y toca')} · ${found} / ${tune.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        finished
          ? w('You read a tune', 'Leste uma melodia', 'Has leído una melodía')
          : w('Play ', 'Toca ', 'Toca ') + noteName(atMidi(TWINKLE[found]))
      }
      copy={
        finished ? (
          <cite>
            {w('Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?')}
          </cite>
        ) : octaveOff ? (
          last.n > tune[found] ? (
            w('The right name, too high.', 'O nome certo, agudo demais.', 'El nombre sí, demasiado agudo.')
          ) : (
            w('The right name, too low.', 'O nome certo, grave demais.', 'El nombre sí, demasiado grave.')
          )
        ) : slip ? (
          w('That was ', 'Esse era o ', 'Ese era ') + noteName(atMidi(last.n)) + '.'
        ) : (
          !found && w('The low one; then follow.', 'O grave; depois segue.', 'El grave; luego sigue.')
        )
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show(finished ? tune : shown ? [tune[found]] : [])}
          target={shown ? tune[found] : undefined}
          lit={at !== null ? [tune[at]] : []}
          mark={
            last && !finished
              ? { n: last.n, sign: last.ok ? '✓' : noteName(atMidi(last.n)), wrong: !last.ok }
              : undefined
          }
          onTap={tap}
        />
      }
    >
      <Names
        notes={TWINKLE}
        have={(i) => (at === null ? i < found : i <= at)}
        next={finished ? undefined : found}
      />
      {finished && (
        <Actions
          player={player}
          items={[
            {
              id: 'tune',
              label: w('Hear it in time', 'Ouvir com ritmo', 'Oírla con ritmo'),
              run: () =>
                player.line('tune', tune.map(tone), { gap: GAP * 0.8, beats: [...LINE, ...LINE], ring: 1.4 }),
            },
          ]}
        />
      )}
    </Page>
  );
}

/** "Notes have names": seven of them, found, named and then read as a tune. */
export default function NamesLesson() {
  const player = usePlayer();
  return (
    <LessonFrame
      id="names"
      player={player}
      screens={{
        up: (props) => <Up {...props} />,
        find: (props) => <Find {...props} />,
        name: (props) => <Name {...props} />,
        say: (props) => <Say {...props} />,
        read: (props) => <Read {...props} />,
      }}
    />
  );
}
