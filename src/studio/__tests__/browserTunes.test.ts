import { expect, it } from 'vitest';
import * as B from '../lesson/building';
import { joined } from '../lesson/pieces';
import * as P from '../lesson/playing';
import * as R from '../lesson/readings';
import { FEELS } from '../lesson/pulse';
import type { Sound, Tune } from '../lesson/staff';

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
  'blues.read': [P.BLUES[0]],
  'blues.solo': [P.BLUES_TUNE],
  'soft.add': one(B.ADDED.map((x) => [x.root + B.SEVENTH[x.kind][3]])),
  'soft.play': [B.SATIE],
  'away.read': [B.HALLS[2]],
  'away.time': [B.HALLS_TUNE],
  'secondary.raise': one(B.POINTING.map((x) => x.want)),
  'secondary.line': [even(B.FALLING.chords)],
  'secondary.song': [even(B.JINGLE.chords)],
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
