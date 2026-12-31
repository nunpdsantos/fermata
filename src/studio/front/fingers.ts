/**
 * The fingers that printed scores give the pieces for two hands (release 45, December 2026). Each is
 * `beat:note:finger`: the beat of the whole piece, the note in half steps from the lesson's C, and the finger: 1 to 5
 * on the piano, 0 (an open string) to 4 on the guitar's neck. A score has them only where they are needed, and so has
 * this. Where they come from:
 *
 * - Thirteen pieces: from the same files as their notes (duets.ts says which), copied by a program. Two fingers for
 *   one note, a change or a choice, are left out; and so are the Arabesque's 1, 3, 5 under its chord of beat 12,
 *   which for a left hand, thumb on the high side, are the wrong way round.
 * - The others were read from scans of printings out of copyright (all on archive.org), bar by bar, twice, each time
 *   without the first list; only what both readings agree on is here, and no bar whose notes differ from ours. Petzold
 *   and the Musette: "Bach for Beginners", Charles Vincent, 1911. Tchaikovsky: Adolf Ruthardt, 1904. "Für Elise":
 *   Albert E. Wier, 1918. Clementi: Louis Köhler and Ludwig Klee, 1893. Bach's Prelude: Louis Oesterle, 1898. Mozart's
 *   theme: Sigmund Lebert and Hans von Bülow, 1895. Chopin: Rafael Joseffy, 1915 (but for
 *   one inner note's, on beat 33.5: it has no room). Carcassi's op. 60: Brandus, Paris,
 *   about 1851.
 * - Without any: Mozart's Minuet K. 2 and Satie's Gymnopédie (no such printing found), and Giuliani's op. 50 no. 13
 *   (its editor of 1919 died in 1964: protected here until the end of 2034).
 *
 * Never add one by guess: what a teacher writes is said to be a teacher's. fingers.test.ts holds them to the notes.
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
  'hands-arabesque': '4:9:1 8:14:1 10:21:1 12.5:16:3',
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
  // Read from old printings, twice.
  'hands-minuet':
    '0:14:5 1:7:1 6:16:5 7:12:1 11:7:1 12:12:4 16:12:4 17.5:7:1 18:6:2 19:7:1 24:14:5 25:7:1 30:16:5 ' +
    '31:12:1 35:7:1 36:-3:1 36:12:4 37:14:5 38:-6:3 40:12:4 41:-1:1 42:0:2 43:2:1 44:7:1 44.5:6:2 ' +
    '45:-5:1 45:7:3 47:-17:5',
  'hands-minor':
    '0:-5:2 0:22:4 5:14:2 12:15:3 13:17:4 16:15:3 17:12:1 17.5:10:2 18:12:3 22:2:1 23.5:-3:1 29:14:2 ' +
    '36:17:3 37:19:4 40:17:4 44:12:1 45:2:1 45:5:2 45:10:4',
  'hands-french':
    '0:2:1 0.5:-2:3 0.5:7:3 1:9:1 4:14:3 5.5:0:2 8:14:2 11.5:-5:2 12:10:4 12.5:-6:3 12.5:9:3 ' +
    '14.25:7:2 14.5:-5:2 14.5:7:3 16:2:1 16.5:7:3 17:9:1 20:14:3 27.5:-5:2 28:10:4 28.5:-6:3 ' +
    '30.25:7:2 30.5:-5:2 30.5:7:3',
  'hands-elise':
    '0:16:5 2:9:1 2.75:0:1 3:4:2 3.25:9:4 3.75:-8:1 4:-4:2 4.25:4:1 4.5:8:2 4.75:11:4 6:16:5 6.5:16:5 ' +
    '7.5:14:4 12:16:5 14:9:1 14.75:0:1 15:4:2 15.25:9:4 15.75:-8:1 16:-4:2 16.25:4:1 16.5:8:2 ' +
    '16.75:11:4 18:16:5 18.5:16:5 19.5:14:4',
  'hands-sonatina':
    '0:-12:3 0:12:2 1:16:4 1.5:12:2 2:7:1 7:19:5 9.5:12:1 10:11:3 10.5:12:4 12:14:5 12.5:12:4 14:-5:1 ' +
    '16:12:2 17:16:4 20:16:3 21:19:5 22:12:1 23:-6:2 23:16:4 23.5:12:2 24:-5:1 24:14:3 24.5:11:1 ' +
    '25:-12:4 25:12:4 25.5:9:2 26:-10:1 26:11:3 26.5:7:1 27:9:4 27.5:6:2 28:7:1 29.5:12:1 30:14:2 ' +
    '32:-6:4 32:9:1 33:21:5 34:21:4 35:21:5 36:11:1 37.5:16:1 38:18:2 40:-3:4 41:24:5 42:24:4 43:24:5 ' +
    '44:14:1 44.5:19:2 45:23:3 45.5:26:5 46:24:4 47.5:19:1 48:0:1 48:18:3 48.5:16:2 50:-12:5 ' +
    '51.5:16:2 52:-10:1 52:16:4 54:14:5 56:-17:5 56.5:-13:4',
  'hands-musette':
    '0:21:5 4:-6:3 4:6:3 8:21:5 12:-6:3 12:6:3 16:13:2 18:21:5 18.5:16:2 19:16:3 20:21:5 20.5:16:2 ' +
    '22:14:4 23:11:3 23.5:4:1 24:16:5 24.5:15:4 25:4:1 25.5:14:5 26.5:13:2 27:21:5 27.5:20:4 28:16:5 ' +
    '28.5:15:4 29:4:1 29.5:14:5 30.5:13:2 31:21:5 31.5:20:4 32:16:4 37.5:2:3 40:21:5 44:-6:3 44:6:3 ' +
    '48:21:5 52:-6:3 52:6:3',
  'hands-prelude':
    '0:0:3 0.25:4:1 0.5:7:1 0.75:12:2 1:16:4 2.5:7:1 2.75:12:2 4:0:3 4.25:2:2 4.5:9:1 4.75:14:3 ' +
    '5:17:5 8:-1:4 8.25:2:2 8.5:7:1 8.75:14:3 9:17:5 10.5:7:1 10.75:14:3 11:17:5 12:0:3 12.25:4:1 ' +
    '12.5:7:1 12.75:12:2 13:16:4 16.5:9:1 16.75:16:3 20:0:2 20.25:2:1 20.5:6:1 20.75:9:2 21:14:5 ' +
    '24:-1:3 24.25:2:1 24.5:7:1 24.75:14:3 28:-1:2 28.25:0:1 28.5:4:1 28.75:7:2 29:12:5 32:-3:3 ' +
    '32.25:0:1 34:-3:2 34.25:0:1 36:-10:5 36.25:-3:2 36.5:2:1 36.75:6:2 37:12:5 40:-5:3 40.25:-1:1 ' +
    '40.5:2:1 40.75:7:2 41:11:4',
  'hands-sonata':
    '0:-3:4 0:13:2 1.5:1:2 1.5:4:1 1.5:16:4 2.5:16:3 3:-4:4 3:11:2 4.5:-1:2 4.5:4:1 4.5:14:4 5.5:14:3 ' +
    '6:-6:5 6:9:1 7:9:2 7.5:-4:4 7.5:11:3 8.5:-4:3 8.5:11:2 9:-3:2 9:4:1 9:13:3 10:11:2 10:16:5 ' +
    '10.5:9:2 10.5:13:4 11.5:8:1 11.5:11:3 20.5:14:5 21:-8:1 21:13:5 22:11:5 22.5:1:2 22.5:4:3 ' +
    '22.5:9:5 24:-3:5 24:16:2 26.5:18:2 28.5:18:3 29.5:16:3 30:-3:4 30:1:2 30:16:4 30.5:13:2 ' +
    '31.5:16:4 34.5:9:1 34.5:13:4 35.5:8:2 35.5:11:3 45:13:5 46:11:4 51:-8:5 51:1:2 52:8:2 52:13:5 ' +
    '52.5:-3:3 52.5:1:2',
  'hands-chopin':
    '0:-5:4 0:11:4 3:12:5 4:-6:5 4:-3:3 4:11:3 6:-6:4 6:-3:3 7:12:5 8:-7:5 8:-3:3 8:11:4 10:-7:5 ' +
    '11:-7:5 12:-8:5 12:11:3 14:-8:5 15:-8:5 15:-5:4 15:1:2 15:10:2 16:-8:5 16:9:1 18:-8:5 19:11:4 ' +
    '20:-8:5 20:9:2 22:-9:4 23:11:4 24:-10:5 24:9:3 27:11:4 27.75:9:2 28:-10:5 28:9:3 30:-10:5 ' +
    '31:-10:5 31:8:2 33:-12:5 33:-8:3 33:-3:2 33:9:1 33.5:11:3 34:-12:5 34:-8:2 34:-3:1 ' +
    '34:14:5 35:-12:4 35:-8:2 35:-3:1 35.5:9:3 36:-13:5 36:6:2 38:-12:4 39:9:4 43:9:3 44:7:1 44.5:6:4 ' +
    '45.5:-1:1 46.5:6:3 47:14:5 47.33:12:4 47.67:11:2',
  'thumb-scales': '5:14:4 8.5:19:4 24.5:14:4 30.5:5:4',
  'thumb-carcassi':
    '4:-4:3 4.33:11:4 4.67:14:2 5:18:1 8.33:11:2 8.67:14:1 9:21:4 10:20:3 12.33:13:2 12.67:16:1 ' +
    '13:23:4 14:21:1 16.33:9:1 16.67:13:1 17:20:4 18:18:2 20:-2:1 20.67:13:3 21:18:4 24:-1:1 ' +
    '24.33:6:3 24.67:9:1 25:16:4 27:15:4',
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
