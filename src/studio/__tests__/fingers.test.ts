import { describe, expect, it } from 'vitest';
import { DUETS } from '../front/duets';
import { fingersOf, PRINTED_FINGERS } from '../front/fingers';
import { pressesOf, wholeOf } from '../lesson/duet';
import { sheetOf } from '../lesson/pageOf';
import { middle, S } from '../lesson/layOut';
import { keyAt, STRINGS, stringsFor } from '../lesson/strings';
import type { DuetId } from '../front/course';

const ids = Object.keys(PRINTED_FINGERS) as DuetId[];
const pieceOf = (id: DuetId) => DUETS.find((d) => d.id === id)!;

describe('a hand that rests on five keys', () => {
  const resting = DUETS.filter((d) => d.for === 'piano' && !PRINTED_FINGERS[d.id]).flatMap((d) =>
    (['right', 'left'] as const).flatMap((hand) => {
      const its = pressesOf(wholeOf(d.lines), [hand]);
      return its.some((p) => p.finger) ? [{ id: d.id, hand, its, lines: d.lines }] : [];
    }),
  );
  it('has a finger for each of its keys, and only such a hand has', () => {
    expect(resting.map((r) => r.id.slice(6) + ' ' + r.hand)).toEqual([
      'mary right',
      'mary left',
      'joy right',
      'joy left',
      'star left',
      'saints right',
      'saints left',
      'cuckoo right',
      'jingle right',
    ]);
    const FINGERS = {
      right: { 0: '1', 2: '2', 4: '3', 5: '4', 7: '5' },
      left: { 0: '5', 2: '4', 4: '3', 5: '2', 7: '1' },
    };
    for (const { hand, its } of resting)
      for (const p of its.filter((p) => p.finger))
        expect(p.finger).toBe((FINGERS[hand] as Record<number, string>)[((p.n % 12) + 12) % 12]);
  });
  it('is told so once on each line of the page', () => {
    for (const { hand, lines } of resting)
      for (const line of lines) {
        const { fingers } = sheetOf(line);
        expect(fingers.filter((f) => line.parts[f.part].hand === hand)).toHaveLength(1);
      }
  });
});

describe('the fingers of the printed scores', () => {
  it.each(ids)('%s: every one is on a note of the piece, once', (id) => {
    const marks = fingersOf(id);
    const { lines, for: way } = pieceOf(id);
    expect(marks.length).toBeGreaterThan(0);
    expect(new Set(marks.map((m) => m.beat + '/' + m.n)).size).toBe(marks.length);
    // Each has found its note: as many come out as are written.
    expect(pressesOf(wholeOf(lines)).filter((p) => p.finger)).toHaveLength(marks.length);
    for (const { finger } of marks) expect(finger).toMatch(way === 'piano' ? /^[1-5]$/ : /^[0-4]$/);
  });

  it.each(ids.filter((id) => pieceOf(id).for === 'guitar'))(
    '%s: 0 is an open string, and no other is; one finger holds one fret',
    (id) => {
      const whole = wholeOf(pieceOf(id).lines);
      const places = stringsFor(whole, 48, STRINGS);
      const said = pressesOf(whole).filter((p) => p.finger);
      for (const { at, n, finger } of said)
        expect([at, n, places.get(keyAt(at, n))!.fret === 0]).toEqual([at, n, finger === '0']);
      for (const a of said)
        for (const b of said)
          if (a !== b && a.at === b.at && a.finger === b.finger && a.finger !== '0')
            expect(places.get(keyAt(a.at, a.n))!.fret).toBe(places.get(keyAt(b.at, b.n))!.fret);
    },
  );

  it.each(ids)('%s: on the page each stands clear of the notes, of the others and of the edge', (id) => {
    for (const line of pieceOf(id).lines) {
      const { fingers, lines } = sheetOf(line, { eight: !line.grand });
      const [bottom, top] = lines[0].within;
      for (const f of fingers) {
        expect(f.at).toBeGreaterThan(bottom + 0.5);
        expect(f.at).toBeLessThan(top - 0.5);
        for (const other of fingers)
          if (other !== f)
            expect(
              Math.hypot(other.x / S - f.x / S, other.at - f.at),
              JSON.stringify([f, other]),
            ).toBeGreaterThan(1);
        for (const { placed } of lines)
          for (const n of placed) {
            // The 3 of a triplet stands a little past its beam.
            if ('three' in n && n.three)
              expect(
                Math.max(Math.abs(n.three[0] - f.x) / S, Math.abs(n.three[1] + (n.up ? 0.8 : -0.8) - f.at)),
              ).toBeGreaterThan(1.2);
            if (n.n !== null)
              for (const h of n.heads)
                expect(
                  Math.max(Math.abs(middle(n) / S - f.x / S) / 0.9, Math.abs(h.at - f.at)),
                  `${f.finger} at ${f.event}`,
                ).toBeGreaterThan(0.95);
          }
      }
    }
  });
});
