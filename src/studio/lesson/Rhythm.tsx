import { CLEF_ROOM, layOut, S } from './layOut';
import { NoteShape, Ties } from './NoteShape';
import { THIRD, type Sound, type Tune } from './staff';

/** A rhythm by itself, without a staff: what an answer looks like. */
export function Rhythm({ tune }: { tune: Tune<Sound> }) {
  // Of a tune, too, only its rhythm: every note as high.
  const notes = tune.notes.map((n, i) => ({
    n: n === null ? null : 4,
    beats: tune.beats[i],
    ...(tune.ties?.includes(i) && { tie: true }),
  }));
  const { placed, width, y } = layOut(notes, 'plain', 'sign', { bar: Infinity, unit: tune.unit });
  // A rest by itself has no stem over it: it can be larger.
  const rest = tune.notes.every((n) => n === null);
  const over = tune.beats.includes(THIRD) ? 5.1 : 3.8;
  const [left, top, foot] = [
    CLEF_ROOM * S,
    y(rest ? 3.7 : over),
    y(rest ? 0.3 : tune.ties?.length ? -1.1 : -0.8),
  ];
  return (
    <svg
      className="ft-rhythm-sign"
      viewBox={`${left} ${top} ${(width - CLEF_ROOM - 1) * S} ${foot - top}`}
      aria-hidden="true"
    >
      {placed.map((note, i) => (
        <NoteShape key={i} note={note} y={y} bare />
      ))}
      <Ties placed={placed} y={y} />
    </svg>
  );
}
