import { useEffect, useState } from 'react';
import { confirmMic } from '../../components/tuner/micAsk';
import { openTuner, useTunerRequest } from '../../components/tuner/tunerRequest';
import { subscribeExternalNotes } from '../../services/externalNotes';
import { micOff, useMic } from '../../services/microphone/micSwitch';
import { microphoneSupported } from '../../services/microphone/support';
import { midiSupported, turnMidiKeyboard, useMidiStatus } from '../../services/midi/midiStatus';
import { useAppStore } from '../../state/store';
import { Actions, Page, type Action, type StepProps } from '../lesson/parts';
import { tone } from '../music';
import { useWords } from '../words';
import { STRINGS } from '../lesson/strings';
import { hasOne, useHasNone } from './without';
import './hands.css';

/** The last few notes heard, the newest last. */
const KEPT = 5;
const Microphone = () => <i className="mic-switch-icon" aria-hidden="true" />;

/** What to call it, and the way on for whoever has none. */
function useOwn(piano: boolean) {
  const { w } = useWords();
  return {
    without: useHasNone(piano),
    have: (it: boolean) => hasOne(piano, it),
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
  const [went, setWent] = useState<'' | 'tuner' | 'tuned' | 'none'>('');
  // Closed again, the tuner says nothing of what was heard: whoever tuned does.
  const asked = went === 'tuner' && !open;
  const tuned = went === 'tuned';
  const tuner: Action = {
    id: 'tuner',
    label:
      asked || tuned
        ? w('Tune again', 'Afinar outra vez', 'Afinar otra vez')
        : w('Open the tuner', 'Abrir o afinador', 'Abrir el afinador'),
    sign: null,
    on: open,
    run: () => {
      setWent('tuner');
      own.have(true);
      openTuner();
    },
  };
  const none: Action = {
    id: 'none',
    label: own.none,
    sign: null,
    on: went === 'none',
    run: () => {
      setWent('none');
      own.have(false);
      done();
    },
  };
  const yes: Action = {
    id: 'yes',
    label: w('Yes, all six', 'Sim, todas', 'Sí, las seis'),
    sign: null,
    run: () => {
      setWent('tuned');
      done();
    },
  };
  const items = asked ? [yes, tuner, none] : [tuner, none];
  return (
    <Page
      label={w('Your own guitar', 'A tua guitarra', 'Tu guitarra')}
      verdict={tuned ? 'right' : undefined}
      title={
        tuned
          ? w('Six strings in tune', 'Seis cordas afinadas', 'Seis cuerdas afinadas')
          : asked
            ? w('Are all six in tune?', 'Estão as seis afinadas?', '¿Están afinadas las seis?')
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
      <Actions player={player} call={!went || asked} items={items} />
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
  // Asked and answered already: straight on, on the screen.
  const [none, setNone] = useState(own.without);
  const cable = midi.state === 'on';
  /** The cable is listened to, and nothing is at the end of it. */
  const empty = cable && !midi.devices.length && mic !== 'on';
  const on = mic === 'on' || (cable && !empty);
  const refused = midi.state === 'denied';
  const failed = refused || midi.state === 'error';
  /** Neither way to hear it is in this browser. */
  const deaf = !mics && !(cables && player.piano);
  useEffect(
    () =>
      subscribeExternalNotes(({ midi: n, on: starts }) => {
        if (!starts || document.querySelector('[role="dialog"]')) return;
        setHeard((was) => [...was, n].slice(-KEPT));
        setNone(false);
      }),
    [],
  );
  // Unplugged or turned off, and on again: it may be another one, so it is heard anew.
  const [was, setWas] = useState(on);
  if (was !== on) {
    setWas(on);
    if (on) setHeard([]);
  }
  const got = heard.length > 0;
  useEffect(() => {
    if (got || none) done();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, at the first note
  }, [got, none]);
  const last = heard.at(-1);
  return (
    <Page
      label={
        player.piano
          ? w('Your own piano', 'O teu piano', 'Tu piano')
          : w('Your own guitar', 'A tua guitarra', 'Tu guitarra')
      }
      verdict={got && on ? 'right' : undefined}
      title={
        last !== undefined && on
          ? w('It heard ', 'Ouviu ', 'Ha oído ') + noteName(tone(last - 60))
          : none
            ? own.instead
            : empty
              ? w('Plug in your keyboard', 'Liga o teu teclado', 'Conecta tu teclado')
              : got
                ? w('It has stopped listening', 'Deixou de ouvir', 'Ha dejado de oír')
                : deaf
                  ? w('This browser cannot listen', 'Este browser não ouve', 'Este navegador no oye')
                  : on
                    ? w('Now play any note', 'Agora toca uma nota', 'Ahora toca una nota')
                    : refused
                      ? w(
                          'The cable was not allowed',
                          'O cabo não foi permitido',
                          'No se ha permitido el cable',
                        )
                      : failed
                        ? w('The cable did not answer', 'O cabo não respondeu', 'El cable no ha respondido')
                        : player.piano
                          ? w('Let it hear your piano', 'Deixa-a ouvir o teu piano', 'Que oiga tu piano')
                          : w('Let it hear your guitar', 'Deixa-a ouvir a guitarra', 'Que oiga tu guitarra')
      }
      copy={
        got && on
          ? w(
              'What you play there counts in every lesson.',
              'O que lá tocas conta em todas as aulas.',
              'Lo que toques ahí cuenta en las lecciones.',
            )
          : none
            ? own.all
            : empty
              ? w('No keyboard found yet.', 'Ainda sem teclado ligado.', 'Aún no hay teclado conectado.')
              : got
                ? w(
                    'Turn it on again to go on with it.',
                    'Liga outra vez para continuar.',
                    'Actívalo otra vez para seguir.',
                  )
                : deaf
                  ? w(
                      'Play on the screen, or try another browser.',
                      'Toca no ecrã, ou tenta com outro browser.',
                      'Toca en pantalla, o prueba otro navegador.',
                    )
                  : on
                    ? mic === 'on'
                      ? w(
                          'One at a time, and let each one ring.',
                          'Uma de cada vez, e deixa-a soar.',
                          'De una en una, y déjala sonar.',
                        )
                      : midi.devices[0]
                    : refused
                      ? w(
                          'Allow MIDI beside the address, then try again.',
                          'Permite MIDI junto ao endereço e repete.',
                          'Permite MIDI junto a la dirección y repite.',
                        )
                      : failed
                        ? w(
                            'Unplug it, plug it in, and try again.',
                            'Desliga-o, volta a ligá-lo e repete.',
                            'Desconéctalo, conéctalo y prueba otra vez.',
                          )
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
        call={!on && !none}
        items={[
          ...(mics
            ? [
                {
                  id: 'mic',
                  label: w('Microphone', 'Microfone', 'Micrófono'),
                  on: mic === 'on',
                  sign: <Microphone />,
                  run: () => {
                    setNone(false);
                    own.have(true);
                    if (mic === 'on' || mic === 'asking') micOff();
                    else confirmMic();
                  },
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
            label: deaf ? w('Play on the screen', 'Tocar no ecrã', 'Tocar en pantalla') : own.none,
            on: none,
            sign: null,
            run: () => {
              // Nothing is left listening, and nothing heard before stands for them.
              micOff();
              if (cable) void turnMidiKeyboard(false);
              setHeard([]);
              own.have(false);
              setNone(true);
            },
          },
        ]}
      />
    </Page>
  );
}

/** Strings tuned another way: these places and fingers would play other notes. */
export function InStandardTuning({ player }: StepProps) {
  const { w, noteName } = useWords();
  return (
    <Page
      label={w('Your guitar', 'A tua guitarra', 'Tu guitarra')}
      title={w('First, standard tuning', 'Primeiro, a afinação normal', 'Primero, la afinación normal')}
      copy={w(
        'These fingers are written for it.',
        'Estes dedos estão escritos para ela.',
        'Estos dedos están escritos para ella.',
      )}
      stage={
        <ol
          className="ft-heard"
          data-strings
          aria-label={w('The six strings', 'As seis cordas', 'Las seis cuerdas')}
        >
          {STRINGS.map((n, i) => (
            <li key={n}>
              <span>{noteName(tone(n - 60))}</span>
              <small>{STRINGS.length - i}</small>
            </li>
          ))}
        </ol>
      }
    >
      <Actions
        player={player}
        call
        items={[
          {
            id: 'standard',
            label: w('Use standard tuning', 'Usar a afinação normal', 'Usar la afinación normal'),
            sign: null,
            run: () => useAppStore.getState().setGuitarTuningId('standard'),
          },
        ]}
      />
    </Page>
  );
}
