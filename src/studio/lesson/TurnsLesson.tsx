import { tone } from '../music';
import { useWords } from '../words';
import { HandsInTime, HearHands, ReadHands, useHandNames } from './BothHands';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { Sheet } from './Sheet';
import { BUNS, JOY_TURNS, WHOSE } from './together';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useOctave } from './useOctave';

/** "Taking turns": whose is what on the page, and one hand after the other. */
export default function TurnsLesson() {
  const player = usePlayer();
  const { piano } = player;
  const way = piano ? 'piano' : 'guitar';
  const { w } = useWords();
  const { runs } = usePlace('turns');
  const say = usePhrases();
  const names = useHandNames(piano);
  const { low } = useOctave(player, {}, piano ? 'grand' : undefined);
  const buns = <cite>Hot Cross Buns</cite>;
  const joy = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  const upper = piano
    ? w('The upper staff.', 'A pauta de cima.', 'El pentagrama de arriba.')
    : w('The stems go up.', 'As hastes vão para cima.', 'Las plicas van hacia arriba.');
  const lower = piano
    ? w('The lower staff.', 'A pauta de baixo.', 'El pentagrama de abajo.')
    : w('The stems go down.', 'As hastes vão para baixo.', 'Las plicas van hacia abajo.');
  const turns = piano
    ? w('One hand, then the other', 'Uma mão, depois a outra', 'Una mano, luego la otra')
    : w('Fingers, then thumb', 'Dedos, depois polegar', 'Dedos, luego pulgar');
  return (
    <LessonFrame
      id="turns"
      player={player}
      screens={{
        hear: (props) => (
          <HearHands
            {...props}
            label={say.watch}
            whole={BUNS[way]}
            copy={
              piano
                ? w('A staff for each hand.', 'Uma pauta para cada mão.', 'Un pentagrama para cada mano.')
                : w(
                    'Two voices on one staff.',
                    'Duas vozes na mesma pauta.',
                    'Dos voces en un pentagrama.',
                  )
            }
            about={{ right: upper, left: lower, both: turns }}
            won={
              piano
                ? w('Right above, left below', 'Direita em cima, esquerda em baixo', 'Derecha arriba, izquierda abajo')
                : w('Stems up: fingers', 'Hastes para cima: dedos', 'Plicas arriba: dedos')
            }
            wonCopy={
              piano
                ? w(
                    'They are read at the same time.',
                    'Leem-se ao mesmo tempo.',
                    'Se leen a la vez.',
                  )
                : w('Stems down: the thumb.', 'Para baixo: o polegar.', 'Abajo: el pulgar.')
            }
          />
        ),
        which: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={
              piano
                ? w('Which hand plays it?', 'Que mão a toca?', '¿Qué mano la toca?')
                : w('Fingers or thumb?', 'Dedos ou polegar?', '¿Dedos o pulgar?')
            }
            cards={deal(WHOSE, runs, ({ of, hand, event }) => {
              const duet = of[way];
              const part = duet.parts.findIndex((p) => p.hand === hand);
              const right = hand === 'right' ? 0 : 1;
              const why = hand === 'right' ? upper : lower;
              return {
                notes: [{ n: duet.parts[part].events[event].notes[0].n }],
                sheet: (
                  <Sheet
                    duet={duet}
                    look={(p, i) => (p === part && i === event ? 'on' : undefined)}
                    eight={!piano}
                    size="big"
                  />
                ),
                options: [{ label: names.right }, { label: names.left }],
                right,
                yes: say.yes + names[hand].toLowerCase(),
                no: why.replace(/\.$/, ''),
              };
            })}
            hear={(card, finished) =>
              player.line(
                'card',
                card.notes.map(({ n }) => (n === null ? null : tone(low + n))),
                {},
                finished,
              )
            }
            more={say.other}
          />
        ),
        play: (props) => (
          <ReadHands
            {...props}
            label={say.read}
            lines={[BUNS[way]]}
            whole={BUNS[way]}
            hands={['right', 'left']}
            copy={buns}
            won={turns}
            wonCopy={buns}
          />
        ),
        tune: (props) => (
          <ReadHands
            {...props}
            label={say.tune}
            lines={[JOY_TURNS[way]]}
            whole={JOY_TURNS[way]}
            hands={['right', 'left']}
            copy={joy}
            won={w('They hand it over', 'Passam-na uma à outra', 'Se la pasan una a otra')}
            wonCopy={joy}
          />
        ),
        time: (props) => (
          <HandsInTime {...props} {...say.time} whole={JOY_TURNS[way]} slow={1.2} wonCopy={joy} />
        ),
      }}
    />
  );
}
