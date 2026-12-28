/**
 * The fingers that the printed scores of the pieces for two hands give (release 45, December 2026), copied by a
 * program from the same files as their notes (duets.ts says which). Each is `beat:note:finger`: the beat of the
 * whole piece, the note in half steps from the lesson's C, and the finger: 1 to 5 on the piano, 0 (an open string)
 * to 4 on the guitar's neck. A score has them only where they are needed, and so has this. Two in a row over the
 * same note, a change of finger or a choice, are left out. Never add one by guess: the other scores have none, and
 * what a teacher writes is said to be a teacher's. fingers.test.ts holds them to the notes.
 */
import type { Duet } from '../lesson/duet';
import { exact, starts } from '../lesson/pulse';
import { lengthOf } from '../lesson/duet';
import type { DuetId } from './course';

export const PRINTED_FINGERS: Partial<Record<DuetId, string>> = {
  'hands-candeur':
    '0:19:5 0.5:16:3 4:24:5 8:19:5 10:11:2 10.5:12:1 11:16:3 14:11:2 14.5:12:1 20:17:4 24:11:3 ' + '25:12:4',
  'hands-innocence':
    '0:21:4 1:17:4 2:14:4 3:12:3 6:19:5 7.75:17:1 9:-7:5 9:-3:3 9:0:1 12:-7:5 12:-3:3 12:2:1 12:21:5 ' +
    '13:17:3 13.75:13:2 14:14:1 15:-5:5 15:0:2 15:4:1 15:19:4 16:16:4 17:12:4 21:0:2 21:4:1 21.5:0:1',
  'hands-arabesque': '4:9:1 8:14:1 10:21:1 12:-5:1 12:0:3 12:4:5 12.5:16:3',
  'thumb-waltz': '4.5:14:4',
  'thumb-allegretto': '8:-1:2 8.5:17:1 9:14:4 24:-1:2 24.5:17:1 25:14:4 28:5:3 28.5:14:4',
  'thumb-andante': '4:19:4 8:5:3 8:9:2 9:17:1 10:14:4 13:14:4 15:5:3 20:19:4 24:5:3 24:9:2 25:14:4',
  'thumb-prelude':
    '0:0:3 1:12:1 2:4:2 4.5:9:2 6:0:3 9:14:4 9.5:17:1 10:5:3 12:-5:3 14:-1:2 15:14:4 16:0:3 17:12:1 ' +
    '19:13:3 20.5:9:2 21:14:4 21.5:17:1 22:5:3 24:-5:3 25:12:1 27.5:17:1',
  'thumb-valse':
    '1.5:-1:2 3:0:3 4.5:-1:2 5:14:4 7.5:-1:2 8:14:4 12.5:18:3 13:12:1 14:19:4 18.5:18:3 19:12:1 ' + '20:19:4',
  'thumb-tempo':
    '0:9:1 0.75:14:3 1:18:2 2.5:13:2 3.5:9:1 3.75:13:2 4:19:4 5.5:14:3 6:9:3 8.5:19:4 16:19:4 22:19:4 ' +
    '28:19:4 32.5:19:4',
  'thumb-minor':
    '0.25:9:3 0.5:12:1 2:5:4 4.25:9:3 6:4:2 6.25:8:1 8.25:9:2 10:-5:3 11:17:1 12:0:4 12.5:12:1 ' +
    '14:-1:2 14.25:8:1 14.5:14:4 16.25:9:3 16.5:12:1 17:5:4 19:4:2 19.25:8:1 22.25:8:1 26.5:14:4 ' +
    '28.25:4:2 28.5:9:3 29:12:1',
  'thumb-dark':
    '0.33:6:3 0.67:11:4 1:14:2 6.33:7:3 6.67:11:2 7:16:4 8:19:1 12.33:6:3 12.67:10:2 18.33:6:3 ' +
    '18.67:11:4 19:14:2 24.33:7:3 24.67:11:2 30.33:4:2 31:12:1 32:19:4 36.33:6:3 36.67:11:4 37:14:2 ' +
    '39.33:6:3 39.67:10:2 42.33:6:3 42.67:11:4 43:14:2',
  'thumb-landler':
    '0.5:4:2 1:8:1 3.5:3:1 4:9:2 4.25:18:3 6.5:4:2 6.75:8:1 7.5:20:1 7.75:23:4 8:23:4 8.5:13:2 9:21:1 ' +
    '9.5:-1:2 10:9:3 10:18:4 11:4:2 11:8:1',
  'thumb-study14':
    '0:9:2 0.75:11:0 1:12:1 1.75:14:4 2:16:0 4:4:1 4:11:0 5:16:0 10.75:12:1 11.67:9:3 12:4:2 12:8:1 ' +
    '20:19:4 21.5:17:1 22:12:1 22:16:0 23:4:2 24:5:3 24:9:2 25:14:4 26.75:12:1 27:14:4 28:0:3 28:12:1 ' +
    '29:4:2',
};
/** The five white keys from C, in half steps: with a hand resting on them each finger has its own. */
const REST = [0, 2, 4, 5, 7];
/**
 * A hand that never leaves C to G on the piano has a finger for each key, and nothing to choose: 1 on the right
 * hand's C, 5 on the left's. It is said where the hand begins a line, as in a method; the other keys keep their names.
 * A hand that goes any further has a choice to make, and that is for a teacher.
 */
export function atRest(lines: readonly Duet[]): Duet[] {
  const placeOf = (n: number) => REST.indexOf(((n % 12) + 12) % 12);
  const resting = (['right', 'left'] as const).filter((hand) => {
    const notes = lines.flatMap((l) =>
      l.parts.filter((p) => p.hand === hand).flatMap((p) => p.events.flatMap((e) => e.notes)),
    );
    return (
      new Set(notes.map((x) => Math.floor(x.n / 12))).size === 1 && notes.every((x) => placeOf(x.n) >= 0)
    );
  });
  return lines.map((line) => ({
    ...line,
    parts: line.parts.map((part) => {
      if (!resting.includes(part.hand)) return part;
      const first = part.events.findIndex((e) => e.notes.length);
      return {
        ...part,
        events: part.events.map((e, i) =>
          i !== first
            ? e
            : {
                ...e,
                notes: e.notes.map((x) => ({
                  ...x,
                  finger: String(part.hand === 'right' ? placeOf(x.n) + 1 : 5 - placeOf(x.n)),
                })),
              },
        ),
      };
    }),
  }));
}
/** `[beat, note, finger]`, as they are written above. */
export const fingersOf = (id: DuetId) =>
  (PRINTED_FINGERS[id]?.split(' ') ?? []).map((mark) => {
    const [beat, n, finger] = mark.split(':');
    return { beat: Number(beat), n: Number(n), finger };
  });
/** Two decimals are written, and a third of a beat has more. */
const NEAR = 0.01;
/** The lines of a piece, each note with the finger the print gives it. */
export function withFingers(id: DuetId, lines: Duet[]): Duet[] {
  const marks = fingersOf(id);
  if (!marks.length) return lines;
  let from = 0;
  return lines.map((line) => {
    const begin = from;
    from = exact(from + lengthOf(line.parts[0].events));
    return {
      ...line,
      parts: line.parts.map((part) => {
        const at = starts(part.events.map((e) => e.beats));
        return {
          ...part,
          events: part.events.map((e, i) => ({
            ...e,
            notes: e.notes.map((x) => {
              const mark = marks.find((m) => m.n === x.n && Math.abs(m.beat - begin - at[i]) < NEAR);
              return mark && !x.held ? { ...x, finger: mark.finger } : x;
            }),
          })),
        };
      }),
    };
  });
}
