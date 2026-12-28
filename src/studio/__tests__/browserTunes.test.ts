import { expect, it } from 'vitest';
import { DUETS, WHOLE } from '../front/duets';
import { BIRTHDAY_CHORDS, SLEIGH, WALKING, type OwnSong } from '../lesson/accompany';
import * as B from '../lesson/building';
import { linesOf, momentsOf, played, pressesOf, wholeOf, type Duet } from '../lesson/duet';
import { joined } from '../lesson/pieces';
import * as P from '../lesson/playing';
import * as R from '../lesson/readings';
import { FEELS, starts } from '../lesson/pulse';
import type { Sound, Tune } from '../lesson/staff';
import * as T from '../lesson/together';

/**
 * What the browser tests of "Read and count", "Ways to play" and "New colours"
 * play: those files cannot load the lessons, which bring the app's languages
 * with them. After a change to a tune, `npx vitest run browserTunes -u` writes
 * it again.
 */
type Line = Pick<Tune<Sound>, 'notes' | 'beats' | 'ties' | 'unit'>;
/** A tied note only goes on: nobody presses it. */
const tune = ({ notes, beats, ties = [], unit = 1 }: Line) => ({
  notes: notes.map((n, i) => (ties.includes(i) ? null : n)),
  beats,
  // Quicker, or slower, where the beat is not a quarter note.
  ...(FEELS[unit].pace !== 1 && { pace: FEELS[unit].pace }),
});
const even = (notes: readonly number[]): Line => ({ notes, beats: notes.map(() => 1) });
const bonnie = (lines: number) => ({
  ...joined(R.BONNIE.slice(0, lines)),
  ties: R.tiesOf(R.BONNIE.slice(0, lines)),
});
const one = (notes: readonly (readonly number[])[]) => notes.map((n) => even(n));
/** The chords of a song under one hand: the piano's are read an octave lower than the other screens of the lesson. */
const lower = (t: Line): Line => ({ ...t, notes: t.notes.map((n) => n! - 12) });
const ownOf = (
  lesson: string,
  once: string,
  whole: string,
  song: OwnSong,
): Record<string, readonly Line[]> => ({
  [`${lesson}.${once}`]: [lower(song.once.piano.tune)],
  [`${lesson}.${once}, guitar`]: [song.once.guitar.tune],
  [`${lesson}.${whole}`]: [lower(song.whole.piano.tune)],
  [`${lesson}.${whole}, guitar`]: [song.whole.guitar.tune],
});
const TUNES: Record<string, readonly Line[]> = {
  'grand.meet': [even(R.POSTS)],
  'grand.play': [even(R.ACROSS)],
  'grand.tune': [joined(R.ANSWERED)],
  'clefs.meet': [even(R.ALTO_MEET)],
  'clefs.play': [even(R.ALTO_LINE)],
  'clefs.tune': [R.VIOLA],
  'clefs.time': [R.TENOR_STAR],
  'sixth.turn': one(R.UPSIDE.map((x) => [x.low + 12])),
  'sixth.play': [bonnie(2)],
  'sixth.time': [bonnie(4)],
  'gallop.tap': R.QUICK_TAPS,
  'gallop.play': [joined(R.SUSANNA)],
  'trio.tap': R.THREE_TAPS,
  'trio.play': [joined(R.MOONLIGHT)],
  'off.tap': R.OFF_TAPS,
  'off.play': [R.RAGTIME_TUNE],
  'touch.play': [joined(P.TIPTOE)],
  'touch.time': [P.SOFTER],
  'shift.one': [P.JOY_C],
  'shift.two': [P.JOY_D],
  'shift.three': [P.JOY_E_FLAT],
  'shift.time': [P.JOY_A],
  'broken.left': [joined(P.LEFT)],
  'broken.right': [P.RIGHT],
  'round.tune': [joined(P.ROUND)],
  'round.second': [P.SECOND],
  'penta.climb': [even(P.PENTA.slice(1))],
  'penta.play': [joined(P.GRACE.slice(0, 2))],
  'penta.time': [P.GRACE_TUNE],
  'blues.climb': [even(P.BLUES_SCALE.slice(1))],
  'blues.bars': [even(P.TWELVE.chords)],
  ...ownOf('blues', 'walk', 'time', WALKING),
  'blues.read': [P.BLUES[0]],
  'blues.solo': [P.BLUES_TUNE],
  'soft.add': one(B.ADDED.map((x) => [x.root + B.SEVENTH[x.kind][3]])),
  'soft.play': [B.SATIE],
  'away.read': [B.HALLS[2]],
  'away.time': [B.HALLS_TUNE],
  'secondary.raise': one(B.POINTING.map((x) => x.want)),
  'secondary.raise, guitar': one(B.pointing(false).map((x) => x.want)),
  'secondary.line': [even(B.FALLING.chords)],
  ...ownOf('secondary', 'hand', 'song', SLEIGH),
  ...ownOf('dominant', 'hand', 'party', BIRTHDAY_CHORDS),
  'odd.tap': B.ODD_TAPS,
  'odd.play': [B.LIMPING_TUNE],
  'odd.time': [B.LIMPING_TUNE, B.PROMENADE],
  'colours.read': [B.FLOATING_TUNE],
  'colours.time': [B.BURNING],
  'form.read': [B.JOY_SHAPE[2]],
  'form.time': [B.SUSANNA_WHOLE],
};
it('the browser tests play what the lessons ask for', async () => {
  const lines = Object.entries(TUNES).map(
    ([at, tunes]) => `  ${JSON.stringify(at)}: ${JSON.stringify(tunes.map(tune))}`,
  );
  await expect(`{\n${lines.join(',\n')}\n}\n`).toMatchFileSnapshot('../../../e2e/helpers/studioTunes.json');
});

/** What two hands press, on the piano and on the guitar: at which beat, and which keys. */
const LOWEST = { piano: 60, guitar: 48 } as const;
type Way = keyof typeof LOWEST;
const keys = (way: Way, duet: Duet, hands?: Parameters<typeof pressesOf>[1]) =>
  momentsOf(pressesOf(duet, hands)).map(({ at, notes }) => [at, ...notes.map((n) => n + LOWEST[way])]);
/** One hand alone, read from C at 48. */
const alone = (notes: readonly (number | null)[], beats: readonly number[] = notes.map(() => 1)) =>
  starts(beats).flatMap((at, i) => (notes[i] === null ? [] : [[at, notes[i]! + 48]]));
const songOf = (id: string) => DUETS.find((d) => d.id === id)!;
const duetsOf = (way: Way) => {
  const { piece, half } = WHOLE[way];
  const first = songOf(way === 'piano' ? 'hands-cuckoo' : 'thumb-waltz');
  const mary = songOf(way === 'piano' ? 'hands-mary' : 'thumb-mary');
  const all = wholeOf(first.lines);
  return {
    'bass.meet': alone(T.LOW[way].meet),
    'bass.play': alone(T.LOW[way].line),
    'bass.time': alone(T.LOW[way].tune.notes, T.LOW[way].tune.beats),
    'turns.play': keys(way, T.BUNS[way]),
    'turns.time': keys(way, T.JOY_TURNS[way]),
    'both.same': keys(way, T.SAME[way]),
    'both.under': keys(way, T.UNDER[way]),
    'both.time': keys(way, T.JOY[way]),
    'walk.half': keys(way, T.HALVES[way]),
    'walk.long': keys(way, T.ANSWERS[way]),
    'waltz.left': keys(way, T.WALTZ[way], ['left']),
    'waltz.time': keys(way, T.WALTZ[way]),
    'piece.right': keys(way, all, ['right']),
    'piece.left': keys(way, all, ['left']),
    'piece.time': keys(way, all),
    'whole.one': keys(way, wholeOf(piece.lines.slice(0, half))),
    'whole.two': keys(way, wholeOf(piece.lines.slice(half))),
    'whole.whole': keys(way, wholeOf(piece.lines)),
    'song.right': keys(way, wholeOf(mary.lines), ['right']),
    'song.left': keys(way, wholeOf(mary.lines), ['left']),
    'song.time': keys(way, wholeOf(mary.lines)),
    'song.last': keys(way, mary.lines.at(-1)!),
    ...(way === 'piano' && {
      'broken.time': keys(
        way,
        linesOf([{ right: played(P.RIGHT), left: played(joined(P.LEFT)) }], 'piano')[0],
      ),
    }),
  };
};
/** How many times slower than a quarter note of the course each piece goes, what is felt as its beat with it. */
const paceOf = ({ slow = 1, lines }: (typeof DUETS)[number]) =>
  +(slow * FEELS[lines[0].unit ?? 1].pace).toFixed(3);
const slowOf = (way: Way) => ({
  piece: paceOf(songOf(way === 'piano' ? 'hands-cuckoo' : 'thumb-waltz')),
  whole: paceOf(WHOLE[way].piece),
  song: paceOf(songOf(way === 'piano' ? 'hands-mary' : 'thumb-mary')),
});
it('the browser tests press what two hands press', async () => {
  const of = (way: Way) =>
    Object.entries(duetsOf(way)).map(
      ([at, moments]) => `    ${JSON.stringify(at)}: ${JSON.stringify(moments)}`,
    );
  await expect(
    `{\n  "piano": {\n${of('piano').join(',\n')}\n  },\n  "guitar": {\n${of('guitar').join(',\n')}\n  },\n  "slow": ${JSON.stringify({ piano: slowOf('piano'), guitar: slowOf('guitar') })}\n}\n`,
  ).toMatchFileSnapshot('../../../e2e/helpers/studioDuets.json');
});
