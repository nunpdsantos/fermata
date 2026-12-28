import { describe, expect, it } from 'vitest';
import { lengthOf, momentsOf, pressesOf, wholeOf, type Duet, type Way } from '../lesson/duet';
import { sheetOf } from '../lesson/pageOf';
import { exact, starts } from '../lesson/pulse';
import { pc, seeded } from '../practice/make';
import { forTwo } from '../practice/makeTwo';
import { TWO, type TwoStep } from '../practice/skills';
import { held } from './helpers/guitarHand';

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 1);
/** The home note of a major key, by its signature. */
const homeOf = ({ signature = 0 }: Duet) => pc(signature * 7);
const all = (step: TwoStep, way: Way) => SEEDS.flatMap((seed) => forTwo(step, way, seeded(seed)));
const events = (duet: Duet, p: number) => {
  const at = starts(duet.parts[p].events.map((e) => e.beats));
  // A chord by its lowest note; where a part has a rest there is nothing.
  return duet.parts[p].events.flatMap((e, i) =>
    e.notes.length ? [{ at: at[i], n: Math.min(...e.notes.map((x) => x.n)), beats: e.beats }] : [],
  );
};

describe.each(TWO.flatMap((step) => (['piano', 'guitar'] as const).map((way) => [step, way] as const)))(
  'two hands at sight: %s, %s',
  (step, way) => {
    const pieces = all(step, way);
    const low = way === 'piano' ? 60 : 48;
    it('are three at a time, no two alike, in more than one key', () => {
      for (const seed of SEEDS) {
        const made = forTwo(step, way, seeded(seed));
        expect(new Set(made.map((x) => JSON.stringify(x))).size).toBe(3);
        expect(new Set(made.map(([l]) => l.signature)).size).toBeGreaterThan(1);
      }
    });
    it('fill their bars, in both parts, and come home together', () => {
      for (const lines of pieces) {
        expect(lines).toHaveLength(step === 'eight' ? 2 : 1);
        for (const line of lines)
          for (const part of line.parts) expect(lengthOf(part.events)).toBe(4 * line.bar!);
        const whole = wholeOf(lines);
        for (const { at, beats } of [0, 1].flatMap((p) => events(whole, p)))
          expect(exact(at % whole.bar!) + beats).toBeLessThanOrEqual(whole.bar!);
        // One hand ends what the other began, and the guitar's waltz has chords and no tune.
        const home = step === 'turns' || (step === 'waltz' && way === 'guitar') ? [1] : [0, 1];
        for (const p of home) expect(pc(events(whole, p).at(-1)!.n)).toBe(homeOf(whole));
        // Half-way it is not home yet.
        if (lines[1]) expect(pc(events(lines[0], 0).at(-1)!.n)).not.toBe(homeOf(whole));
      }
    });
    it('sound well: on the first beat of a bar tune and bass are of one chord, and never move in octaves', () => {
      for (const lines of pieces) {
        const [tune, bass] = [0, 1].map((p) => events(wholeOf(lines), p));
        const { bar } = lines[0];
        const first = tune
          .filter((x) => x.at % bar! === 0)
          .flatMap((x) => bass.filter((y) => y.at === x.at).map((y) => [x.n, y.n]));
        first.forEach(([n, under], i) => {
          expect([0, 3, 4, 5, 7, 8, 9], `${n} over ${under}`).toContain(pc(n - under));
          const before = first[i - 1];
          if (!before || i % 4 === 3 || step === 'eight') return;
          const octave = ([a, b]: number[]) => pc(a - b) === 0;
          expect(octave(before) && octave([n, under]) && before[0] !== n && before[1] !== under).toBe(false);
        });
      }
    });
    it('keep to the white keys and the signs of the key', () => {
      for (const lines of pieces) {
        const home = homeOf(lines[0]);
        for (const { n } of [0, 1].flatMap((p) => events(wholeOf(lines), p)))
          expect([0, 2, 4, 5, 7, 9, 11]).toContain(pc(n - home));
        for (const part of lines[0].parts)
          for (const { notes } of part.events)
            for (const x of notes)
              if (![0, 2, 4, 5, 7, 9, 11].includes(pc(x.n)))
                expect(!!x.flat).toBe((lines[0].signature ?? 0) < 0);
      }
    });
    it('lie under the hands', () => {
      for (const lines of pieces) {
        const whole = wholeOf(lines);
        const [tune, bass] = [0, 1].map((p) => events(whole, p).map((x) => x.n));
        expect(Math.max(...bass)).toBeLessThan(Math.min(...tune));
        expect(Math.max(...tune) - Math.min(...tune)).toBeLessThanOrEqual(12);
        if (way === 'guitar') {
          expect(Math.min(...bass) + low).toBeGreaterThanOrEqual(40);
          for (const { notes } of momentsOf(pressesOf(whole)))
            expect(held(notes.map((n) => n + low))).toBe(true);
        } else {
          expect(Math.max(...bass) - Math.min(...bass)).toBeLessThanOrEqual(12);
          expect(Math.min(...bass) + low).toBeGreaterThanOrEqual(36);
        }
      }
    });
    it('can be drawn', () => {
      for (const lines of pieces.slice(0, 30))
        for (const { width, height } of sheetOf(wholeOf(lines), { eight: way === 'guitar', meter: true })
          .lines)
          expect([width, height].every((x) => x > 5 && Number.isFinite(x))).toBe(true);
    });
  },
);
it('they get harder with the grade: a bass that holds, one that moves, and one that never rests', () => {
  for (const way of ['piano', 'guitar'] as const) {
    const [two, moving, eight] = (['two', 'moving', 'eight'] as const).map((step) => {
      const bass = all(step, way).map((lines) => events(wholeOf(lines), 1).length / (4 * lines.length));
      return bass.reduce((a, b) => a + b) / bass.length;
    });
    expect(two).toBe(1);
    expect(moving).toBeGreaterThan(two);
    expect(eight).toBeGreaterThan(moving);
  }
});
describe('where the hands meet, in grade 2', () => {
  it('first a bar for each, and never two notes at once', () => {
    for (const way of ['piano', 'guitar'] as const)
      for (const [line] of all('turns', way)) {
        expect(momentsOf(pressesOf(line)).every((m) => m.notes.length === 1)).toBe(true);
        expect([...new Set(events(line, 0).map((x) => Math.floor(x.at / 4)))]).toEqual([0, 2]);
        expect([...new Set(events(line, 1).map((x) => Math.floor(x.at / 4)))]).toEqual([1, 3]);
      }
  });
  it('then the waltz: the lowest note alone, and two together after it, twice', () => {
    for (const way of ['piano', 'guitar'] as const)
      for (const [line] of all('waltz', way)) {
        expect(line.bar).toBe(3);
        const chords = line.parts[way === 'piano' ? 1 : 0].events.filter((e) => e.notes.length > 1);
        expect(chords).toHaveLength(way === 'piano' ? 6 : 8);
        for (const { notes } of chords) expect(Math.abs(notes[1].n - notes[0].n)).toBeLessThanOrEqual(7);
      }
  });
});
