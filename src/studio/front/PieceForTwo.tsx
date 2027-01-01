import { useMemo, useState } from 'react';
import { HandsInTime, ReadHands } from '../lesson/BothHands';
import { momentsOf, needsPedal, pressesOf, wholeOf, type Hand } from '../lesson/duet';
import { useFresh } from '../lesson/fresh';
import { Choice } from '../lesson/choice';
import { Voice } from '../lesson/parts';
import { Bookmark, Slips, useSlips } from '../lesson/place';
import { useHandNames } from '../lesson/useHandNames';
import { isStandard } from '../lesson/strings';
import { useAppStore } from '../../state/store';
import { usePhrases } from '../lesson/usePhrases';
import { usePlayer } from '../lesson/usePlayer';
import { useNewcomerSolfege } from '../newcomer';
import { useWords } from '../words';
import type { SongId } from './course';
import { lineAt, type Piece } from './duets';
import { isWide } from './hard';
import { LinePick } from './LinePick';
import { opensInTime, isToday, performed, songAt, songPlayed, songToday } from './front';
import { OnPaper } from './OnPaper';
import { PART } from './opening';
import { useConcert } from './useConcert';
import { useLines } from './useLines';
import { useShown } from './useShown';
import { useSoonOr } from './useSoonOr';
import { useNext, useRhythmFirst, useTitleFirst } from './useWay';
import { Way } from './Way';

/** The ways a piece for two hands is learnt, in order: a hand at a time, the two together, and with the beat. */
const STEPS = ['right', 'left', 'both', 'time'] as const;
const HANDS: Record<'right' | 'left' | 'both', readonly Hand[]> = {
  right: ['right'],
  left: ['left'],
  both: ['right', 'left'],
};
/** With more to press than this, one way of playing it is enough for a day: four times through would be over an hour. */
const LONG = 80;
/**
 * A piece for two hands. What goes wrong with the beat is played by itself,
 * both hands on the line it is in, and then the whole of it again.
 */
export function PieceForTwo({ piece, shelf }: { piece: Piece; shelf: readonly SongId[] }) {
  const { w } = useWords();
  const say = usePhrases();
  const player = usePlayer();
  const names = useHandNames(player.piano);
  /** Left half-way, it goes on from there. */
  const { step, part, done, setDone, to, back, mark } = useLines(piece.id, player, (left) =>
    Math.min(left ?? (opensInTime(piece.id) ? STEPS.length - 1 : 0), STEPS.length - 1),
  );
  const id = STEPS[step];
  const screen = `${part}/${id}`;
  const page = useTitleFirst(screen);
  const frame = useFresh<HTMLDivElement>(screen);
  const { guided, show } = useShown(piece.id);
  const { count, slip } = useSlips();
  const concert = useConcert(piece.id);
  const onwards = useNext(piece.id, shelf);
  const rhythm = useRhythmFirst(piece.id);
  const soonOr = useSoonOr();
  /** For now its parts put together are the last of it: its rhythm has a lesson still to come. */
  const waits = !!rhythm && step < STEPS.length - 1;
  const [long] = useState(
    () => isToday(piece.id) && momentsOf(pressesOf(wholeOf(piece.lines), HANDS.both)).length > LONG,
  );
  const enough =
    long &&
    part === null &&
    w('Enough for today, if you like.', 'Por hoje chega, se quiseres.', 'Por hoy basta, si quieres.');
  const next = concert?.next ?? onwards;
  useNewcomerSolfege();
  const { name } = piece;
  const only = PART[piece.id];
  const title = (
    <>
      <cite>{typeof name === 'string' ? name : w(...name)}</cite>
      {only && ', ' + w(...only)}
    </>
  );
  /** Said before the hand that has to do it plays. */
  const pedal =
    player.piano &&
    id !== 'right' &&
    piece.lines.some(needsPedal) &&
    w(
      'On a real piano, the pedal holds the bass.',
      'Num piano a sério, o pedal segura o baixo.',
      'En un piano real, el pedal sostiene el bajo.',
    );
  /** Further apart than many hands open: nobody has to hurt themselves over it. */
  const wide =
    isWide(piece.id, player.piano, id === 'right' || id === 'left' ? id : undefined) &&
    w(
      'Too wide? One by one, from the lowest.',
      'Muito aberto? Uma a uma, da mais grave.',
      '¿Muy abierto? Una a una, desde la más grave.',
    );
  /** In another tuning a bass and its tune may lie further apart than a hand reaches. */
  const retune =
    !player.piano && !isStandard(player.opens) ? (
      <>
        {w(
          'Written for standard tuning.',
          'Escrita para a afinação normal.',
          'Escrita para la afinación normal.',
        )}{' '}
        <button
          className="ft-link"
          onClick={() => {
            player.stop();
            useAppStore.getState().setGuitarTuningId('standard');
          }}
        >
          <b>{w('Use it', 'Usá-la', 'Usarla')}</b>
        </button>
      </>
    ) : undefined;
  /** What the small numbers by the notes are; on a neck they could be frets. */
  const fingered =
    (id === 'right' || id === 'left') &&
    pressesOf(wholeOf(piece.lines), HANDS[id]).some((p) => p.finger) &&
    (player.piano
      ? w('Small numbers: which finger.', 'Números pequenos: que dedo.', 'Números pequeños: qué dedo.')
      : w(
          'Small numbers: fingers, not frets.',
          'Números pequenos: dedos, não trastes.',
          'Números pequeños: dedos, no trastes.',
        ));
  const lines = useMemo(() => (part === null ? piece.lines : [piece.lines[part]]), [piece, part]);
  const whole = wholeOf(lines);
  const label = (what: string) => (part === null ? '' : `${say.line}${part + 1} · `) + what;
  const props = {
    player,
    lines,
    whole,
    slow: piece.slow,
    done: () => {
      setDone(true);
      if (part !== null) return;
      if (long) songToday(piece.id);
      if (step < 2) return songAt(piece.id, { step: step + 1, note: 0 });
      songPlayed(piece.id, step === STEPS.length - 1, count.of);
      if (step !== STEPS.length - 1) return;
      songAt(piece.id);
      performed(piece.id);
    },
  };
  const last = step === STEPS.length - 1;
  // Short enough for the foot of the smallest phone.
  const second = player.piano ? w('Left hand', 'Esquerda', 'Izquierda') : names.left;
  const following = [second, names.both, say.time.label][step];
  /** A line in which that hand does nothing is not one to practise with it. */
  const silent = (line: number) => id !== 'time' && !pressesOf(piece.lines[line], HANDS[id]).length;
  const choice = piece.lines.length > 1 && (
    <LinePick lines={piece.lines.length} part={part} pick={(line) => to(step, line)} silent={silent} />
  );
  return (
    <div className="ft-frame ft-lesson" ref={frame} data-lesson="hands" data-step={id}>
      <div className="ft-scroll" ref={page} key={screen}>
        <Slips.Provider value={slip}>
          {id === 'time' ? (
            <HandsInTime
              {...props}
              label={label(say.time.label)}
              guided={guided}
              copy={title}
              missed={
                part === null && piece.lines.length > 1
                  ? (at) => ({
                      id: 'part',
                      label: w('Just this line', 'Só esta linha', 'Solo esta línea'),
                      run: () => to(2, lineAt(piece, at)),
                    })
                  : undefined
              }
              won={
                part === null
                  ? (concert?.won ?? w('You played it!', 'Tocaste-a!', '¡La has tocado!'))
                  : w('That line is yours', 'Essa linha já é tua', 'Esa línea ya es tuya')
              }
              wonCopy={
                part === null
                  ? (concert?.counts ?? title)
                  : w('Now the whole song again.', 'Agora a canção inteira.', 'Ahora la canción entera.')
              }
            />
          ) : (
            <Bookmark.Provider value={mark}>
              <Choice.Provider value={choice}>
                <ReadHands
                  {...props}
                  label={names[id]}
                  hands={HANDS[id]}
                  guided={guided}
                  show={show}
                  copy={retune || pedal || wide || title}
                  name={title}
                  tip={fingered}
                  won={
                    id === 'both'
                      ? player.piano
                        ? w('Two hands at once', 'Duas mãos ao mesmo tempo', 'Dos manos a la vez')
                        : w('Melody and bass at once', 'Melodia e baixo juntos', 'Melodía y bajo a la vez')
                      : id === 'right'
                        ? w('That is the melody', 'Essa é a melodia', 'Esa es la melodía')
                        : w(
                            'That is what goes under it',
                            'É isso que vai por baixo',
                            'Eso es lo que va debajo',
                          )
                  }
                  wonCopy={
                    id === 'both' && part === null && waits
                      ? soonOr(rhythm, () => to(STEPS.length - 1))
                      : (id === 'both' && part === null && concert?.soon) || enough || title
                  }
                />
              </Choice.Provider>
            </Bookmark.Provider>
          )}
        </Slips.Provider>
      </div>
      <Way
        steps={STEPS.length - Number(waits)}
        step={step}
        back={back}
        next={
          waits && id === 'both'
            ? part === null
              ? onwards
              : { label: w('Whole song', 'Canção inteira', 'Canción entera'), go: () => to(step) }
            : !last
              ? { label: following, go: () => to(step + 1, part) }
              : part === null
                ? next
                : {
                    label: w('Whole song', 'Canção inteira', 'Canción entera'),
                    go: () => to(3),
                  }
        }
        ready={done}
      />
      <Voice player={player} />
      <OnPaper title={title} duets={piece.lines} eight={!player.piano} />
    </div>
  );
}
