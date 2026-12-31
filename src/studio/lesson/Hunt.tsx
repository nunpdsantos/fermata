import { useEffect, useRef, useState } from 'react';
import { tone } from '../music';
import { useWords } from '../words';
import { Actions, Instrument, Page, type StepProps } from './parts';
import type { Span } from './highLow';
import { Score } from './Score';
import { later } from './chords';
import { sung, together } from './pulse';
import { Shape } from './Shape';
import { flatsIn, write } from './spelling';
import type { Tune } from './staff';
import { useStay } from './stay';
import { ARROW, useHunt } from './useHunt';
import { useIntervals } from './useIntervals';
import { useEight, useOctave } from './useOctave';

const PACE = 0.52;
/** Two voices at once go by more slowly. */
const VOICES = 0.72;

export interface HuntProps extends StepProps {
  label: string;
  notes: readonly number[];
  beats?: readonly number[];
  /** What to do first, and once it was heard; what to say when all are found, and under that. */
  first?: string;
  ask?: string;
  won: string;
  after?: string;
  /** After the last note: something else to do here. */
  more?: () => void;
  /** Heard at the end instead of what was found. */
  whole?: { notes: readonly number[]; beats: readonly number[] };
  /** Already known: nothing to listen to first. */
  known?: boolean;
  /** It was asked for with the button that led here: it sounds at once. */
  asked?: boolean;
  /** What of the instrument is needed, from the lesson's C. */
  span?: Span;
  /** Which of several rounds this is, told instead of how many notes are found. */
  tally?: string;
  /** What is found is written down, in this key, and a second miss tells how far the jump is. */
  staff?: {
    flats?: readonly number[];
    signature?: number;
    /** With their lengths, as they are heard. */ timed?: boolean;
    /** Beats in a bar, once they are to be seen. */ bar?: number;
  };
  /** Another voice, heard at the same time: it is on the staff from the start. */
  other?: Tune['other'];
  /** That voice is only heard: it is still to be written down. */
  unseen?: boolean;
}
/** Notes to hear and then find on the instrument, the first of them marked. Found with more marks than that, they can be tried again. */
export function Hunt(props: HuntProps) {
  const [turn, setTurn] = useState(0);
  return (
    <Once
      key={turn}
      {...props}
      asked={turn ? !props.known : props.asked}
      again={() => {
        props.player.stop();
        setTurn(turn + 1);
      }}
    />
  );
}
function Once({ again, ...props }: HuntProps & { again: () => void }) {
  const { player, label, beats, first, ask, won, after, more, whole, known, span } = props;
  const { staff, tally, other, unseen, done } = props;
  const { w } = useWords();
  const octave = useOctave(player, span);
  const eight = useEight(player);
  const { from } = useIntervals(player);
  const flats = staff && flatsIn(staff);
  const notes = props.notes.map(octave.at);
  const { found, finished, shown, misses, helped, last, go, tap } = useHunt(notes, player, done);
  // Gone on with after a reload, it has been heard.
  const [listened, listen] = useState(!!props.asked || found > 0);
  const { now } = player;
  const at = now.id === 'tune' ? now.at : null;
  const song = finished && whole ? whole : { notes: props.notes, beats };
  const playing = at === null ? null : octave.at(song.notes[at]);
  const start = known || listened;
  const many = notes.length + w(' notes', ' notas', ' notas');
  /** After a second miss: how far the note asked for lies from the last one found. */
  const jump = [props.notes[found - 1], props.notes[found]] as const;
  const hint =
    staff && go && found && misses > 1
      ? jump[0] === jump[1]
        ? w('The same note again', 'A mesma nota outra vez', 'La misma nota otra vez')
        : from(jump, flats)
      : undefined;
  const sound = () => {
    if (other && song.beats)
      return player.phrase(
        'tune',
        together(
          sung({ notes: song.notes, beats: song.beats }, octave.low, VOICES),
          // Only the voice that is asked for tells where it is.
          later(sung(other, octave.low, VOICES, 0.5), 0),
        ),
      );
    player.line(
      'tune',
      song.notes.map((n) => tone(octave.at(n))),
      {
        gap: PACE,
        ring: song.beats ? 1.4 : 0.5,
        beats: song.beats,
      },
    );
  };
  const play = () => {
    listen(true);
    sound();
  };
  const begun = useRef(!props.asked || found > 0);
  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    sound();
  });
  return (
    <Page
      label={`${label} · ${tally ?? `${found} / ${notes.length}`}`}
      verdict={finished ? 'right' : go ? 'wrong' : undefined}
      sign={hint ? undefined : go && ARROW[go]}
      title={
        finished
          ? helped
            ? w('Found, with some help', 'Encontradas, com ajuda', 'Encontradas, con ayuda')
            : won
          : go
            ? (hint ??
              (go === 'higher'
                ? w('Go higher', 'Mais agudo', 'Más agudo')
                : w('Go lower', 'Mais grave', 'Más grave')))
            : now.id === 'tune'
              ? w('Listen', 'Ouve', 'Escucha')
              : !start
                ? (first ?? w('Listen to these ', 'Ouve estas ', 'Escucha estas ') + many)
                : found
                  ? w('And the next one', 'E a seguinte', 'Y la siguiente')
                  : (ask ?? w('Now play those ', 'Agora toca essas ', 'Ahora toca esas ') + many)
      }
      copy={
        finished
          ? helped
            ? (after ?? w('Once more, only by ear?', 'Outra vez, só de ouvido?', '¿Otra vez, solo de oído?'))
            : after
          : go
            ? shown && found
              ? w('Or tap the marked note.', 'Ou carrega na nota marcada.', 'O pulsa la nota marcada.')
              : null
            : start &&
              !found &&
              now.id !== 'tune' &&
              w('Start on the marked note.', 'Começa na nota marcada.', 'Empieza en la nota marcada.')
      }
      call={start && !finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          flats={flats}
          grip={octave.show([...notes.slice(0, found), ...(shown ? [notes[found]] : [])], flats)}
          target={shown ? notes[found] : undefined}
          // Where the notes still to be found are would give them away.
          lit={playing !== null && (finished || at! < Math.max(1, found)) ? [playing] : []}
          mark={
            last && now.id !== 'tune' ? { n: last.n, sign: go ? ARROW[go] : '✓', wrong: !!go } : undefined
          }
          // Before it has been heard there is nothing to find by ear: a key only sounds.
          onTap={start ? tap : undefined}
        />
      }
    >
      {staff ? (
        <Score
          notes={write({ notes: props.notes, ...staff, beats: staff.timed ? beats : undefined }).map(
            (x, i) => (i < found ? x : { ...x, hidden: true }),
          )}
          look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
          follow={at ?? (finished ? undefined : found)}
          eight={eight}
          signature={staff.signature}
          bar={staff.bar}
          meter={!!staff.bar}
          other={other && !unseen ? { notes: write({ ...staff, ...other }), low: other.low } : undefined}
        />
      ) : (
        <Shape
          notes={notes}
          slots={notes.length}
          have={found}
          at={finished && whole ? null : at}
          next={finished ? undefined : go ? ARROW[go] : '?'}
        />
      )}
      <Actions
        player={player}
        call={!start || (finished && !!more)}
        items={[
          ...(finished && more
            ? [{ id: 'more', label: w('The next one', 'A seguinte', 'La siguiente'), run: more }]
            : []),
          {
            id: 'tune',
            label:
              finished && whole
                ? w('Hear it all', 'Ouvir tudo', 'Oírlo todo')
                : listened
                  ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
                  : w('Listen', 'Ouvir', 'Escuchar'),
            run: play,
          },
          ...(finished && helped
            ? [{ id: 'again', label: w('By ear', 'De ouvido', 'De oído'), run: again }]
            : []),
        ]}
      />
    </Page>
  );
}

interface EchoesProps extends StepProps {
  label: string;
  rounds: readonly (readonly number[])[];
  /** How long each note of them lasts. */
  lengths?: readonly (readonly number[])[];
  /** How each of them is written, where that is not the same for all. */
  staves?: readonly HuntProps['staff'][];
  /** Another voice with each. */
  others?: readonly HuntProps['other'][];
  /** The rounds in which that voice is not on the staff yet. */
  unseen?: readonly number[];
  first?: string;
  /** What to do once it was heard; one for each round, when they are not alike. */
  ask?: string | readonly string[];
  /** After the last of them. */
  won: string;
  /** What there is to say about each. */
  after?: (round: number) => string;
  span?: HuntProps['span'];
  staff?: HuntProps['staff'];
}
/** A few notes at a time to hear and play back, one round after another. */
export function Echoes({ rounds, lengths, staves, others, unseen, ask, won, after, ...props }: EchoesProps) {
  const { w } = useWords();
  const [round, setRound] = useStay('rounds ' + JSON.stringify(rounds), 0, rounds.length);
  // Opened again half-way, it waits to be asked before it sounds.
  const [first] = useState(round);
  const last = round === rounds.length - 1;
  return (
    <Hunt
      key={round}
      {...props}
      asked={round > first}
      done={() => last && props.done()}
      notes={rounds[round]}
      beats={lengths?.[round]}
      {...(staves && { staff: { ...props.staff, ...staves[round] } })}
      other={others?.[round]}
      unseen={unseen?.includes(round)}
      ask={typeof ask === 'object' ? ask[round] : ask}
      tally={`${round + 1} / ${rounds.length}`}
      won={last ? won : w('Yes!', 'Sim!', '¡Sí!')}
      after={after?.(round)}
      more={
        last
          ? undefined
          : () => {
              props.player.stop();
              setRound(round + 1);
            }
      }
    />
  );
}
