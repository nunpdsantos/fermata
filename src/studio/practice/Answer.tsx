import { useRef, useState } from 'react';
import { useMic } from '../../services/microphone/micSwitch';
import type { Look } from '../lesson/layOut';
import { Actions, Instrument, Page, type StepProps } from '../lesson/parts';
import { beatUnder, FEELS, hushed, starts, sung, together } from '../lesson/pulse';
import { Score } from '../lesson/Score';
import { flatsIn, write } from '../lesson/spelling';
import { leadIn, lengthOf, PACES, toldIn, type Played, type Sound, type Tune } from '../lesson/staff';
import { useNames } from '../lesson/useNames';
import { useEight, useOctave } from '../lesson/useOctave';
import { useWords } from '../words';
import { countOf, FEW, GROUNDS, isHome, joined, writtenDown } from './questions';
import type { AnswerStep } from './skills';

/**
 * Two bars are heard and the next two are the learner's: any of the notes shown,
 * whenever they like. Nothing in it is wrong. It is written down as it was
 * played, to be seen, heard again, and answered another way.
 */
export function Answer({
  player,
  done,
  step,
  questions,
}: StepProps & { step: AnswerStep; questions: readonly Tune[] }) {
  const { w } = useWords();
  const ground = GROUNDS[step];
  const [round, setRound] = useState(0);
  const question = questions[round % questions.length];
  const octave = useOctave(player);
  const eight = useEight(player);
  const called = useNames(flatsIn(question));
  const mic = useMic((s) => s.state.kind === 'on');
  const played = useRef<Played[]>([]);
  /** Something was played while it was still time to listen. */
  const soon = useRef(false);
  /** What was answered, written down. */
  const [mine, setMine] = useState<Tune<Sound> | null>(null);
  const [silent, setSilent] = useState<false | 'silent' | 'early'>(false);
  /** More notes were played than there is room to write. */
  const [crowded, setCrowded] = useState(false);
  const gap = PACES[0] * FEELS[question.unit ?? 1].pace;
  const count = leadIn(question);
  /** The question comes after the count; for the microphone, a bar more for it to fade in. */
  const [wait, setWait] = useState(0);
  const long = lengthOf(question);
  const { now } = player;
  const [on, again] = [now.id === 'round', now.id === 'again'];
  const at = on || again ? now.at : null;
  /** The learner's turn: from half a beat before the first of it. */
  const turn = on && at !== null && at >= long + wait - 0.5;
  function start(to: number) {
    const rest = mic ? ground.bar : 0;
    played.current = [];
    soon.current = false;
    setRound(to);
    setMine(null);
    setSilent(false);
    setWait(rest);
    const asked = questions[to % questions.length];
    const [lead, beats] = [leadIn(asked), 2 * lengthOf(asked) + rest];
    const model = sung(asked, octave.low, gap);
    const sounds = together(beatUnder(beats, lead, gap, asked, toldIn(asked)), {
      notes: model.notes.map((n) => ({ ...n, at: n.at + lead * gap })),
      at: model.at.map(() => undefined),
      length: model.length + lead * gap,
    });
    const from = (lead + lengthOf(asked) + rest) * gap;
    player.phrase('round', mic ? hushed(sounds, from) : sounds, () => {
      if (!played.current.length) return setSilent(soon.current ? 'early' : 'silent');
      const answer = writtenDown(played.current, gap, asked);
      setCrowded(countOf(answer) < played.current.length);
      setMine(answer);
      if (inside(answer) >= FEW) done();
    });
  }
  const belongs = (n: number) => ground.pool.some((p) => (p - n) % 12 === 0);
  /** How many of an answer's notes are among those shown. */
  const inside = (of: ReturnType<typeof writtenDown>) =>
    countOf(of) - of.notes.filter((n, i) => n !== null && !of.ties?.includes(i) && !belongs(n)).length;
  function hit(n: number) {
    if (!on) return;
    const t = (performance.now() - player.began()) / 1000 - (count + long + wait) * gap;
    if (t < -0.5 * gap) {
      soon.current = true;
      return;
    }
    played.current = [...played.current, { t, n: n - octave.low }];
  }
  const all = mine ? joined(question, mine) : question;
  const hear = () => {
    const line = sung(all, octave.low, gap);
    player.phrase('again', together(line, beatUnder(lengthOf(all), 0, gap, all, toldIn(all))));
  };
  const from = starts(all.beats);
  const look = (i: number): Look | undefined => {
    if (at !== null && at >= from[i] && at < from[i] + all.beats[i]) return 'on';
    const n = all.notes[i];
    return i >= question.notes.length && n !== null && belongs(n) ? 'right' : undefined;
  };
  const short = !!mine && inside(mine) < FEW;
  /** Those that are not among the notes shown, once each: not wrong, and still said. */
  const strange = [
    ...new Set((mine?.notes ?? []).flatMap((n) => (n === null || belongs(n) ? [] : [called(n)]))),
  ].slice(0, 4);
  const home = mine && isHome(mine, ground.home);
  const place = called(ground.home);
  /** Beats to go: until the answer begins, and until it ends. */
  const left = at === null ? null : Math.ceil((turn ? 2 : 1) * long + wait - at);
  return (
    <Page
      label={w('Your own answer', 'A tua resposta', 'Tu respuesta')}
      verdict={mine && !short && !strange.length && !again ? 'right' : undefined}
      title={
        mine ? (
          w('This is your answer', 'Esta é a tua resposta', 'Esta es tu respuesta')
        ) : on ? (
          turn ? (
            <>
              {w('Your answer!', 'A tua resposta!', '¡Tu respuesta!')}{' '}
              <span className="ft-lead" aria-hidden="true">
                {left}
              </span>
            </>
          ) : at !== null && at >= 0 ? (
            <>
              {w('Listen', 'Ouve', 'Escucha')}{' '}
              <span className="ft-lead" aria-hidden="true">
                {left !== null && left <= ground.bar ? left : ''}
              </span>
            </>
          ) : (
            w('Listen', 'Ouve', 'Escucha')
          )
        ) : silent ? (
          silent === 'early' ? (
            w('Too soon. Once more', 'Cedo demais. Mais uma vez', 'Antes de tiempo. Otra vez')
          ) : (
            w('Play any of these notes', 'Toca qualquer destas notas', 'Toca cualquiera de estas')
          )
        ) : (
          w('Hear it, then answer it', 'Ouve e depois responde', 'Escucha y luego responde')
        )
      }
      copy={
        mine
          ? crowded
            ? w(
                'Very quick: one note each half beat is written.',
                'Muito rápido: fica escrita uma nota por meio tempo.',
                'Muy rápido: se escribe una nota por medio tiempo.',
              )
            : strange.length
              ? strange.join(' ') +
                w(
                  ': not among the notes shown.',
                  ': fora das notas à vista.',
                  ': fuera de las notas a la vista.',
                )
              : short
                ? w(
                    'Now with three notes, or more.',
                    'Agora com três notas, ou mais.',
                    'Ahora con tres notas, o más.',
                  )
                : home
                  ? w('It ends on ', 'Acaba em ', 'Termina en ') +
                    place +
                    w(': at home.', ': em casa.', ': en casa.')
                  : w('It stays open. ', 'Fica em aberto. ', 'Queda abierta. ') +
                    place +
                    w(' would close it.', ' fechava-a.', ' la cerraría.')
          : on
            ? turn &&
              w(
                'Each note goes on until the next.',
                'Cada nota dura até à seguinte.',
                'Cada nota dura hasta la siguiente.',
              )
            : silent
              ? w(
                  'First the question, then you.',
                  'Primeiro a pergunta, depois tu.',
                  'Primero la pregunta, luego tú.',
                )
              : w(
                  'Two bars: three of these notes, or more.',
                  'Dois compassos: três destas notas, ou mais.',
                  'Dos compases: tres de estas notas, o más.',
                )
      }
      call={turn}
      stage={
        <Instrument
          player={player}
          flats={flatsIn(question)}
          hold={octave.hold}
          grip={octave.show([])}
          guides={octave.show(ground.pool.map(octave.at), flatsIn(question))}
          lit={[]}
          onTap={hit}
        />
      }
    >
      <Score
        key={`${round}${!!mine}`}
        notes={write(all).map((x) => ({ ...x, name: undefined }))}
        look={look}
        // Once it is written down, the answer is what to look at.
        follow={
          at !== null
            ? Math.max(0, from.filter((b) => b <= at).length - 1)
            : mine
              ? all.notes.length - 1
              : undefined
        }
        eight={eight}
        bar={all.bar}
        meter
        signature={all.signature}
        end={!!mine}
      />
      <Actions
        player={player}
        call={!mine || short}
        items={[
          ...(mine
            ? [{ id: 'again', label: w('Hear them both', 'Ouvir as duas', 'Oír las dos'), run: hear }]
            : []),
          {
            id: 'round',
            label:
              mine && !short
                ? w('New question', 'Nova pergunta', 'Otra pregunta')
                : silent || short
                  ? w('Again', 'Outra vez', 'Otra vez')
                  : w('Start', 'Começar', 'Empezar'),
            run: () => start(mine && !short ? round + 1 : round),
          },
        ]}
      />
    </Page>
  );
}
