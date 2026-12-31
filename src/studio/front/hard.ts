/**
 * How hard a song or a piece is next to the others of its grade (release 43),
 * by what can be counted in it: how many notes, how far the hand jumps or has
 * to open, how close together they come. Pure; hard.test.ts.
 */
import { beginnings, pressesOf, wholeOf, type Hand } from '../lesson/duet';
import { exact } from '../lesson/pulse';
import type { Said, SongId } from './course';
import { DUETS, type Piece } from './duets';
import { SONGS, type Song } from './tunes';

/** An octave to jump, from one note to the next. */
const LEAP = 12;
/** More than most hands open without a thought: from C to the B flat above. */
const REACH = 10;
const LONG = { song: 80, duet: 150 };

interface Weight {
  notes: number;
  /** The longest way from one note to the next, in half steps. */
  leap: number;
  /** The widest a hand opens at once, and each of the two. */
  reach: number;
  hands?: Record<Hand, number>;
  /** How hard it is, to compare with others of its kind. */
  load: number;
}
function ofSong({ lines }: Song): Weight {
  const notes = lines.flatMap((l) => l.notes.filter((n): n is number => n !== null));
  const leap = Math.max(...notes.slice(1).map((n, i) => Math.abs(n - notes[i])));
  const quick = Math.min(...lines.flatMap((l) => l.beats)) <= 0.34 ? 0.5 : 0;
  return { notes: notes.length, leap, reach: 0, load: notes.length / 50 + leap / 7 + quick };
}
function ofPiece({ lines }: Piece): Weight {
  const presses = pressesOf(wholeOf(lines), ['right', 'left']);
  const held = new Map<string, number[]>();
  for (const { hand, at, n } of presses) held.set(hand + at, [...(held.get(hand + at) ?? []), n]);
  const pressed = Math.max(...[...held.values()].map((all) => Math.max(...all) - Math.min(...all)));
  /** What a hand has down at once: also a note still held when the next one comes. */
  const widest = (hand: Hand) => {
    const down = wholeOf(lines)
      .parts.filter((part) => part.hand === hand)
      .flatMap((part) => {
        const at = beginnings(part);
        return part.events.flatMap((e, i) =>
          e.notes.map(({ n }) => ({ n, from: at[i], to: at[i] + e.beats })),
        );
      });
    return Math.max(
      0,
      ...down.map(({ n, from }) =>
        Math.max(...down.filter((d) => d.from <= from && d.to > from + 0.01).map((d) => Math.abs(d.n - n))),
      ),
    );
  };
  const hands = { right: widest('right'), left: widest('left') };
  const reach = Math.max(hands.right, hands.left);
  const often = presses.length / exact(Math.max(...presses.map((p) => p.at)) + 1);
  return {
    notes: presses.length,
    leap: 0,
    reach,
    hands,
    load: presses.length / 70 + pressed / 6 + often / 2,
  };
}
const weights = new Map<SongId, Weight>();
export function weightOf(id: SongId): Weight {
  const song = SONGS.find((s) => s.id === id);
  const its = weights.get(id) ?? (song ? ofSong(song) : ofPiece(DUETS.find((d) => d.id === id)!));
  weights.set(id, its);
  return its;
}
/** Whether a hand has to open wide in it: either of them, or one. */
export function isWide(id: SongId, piano: boolean, hand?: Hand) {
  const { reach, hands } = weightOf(id);
  return piano && (hand && hands ? hands[hand] : reach) >= REACH;
}

/** What there is to know before it is chosen, if there is anything. */
export function warningOf(id: SongId, piano: boolean): Said | undefined {
  const { notes, leap } = weightOf(id);
  if (isWide(id, piano)) return ['Wide stretch', 'Mão bem aberta', 'Mano muy abierta'];
  if (leap >= LEAP) return ['Wide leaps', 'Saltos grandes', 'Saltos grandes'];
  if (notes >= (id.includes('-') ? LONG.duet : LONG.song)) return ['Long', 'Longa', 'Larga'];
  return undefined;
}

/**
 * What to play next, of what there is: the easiest first, and now a tune, now a
 * piece for both hands, whichever fewer have been played of.
 */
export function inTurn(open: readonly SongId[], known: readonly SongId[]): SongId[] {
  const isPiece = (id: SongId) => id.includes('-');
  const easier = (a: SongId, b: SongId) => weightOf(a).load - weightOf(b).load;
  const pieces = open.filter(isPiece).sort(easier);
  const tunes = open.filter((id) => !isPiece(id)).sort(easier);
  let ahead = known.filter((id) => !isPiece(id)).length - known.filter(isPiece).length;
  const line: SongId[] = [];
  while (pieces.length || tunes.length) {
    const piece = pieces.length > 0 && (ahead > 0 || !tunes.length);
    line.push((piece ? pieces : tunes).shift()!);
    ahead += piece ? -1 : 1;
  }
  return line;
}
