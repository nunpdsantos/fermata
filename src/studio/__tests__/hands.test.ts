import { describe, expect, it } from 'vitest';
import { linesOf, typed } from '../lesson/duet';
import { exact } from '../lesson/pulse';
import { HANDS, spanOf, type Fingered, type Screen } from '../practice/hands';
import type { HandStep } from '../practice/skills';

const STEPS = Object.entries(HANDS) as [HandStep, (typeof HANDS)[HandStep]][];
const lines = (way: 'piano' | 'guitar') =>
  STEPS.flatMap(([id, ways]) =>
    ways[way]
      .filter((s): s is Fingered => s.is === 'line' || s.is === 'time')
      .map((s, i) => [`${id} ${i}`, s] as const),
  );
const black = (n: number) => [1, 3, 6, 8, 10].includes(((n % 12) + 12) % 12);
/** The open strings, from the lesson's lowest C. */
const OPENS = [-8, -3, 2, 7, 11, 16];

describe('what the hands are asked to do', () => {
  it('has a finger for every note, and whole bars', () => {
    for (const [id, l] of [...lines('piano'), ...lines('guitar')]) {
      expect(l.beats.length, id).toBe(l.notes.length);
      expect([...l.under].length, id).toBe(l.notes.length);
      if (l.on) expect([...l.on].length, id).toBe(l.notes.length);
      if (l.stops) expect(l.stops.length, id).toBe(l.notes.length);
      expect(exact(l.beats.reduce((a, b) => a + b, 0) % (l.bar ?? 4)), id).toBe(0);
      l.notes.forEach((n, i) => expect(n === null, id).toBe([...(l.on ?? l.under)][i] === ' '));
    }
  });
  it('on the piano one hand can play: fingers in order, the thumb under and over, and within reach', () => {
    for (const [id, l] of lines('piano')) {
      const fingers = [...(l.on ?? l.under)].map(Number);
      for (let i = 1; i < l.notes.length; i++) {
        const left = l.clef === 'bass' || (id.startsWith('turns') && i > 5);
        const [a, b] = [l.notes[i - 1]!, l.notes[i]!];
        const [f, g] = [fingers[i - 1], fingers[i]];
        const at = `${id}, note ${i + 1}: ${f} to ${g}, ${b - a} half steps`;
        // The other hand comes in, or the hand moves as a whole to another chord.
        if (id.startsWith('turns') && i === 5) continue;
        if (Math.abs(b - a) > 12) continue;
        if (a === b) continue;
        const up = left ? a > b : b > a;
        // Away from the thumb the fingers go up; else it is the thumb that crosses, or the hand that moves.
        const plain = up ? g > f : g < f;
        const crossing = f === 1 || g === 1;
        const moved = ['broken', 'arpeggio', 'turned', 'leap', 'alberti', 'repeat', 'pedal'].some((x) =>
          id.startsWith(x),
        );
        expect(plain || crossing || moved, at).toBe(true);
        // Two neighbouring fingers do not stretch further than a fourth, nor three further than a sixth.
        if (plain && !moved) expect(Math.abs(b - a), at).toBeLessThanOrEqual(Math.abs(g - f) * 3 + 1);
      }
      // The thumb stays on the white keys.
      l.notes.forEach((n, i) => {
        if (fingers[i] === 1) expect(black(n!), `${id}, note ${i + 1}`).toBe(false);
      });
    }
  });
  it('on the guitar each finger is where its string and fret are', () => {
    for (const [id, l] of lines('guitar')) {
      const on = [...l.on!];
      const place = l.notes.map((n, i) => {
        if (n === null) return null;
        if (l.stops) {
          const { row, fret } = l.stops[i];
          expect(OPENS[row] + fret, `${id}, note ${i + 1}`).toBe(n);
          return { row, fret };
        }
        // Nearest the nut: on the highest string that has it.
        const row = OPENS.filter((o) => o <= n).length - 1;
        return { row, fret: n - OPENS[row] };
      });
      place.forEach((p, i) => {
        if (!p) return;
        // No finger on an open string, and one on every other.
        expect(on[i] === '0', `${id}, note ${i + 1}: finger ${on[i]}, fret ${p.fret}`).toBe(p.fret === 0);
        // Within one hold a higher finger is never on a lower fret.
        const q = place[i - 1];
        const shift = id.startsWith('leap');
        if (q && q.fret && p.fret && on[i] > on[i - 1] && !shift)
          expect(p.fret, `${id}, note ${i + 1}`).toBeGreaterThanOrEqual(q.fret);
      });
      // The hand that plucks: its letters, and never the same finger twice running but for the thumb.
      const plucks = [...l.under].filter((x) => x !== ' ');
      plucks.forEach((x, i) => {
        expect('pima', id).toContain(x);
        if (i && x !== 'p') expect(x, `${id}, pluck ${i + 1}`).not.toBe(plucks[i - 1]);
      });
    }
  });
  it('for two hands lasts as long in both, and never asks for one key twice at once', () => {
    for (const [id, ways] of STEPS)
      for (const way of ['piano', 'guitar'] as const)
        for (const it of ways[way] as readonly Screen[]) {
          if (it.is !== 'both' && it.is !== 'bothTime') continue;
          const [duet] = linesOf([typed({ right: it.right, left: it.left })], way);
          const [right, left] = duet.parts.map((p) => {
            let at = 0;
            return p.events.flatMap((e) => {
              const from = at;
              at = exact(at + e.beats);
              return e.notes.map((x) => `${from}/${x.n}`);
            });
          });
          const long = duet.parts.map((p) => p.events.reduce((a, e) => a + e.beats, 0));
          expect(long[0], id).toBe(long[1]);
          expect(long[0] % 4, id).toBe(0);
          expect(
            right.filter((x) => left.includes(x)),
            id,
          ).toEqual([]);
        }
  });
  it('is said in three languages, short enough for a phone', () => {
    for (const [id, ways] of STEPS)
      for (const it of [...ways.piano, ...ways.guitar]) {
        if (it.is === 'which' || it.is === 'tune' || it.is === 'hear') continue;
        const titles = 'ask' in it ? [...(it.ask ? [it.ask] : []), ...('won' in it ? [it.won] : [])] : [it.won];
        for (const title of titles) for (const t of title) expect(t.length, `${id}: ${t}`).toBeLessThan(33);
        const copies = it.is === 'look' ? it.points : it.copy ? [it.copy] : [];
        for (const copy of copies) for (const t of copy) expect(t.length, `${id}: ${t}`).toBeLessThan(47);
      }
  });
  it('knows what each line needs in view', () => {
    expect(spanOf([0, 4, null, 7])).toEqual({ under: 0, over: 12 });
    expect(spanOf([-12, 14])).toEqual({ under: 12, over: 14 });
  });
});
