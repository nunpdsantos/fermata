import { writeDuet, type Duet } from './duet';
import { columnsOf, layOut, type Size } from './layOut';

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
  return {
    columns,
    lines: lay([Math.min(...alone.map((l) => l.within[0])), Math.max(...alone.map((l) => l.within[1]))]),
  };
}
