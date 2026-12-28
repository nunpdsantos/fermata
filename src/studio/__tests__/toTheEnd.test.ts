import { describe, expect, it } from 'vitest';
import { DUETS } from '../front/duets';
import { SONGS, whole } from '../front/tunes';
import { judgeDuet, lengthOf as longOf, pressesOf, wholeOf, type Hand } from '../lesson/duet';
import { barAt, starts } from '../lesson/pulse';
import { judgeTune } from '../lesson/staff';

const [FROM, GAP] = [2, 0.6];

/** A piece whose ending is never played is not played: said of every one of them, on either instrument. */
describe('to the end', () => {
  it.each(DUETS.map((d) => [d.id, d] as const))('%s asks for its last bar, and passes with it', (_, d) => {
    const duet = wholeOf(d.lines);
    const all = pressesOf(duet);
    const last = barAt(all.at(-1)!.at, duet).from;
    const read = (until: number, hands: readonly Hand[] = ['right', 'left']) => {
      const presses = pressesOf(duet, hands);
      return judgeDuet(
        presses.filter((p) => p.at < until).map((p) => ({ n: p.n, t: FROM + p.at * GAP })),
        presses,
        FROM,
        GAP,
        duet,
      );
    };
    expect(read(Infinity).good).toBe(true);
    expect(read(last).good).toBe(false);
    expect(longOf(duet.parts[0].events)).toBeGreaterThan(last);
    for (const hand of ['right', 'left'] as const) expect(read(Infinity, [hand]).good).toBe(true);
  });
  it.each(SONGS.map((s) => [s.id, s] as const))('%s too, the melody alone', (_, song) => {
    const tune = whole(song);
    const at = starts(tune.beats);
    const notes = tune.notes.flatMap((n, i) =>
      n === null || tune.ties?.includes(i) ? [] : [{ n, t: FROM + at[i] * GAP, beat: at[i] }],
    );
    const last = barAt(notes.at(-1)!.beat, tune).from;
    expect(judgeTune(notes, tune, FROM, GAP).good).toBe(true);
    const cut = judgeTune(
      notes.filter((x) => x.beat < last),
      tune,
      FROM,
      GAP,
    );
    expect(cut.good).toBe(false);
  });
});
