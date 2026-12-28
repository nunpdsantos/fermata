import { writeDuet, type Duet, type Event, type Part } from './duet';
import { columnsOf, layOut, middle, S, type Placed, type Size } from './layOut';

/**
 * Finger numbers, in staff spaces: how far the first stands from its note, from the end of its stem, and the next
 * from it, and what they need beyond. Never under 12 pixels (lesson.css), they are large beside two small staves.
 */
const FROM = {
  one: { head: 1.55, stem: 1.05, next: 1.6, past: 0.85 },
  two: { head: 1.75, stem: 1.3, next: 2.1, past: 1.15 },
};
/** A finger this near the 3 of a triplet stands past it. */
const THREE = { near: 1.4, past: 2.4 };
/** The printed fingers of a note or a chord: over the right hand's notes and under the left's, as in print; of two voices on one staff, on the side of their stems. */
function fingersAt(
  { hand, stems }: Part,
  event: Event,
  placed: Placed,
  threes: readonly (readonly [x: number, at: number])[],
  room: (typeof FROM)['one'],
) {
  const over = stems ? stems === 'up' : hand === 'right';
  const of = event.notes.flatMap(({ finger }) => (finger ? [finger] : []));
  const heads = placed.heads.map((h) => h.at);
  // Written downwards: the highest note's finger is the highest of them.
  const said = over ? of : of.reverse();
  const way = over ? 1 : -1;
  const three = threes.filter(([x]) => Math.abs(x - middle(placed)) < THREE.near * S);
  const clear = [
    ...heads.map((at) => at * way + room.head),
    ...(placed.up === over && event.beats < 4 ? [placed.tip * way + room.stem] : []),
    ...(placed.up === over ? three.map(([, at]) => at * way + THREE.past) : []),
  ];
  return said.map((finger, i) => ({ finger, at: way * (Math.max(...clear) + i * room.next) }));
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
  const threesOf = ({ placed }: (typeof alone)[number]) =>
    placed.flatMap((n) => ('three' in n && n.three ? [n.three] : []));
  const fingersOf = (laid: typeof alone) =>
    parts.flatMap((part, p) =>
      part.events.flatMap((event, i) =>
        event.notes.some((x) => x.finger)
          ? fingersAt(part, event, laid[p].placed[i], threesOf(laid[p]), fit).map((x) => ({
              ...x,
              part: p,
              event: i,
              x: middle(laid[p].placed[i]),
            }))
          : [],
      ),
    );
  const room = fingersOf(alone).map((f) => f.at);
  const lines = lay([
    Math.min(...alone.map((l) => l.within[0]), ...room.map((at) => at - fit.past)),
    Math.max(...alone.map((l) => l.within[1]), ...room.map((at) => at + fit.past)),
  ]);
  return { columns, lines, fingers: fingersOf(lines) };
}
