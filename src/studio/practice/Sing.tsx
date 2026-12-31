import { useMemo, useRef, useState } from 'react';
import { confirmMic } from '../../components/tuner/micAsk';
import { micOff, useMic } from '../../services/microphone/micSwitch';
import { microphoneSupported } from '../../services/microphone/support';
import { Actions, Page, type StepProps } from '../lesson/parts';
import { GAP } from '../lesson/pulse';
import { Score } from '../lesson/Score';
import { write } from '../lesson/spelling';
import type { Tune } from '../lesson/staff';
import { ARROW } from '../lesson/useHunt';
import { useNames } from '../lesson/useNames';
import { useEight, useOctave } from '../lesson/useOctave';
import { useWords } from '../words';
import { Lane } from './Lane';
import type { Target } from './voice';

export type Line = Omit<Tune, 'beats'> & { beats?: readonly number[] };
interface Props extends StepProps {
  label: string;
  lines: readonly Line[];
  /** From the staff: only the first note is given, and the names come afterwards. */
  read?: boolean;
  /** "Another line". */
  more: string;
}
/** The microphone, drawn as on every switch of it. */
const Sign = () => <i className="mic-switch-icon" aria-hidden="true" />;

/**
 * Notes to sing. Alone, the learner compares and says how it went; with the
 * microphone, which only their own tap turns on, each note waits until the
 * voice is on it.
 */
export function Sing({ player, done, label, lines, read, more }: Props) {
  const { w } = useWords();
  const [round, setRound] = useState(0);
  const { notes, beats, ...line } = lines[round];
  const octave = useOctave(player, line.span, line.clef);
  const eight = useEight(player);
  const name = useNames(line.flats);
  const [supported] = useState(microphoneSupported);
  const mic = useMic((s) => s.state.kind);
  const listening = mic === 'on';
  /** Asked for once, and there was none: nobody is sent to it again. */
  const none = useRef(false);
  if (mic === 'problem') none.current = true;
  /** The notes heard so far: none, what was to be heard first, or the whole line. */
  const [heard, setHeard] = useState<'' | 'first' | 'all'>('');
  /** What the voice was on, for each note sung. */
  const [sung, setSung] = useState<readonly number[]>([]);
  const [go, setGo] = useState<'higher' | 'lower'>();
  const [good, setGood] = useState(false);
  /** Compared, and not the same yet: how to get there. */
  const [astray, setAstray] = useState(false);
  const last = round === lines.length - 1;
  const { now } = player;
  const at = now.id === 'line' ? now.at : null;
  const sounding = now.id !== '';
  const finished = good || sung.length === notes.length;
  const next = Math.min(sung.length, notes.length - 1);
  const target = useMemo<Target>(
    () => ({
      note: octave.at(notes[next]),
      ...(next && { before: { note: octave.at(notes[next - 1]), sung: sung[next - 1] } }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- another note to sing, not another drawing of the same
    [round, next, octave.low],
  );
  const finish = () => {
    if (last) done();
  };
  const play = (whole: boolean) => {
    setGo(undefined);
    player.line(
      'line',
      (whole ? notes : notes.slice(0, 1)).map(octave.tone),
      beats && whole ? { gap: GAP, beats } : { gap: 0.75, ring: whole ? 0.8 : 1.4 },
      () => setHeard(whole ? 'all' : 'first'),
    );
  };
  /** Alone, from the staff: sung first, compared after. */
  const compare = !!read && heard === 'first' && !listening;
  const judging = heard === 'all' && !listening && !finished && !sounding;
  const title = finished
    ? good
      ? w('The same, by your ear!', 'Igual, pelo teu ouvido!', '¡Igual, según tu oído!')
      : w('You sang it!', 'Cantaste!', '¡Lo has cantado!')
    : sounding
      ? w('Listen', 'Ouve', 'Escucha')
      : !heard
        ? read
          ? w('Hear the first note', 'Ouve a primeira nota', 'Escucha la primera nota')
          : notes.length > 1
            ? w(
                `Hear ${notes.length} notes, then sing`,
                `Ouve ${notes.length} notas e canta`,
                `Oye ${notes.length} notas y canta`,
              )
            : w('Listen, then sing', 'Ouve e depois canta', 'Escucha y luego canta')
        : listening
          ? go
            ? go === 'higher'
              ? w('Higher', 'Mais agudo', 'Más agudo')
              : w('Lower', 'Mais grave', 'Más grave')
            : read
              ? w('Sing the marked note', 'Canta a nota marcada', 'Canta la nota marcada')
              : w('Sing ', 'Canta ', 'Canta ') + name(notes[next])
          : compare
            ? w('Now sing it all', 'Agora canta tudo', 'Ahora cántalo todo')
            : w('Sing. Was it the same?', 'Canta. Ficou igual?', 'Canta. ¿Ha salido igual?');
  const staff = (
    <Score
      key={round}
      notes={
        // By ear, nothing is to be read before it has been heard.
        !read && !heard && at === null
          ? [{ n: notes[0], hidden: true }]
          : write({ notes, beats, ...line }).map((x) => ({
              ...x,
              name: read && !finished ? undefined : name(x.n!),
            }))
      }
      look={(i) =>
        i === at
          ? 'on'
          : finished
            ? 'right'
            : i < sung.length
              ? 'have'
              : listening && heard && i === next
                ? 'next'
                : undefined
      }
      follow={at ?? (listening ? next : undefined)}
      eight={eight}
      named
      size={listening || beats ? undefined : 'big'}
      bar={line.bar}
      meter={!!beats}
      signature={line.signature}
      clef={line.clef}
    />
  );
  return (
    <Page
      label={`${label} · ${round + 1} / ${lines.length}`}
      verdict={finished ? 'right' : go && listening && !sounding ? 'wrong' : undefined}
      sign={finished || !go ? undefined : ARROW[go]}
      title={title}
      copy={
        !heard && !round && !listening && supported ? (
          <small>
            {w(
              'With the microphone on you can see your voice. Nothing is recorded.',
              'Com o microfone ligado vês a tua voz. Nada é gravado.',
              'Con el micrófono encendido ves tu voz. No se graba nada.',
            )}
          </small>
        ) : compare ? (
          w('Then press Compare.', 'Depois carrega em Comparar.', 'Luego pulsa Comparar.')
        ) : judging ? (
          astray ? (
            w(
              'Slide up or down until the two are one.',
              'Desliza a voz até as duas serem uma só.',
              'Desliza la voz hasta que sean una sola.',
            )
          ) : (
            w(
              'In any octave, where it feels easy.',
              'Em qualquer oitava, onde te for fácil.',
              'En cualquier octava, donde te sea fácil.',
            )
          )
        ) : listening && !finished && !sounding && !go && beats ? (
          w(
            'It listens to the pitch, not the rhythm.',
            'Ouve a altura, não o ritmo.',
            'Escucha la altura, no el ritmo.',
          )
        ) : good && supported && !none.current ? (
          w(
            'The microphone can check it too.',
            'O microfone também pode confirmar.',
            'El micrófono también puede comprobarlo.',
          )
        ) : undefined
      }
      call={listening && !!heard && !finished && !sounding}
      stage={
        !listening ? (
          staff
        ) : (
          <Lane
            name={read ? '?' : name(notes[next])}
            target={target}
            live={!!heard && !sounding}
            done={finished}
            onWay={setGo}
            onSung={(midi) => {
              setGo(undefined);
              setSung([...sung, midi]);
              if (sung.length + 1 === notes.length) finish();
            }}
          />
        )
      }
    >
      {listening && staff}
      {!listening && (
        <div
          className="ft-choices"
          role="group"
          aria-label={w('Was it the same?', 'Ficou igual?', '¿Ha salido igual?')}
          style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}
        >
          <button
            data-call={judging || undefined}
            data-verdict={good ? 'right' : undefined}
            disabled={!judging}
            onClick={() => {
              setGood(true);
              finish();
            }}
          >
            {w('Yes', 'Sim', 'Sí')}
          </button>
          <button
            data-call={judging || undefined}
            disabled={!judging}
            onClick={() => {
              setAstray(true);
              play(true);
            }}
          >
            {w('Not yet', 'Ainda não', 'Aún no')}
          </button>
        </div>
      )}
      <Actions
        player={player}
        call={!heard || compare || (finished && !last)}
        items={[
          finished && !last
            ? {
                id: 'more',
                label: more,
                run: () => {
                  player.stop();
                  setRound(round + 1);
                  setHeard('');
                  setSung([]);
                  setGood(false);
                  setAstray(false);
                },
              }
            : {
                id: 'line',
                label: compare
                  ? w('Compare', 'Comparar', 'Comparar')
                  : heard
                    ? w('Listen again', 'Ouvir outra vez', 'Oír otra vez')
                    : w('Listen', 'Ouvir', 'Escuchar'),
                run: () => play(!read || compare || heard === 'all' || finished),
              },
          ...(supported
            ? [
                {
                  id: 'mic',
                  label: w('Microphone', 'Microfone', 'Micrófono'),
                  on: listening,
                  sign: <Sign />,
                  run: () => (mic === 'on' || mic === 'asking' ? micOff() : confirmMic()),
                },
              ]
            : []),
        ]}
      />
    </Page>
  );
}
