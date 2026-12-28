import { writeDuet, type Duet, type Event, type Hand } from './duet';
import { starts } from './pulse';
import { columnsOf, layOut, middle, S, type Placed, type Size } from './layOut';

/**
 * Finger numbers, in staff spaces: how far the first stands from its note, from the end of its stem, and the next
 * from it, what they need beyond, and how far before a note one stands beside it. Never under 12 pixels (lesson.css), they are large beside two small staves.
 */
const FROM = {
  one: { head: 1.55, stem: 1.05, next: 1.6, past: 0.85, beside: 1.5 },
  two: { head: 1.75, stem: 1.3, next: 2.1, past: 1.15, beside: 1.7 },
};
/** A rest reaches this far from the middle of its staff, and a number stands clear of it. */
const REST = 2.9;
/** A finger this near the 3 of a triplet stands past it. */
const THREE = { near: 1.4, past: 2.4 };
interface OneStrike {
  part: number;
  event: number;
  placed: Placed;
  notes: Event['notes'];
}
/**
 * The fingers of all that one hand strikes on a beat, whatever its voices: over the right hand's notes and under the
 * left's, the outermost note's furthest out, as in print. Where only an inner note has one, beside it.
 */
function fingersAt(
  hand: Hand,
  struck: readonly OneStrike[],
  threes: readonly (readonly [x: number, at: number])[],
  rests: readonly number[],
  room: (typeof FROM)['one'],
) {
  const way = hand === 'right' ? 1 : -1;
  const notes = struck
    .flatMap(({ notes, part, event, placed }) =>
      notes.flatMap(({ n, finger, held }, i) =>
        held ? [] : [{ n, finger, part, event, head: placed.heads[i] }],
      ),
    )
    .sort((a, b) => (b.n - a.n) * way);
  const said = notes.filter((x) => x.finger);
  const x = middle(struck[0].placed);
  if (!notes.slice(0, said.length).every((x) => x.finger))
    return said.map(({ finger, part, event, head }) => ({
      finger: finger!,
      part,
      event,
      x: x - (room.beside + (head.sign ? 1 + head.back : 0)) * S,
      at: head.at,
    }));
  // From the notes out: the last of them is the nearest to the edge of the page.
  said.reverse();
  const over = way > 0;
  const clear = struck.flatMap(({ placed, notes }) => [
    ...rests.map((at) => at * way + REST),
    ...placed.heads.map((h) => h.at * way + room.head),
    ...(placed.up === over && placed.beats! < 4 && notes.length ? [placed.tip * way + room.stem] : []),
    ...(placed.up === over
      ? threes.filter(([at]) => Math.abs(at - x) < THREE.near * S).map(([, at]) => at * way + THREE.past)
      : []),
  ]);
  return said.map(({ finger, part, event }, i) => ({
    finger: finger!,
    part,
    event,
    x,
    at: way * (Math.max(...clear) + i * room.next),
  }));
}

/** Everything on one line of music for two hands, each part with the same beats under each other. */
export function sheetOf(
  duet: Duet,
  {
    eight,
    meter,
    size,
    guides,
  }: {
    eight?: boolean;
    meter?: boolean;
    size?: Size;
    guides?: readonly { n: number }[];
  } = {},
) {
  const { parts, grand, signature, bar = 4, up, unit } = duet;
  const written = writeDuet(duet);
  const more = {
    bar,
    up,
    meter,
    key: signature,
    unit,
    clef: grand ? ('grand' as const) : undefined,
    guides: guides?.map((g) => g.n),
  };
  const columns = columnsOf(written, { ...more, size });
  const under = eight ? 'eight' : 'plain';
  const lay = (within?: readonly [number, number]) =>
    written.map((notes, i) =>
      layOut(notes, under, size, {
        ...more,
        columns,
        stems: parts[i].stems,
        part: {
          staff: grand ? (parts[i].hand === 'left' ? 'lower' : 'upper') : undefined,
          within,
        },
      }),
    );
  const alone = lay();
  const fit = FROM[grand ? 'two' : 'one'];
  const from = parts.map((part) => starts(part.events.map((e) => e.beats)));
  const fingersOf = (laid: typeof alone) =>
    (['right', 'left'] as const).flatMap((hand) => {
      const its = parts.flatMap((part, p) => (part.hand === hand ? [p] : []));
      const threes = its.flatMap((p) =>
        laid[p].placed.flatMap((n) => ('three' in n && n.three ? [n.three] : [])),
      );
      const struck = its.flatMap((p) =>
        parts[p].events.flatMap(({ notes }, event) =>
          notes.some((x) => !x.held)
            ? [{ part: p, event, notes, placed: laid[p].placed[event], beat: from[p][event] }]
            : [],
        ),
      );
      /** Another voice of the hand is silent while this one begins. */
      const restsAt = (beat: number) =>
        its.flatMap((p) => {
          const i = from[p].indexOf(beat);
          const event = parts[p].events[i];
          return event && !event.notes.length && !event.silent ? [laid[p].placed[i].at] : [];
        });
      return [...new Set(struck.map((s) => s.beat))].flatMap((beat) => {
        const here = struck.filter((s) => s.beat === beat);
        return here.some((s) => s.notes.some((x) => x.finger))
          ? fingersAt(hand, here, threes, restsAt(beat), fit)
          : [];
      });
    });
  const room = fingersOf(alone).map((f) => f.at);
  const lines = lay([
    Math.min(...alone.map((l) => l.within[0]), ...room.map((at) => at - fit.past)),
    Math.max(...alone.map((l) => l.within[1]), ...room.map((at) => at + fit.past)),
  ]);
  return { columns, lines, fingers: fingersOf(lines) };
}
