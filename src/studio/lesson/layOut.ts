import { barAt, countedIn, exact, starts, type Change } from './pulse';
import { BAR, standsOn, THIRD, type Clef, type OneClef, type Sound, stepOf } from './staff';
import type { Level, Mark, Sign } from './glyphs';

export type Look = 'have' | 'on' | 'next' | 'right' | 'wrong';
export interface Written {
  /** The note, or `null` for a rest. */
  n: Sound;
  /** How long it lasts, once lengths are read; without it, a head and no stem. */
  beats?: number;
  /** Its name or its count, under it. */
  name?: string;
  /** Not to be seen yet: a question mark holds its place. */
  hidden?: boolean;
  /** A black key written on the place of the note above it. */
  flat?: boolean;
  /** Written before it. */
  sign?: Sign;
  /** Other notes that sound with it, on the same place in the line. */
  over?: readonly Head[];
  /** Another clef is written before it, and read from there on. */
  turn?: OneClef;
  /** It is the note before, going on: a curve joins them. */
  tie?: boolean;
  /** How it is ornamented, over it. */
  mark?: Mark;
  /** A small note before it, which takes its time from it. */
  grace?: Head;
  /** Cut short: a dot on the side of its head. */
  short?: boolean;
  /** A long curve from it to the note so many places on: joined up. */
  slur?: number;
  /** How loud from here on, under the staff. */
  level?: Level;
  /** Of the piano's two staves the lower one, for a rest: a note says so by itself. */
  low?: boolean;
}
/** One more note of a chord. */
export interface Head {
  n: number;
  flat?: boolean;
  sign?: Sign;
}
/** One staff space, in the drawing's own units. */
export const S = 10;
/** A score of more bars than this is too long to be heard in one breath: it is said a bar at a time (SpokenBars.tsx). */
export const MANY_BARS = 4;
export const CLEF_ROOM = 4;
/** Two staves: from the bottom line of the upper to that of the lower, in staff spaces. */
export const LOWER = -8.5;
/** Another clef in the middle of a line. */
const TURN_ROOM = 2.7;
/** Beside the clef: the names of the notes to count from. */
const GUIDE_ROOM = 2.9;
/** What a key signature adds for each sign, and a time signature takes. */
const SIGN_ROOM = 1.05;
const METER_ROOM = 2.3;
const WIDE_METER = 3.4;
/** A bar line, before the note after it. */
const BAR_ROOM = 0.7;
const WIDE: Record<number, number> = {
  0.25: 1.5,
  [THIRD]: 1.6,
  0.5: 1.75,
  0.75: 2.8,
  1: 2.05,
  1.5: 2.8,
  2: 2.7,
  3: 3.2,
  4: 3.4,
  6: 4,
};
/** Beams, or flags, on a note's stem. */
export const tails = (beats = 1) => (beats >= 1 ? 0 : beats === 0.25 ? 2 : 1);
/** A line of fewer notes than fill this many times its height spreads out; a sign on a button always does, a little. */
const LEAST = { big: 2, line: 2.7, whole: 4.7, sign: 0 };
export type Size = keyof typeof LEAST;
/** How tall two lines that go together are taken to be, for that. */
const ALIKE = 9.6;
/** After the last note. */
const END = 1;
/** Notes to tap are at least as wide as a finger, on the narrowest paper there is, in pixels. */
const FINGER = 44;
const PAPER = 280;
/** The least height such paper has, and on the lowest screens; and a staff space on it, where names stand beside the clef (`GUIDED` in `Score.tsx`). */
const PAPER_HIGH = 100;
const PAPER_LOW = 74;
const GUIDED_SPACE = 8.85;
/** Heights above the bottom line: over a stem from G, and under what hangs below the staff. */
const TOP = 5.9;
const BOTTOM = { plain: -2.1, eight: -3.1, named: -4.6 };
/** How far a stem goes, and the least it may under a beam; how far a beam may slope. */
const STEM = 3.46;
const SHORT = 2.9;
const SLOPE = 0.6;
/** Room beyond a beam, and beyond one with a triplet's 3 under it. */
const CLEAR = 0.45;
const THREE_ROOM = 1.8;
/** From the middle of a head to its stem, and a beam that reaches no other stem, in the drawing's units. */
export const STEM_X = 5.9;
const STUB = 9;

/** Where a key signature's signs stand, in staff spaces above the bottom line. */
const SHARPS = [4, 2.5, 4.5, 3, 1.5, 3.5, 2];
const FLATS = [2, 3.5, 1.5, 3, 1, 2.5, 0.5];
/** The tenor clef has its own way up and down for the sharps, to stay on the staff. */
const TENOR = { '♯': [1, 3, 1.5, 3.5, 2, 4, 2.5], '♭': [2.5, 4, 2, 3.5, 1.5, 3, 1] };
/** How far below their places in the treble clef the signs stand in another, in staff spaces. */
const SIGNS_DOWN: Partial<Record<Clef, number>> = { bass: 1, alto: 0.5 };
/** Where things stand along a line that goes with another one: each note by the beat it begins on. */
export interface Columns {
  begin: number;
  width: number;
  spread: number;
  /** Where the column of a beat begins, how wide it is, and the bar line before it. */
  at: ReadonlyMap<number, { left: number; wide: number; before: number; bar?: number }>;
}
interface More {
  /** Beats in a bar. */
  bar?: number;
  /** Beats before the first whole bar. */
  up?: number;
  /** Another bar on the way (staff.ts). */
  changes?: readonly Change[];
  /** The time signature is written. */
  meter?: boolean;
  /** The key signature: so many sharps, or below nought so many flats. */
  key?: number;
  /** The beats that short notes share a beam in: 1.5 in 6/8. */
  unit?: number;
  /** Unequal ones, in a bar of 7/8 (staff.ts). */
  groups?: readonly number[];
  /** The bass or the tenor clef, or two staves, instead of the treble. */
  clef?: Clef;
  /** Notes to count from, named beside the clef. */
  guides?: readonly number[];
  /** It goes with another line: what sounds together stands together. */
  columns?: Columns;
  /** A rhythm on a line of its own, and which way its stems point. */
  voice?: 'up' | 'down';
  /** One of two voices on the same staff: the way all its stems point, and the notes of the other, which need room too. */
  stems?: 'up' | 'down';
  beside?: readonly Written[];
  /** One of several parts that go together (Sheet.tsx): the staff of the two it is on, and the heights all of them need. */
  part?: { staff?: 'upper' | 'lower'; within?: readonly [bottom: number, top: number] };
  /** Each note is something to tap. */
  tap?: boolean;
}
/** One beam, or a part of one: from stem to stem, `level` 1 for the second. */
export interface Beam {
  level: 0 | 1;
  from: readonly [x: number, at: number];
  to: readonly [x: number, at: number];
}
/** A count with something in brackets, held or silent, "1 (2 3)": smaller letters, and room for all of it. */
export const held = (name = '') => name.includes('(');
/** The room a note's name needs, so that it does not touch the next one: "Dó", "Sol♯". */
const nameRoom = (name = '') => {
  const letters = name.match(/^\p{L}{2,}/u)?.[0].length ?? 0;
  return letters ? letters * 0.55 + 1.3 + (/[♯♭]/.test(name) ? 0.95 : 0) : 0;
};
/** Where the dot of a short note stands: past its head, away from the stem, and never on a line of the staff. */
export const dotAt = (at: number, up: boolean) => {
  const to = at + (up ? -1 : 1);
  return to % 1 === 0 && to >= 0 && to <= 4 ? to + (up ? -0.5 : 0.5) : to;
};
/** A sign stands before one of its notes. */
export const signed = ({ sign, over }: Written) => !!sign || !!over?.some((x) => x.sign);
/** The room for what stands before its head: a sign, and a small note. */
const GRACE_ROOM = 1.7;
const before = (note: Written) => (signed(note) ? 1 : 0) + (note.grace ? GRACE_ROOM : 0);
/** The middle of a note's head, in the drawing's units: what stands before it moves it on. */
export const middle = (note: Written & { left: number; wide: number; before?: number }) =>
  (note.left + (note.wide + (note.before ?? before(note))) / 2) * S;
const clamp = (x: number, by: number) => Math.max(-by, Math.min(by, x));

/** The figures of the time signature: a bar felt in dotted quarter notes, or in eighth notes, is counted in eighth notes; one felt in half notes, in those. */
export const figuresOf = (bar: number, unit = 1): readonly [number, number] => {
  const each = countedIn(unit);
  return [bar / each, 4 / each];
};
/** Short notes share a beam as far as this, in quarter notes: in 3/8 the whole bar, in 6/4 one quarter note. */
const beamOf = (bar: number, unit: number) => (unit === 0.5 ? Math.min(bar, 1.5) : unit === 3 ? 1 : unit);
const meterRoom = (bar: number, unit?: number) => (figuresOf(bar, unit)[0] > 9 ? WIDE_METER : METER_ROOM);
/** How far in the first note stands. */
const headOf = (key: number, meter: boolean | undefined, bar: number, unit: number, guided: boolean) => {
  const alone = CLEF_ROOM + (guided ? GUIDE_ROOM : 0);
  const clef = alone + Math.abs(key) * SIGN_ROOM;
  return {
    /** The clef and the names beside it. */
    alone,
    clef,
    begin: clef + (meter ? meterRoom(bar, unit) : 0),
  };
};
/** Two lines that go together: a place for every beat on which either has something. */
export function columnsOf(
  lines: readonly (readonly Written[])[],
  {
    bar = BAR,
    up = 0,
    unit = 1,
    meter,
    key = 0,
    guides = [],
    size = 'line',
  }: Pick<More, 'bar' | 'up' | 'unit' | 'meter' | 'key' | 'guides'> & { size?: Size },
): Columns {
  const { begin } = headOf(key, meter, bar, unit, !!guides.length);
  const least = LEAST[size] * ALIKE;
  const all = lines.map((notes) => ({ notes, from: starts(notes.map((n) => n.beats ?? 0)) }));
  const beats = [...new Set(all.flatMap((l) => l.from))].sort((a, b) => a - b);
  const end = Math.max(...all.map(({ notes, from }) => exact(from.at(-1)! + (notes.at(-1)!.beats ?? 0))));
  const columns = beats.map((beat, i) => {
    const here = all.flatMap(({ notes, from }) => notes.filter((_, k) => from[k] === beat));
    const lasts = exact((beats[i + 1] ?? end) - beat);
    /** What stands before the heads of any of them moves them all on: they sound together. */
    const heads = here.flatMap((note) => {
      if (note.n === null) return [];
      const chord = apart(
        [note, ...(note.over ?? [])].map(({ n, flat, sign }) => ({ at: stepOf(n!, flat) / 2, sign })),
        true,
      );
      const steps = Math.max(-1, ...chord.map((h) => (h.sign ? h.back : -1))) + 1;
      const out = chord.some((h) => h.aside) ? 1.2 : 0;
      return [(steps && 1 + (steps - 1) * 0.9) + out + (note.grace ? GRACE_ROOM : 0)];
    });
    const room = Math.max(0, ...heads);
    return {
      beat,
      before: room,
      lead: i > 0 && exact(beat - up) % bar === 0 ? BAR_ROOM : 0,
      wide:
        (WIDE[lasts] ?? (lasts < 0.25 ? 1.3 : lasts < 0.5 ? 1.6 : 2.05)) +
        room +
        (here.some((n) => n.beats! < 1) ? 0.35 : 0),
    };
  });
  const total = columns.reduce((sum, c) => sum + c.lead + c.wide, 0);
  const spread = Math.max(1, (least - begin - END) / total);
  const at = new Map<number, { left: number; wide: number; before: number; bar?: number }>();
  let x = begin;
  for (const { beat, lead, wide, before } of columns) {
    x += lead * spread;
    at.set(beat, {
      left: x,
      wide: wide * spread,
      before,
      bar: lead ? x - (lead - 0.25) * spread : undefined,
    });
    x += wide * spread;
  }
  return { begin, spread, at, width: x + END };
}

/** Two heads a step apart do not fit one over the other: every second one of them stands on the other side of the stem; and so many signs before them, each clear of the one above. */
function apart<T extends { at: number; sign?: Sign }>(heads: readonly T[], up: boolean) {
  const order = heads.map((_, i) => i).sort((a, b) => (heads[a].at - heads[b].at) * (up ? 1 : -1));
  const aside = new Set<number>();
  order.forEach((i, k) => {
    const last = order[k - 1];
    if (k && Math.abs(heads[i].at - heads[last].at) < 0.75 && !aside.has(last)) aside.add(i);
  });
  /** Signs from the top down: the next one steps back while the last is too near. */
  const steps = new Map<number, number>();
  let [near, step] = [Infinity, 0];
  for (const i of [...heads.keys()].filter((i) => heads[i].sign).sort((a, b) => heads[b].at - heads[a].at)) {
    step = near - heads[i].at < 2.8 ? step + 1 : 0;
    near = heads[i].at;
    steps.set(i, step);
  }
  const left = !up && aside.size ? 1 : 0;
  return heads.map((h, i) => ({ ...h, aside: aside.has(i), back: (steps.get(i) ?? 0) + left }));
}

/** Where everything on one line of music goes, in staff spaces; `y` in the drawing's units. */
export function layOut(
  notes: readonly Written[],
  under: keyof typeof BOTTOM,
  size: Size = 'line',
  {
    bar = BAR,
    up = 0,
    changes = [],
    meter,
    key = 0,
    unit = 1,
    groups: uneven,
    clef,
    guides = [],
    columns,
    voice,
    stems,
    beside = [],
    part,
    tap,
  }: More = {},
) {
  const timed = notes.some((n) => n.beats);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const from = starts(notes.map((n) => n.beats ?? 0));
  const bars = from.map((b) => barAt(b, { bar, up, unit, changes }));
  /** A bar begins here: room for its line first; and for the time signature, if it is another. */
  const lead = notes.map((_, i) => (timed && i > 0 && bars[i].from === from[i] ? BAR_ROOM : 0));
  const other = notes.map((_, i) => (lead[i] ? changes.find((c) => c.at === from[i]) : undefined));
  const figures = other.map((c) => (c ? meterRoom(c.bar, c.unit) : 0));
  /** The clef each note is read in, and how far below the upper staff its own is. */
  // A clef at the first note is the one the line begins with.
  let now: OneClef = clef && clef !== 'grand' ? clef : 'treble';
  const on = notes.map(({ n, turn, low }) => {
    if (part?.staff) return part.staff === 'lower' ? 'bass' : 'treble';
    if (clef === 'grand') return low || (n !== null && n < 0) ? 'bass' : 'treble';
    now = turn ?? now;
    return now;
  });
  const base = on.map((c) => (clef === 'grand' && c === 'bass' ? LOWER : 0));
  /** Short notes that share a beat share a beam; a triplet has one of its own, with its 3, where a beat holds two of them. */
  const beatOf = (i: number) => {
    const { from: first, bar, unit } = bars[i];
    const three = notes[i].beats === THIRD;
    if (uneven && unit < 1)
      return first + '/' + starts(uneven).filter((b) => b <= exact(from[i] - first)).length;
    return (
      first + (three ? '/3/' : '/') + Math.floor(exact((from[i] - first) / (three ? 1 : beamOf(bar, unit))))
    );
  };
  const groups: number[][] = [];
  notes.forEach(({ beats, n, hidden }, i) => {
    if (!tails(beats) || n === null || hidden) return;
    const group = groups.at(-1);
    if (group?.at(-1) === i - 1 && beatOf(group[0]) === beatOf(i) && base[group[0]] === base[i])
      group.push(i);
    else groups.push([i]);
  });
  const groupOf = (i: number) => groups.find((g) => g.length > 1 && g.includes(i));
  const wide = notes.map(
    (n, i) =>
      Math.max(WIDE[n.beats ?? 1], held(n.name) ? n.name!.length * 0.65 + 0.4 : nameRoom(n.name)) +
      (timed ? 0 : 0.1) +
      before(n) +
      // A short note by itself: its flag stands out towards the next one.
      (tails(n.beats) && n.n !== null && !groupOf(i) ? 1 : 0),
  );
  /** What stands before a note, besides the space it takes: a new clef, then the bar line, then a new time signature. */
  const gap = notes.map((n, i) => lead[i] + figures[i] + (i && n.turn ? TURN_ROOM : 0));
  const { alone, clef: signs, begin } = headOf(key, meter, bar, unit, !!guides.length);
  const total = sum(wide) + sum(gap);
  /** On two staves each note of a chord says itself which one it is on. */
  const place = (n: number, flat?: boolean, i?: number) => {
    if (voice) return 2;
    const lower = part?.staff ? part.staff === 'lower' : clef === 'grand' && n < 0;
    const staff =
      clef === 'grand' ? (lower ? 'bass' : 'treble') : i !== undefined ? on[i] : (clef ?? 'treble');
    return (standsOn(n, flat, staff, clef) - 2) / 2 + (lower ? LOWER : 0);
  };
  const at = notes.map(({ n, flat }, i) => (n === null ? 2 + base[i] : place(n, flat, i)));
  /** The highest and the lowest head on the same stem: a chord's stem goes past all of them. */
  const reachOf = (i: number) => {
    const heads = (notes[i].over ?? [])
      .map((h) => place(h.n, h.flat, i))
      .filter((h) => Math.abs(h - at[i]) < -LOWER / 2);
    return [Math.min(at[i], ...heads), Math.max(at[i], ...heads)] as const;
  };
  const spans = notes.map((_, i) => reachOf(i));
  const mid = (i: number) => (spans[i][0] + spans[i][1]) / 2;
  // Notes far above or below the staff make the line taller; everything else keeps the height it always had.
  const every = [
    ...notes.flatMap(({ over = [], grace }, i) => [
      at[i],
      ...[...over, ...(grace ? [grace] : [])].map((h) => place(h.n, h.flat, i)),
    ]),
    ...guides.map((n) => place(n)),
    ...beside.flatMap(({ n, flat }) => (n === null ? [] : [place(n, flat)])),
  ];
  const [lowest, highest] = [Math.min(...every), Math.max(...every)];
  const triplet = notes.some((n) => n.beats === THIRD);
  /** Where the sign over an ornamented note stands: clear of the staff, and of its stem. */
  const markAt = (i: number) => Math.max(5, at[i] + (at[i] < 2 ? STEM + 0.7 : 1.1));
  const marks = notes.flatMap((n, i) => (n.mark ? [markAt(i)] : []));
  /** Of a head, or of several on average: is it below the middle line of its own staff? */
  const isUp = (space: number, i: number) => {
    const way = voice ?? stems;
    return way ? way === 'up' : space - base[i] < 2;
  };
  const ahead = (i: number) => columns?.at.get(from[i])!.before;
  const stemsAt = (lefts: readonly number[], room: readonly number[]) => {
    const stemAt = (i: number, up: boolean) =>
      middle({ ...notes[i], left: lefts[i], wide: room[i], before: ahead(i) }) + (up ? STEM_X : -STEM_X);
    return notes.map((_, i) => {
      const group = groupOf(i);
      if (!group) {
        const up = isUp(mid(i), i);
        const line = 2 + base[i];
        // A stem from a ledger line reaches the middle of the staff.
        return { up, tip: up ? Math.max(spans[i][1] + STEM, line) : Math.min(spans[i][0] - STEM, line) };
      }
      const [first, last] = [group[0], group.at(-1)!];
      const up = isUp(group.reduce((s, k) => s + mid(k), 0) / group.length, first);
      /** The head a stem has to clear. */
      const far = (k: number) => spans[k][up ? 1 : 0];
      const slope = clamp(far(last) - far(first), SLOPE);
      const x = (k: number) => stemAt(k, up);
      const along = (k: number) => (x(k) - x(first)) / (x(last) - x(first));
      const least = SHORT + (group.some((k) => tails(notes[k].beats) > 1) ? 0.3 : 0);
      const ends = group.map((k) => far(k) + (up ? least : -least) - slope * along(k));
      const start = up ? Math.max(...ends) : Math.min(...ends);
      const tip = (k: number) => start + slope * along(k);
      if (i !== first) return { up, tip: tip(i), beam: i === last ? 'end' : 'in' } as const;
      /** From one stem to another, or a short way from one towards its neighbour. */
      const beam = (level: Beam['level'], a: number, b: number, whole = true): Beam => {
        const end = whole ? x(b) : x(a) + Math.sign(b - a) * STUB;
        const y = whole ? tip(b) : tip(a) + (tip(b) - tip(a)) * ((end - x(a)) / (x(b) - x(a)));
        return { level, from: [x(a), tip(a)], to: [end, y] };
      };
      const quick = (k?: number) => k !== undefined && tails(notes[k]?.beats) > 1;
      const second = group.flatMap((k, g) => {
        if (!quick(k)) return [];
        if (quick(group[g + 1])) return [beam(1, k, group[g + 1])];
        return quick(group[g - 1]) ? [] : [beam(1, k, group[g - 1] ?? group[g + 1], false)];
      });
      return {
        up,
        tip: tip(first),
        beam: 'start',
        beams: [beam(0, first, last), ...second],
        /** Where a triplet's 3 stands. */
        three:
          notes[first].beats === THIRD ? ([(x(first) + x(last)) / 2, start + slope / 2] as const) : undefined,
      } as const;
    });
  };
  /** The long curves: over the notes, or under them where every stem goes up; how far they go, clear of all of them. */
  const slursOf = (stem: readonly { up: boolean; tip: number }[]) =>
    notes.flatMap(({ slur }, i) => {
      if (!slur) return [];
      const all = Array.from({ length: slur + 1 }, (_, k) => i + k).filter((k) => notes[k].n !== null);
      const way = all.every((k) => stem[k].up) ? -1 : 1;
      const edge = (k: number) => (way > 0 && stem[k].up ? stem[k].tip + 0.4 : at[k] + way * 0.95);
      const ends = [edge(i), edge(i + slur)] as const;
      const far = all.map((k) => edge(k) * way);
      return [{ from: i, to: i + slur, way, ends, peak: (Math.max(...far) + 0.75) * way }];
    });
  /** How far the beams reach: a low note among high ones hangs from theirs, below everything else. */
  const loose = notes.map((_, i) => sum(wide.slice(0, i)) + sum(gap.slice(0, i)) + gap[i]);
  const rough = stemsAt(loose, wide);
  const reach = [
    ...rough.flatMap(({ up, tip }, i) =>
      groupOf(i) ? [up ? tip + CLEAR : tip - (notes[i].beats === THIRD ? THREE_ROOM : CLEAR)] : [],
    ),
    ...notes.flatMap(({ short }, i) =>
      short ? [dotAt(at[i], rough[i].up) + (rough[i].up ? -0.5 : 0.5)] : [],
    ),
    ...slursOf(rough).map(({ peak, way }) => peak + way * 0.4),
  ];
  const leveled = notes.some((n) => n.level);
  /** How loud is written under the names, where there is room for them. */
  const row = leveled && notes.some((n) => n.name) ? 2.1 : 0;
  const [top, foot, bottom] = (() => {
    if (part?.within) return [part.within[1], part.within[0] + 0.8, part.within[0]];
    if (voice)
      return voice === 'up' ? [6.1 + (triplet ? 1.4 : 0), 0, 0.9] : [3.1, 0, -2.1 - (triplet ? 1.4 : 0)];
    const down = clef === 'grand' ? LOWER : 0;
    // Clear of the lowest note, and of the sign before it.
    const signs = every.some((x) => x === lowest) && notes.some((n, i) => at[i] === lowest && signed(n));
    // Of two voices every stem points outwards, whatever the note.
    const foot = Math.min(
      -3.8 + down,
      lowest - (lowest < -1.5 ? 2.2 : 1.9) - (signs ? 0.5 : 0) - (leveled ? 0.3 : 0),
      stems && !part ? lowest - STEM - 1.5 : 0,
      ...(leveled ? reach.map((r) => r - 1.3) : []),
      // A curve under the notes goes between them and what is written there.
      ...(under === 'named' ? slursOf(rough).flatMap(({ peak, way }) => (way < 0 ? [peak - 1.7] : [])) : []),
    );
    return [
      Math.max(
        TOP,
        highest + 0.9,
        // Of parts laid out one by one, each says how far its own stems go.
        (part ? stems === 'up' : stems) ? highest + STEM + 0.6 : 0,
        ...marks.map((m) => m + 2),
        ...reach,
      ) + (triplet ? 1.4 : 0),
      /** Where names stand. */
      foot,
      Math.min(
        BOTTOM[under] + down,
        under === 'named' || leveled
          ? foot - 0.8 - row
          : lowest - ((part ? stems === 'down' : stems) ? STEM + 0.6 : 0.8),
        ...reach,
      ),
    ];
  })();
  const height = top - bottom;
  // Two staves are twice as tall, and not twice as wide for it.
  const across = clef === 'grand' ? height * (size === 'line' ? 0.67 : 0.8) : height;
  const least = Math.min(...wide);
  const tight = least * PAPER - FINGER * total;
  /** Where the paper's height says how large a line is drawn, and not its width. */
  const space = Math.max(PAPER_HIGH / height, guides.length ? GUIDED_SPACE : 0);
  const finger = tap ? FINGER / (least * space) : 0;
  const spread =
    columns?.spread ??
    Math.max(
      size === 'sign' ? 1.2 : 1,
      (across * LEAST[size] - begin - END) / total,
      finger,
      // Where the width does. More notes than fit run on past the edge.
      Math.min((finger * PAPER_HIGH) / PAPER_LOW, tight > 0 ? (FINGER * (begin + END)) / tight : Infinity),
    );
  const lefts = notes.map((_, i) =>
    columns
      ? columns.at.get(from[i])!.left
      : begin + (sum(wide.slice(0, i)) + sum(gap.slice(0, i)) + gap[i]) * spread,
  );
  /** The room a note takes: in columns, what its own beat has. */
  const room = notes.map((_, i) => (columns ? columns.at.get(from[i])!.wide : wide[i] * spread));
  const lineAt = (i: number) =>
    columns
      ? columns.at.get(from[i])!.bar
      : lead[i]
        ? lefts[i] - (figures[i] + BAR_ROOM - 0.25) * spread
        : undefined;
  const stem = stemsAt(lefts, room);
  const placed = notes.map((note, i) => ({
    ...note,
    ...stem[i],
    bar: lineAt(i),
    left: lefts[i],
    wide: room[i],
    before: ahead(i),
    at: at[i],
    /** The bottom line of its staff. */
    base: base[i],
    /** A new clef stands before the bar line. */
    turned: i && note.turn ? { clef: note.turn, x: lefts[i] - gap[i] * spread + 0.1 } : undefined,
    /** Another time signature, after it. */
    meter: other[i] && { ...other[i], x: lefts[i] - figures[i] * spread },
    markAt: note.mark && markAt(i),
    graceAt: note.grace && place(note.grace.n, note.grace.flat, i),
    /** Where its stem begins: at the head furthest from the end of it. */
    root: spans[i][stem[i].up ? 0 : 1],
    heads: apart(
      [
        { at: at[i], sign: note.sign, base: base[i] },
        ...(note.over ?? []).map((h) => ({
          at: place(h.n, h.flat, i),
          sign: h.sign,
          base: clef === 'grand' && !part ? (h.n < 0 ? LOWER : 0) : base[i],
        })),
      ],
      stem[i].up,
    ),
  }));
  const slurs = slursOf(stem);
  const ordered = clef === 'tenor' ? TENOR[key < 0 ? '♭' : '♯'] : key < 0 ? FLATS : SHARPS;
  const staves = clef === 'grand' ? [0, LOWER] : [0];
  /** While one hand plays, the other rests: a bar with nothing on one of the two staves. */
  const silent = !(clef === 'grand' && timed)
    ? []
    : staves.flatMap((staff) => {
        const barOf = (i: number) => bars[i].from;
        return [...new Set(notes.map((_, i) => barOf(i)))].flatMap((b) => {
          const here = notes.flatMap((_, i) => (barOf(i) === b ? [i] : []));
          if (here.some((i) => placed[i].heads.some((h) => h.base === staff))) return [];
          const end = lefts[here.at(-1)!] + room[here.at(-1)!];
          return [{ x: (lefts[here[0]] + end) / 2, base: staff }];
        });
      });
  return {
    timed,
    placed,
    slurs,
    clef: signs,
    /** The bottom line of each staff. */
    staves,
    silent,
    /** Where the notes to count from stand. */
    guides: guides.map((n) => place(n)),
    foot,
    /** Where it says how loud. */
    loud: foot - row,
    /** The signs of the key, after the clef. */
    signs: staves.flatMap((staff) =>
      ordered.slice(0, Math.abs(key)).map((at, i) => ({
        at: at + staff - (staff ? 1 : ((clef && SIGNS_DOWN[clef]) ?? 0)),
        x: alone - 0.35 + i * SIGN_ROOM,
        sign: (key < 0 ? '♭' : '♯') as Sign,
      })),
    ),
    width: columns?.width ?? begin + total * spread + END,
    height,
    /** From how low to how high it goes. */
    within: [bottom, top] as const,
    y: (space: number) => (top - space) * S,
  };
}
export type Placed = ReturnType<typeof layOut>['placed'][number];

/** A line this many times longer than it is high wants the whole width of a wide screen (lesson.css, data-long). */
const LONG = 3.4;
export const isLong = ({ width, height }: { width: number; height: number }) => width / height > LONG;
