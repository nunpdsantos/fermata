import { useRef, useState, type ReactNode } from 'react';
import { tone } from '../music';
import { useWords } from '../words';
import { Beats } from './Beats';
import { Drum } from './Drum';
import { Actions, LessonFrame, Page, type StepProps } from './parts';
import { GAP, judge, LINE, MAKE, MIDDLE_C, NEAR, pace, pulse, starts, TWINKLE, type Judged } from './pulse';
import { useNearly } from './useNearly';
import { usePlayer } from './usePlayer';

/** What one tap of the drum sounds like. */
const SKIN = tone(MIDDLE_C);

function Make({ player, done }: StepProps) {
  const { w } = useWords();
  const [taps, setTaps] = useState<number[]>([]);
  /** The beat made, as so many a minute. */
  const [made, setMade] = useState<number | null>(null);
  const { now } = player;
  const { is, offs } = pace(taps);
  function hit(at: number) {
    if (now.id) player.stop();
    player.strike(SKIN);
    if (made !== null) return;
    // A long rest starts the row again.
    const next = [...(at / 1000 - (taps.at(-1) ?? 0) > 3 ? [] : taps), at / 1000];
    setTaps(next);
    const { is: beat } = pace(next);
    if (typeof beat !== 'number') return;
    setMade(beat);
    done();
  }
  const count = Math.min(taps.length, MAKE);
  return (
    <Page
      label={w('Make a beat', 'Marca uma pulsação', 'Marca un pulso')}
      verdict={made !== null ? 'right' : undefined}
      title={
        made !== null
          ? w('You made a beat', 'Marcaste uma pulsação', 'Has marcado un pulso')
          : is === 'fast'
            ? w('A little slower', 'Um pouco mais devagar', 'Un poco más despacio')
            : is === 'slow'
              ? w('A little faster', 'Um pouco mais depressa', 'Un poco más rápido')
              : is === 'uneven'
                ? w('Keep going, evenly', 'Continua, sempre igual', 'Sigue, siempre igual')
                : w('Tap ', 'Bate ', 'Toca ') + MAKE + w(' times', ' vezes', ' veces')
      }
      copy={
        made !== null ? (
          <span className="ft-count">
            <b>{made}</b> {w('beats a minute', 'por minuto', 'por minuto')}
          </span>
        ) : is === 'uneven' ? (
          w('Red came early or late.', 'As vermelhas: cedo ou tarde.', 'Las rojas: pronto o tarde.')
        ) : (
          w('Evenly, like footsteps.', 'Sempre igual, como passos.', 'Siempre igual, como pasos.')
        )
      }
      stage={
        <Drum call={made === null} hit={hit}>
          {now.id === 'mine' && now.at !== null
            ? now.at + 1
            : (made === null && count === MAKE) || !count
              ? w('Tap', 'Bate', 'Toca')
              : count}
        </Drum>
      }
    >
      <Beats
        slots={MAKE}
        hits={offs.map((off, beat) => ({ beat, off, ok: Math.abs(off) <= NEAR }))}
        at={now.id === 'mine' ? now.at : null}
      />
      <Actions
        player={player}
        items={[
          {
            id: 'mine',
            label: w('Hear your beat', 'Ouvir a tua pulsação', 'Oír tu pulso'),
            off: made === null,
            run: () => player.phrase('mine', pulse({ beats: MAKE, gap: 60 / (made ?? 92) })),
          },
        ]}
      />
    </Page>
  );
}

interface RoundProps extends StepProps {
  label: string;
  /** Before it starts, while listening, while tapping, and when it went well. */
  ask: string;
  tapping: string;
  /** Once the sound has stopped. */
  alone?: string;
  won: string;
  hint?: ReactNode;
  /** What to say once it went well. */
  after?: (result: Judged) => ReactNode;
  beats: number;
  lead: number;
  group?: number;
  silent?: number;
  tune?: Parameters<typeof pulse>[0]['tune'];
  /** The beats to tap; every one unless said. */
  wanted?: (beat: number) => boolean;
}
/** A beat to listen to and then tap along with. */
function Round(props: RoundProps) {
  const { player, done, beats, lead, group, silent, tune, wanted } = props;
  const { w } = useWords();
  const nearly = useNearly();
  const taps = useRef<number[]>([]);
  const [judged, setJudged] = useState<Judged | null>(null);
  const [over, setOver] = useState(false);
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const alone = at !== null && silent !== undefined && at >= silent - 1;
  const good = over && !!judged?.good;
  const times = Array.from({ length: beats }, (_, i) => (i + lead) * GAP);
  const tell = () => {
    const result = judge(taps.current, times, { wanted, silent });
    setJudged(result);
    return result;
  };
  function start() {
    nearly.begin();
    taps.current = [];
    setJudged(null);
    setOver(false);
    player.phrase('round', pulse({ beats, lead, group, silent, tune }), () => {
      setOver(true);
      if (tell().good) done();
    });
  }
  function hit(when: number) {
    player.strike(SKIN, 0.2, alone ? 0.65 : 0.35);
    const t = (when - player.began()) / 1000;
    // Tapping while it is still time to listen is not wrong, only early.
    if (!on) return;
    if (t < times[0] - GAP / 2) return nearly.soon();
    taps.current = [...taps.current, t];
    tell();
  }
  return (
    <Page
      label={props.label}
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over
          ? good
            ? props.won
            : nearly.say(judged).title
          : !on
            ? props.ask
            : listening
              ? w('Listen', 'Ouve', 'Escucha')
              : alone && props.alone
                ? props.alone
                : props.tapping
      }
      copy={good ? props.after?.(judged) : over ? nearly.say(judged).why : props.hint}
      stage={
        <Drum call={on && !listening} hit={hit}>
          {at === null ? w('Tap', 'Bate', 'Toca') : ((((at + lead) % (group ?? 4)) + 4) % 4) + 1}
        </Drum>
      }
    >
      <Beats
        slots={beats}
        hits={judged?.hits ?? []}
        at={at}
        group={group}
        silent={silent}
        missed={over ? (wanted ?? (() => true)) : undefined}
      />
      <Actions
        player={player}
        call={!good}
        items={[
          {
            id: 'round',
            label: over ? w('Again', 'Outra vez', 'Otra vez') : w('Start', 'Começar', 'Empezar'),
            run: start,
          },
        ]}
      />
    </Page>
  );
}

function Follow(props: StepProps) {
  const { w } = useWords();
  return (
    <Round
      {...props}
      label={w('Tap along', 'Acompanha', 'Acompaña')}
      ask={w('Listen to 4, then tap 8', 'Ouve 4, depois bate 8', 'Escucha 4 y luego toca 8')}
      tapping={w('Now tap along', 'Agora bate também', 'Ahora toca tú también')}
      won={w('You’re on the beat', 'Estás no tempo', 'Vas a tiempo')}
      beats={8}
      lead={4}
    />
  );
}
function Keep(props: StepProps) {
  const { w } = useWords();
  return (
    <Round
      {...props}
      label={w('On your own', 'Sem ajuda', 'Sin ayuda')}
      ask={w('Keep tapping in silence', 'Continua sem o som', 'Sigue sin el sonido')}
      hint={w(
        'After 4 taps the sound stops. Tap 8 more.',
        'Ao fim de 4 batidas o som para. Bate mais 8.',
        'Tras 4 toques el sonido para. Da 8 más.',
      )}
      tapping={w('Tap along', 'Acompanha', 'Acompaña')}
      alone={w('Keep going!', 'Continua!', '¡Sigue!')}
      won={w('You kept the beat', 'Mantiveste a pulsação', 'Has mantenido el pulso')}
      after={({ drift }) =>
        Math.abs(drift) < 0.35
          ? w('And ended right with it.', 'E acabaste a tempo.', 'Y has acabado a la vez.')
          : drift < 0
            ? w('You sped up a little.', 'Aceleraste um pouco.', 'Has acelerado un poco.')
            : w('You slowed down a little.', 'Abrandaste um pouco.', 'Has ido un poco más lento.')
      }
      beats={12}
      lead={4}
      silent={4}
    />
  );
}
const FOUR = 4;
function Strong(props: StepProps) {
  const { w } = useWords();
  return (
    <Round
      {...props}
      label={w('The strong beat', 'A pulsação forte', 'El pulso fuerte')}
      ask={w('Tap once every 4 beats', 'Bate uma vez em cada 4', 'Toca uno de cada 4 pulsos')}
      hint={w('Only on the strong one, the 1.', 'Só na mais forte, a 1.', 'Solo en el más fuerte, el 1.')}
      tapping={w('Tap on 1', 'Bate no 1', 'Toca en el 1')}
      won={w('That is the strong beat', 'É essa a forte', 'Ese es el fuerte')}
      after={() =>
        w('Count it as 1: 1, 2, 3, 4.', 'Conta-se como 1: 1, 2, 3, 4.', 'Se cuenta como 1: 1, 2, 3, 4.')
      }
      beats={FOUR * 4}
      lead={FOUR}
      group={FOUR}
      wanted={(beat) => beat % FOUR === 0}
    />
  );
}
function Under(props: StepProps) {
  const { w } = useWords();
  const lines = [...LINE, ...LINE];
  return (
    <Round
      {...props}
      label={w('In a tune', 'Numa melodia', 'En una melodía')}
      ask={w('Tap the beat of a tune', 'Marca a pulsação da melodia', 'Marca el pulso de la melodía')}
      hint={w(
        'Evenly, as before: not on every note.',
        'Sempre igual, como antes: não em cada nota.',
        'Siempre igual, como antes: no en cada nota.',
      )}
      tapping={w('Keep the beat', 'Mantém a pulsação', 'Mantén el pulso')}
      won={w('The beat never stopped', 'A pulsação nunca parou', 'El pulso no ha parado')}
      after={() =>
        w(
          'A long note lasts, and the beat goes on under it.',
          'Uma nota longa dura, e a pulsação continua por baixo.',
          'Una nota larga dura, y el pulso sigue por debajo.',
        )
      }
      beats={starts(lines).at(-1)! + lines.at(-1)!}
      lead={FOUR}
      group={FOUR}
      tune={{ notes: TWINKLE, beats: lines }}
    />
  );
}

/** "The beat": made by the learner first, then kept, found and heard under a tune. */
export default function BeatLesson() {
  const player = usePlayer();
  return (
    <LessonFrame
      id="beat"
      player={player}
      screens={{
        make: (props) => <Make {...props} />,
        follow: (props) => <Follow {...props} />,
        keep: (props) => <Keep {...props} />,
        strong: (props) => <Strong {...props} />,
        under: (props) => <Under {...props} />,
      }}
    />
  );
}
