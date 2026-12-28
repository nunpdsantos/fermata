import { useEffect, useState } from 'react';
import { confirmMic } from '../../components/tuner/micAsk';
import { openTuner, useTunerRequest } from '../../components/tuner/tunerRequest';
import { subscribeExternalNotes } from '../../services/externalNotes';
import { micOff, useMic } from '../../services/microphone/micSwitch';
import { microphoneSupported } from '../../services/microphone/support';
import { midiSupported, turnMidiKeyboard, useMidiStatus } from '../../services/midi/midiStatus';
import { Actions, Page, type Action, type StepProps } from '../lesson/parts';
import { tone } from '../music';
import { useWords } from '../words';
import './hands.css';

/** The last few notes heard, the newest last. */
const KEPT = 5;
/** The open strings, from the thickest: the sixth. */
const STRINGS = [40, 45, 50, 55, 59, 64];
const Microphone = () => <i className="mic-switch-icon" aria-hidden="true" />;

/** What to call it, and the way on for whoever has none. */
function useOwn(piano: boolean) {
  const { w } = useWords();
  return {
    none: piano
      ? w('No piano here', 'Não tenho piano', 'No tengo piano')
      : w('No guitar here', 'Não tenho guitarra', 'No tengo guitarra'),
    instead: w('Then play on the screen', 'Então toca no ecrã', 'Entonces toca en pantalla'),
    all: w('Every lesson works there too.', 'Todas as aulas dão para isso.', 'Todas las lecciones valen.'),
  };
}

/** A guitar out of tune is told apart from the right note by nobody's app: first the six strings. */
export function TuneIt({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const own = useOwn(player.piano);
  const open = useTunerRequest((s) => s.open);
  const [went, setWent] = useState<'' | 'tuner' | 'none'>('');
  const tuned = went === 'tuner' && !open;
  const items: Action[] = [
    {
      id: 'tuner',
      label: tuned
        ? w('Tune again', 'Afinar outra vez', 'Afinar otra vez')
        : w('Open the tuner', 'Abrir o afinador', 'Abrir el afinador'),
      sign: null,
      on: open,
      run: () => {
        setWent('tuner');
        done();
        openTuner();
      },
    },
    {
      id: 'none',
      label: own.none,
      sign: null,
      on: went === 'none',
      run: () => {
        setWent('none');
        done();
      },
    },
  ];
  return (
    <Page
      label={w('Your own guitar', 'A tua guitarra', 'Tu guitarra')}
      verdict={tuned ? 'right' : undefined}
      title={
        tuned
          ? w('Six strings in tune?', 'Seis cordas afinadas?', '¿Seis cuerdas afinadas?')
          : went === 'none'
            ? own.instead
            : w('First, tune your guitar', 'Primeiro, afina a guitarra', 'Primero, afina la guitarra')
      }
      copy={
        tuned
          ? w(
              'Do it each day: they slip overnight.',
              'Faz isto todos os dias: elas cedem.',
              'Hazlo cada día: se aflojan.',
            )
          : went === 'none'
            ? own.all
            : w(
                'From the thickest string to the thinnest.',
                'Da corda mais grossa à mais fina.',
                'De la cuerda más gruesa a la más fina.',
              )
      }
      stage={
        <ol
          className="ft-heard"
          data-strings
          aria-label={w('The six strings', 'As seis cordas', 'Las seis cuerdas')}
        >
          {STRINGS.map((n, i) => (
            <li key={n} data-on={tuned || undefined}>
              <span>{noteName(tone(n - 60))}</span>
              <small>{STRINGS.length - i}</small>
            </li>
          ))}
        </ol>
      }
    >
      <Actions player={player} call={!went} items={items} />
    </Page>
  );
}

/**
 * A real piano or guitar, heard: through the microphone, or a cable. What is
 * played on it then counts in every lesson, as a tap on the screen does.
 */
export function HearIt({ player, done }: StepProps) {
  const { w, noteName } = useWords();
  const own = useOwn(player.piano);
  const [mics] = useState(microphoneSupported);
  const [cables] = useState(midiSupported);
  const mic = useMic((s) => s.state.kind);
  const midi = useMidiStatus();
  const [heard, setHeard] = useState<readonly number[]>([]);
  const [none, setNone] = useState(false);
  const cable = midi.state === 'on';
  const on = mic === 'on' || cable;
  useEffect(
    () =>
      subscribeExternalNotes(({ midi: n, on: starts }) => {
        if (!starts || document.querySelector('[role="dialog"]')) return;
        setHeard((was) => [...was, n].slice(-KEPT));
        setNone(false);
      }),
    [],
  );
  const got = heard.length > 0;
  useEffect(() => {
    if (got) done();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, at the first note
  }, [got]);
  const last = heard.at(-1);
  return (
    <Page
      label={
        player.piano
          ? w('Your own piano', 'O teu piano', 'Tu piano')
          : w('Your own guitar', 'A tua guitarra', 'Tu guitarra')
      }
      verdict={got ? 'right' : undefined}
      title={
        last !== undefined
          ? w('It heard ', 'Ouviu ', 'Ha oído ') + noteName(tone(last - 60))
          : none
            ? own.instead
            : on
              ? w('Now play any note', 'Agora toca uma nota', 'Ahora toca una nota')
              : player.piano
                ? w('Let it hear your piano', 'Deixa-a ouvir o teu piano', 'Que oiga tu piano')
                : w('Let it hear your guitar', 'Deixa-a ouvir a guitarra', 'Que oiga tu guitarra')
      }
      copy={
        got
          ? w(
              'What you play there counts in every lesson.',
              'O que lá tocas conta em todas as aulas.',
              'Lo que toques ahí cuenta en las lecciones.',
            )
          : none
            ? own.all
            : on
              ? mic === 'on'
                ? w(
                    'One at a time, and let each one ring.',
                    'Uma de cada vez, e deixa-a soar.',
                    'De una en una, y déjala sonar.',
                  )
                : midi.devices.length
                  ? midi.devices[0]
                  : w('No keyboard found yet.', 'Ainda sem teclado ligado.', 'Aún no hay teclado conectado.')
              : w(
                  'The sound never leaves this device.',
                  'O som nunca sai deste aparelho.',
                  'El sonido nunca sale de este aparato.',
                )
      }
      call={on && !got}
      stage={
        <div className="ft-heard" aria-hidden="true">
          {Array.from({ length: KEPT }, (_, i) => (
            <span key={i} data-on={heard[i] !== undefined || undefined}>
              {heard[i] === undefined ? '' : noteName(tone(heard[i] - 60))}
            </span>
          ))}
        </div>
      }
    >
      <Actions
        player={player}
        call={!on && !got && !none}
        items={[
          ...(mics
            ? [
                {
                  id: 'mic',
                  label: w('Microphone', 'Microfone', 'Micrófono'),
                  on: mic === 'on',
                  sign: <Microphone />,
                  run: () => (mic === 'on' || mic === 'asking' ? micOff() : confirmMic()),
                },
              ]
            : []),
          ...(cables && player.piano
            ? [
                {
                  id: 'midi',
                  label: w('Cable (MIDI)', 'Cabo (MIDI)', 'Cable (MIDI)'),
                  on: cable,
                  sign: null,
                  run: () => void turnMidiKeyboard(!cable),
                },
              ]
            : []),
          {
            id: 'none',
            label: own.none,
            on: none,
            sign: null,
            run: () => {
              setNone(true);
              done();
            },
          },
        ]}
      />
    </Page>
  );
}
