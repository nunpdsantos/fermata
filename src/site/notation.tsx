/* eslint-disable react-refresh/only-export-components -- drawn once by the build, never hot-reloaded. */
/**
 * The first bars of the course's music as pictures for the public pages, one
 * SVG file each (/notation/<id>.svg, written by scripts/pages/build.ts): the
 * same layout, signs and note shapes as the staff in the app (src/studio/
 * lesson/: `layOut`, `sheetOf`, `NoteShape`, `Figure`), without its colours for
 * right and wrong, its scrolling or its words. Never drawn by hand: a tune
 * corrected in the app is corrected here by the next build.
 *
 * In an <img> a drawing sees nothing of the page: its ink is the app's own
 * (`--text` of src/index.css, by day and by night), written into the file.
 * Pure: no store, no DOM.
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DUETS, type Piece } from '../studio/front/duets';
import { cut } from '../studio/front/excerpt';
import type { SongId } from '../studio/front/course';
import { SONGS, whole, type Song } from '../studio/front/tunes';
import { between, lengthOf, wholeOf, type Duet } from '../studio/lesson/duet';
import { Brace, Figure } from '../studio/lesson/Figure';
import { CLEFS, SIGN } from '../studio/lesson/glyphs';
import { figuresOf, layOut, S, type Columns, type Placed } from '../studio/lesson/layOut';
import { NoteShape, Tie, Ties } from '../studio/lesson/NoteShape';
import { sheetOf } from '../studio/lesson/pageOf';
import { exact, starts } from '../studio/lesson/pulse';
import { write } from '../studio/lesson/spelling';
import { BAR } from '../studio/lesson/staff';

/** Wider than this, in staff spaces, its notes would be too small to read on a phone. */
const WIDEST = 40;
/** The most bars shown: an opening, not the piece. */
const BARS = 4;
/** How far the lower of two voices steps aside, and where the rests of each stand (Sheet.tsx). */
const ASIDE = 12;
const REST = 2;

export interface Drawing {
  /** Without its ink yet (`inked`). */
  svg: string;
  /** Its own size, for the page to keep its place: ten to a staff space, and as wide as the widest, so that every staff on a page is as big as the next. */
  width: number;
  height: number;
  /** How many whole bars are drawn. */
  bars: number;
}

interface Staff {
  width: number;
  y: (space: number) => number;
  /** Where the clef's room ends. */
  clef: number;
  staves: readonly number[];
  signs: ReturnType<typeof layOut>['signs'];
  /** Where a bar line stands before a note. */
  lines: readonly number[];
  figures: readonly [number, number];
  /** The guitar sounds an octave lower: the clef's small 8. */
  eight?: boolean;
}

/** The staff or the two staves, with their clefs, signs, time and bar lines; the notes stand on it. */
function Page({ width, y, clef, staves, signs, lines, figures, eight, children }: Staff & { children: ReactNode }) {
  const grand = staves.length > 1;
  const [high, deep] = [y(4), y(staves.at(-1)!)];
  return (
    <>
      <g className="ft-lines">
        <path d={staves.flatMap((base) => [0, 1, 2, 3, 4].map((line) => `M6 ${y(base + line)}H${width * S - 6}`)).join('')} />
        <path d={[...lines.map((x) => x * S), width * S - 6.5, ...(grand ? [6.5] : [])].map((x) => `M${x} ${high}V${deep}`).join('')} />
      </g>
      <g className="ft-figure">
        {grand && <Brace top={high} bottom={deep} />}
        {staves.map((base, i) => {
          const [path, on] = CLEFS[i ? 'bass' : 'treble'];
          return <path key={base} d={path} transform={`translate(${grand ? 9 : 8} ${y(base + on)})`} />;
        })}
        {signs.map(({ at, x, sign }) => (
          <path key={at} d={SIGN[sign]} transform={`translate(${x * S} ${y(at)})`} />
        ))}
        {eight && (
          <text x={20} y={y(-2.75)}>
            8
          </text>
        )}
        {staves.map((base) =>
          figures.map((n, i) => <Figure key={base + '/' + i} n={n} x={clef * S + 1} y={y(base + (i ? 1 : 3))} wide={figures[0] > 9} />),
        )}
      </g>
      {children}
    </>
  );
}

/** The app's ink by day and by night. */
export interface Inks {
  day: string;
  night: string;
}
/** The drawing with its lines' widths (lesson.css) and its ink. */
export const inked = (svg: string, { day, night }: Inks) =>
  svg.replace(
    '<style></style>',
    `<style>.ft-lines path{fill:none;stroke:${day};stroke-opacity:.55}.ft-figure,.ft-head{fill:${day}}.ft-head{stroke:${day}}` +
      '.ft-head ellipse{stroke-width:.6}.ft-head ellipse[data-open]{fill:none;stroke-width:2.2}.ft-head path{stroke-width:1.4}' +
      '.ft-head text,.ft-head circle,.ft-head .ft-solid,.ft-rest>:not(.ft-ledger){stroke:none}text{font:700 18px serif;text-anchor:middle}' +
      `@media screen and (prefers-color-scheme:dark){.ft-lines path{stroke:${night}}.ft-figure,.ft-head{fill:${night}}.ft-head{stroke:${night}}}</style>`,
  );

/** Numbers as short as the eye needs them. */
const short = (svg: string) => svg.replace(/-?\d+\.\d{3,}/g, (n) => String(Math.round(Number(n) * 100) / 100));

function drawing(width: number, height: number, bars: number, body: ReactNode): Drawing {
  const [w, h] = [Math.max(Math.round(width * S), WIDEST * S), Math.round(height * S)];
  const markup = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
      <style />
      {body}
    </svg>,
  );
  return { svg: short(markup) + '\n', width: w, height: h, bars };
}

/** How many whole bars to draw: as many as fit, one at least. `at` lays out so many. */
function fitting<T extends { width: number }>(most: number, at: (bars: number) => T): { made: T; bars: number } {
  let bars = Math.max(1, Math.min(BARS, most));
  let made = at(bars);
  while (made.width > WIDEST && bars > 1) made = at(--bars);
  return { made, bars };
}

/** A melody by itself, on one staff. */
function melody(song: Song): Drawing {
  const tune = whole(song);
  const { bar = BAR, up = 0, unit, signature } = tune;
  const long = tune.beats.reduce((a, b) => a + b, 0);
  const { made, bars } = fitting(Math.floor((long - up) / bar + 0.001), (n) => {
    const end = exact(up + n * bar);
    const line = cut(tune, 0, end);
    const ties = tune.ties?.filter((k) => k < line.notes.length);
    const notes = write({ ...tune, ...line, ties });
    return layOut(notes, 'plain', 'line', { bar, up, meter: true, key: signature, unit });
  });
  const { width, height, y, clef, staves, signs, placed } = made;
  return drawing(
    width,
    height,
    bars,
    <Page {...{ width, y, clef, staves, signs }} lines={placed.flatMap((p) => (p.bar ? [p.bar] : []))} figures={figuresOf(bar, unit)}>
      {placed.map((note, i) => (
        <NoteShape key={i} note={note} y={y} />
      ))}
      <g className="ft-head">
        <Ties placed={placed} y={y} />
      </g>
    </Page>,
  );
}

/** Where two voices on one staff would touch, the lower one steps aside (as Sheet.tsx has it). */
function aside(duet: Duet, lines: readonly { placed: readonly Placed[] }[], p: number, i: number): number {
  if (duet.grand || duet.parts[p].stems !== 'down') return 0;
  const begin = duet.parts.map((part) => starts(part.events.map((e) => e.beats)));
  const mine = lines[p].placed[i];
  return duet.parts.some((other, q) => {
    if (q === p || other.stems !== 'up') return false;
    const theirs = lines[q].placed[begin[q].indexOf(begin[p][i])];
    return theirs && theirs.n !== null && mine.n !== null && theirs.heads.some((a) => mine.heads.some((b) => Math.abs(a.at - b.at) === 0.5));
  })
    ? ASIDE
    : 0;
}
const barsOf = (columns: Columns) => [...columns.at.values()].flatMap(({ bar }) => (bar === undefined ? [] : [bar]));

/** A piece for two hands: the piano's two staves, or the guitar's one with its two voices. */
function forTwo(piece: Piece): Drawing {
  const all = wholeOf(piece.lines);
  const { bar = BAR, up = 0, unit, grand } = all;
  const long = lengthOf(all.parts[0].events);
  const eight = piece.for === 'guitar';
  const { made, bars } = fitting(Math.floor((long - up) / bar + 0.001), (n) => {
    const duet = between(all, 0, exact(up + n * bar));
    const sheet = sheetOf(duet, { eight, meter: true });
    return { duet, sheet, width: sheet.lines[0].width };
  });
  const { duet, sheet } = made;
  const { lines, columns } = sheet;
  const [{ width, height, y, clef, staves, signs }] = lines;
  const rested = (note: Placed, stems?: 'up' | 'down'): Placed =>
    note.n === null && stems && !grand ? { ...note, base: note.base + (stems === 'up' ? REST : -REST) } : note;
  return drawing(
    width,
    height,
    bars,
    <Page {...{ width, y, clef, staves, signs, eight }} lines={barsOf(columns)} figures={figuresOf(bar, unit)}>
      {lines.map(({ placed }, p) =>
        placed.map((note, i) => {
          if (note.hidden) return null;
          const by = aside(duet, lines, p, i);
          const shape = <NoteShape key={p + '/' + i} note={rested(note, duet.parts[p].stems)} y={y} />;
          return by ? (
            <g key={p + '/' + i} transform={`translate(${by} 0)`}>
              {shape}
            </g>
          ) : (
            shape
          );
        }),
      )}
      <g className="ft-head">
        {lines.flatMap(({ placed }, p) =>
          placed.flatMap((note, i) =>
            duet.parts[p].events[i].notes.flatMap((x, k) => {
              const from = duet.parts[p].events[i - 1]?.notes.findIndex((b) => b.n === x.n) ?? -1;
              if (!x.held || from < 0) return [];
              const before = placed[i - 1];
              return [<Tie key={[p, i, k].join()} from={{ ...before, at: before.heads[from].at }} to={{ ...note, at: note.heads[k].at }} y={y} />];
            }),
          ),
        )}
      </g>
    </Page>,
  );
}

/** The first bars of every song and piece of the course, by its id. */
export function drawings(): Map<SongId, Drawing> {
  return new Map<SongId, Drawing>([
    ...SONGS.map((song) => [song.id, melody(song)] as const),
    ...DUETS.map((piece) => [piece.id, forTwo(piece)] as const),
  ]);
}
