import { CLEF_ROOM, layOut, S } from './layOut';
import { NoteShape } from './NoteShape';
import type { Sound, Tune } from './staff';

/** A rhythm by itself, without a staff: what an answer looks like. */
export function Rhythm({ tune }: { tune: Tune<Sound> }) {
  const notes = tune.notes.map((n, i) => ({ n: n && 4, beats: tune.beats[i] }));
  const { placed, width, y } = layOut(notes, 'plain', 'sign', { bar: Infinity });
  // A rest by itself has no stem over it: it can be larger.
  const rest = tune.notes.every((n) => n === null);
  const [left, top, foot] = [CLEF_ROOM * S, y(rest ? 3.7 : 3.8), y(rest ? 0.3 : -0.8)];
  return (
    <svg
      className="ft-rhythm-sign"
      viewBox={`${left} ${top} ${(width - CLEF_ROOM - 1) * S} ${foot - top}`}
      aria-hidden="true"
    >
      {placed.map((note, i) => (
        <NoteShape key={i} note={note} next={placed[i + 1]} y={y} bare />
      ))}
    </svg>
  );
}
