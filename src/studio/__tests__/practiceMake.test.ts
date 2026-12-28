import { describe, expect, it } from 'vitest';
import { triad } from '../lesson/chords';
import { columnsOf, layOut, type Beam } from '../lesson/layOut';
import { barAt, countedIn, exact, FEELS, starts, under } from '../lesson/pulse';
import { spell, write } from '../lesson/spelling';
import { gridOf, judgeTune, lengthOf, PACES, THIRD, type Sound, type Tune } from '../lesson/staff';
import {
  both,
  changing,
  CONSONANT,
  ends,
  FIGURES,
  gaps,
  HANDS_ON,
  HEAR,
  isChanging,
  isDark,
  line,
  linesOf,
  metered,
  METERS,
  names,
  NOTES,
  onsets,
  onTwo,
  orders,
  page,
  pairs,
  periods,
  seeded,
  beneath,
  taps,
  tunes,
  twoHands,
  values,
  voices,
  ways,
} from '../practice/make';
import { SUNG } from '../practice/makeHeard';
import { BUILT } from '../practice/makeBuilt';
import { HANDS } from '../practice/hands';
import {
  GRADES,
  nextIn,
  PRACTICES,
  READY,
  SKILLS,
  skillOf,
  STEPS,
  coreIn,
  TWO,
  type LineStep,
  type RhythmStep,
} from '../practice/skills';

/** Every exercise a learner can be given is made from a number: these are hundreds of them, for every step. */
const SEEDS = Array.from({ length: 250 }, (_, i) => i * 7919 + 3);
const RHYTHM = Object.keys(FIGURES) as RhythmStep[];
/** Two hands are not one line, and bars that change are made another way: they have tests of their own. */
const LINES = RHYTHM.filter((s) => s !== 'hands' && s !== 'both' && !isChanging(s));
const READ = Object.keys(NOTES) as LineStep[];
/** Two voices, eight bars and a page, and chords on two staves have tests of their own too. */
const ONE = READ.filter((s) => !['voices', 'long', 'chords', 'page'].includes(s));
const pc = (n: number) => ((n % 12) + 12) % 12;
const said = ({ notes, beats, ties }: Tune<Sound>) =>
  beats.map((b, i) => (notes[i] === null ? -b : b)).join() + (ties ? ` ~${ties.join()}` : '');
const sum = (xs: readonly number[]) => exact(xs.reduce((a, b) => a + Math.abs(b), 0));

describe('the steps', () => {
  it('are four for each skill in every grade, and in reading one more for two hands from the third, each with a maker of its own, three names and a grade', () => {
    const makers = {
      read: [...READ, ...TWO],
      rhythm: RHYTHM,
      sing: Object.keys(SUNG),
      build: Object.keys(BUILT),
      hand: Object.keys(HANDS),
    };
    expect(SKILLS.map((s) => [s.id, s.steps.length])).toEqual(
      ['read', 'rhythm', 'ear', 'sing', 'build', 'hand'].map((id) => [id, id === 'read' ? 26 : 20]),
    );
    for (const { id, steps } of SKILLS) {
      if (id !== 'ear')
        expect(new Set(steps.map((s) => s.id))).toEqual(new Set(makers[id].map((x) => `${id}.${x}`)));
      // In order: never back to an easier grade.
      expect(steps.map((s) => s.grade)).toEqual(steps.map((s) => s.grade).sort());
    }
    for (const { name, id } of STEPS) {
      expect(
        name.every((n) => n.trim()),
        id,
      ).toBe(true);
      expect(skillOf(id)!.steps.some((s) => s.id === id)).toBe(true);
    }
  });
  it('are there in every grade that is ready, for every skill, with a review at the end; the names saved are for good', () => {
    expect(GRADES).toEqual([1, 2, 3, 4, 5]);
    for (const grade of READY) {
      for (const skill of SKILLS) expect(coreIn(skill, grade).length).toBeGreaterThanOrEqual(3);
      expect(PRACTICES.filter((s) => s.grade === grade).at(-1)!.id).toBe(`review.${grade}`);
    }
    expect(PRACTICES.filter((s) => !READY.includes(s.grade))).toEqual([]);
    // Saved on learners' devices: one that goes missing here is work of theirs lost.
    expect(
      PRACTICES.map((s) => s.id)
        .sort()
        .join(' '),
    ).toMatchInlineSnapshot(
      `"build.aug build.blues build.cadences build.chords build.dim build.every build.intervals build.keys build.major build.melodic build.minor build.modes build.mood build.relatives build.seven build.sevenths build.signs build.steps build.three build.turned ear.augmented ear.bottom ear.cadences ear.chords ear.dictation ear.dominant ear.duet ear.every ear.five ear.intervals ear.kinds ear.mood ear.octave ear.scales ear.sevenths ear.sixths ear.steps ear.three ear.voices ear.write hand.alberti hand.arpeggio hand.both hand.broken hand.chromatic hand.far hand.fingers hand.keys hand.leap hand.left hand.loud hand.minor hand.pedal hand.plan hand.quiet hand.repeat hand.scale hand.sit hand.turned hand.turns read.alto read.bass read.black read.both read.chords read.clefs read.dark read.eight read.far read.five read.four read.grand read.keys read.long read.moving read.octave read.page read.sight read.signs read.skips read.tenor read.turn read.turns read.two read.voices read.waltz review.1 review.2 review.3 review.4 review.5 rhythm.across rhythm.bars rhythm.beat rhythm.both rhythm.compound rhythm.dot rhythm.eighths rhythm.halves rhythm.hands rhythm.long rhythm.meters rhythm.mixed rhythm.off rhythm.quick rhythm.rests rhythm.silent rhythm.sixteenths rhythm.small rhythm.three rhythm.ties rhythm.triplets sing.all sing.chord sing.clefs sing.five sing.four sing.free sing.harmonic sing.jumps sing.keys sing.melodic sing.minor sing.modes sing.octave sing.one sing.sight sing.signs sing.sixths sing.three sing.two sing.wide"`,
    );
  });
  it('go on from the first one still to do, whichever were done', () => {
    expect(nextIn(SKILLS[0].steps, {})?.id).toBe('read.five');
    expect(nextIn(SKILLS[0].steps, { 'read.five': 2, 'read.skips': 1 })?.id).toBe('read.octave');
    expect(nextIn(SKILLS[1].steps, Object.fromEntries(STEPS.map((s) => [s.id, 1])))).toBeUndefined();
  });
});

describe.each(LINES)('rhythm: %s', (step) => {
  const bars = ({ beats, bar }: Tune<Sound>) => {
    for (const [i, from] of starts(beats).entries())
      expect(Math.floor(exact(from / bar!))).toBe(Math.floor((from + beats[i] - 0.01) / bar!));
  };
  it('fills its bars, begins with a note and has what it is about', () => {
    const fresh = (t: Tune<Sound>) =>
      FIGURES[step].some((f) =>
        f.fresh.some((c) => `,${said({ ...t, ties: undefined })},`.includes(`,${c.join()},`)),
      );
    for (const seed of SEEDS) {
      const all = taps(step, seeded(seed));
      expect(all).toHaveLength(3);
      expect(new Set(all.map(said)).size).toBe(3);
      for (const t of all) {
        const { taps: count = 2 } = FIGURES[step].find((f) => f.bar === t.bar && f.unit === t.unit)!;
        expect(lengthOf(t)).toBe(count * t.bar!);
        bars(t);
        expect(t.notes[0]).toBe(4);
        expect(fresh(t), said(t)).toBe(true);
        const struck = onsets(t).length;
        expect(struck, said(t)).toBeGreaterThanOrEqual(3);
        // Four bars of 3/8 can be all short ones.
        expect(struck, said(t)).toBeLessThanOrEqual(step === 'meters' || step === 'small' ? 24 : 14);
      }
    }
  });
  it('can be tapped a little off and still be right, and beats alone are not enough where there is more to it', () => {
    for (const seed of SEEDS.slice(0, 80))
      for (const t of taps(step, seeded(seed))) {
        const gap = PACES[0] * FEELS[t.unit ?? 1].pace;
        const from = t.bar! * gap;
        for (const late of [0, 0.07]) {
          const hits = onsets(t).map((b, i) => ({
            t: from + b * gap + late + [0.03, -0.03, 0.01][i % 3],
            n: 0,
          }));
          expect(judgeTune(hits, t, from, gap, 'rhythm').good, said(t)).toBe(true);
        }
        // Every beat, and where eighth notes are counted, every one of those too.
        const { unit = 1 } = t;
        for (const each of unit === 1.5 ? [1, 1.5, 0.5] : [unit]) {
          const beats = Array.from({ length: lengthOf(t) / each }, (_, i) => i * each);
          // As good as the rhythm itself, but for a note or two that lasts.
          if (onsets(t).every((b) => beats.includes(b))) continue;
          const plain = beats.map((b) => ({ t: from + b * gap, n: 0 }));
          expect(judgeTune(plain, t, from, gap, 'rhythm').good, `${said(t)} by ${each}`).toBe(false);
        }
      }
  });
  it('two to tell apart are as long, and one is struck where the other is not', () => {
    for (const seed of SEEDS) {
      const all = pairs(step, seeded(seed));
      expect(all.map((x) => x.right).sort()).toEqual([0, 0, 1, 1]);
      for (const { from } of all) {
        expect(lengthOf(from[0])).toBe(lengthOf(from[1]));
        expect(onsets(from[0]).join()).not.toBe(onsets(from[1]).join());
      }
    }
  });
  it('nobody begins with an empty bar', () => {
    for (const seed of SEEDS)
      for (const { cells } of gaps(step, seeded(seed)).slice(0, 1)) expect(cells.length).toBeGreaterThan(1);
  });
  it('a hidden part has one answer, by counting or by ear', () => {
    for (const seed of SEEDS)
      for (const { cells, gap, options, bar, byEar } of gaps(step, seeded(seed))) {
        const what = JSON.stringify({ cells, gap, options });
        expect(gap, what).toBeGreaterThanOrEqual(0);
        expect(options.map(String), what).toContain(String(cells[gap]));
        expect(new Set(options.map(String)).size).toBe(options.length);
        expect(options.length, what).toBeGreaterThanOrEqual(2);
        expect(sum(cells.flat()) % bar, what).toBe(0);
        const others = sum(cells.flat()) - sum(cells[gap]);
        const fill = options.filter((o) => (others + sum(o)) % bar === 0);
        expect(fill.length, what).toBe(byEar ? options.length : 1);
      }
  });
  it('a bar to fill holds the beats its title names, in every question of a go', () => {
    for (const seed of SEEDS)
      for (const { cells, bar, byEar } of gaps(step, seeded(seed)))
        if (!byEar) expect([bar, sum(cells.flat())]).toEqual(step === 'three' ? [3, 3] : [4, 4]);
  });
  it('asks how long, with the answer among four in order', () => {
    for (const seed of SEEDS) {
      const all = values(step, seeded(seed));
      expect(all).toHaveLength(step === 'meters' ? 6 : 5);
      for (const { show, options, right, inEighths, bar, unit } of all) {
        expect(right).toBe(sum(show) * (inEighths ? 2 : 1 / (bar ? countedIn(unit) : 1)));
        expect(options).toContain(right);
        expect(new Set(options).size).toBe(4);
        expect([...options].sort((a, b) => a - b)).toEqual([...options]);
      }
    }
  });
  it('is heard first: whole bars, over a beat the screen is told of', () => {
    for (const t of HEAR[step]) {
      expect(lengthOf(t) % t.bar!).toBe(0);
      const beat = under(lengthOf(t), t.bar!, 1, t);
      expect(beat.length).toBe(lengthOf(t) + t.bar!);
      expect(beat.at.includes(0)).toBe(true);
    }
  });
});

describe('a tie', () => {
  it('joins two notes over a bar line or into the middle of the bar, never on both sides and never the last', () => {
    for (const seed of SEEDS)
      for (const { beats, bar, ties } of taps('ties', seeded(seed))) {
        expect(ties!.length).toBeGreaterThan(0);
        for (const i of ties!) {
          const at = starts(beats)[i];
          expect(
            at % bar! === 0 || (at % 2 === 0 && beats[i - 1] === 0.5),
            said({ notes: beats, beats, ties }),
          ).toBe(true);
          expect(ties).not.toContain(i - 1);
          expect(i).toBeLessThan(beats.length - 1);
        }
      }
  });
});

describe('bars that change', () => {
  const CHANGE = ['beat', 'bars'] as const;
  /** Every note ends in the bar it begins in, and a time signature stands wherever the bar is another. */
  const whole = (tune: Tune<Sound>, count: number) => {
    const from = starts(tune.beats);
    const bars = from.map((b) => barAt(b, tune));
    from.forEach((b, i) =>
      expect(exact(b + tune.beats[i] - bars[i].from), said(tune)).toBeLessThanOrEqual(bars[i].bar),
    );
    expect(new Set(bars.map((b) => b.from)).size, said(tune)).toBe(count);
    for (const { at } of tune.changes ?? []) expect(from).toContain(at);
    for (const [i, c] of (tune.changes ?? []).entries()) {
      const before = tune.changes![i - 1] ?? tune;
      expect([c.bar, c.unit]).not.toEqual([before.bar, before.unit]);
    }
  };
  it.each(CHANGE)('%s: to tap, in whole bars, each metre as it is asked', (step) => {
    for (const seed of SEEDS) {
      const all = taps(step, seeded(seed));
      expect(all).toHaveLength(3);
      for (const [i, tune] of all.entries()) {
        const meters = METERS[step][i % METERS[step].length];
        whole(tune, meters.length);
        expect(lengthOf(tune)).toBe(meters.reduce((n, m) => n + m.bar!, 0));
        expect(onsets(tune).length).toBeLessThanOrEqual(16);
        // On paper it can be laid out, with a figure at each change.
        const { placed } = layOut(write(tune), 'plain', 'line', { ...tune, meter: true });
        expect(placed.filter((p) => p.meter)).toHaveLength(tune.changes!.length);
        // Tapped as it stands it is right.
        const gap = PACES[0];
        const from = 4 * gap;
        const hits = onsets(tune).map((b, k) => ({ t: from + b * gap + [0.03, -0.03, 0.01][k % 3], n: 0 }));
        expect(judgeTune(hits, tune, from, gap, 'rhythm').good, said(tune)).toBe(true);
      }
    }
  });
  it.each(CHANGE)(
    '%s: two bars of one metre and two of another, each order asked before any comes again',
    (step) => {
      for (const seed of SEEDS) {
        const all = orders(step, seeded(seed));
        expect(new Set(all.slice(0, 3).map((x) => x.right)).size).toBe(3);
        for (const { tune, options, right } of all) {
          const [a, b] = options[right];
          expect(tune.changes).toEqual([{ at: 2 * a.bar!, ...b }]);
          expect([tune.bar, tune.unit]).toEqual([a.bar, a.unit]);
          expect(lengthOf(tune)).toBe(2 * a.bar! + 2 * b.bar!);
          whole(tune, 4);
        }
      }
    },
  );
  it.each(CHANGE)('%s: one bar alone can only be the metre it is', (step) => {
    for (const seed of SEEDS)
      for (const { tune, options, right } of metered(step, seeded(seed))) {
        const fits = options.filter((m) => m.bar === lengthOf(tune));
        expect(fits).toContain(options[right]);
        if (fits.length === 1) continue;
        // 3/4 and 6/8 are as long: what differs is where the beams and the notes fall.
        const at = starts(tune.beats);
        const half = at.includes(1.5);
        if (options[right].unit) expect(half, said(tune)).toBe(true);
        else
          expect(
            [1, 2].some((b) => at.includes(b)),
            said(tune),
          ).toBe(true);
      }
  });
  it('is made in the metres it is given', () => {
    const tune = changing('bars', [{ bar: 3 }, { bar: 2 }], seeded(7));
    expect([tune.bar, tune.changes]).toEqual([3, [{ at: 3, bar: 2 }]]);
  });
  it.each(CHANGE)('%s: heard first, over a beat the screen is told of', (step) => {
    for (const t of HEAR[step]) {
      whole(t, 4);
      expect(under(lengthOf(t), 0, 1, t).length).toBe(lengthOf(t));
    }
  });
});

describe('chords on two staves', () => {
  it('each has all three of its notes, one below middle C and three above', () => {
    expect(new Set(HANDS_ON.map((h) => h.root)).size).toBe(6);
    for (const { root, minor, notes } of HANDS_ON) {
      expect([...new Set(notes.map(pc))].sort()).toEqual([...new Set(triad(root, minor).map(pc))].sort());
      expect([...notes].sort((a, b) => a - b)).toEqual([...notes]);
      expect([notes[0] < 0, notes[1] >= 0]).toEqual([true, true]);
      expect(notes[0]).toBeGreaterThanOrEqual(-7);
      expect(notes[3]).toBeLessThanOrEqual(11);
    }
  });
  it('one to name is the only one of the three answers that fits, and none comes twice running', () => {
    for (const seed of SEEDS) {
      const all = onTwo(seeded(seed));
      expect(all).toHaveLength(5);
      expect(new Set(all.map((x) => x.hand.root)).size).toBe(5);
      for (const { hand, from, right } of all) {
        expect(from).toHaveLength(3);
        const fits = from.filter(([r, m]) => hand.notes.every((n) => triad(r, m).map(pc).includes(pc(n))));
        expect(fits).toEqual([from[right]]);
      }
    }
  });
  it('four broken ones fill four bars, the left hand first in each', () => {
    for (const seed of SEEDS)
      for (const { notes, beats, bar, clef } of tunes('chords', seeded(seed))) {
        expect([sum(beats), bar, clef]).toEqual([16, 4, 'grand']);
        notes.forEach((n, i) => expect(n < 0, notes.join()).toBe(i % 4 === 0));
        for (const i of [0, 4, 8, 12]) expect(new Set(notes.slice(i, i + 4).map(pc)).size).toBe(3);
        expect(pc(notes[12])).toBe(9);
      }
  });
});

describe('a page', () => {
  it('asks, answers, says something else and answers again, in three or four beats, and ends at home', () => {
    const bars = new Set<number>();
    for (const seed of SEEDS.slice(0, 120)) {
      const it = page(seeded(seed));
      const { notes, beats, bar = 4, lines, home, span } = it;
      bars.add(bar);
      expect(sum(lines)).toBe(notes.length);
      const parts = [0, 1, 2, 3].map((k) => linesOf(it, k, k + 1));
      for (const p of parts) {
        expect(sum(p.beats)).toBe(4 * bar);
        starts(p.beats).forEach((b, i) => expect((b % bar) + p.beats[i]).toBeLessThanOrEqual(bar));
      }
      expect([parts[3].notes, parts[3].beats]).toEqual([parts[1].notes, parts[1].beats]);
      expect(parts[2].notes).not.toEqual(parts[0].notes);
      expect([notes.at(-1), parts[1].notes.at(-1)].map((n) => pc(n! - home))).toEqual([0, 0]);
      expect(pc(parts[0].notes.at(-1)! - home)).not.toBe(0);
      for (const n of notes) {
        expect(n).toBeGreaterThanOrEqual(-(span?.under ?? 0));
        expect(n).toBeLessThanOrEqual(span?.over ?? 12);
      }
      for (let i = 1; i < notes.length; i++)
        expect(Math.abs(notes[i] - notes[i - 1]), notes.join()).toBeLessThanOrEqual(12);
      expect(write(it).some((x) => x.sign)).toBe(false);
      expect(linesOf(it, 0, 2).notes).toHaveLength(lines[0] + lines[1]);
      expect(beats).toHaveLength(notes.length);
    }
    expect([...bars].sort()).toEqual([3, 4]);
  });
});

describe('two voices', () => {
  const at = (tune: { notes: readonly number[]; beats: readonly number[] }, time: number) =>
    tune.notes[starts(tune.beats).filter((b) => b <= time).length - 1];
  const both2 = (v: ReturnType<typeof voices>) =>
    [...new Set([...starts(v.high.beats), ...starts(v.low.beats)])].sort((a, b) => a - b);
  const easy = (notes: readonly number[]) => {
    notes.forEach((n, i) => {
      if (!i) return;
      expect(n, notes.join()).not.toBe(notes[i - 1]);
      expect(Math.abs(n - notes[i - 1]), notes.join()).toBeLessThanOrEqual(5);
      if (i > 2) expect(n === notes[i - 2] && notes[i - 1] === notes[i - 3], notes.join()).toBe(false);
    });
  };
  it('are as long, never cross, sound well together wherever one of them moves, and come home on an octave', () => {
    for (const seed of SEEDS)
      for (const bars of [3, 4]) {
        const { high, low } = voices(seeded(seed), bars);
        expect([sum(high.beats), sum(low.beats)]).toEqual([bars * 4, bars * 4]);
        for (const time of both2({ high, low }))
          expect(CONSONANT, `${high.notes} / ${low.notes}`).toContain(at(high, time) - at(low, time));
        expect([high.notes.at(-1), low.notes.at(-1)]).toEqual([12, 0]);
        expect([11, 14]).toContain(high.notes.at(-2));
        easy(high.notes);
        easy(low.notes);
        for (const n of high.notes) expect(n).toBeGreaterThanOrEqual(7);
        for (const n of [...high.notes, ...low.notes]) expect(n).toBeLessThanOrEqual(14);
        for (const { beats } of [high, low])
          starts(beats).forEach((b, i) => expect((b % 4) + beats[i]).toBeLessThanOrEqual(4));
      }
  });
  it('never go side by side in fifths or octaves', () => {
    for (const seed of SEEDS) {
      const v = voices(seeded(seed), 4);
      const times = both2(v);
      times.forEach((time, i) => {
        if (!i) return;
        const [a, b] = [times[i - 1], time].map((x) => [at(v.high, x), at(v.low, x)]);
        const [was, is] = [a[0] - a[1], b[0] - b[1]];
        if (a[0] !== b[0] && a[1] !== b[1] && was === is) expect([7, 12]).not.toContain(is);
      });
    }
  });
  it('one of two notes to name: thirds to twelfths apart, its own name among three', () => {
    for (const seed of SEEDS) {
      const all = both(seeded(seed));
      expect(all.map((x) => x.upper)).toEqual([true, false, true, false, true, false]);
      for (const { high, low, upper, from } of all) {
        expect(CONSONANT).toContain(high - low);
        expect(from).toContain(upper ? high : low);
        expect(new Set(from.map(pc)).size).toBe(3);
      }
    }
  });
});

describe('eight bars', () => {
  it('four that ask and four that answer, which begin alike; the first stops on the way, the second comes home', () => {
    for (const seed of SEEDS.slice(0, 120))
      for (const { notes, beats, half, signature = 0, span } of periods(seeded(seed))) {
        const [first, then] = [beats.slice(0, half), beats.slice(half)];
        expect([sum(first), sum(then), notes.length]).toEqual([16, 16, beats.length]);
        for (const line of [first, then])
          starts(line).forEach((b, i) => expect((b % 4) + line[i]).toBeLessThanOrEqual(4));
        const home = pc(7 * signature);
        expect(pc(notes.at(-1)!)).toBe(home);
        expect([2, 7, 11]).toContain(pc(notes[half - 1] - home));
        const bar = starts(first).filter((b) => b < 4).length;
        expect(notes.slice(half, half + bar)).toEqual(notes.slice(0, bar));
        expect(then.slice(0, bar)).toEqual(first.slice(0, bar));
        for (const n of notes) {
          expect(n).toBeGreaterThanOrEqual(-(span?.under ?? 0));
          expect(n).toBeLessThanOrEqual(span?.over ?? 12);
        }
        expect(write({ notes, beats, signature }).some((x) => x.sign)).toBe(false);
      }
  });
  it('the ends of some: two whole bars, as many at home as not', () => {
    for (const seed of SEEDS.slice(0, 120)) {
      const all = ends(seeded(seed));
      expect(all.filter((x) => x.home)).toHaveLength(2);
      for (const { tune, home, notes, beats } of all) {
        expect(sum(beats)).toBe(8);
        expect(notes).toHaveLength(beats.length);
        expect(pc(notes.at(-1)!) === pc(7 * (tune.signature ?? 0))).toBe(home);
      }
    }
  });
});

describe('two hands', () => {
  it('both moving: in turn it is one or the other that has more to do, the last in 6/8', () => {
    for (const seed of SEEDS) {
      const all = twoHands(seeded(seed), 3, 'both');
      expect(all.map(({ high }) => [high.bar, high.unit])).toEqual([
        [4, undefined],
        [4, undefined],
        [3, 1.5],
      ]);
      all.forEach(({ high, low }, i) => {
        expect([lengthOf(high), lengthOf(low)]).toEqual([2 * high.bar!, 2 * high.bar!]);
        const [x, y] = i === 1 ? [onsets(low), onsets(high)] : [onsets(high), onsets(low)];
        expect([x[0], y[0]]).toEqual([0, 0]);
        expect(x.filter((b) => !y.includes(b)).length).toBeGreaterThan(1);
        expect(y.some((b) => !x.includes(b))).toBe(true);
      });
    }
  });
  it('each a line that fills its bars, begun together, one with notes where the other has none', () => {
    for (const seed of SEEDS) {
      const all = twoHands(seeded(seed));
      expect(all.map((d) => d.high.bar)).toEqual([4, 3, 4]);
      for (const { high, low } of all) {
        expect(lengthOf(high)).toBe(2 * high.bar!);
        expect(lengthOf(low)).toBe(2 * high.bar!);
        const [x, y] = [onsets(high), onsets(low)];
        expect([x[0], y[0]]).toEqual([0, 0]);
        expect(x.filter((b) => !y.includes(b)).length).toBeGreaterThan(1);
        expect(y.length).toBeGreaterThan(2);
      }
      const under = beneath(seeded(seed));
      expect(lengthOf(under)).toBe(8);
      expect(onsets(under)[0]).toBe(0);
    }
  });
  it('what sounds together stands one over the other, and the notes of neither touch', () => {
    for (const seed of SEEDS)
      for (const { high, low } of twoHands(seeded(seed))) {
        const lines = [write(high), write(low)];
        const columns = columnsOf(lines, { bar: high.bar, meter: true });
        const [up, down] = lines.map((l) =>
          layOut(l, 'plain', 'line', { bar: high.bar, meter: true, columns }),
        );
        const at = starts(low.beats);
        starts(high.beats).forEach((b, i) => {
          const k = at.indexOf(b);
          if (k >= 0) expect(up.placed[i].left).toBeCloseTo(down.placed[k].left, 5);
        });
        for (const { placed } of [up, down])
          placed.forEach((p, i) => i && expect(p.left).toBeGreaterThan(placed[i - 1].left + 1.5));
      }
  });
});

describe.each(ONE)('reading: %s', (step) => {
  const kinds = NOTES[step];
  const inView = (notes: readonly number[], span?: { under?: number; over?: number }) => {
    for (const n of notes) {
      expect(n).toBeGreaterThanOrEqual(-(span?.under ?? 0));
      expect(n).toBeLessThanOrEqual(span?.over ?? 12);
    }
  };
  /** Named after its key, or by where it goes: never two signs for one key in a line. */
  const spelt = (notes: readonly number[], flats?: readonly number[], signature = 0) => {
    // In a minor key the raised seventh is the one note with a sign of its own, and goes home.
    if (isDark({ notes, signature }) && ['dark', 'signs', 'four'].includes(step)) {
      const home = pc(notes.at(-1)!);
      const signed = write({ notes, flats, signature }).flatMap((x, i) => (x.sign ? [i] : []));
      expect(notes.some((n) => pc(n - home) === 11)).toBe(true);
      for (const i of signed) if (pc(notes[i] - home) === 11) expect(notes[i + 1]).toBe(notes[i] + 1);
      // Else only a natural where it is lowered again.
      for (const i of signed) expect([10, 11]).toContain(pc(notes[i] - home));
      return;
    }
    const signs = new Set(notes.map((n) => spell(n, flats).accidental).filter(Boolean));
    expect(signs.size).toBeLessThanOrEqual(1);
    // In a key every black key is one of its own signs, so nothing is written before a note.
    if (signature) expect(write({ notes, flats, signature }).some((x) => x.sign)).toBe(false);
  };
  it('a line is eight notes in view, ends at home and has what the step is about', () => {
    for (const seed of SEEDS) {
      const { notes, flats, signature, span } = line(step, seeded(seed));
      expect(notes).toHaveLength(8);
      inView(notes, span);
      spelt(notes, flats, signature);
      expect(kinds.some((k) => pc(k.home) === pc(notes.at(-1)!))).toBe(true);
      if (step === 'black')
        expect(notes.filter((n) => [1, 3, 6, 8, 10].includes(pc(n))).length).toBeGreaterThan(1);
      for (let i = 2; i < 8; i++)
        expect(new Set(notes.slice(i - 2, i + 1)).size, notes.join()).toBeGreaterThan(1);
    }
  });
  it('a tune is four whole bars, is not home half-way and is at the end', () => {
    for (const seed of SEEDS) {
      const all = tunes(step, seeded(seed));
      expect(all).toHaveLength(2);
      for (const { notes, beats, bar, span, flats, signature } of all) {
        expect(notes).toHaveLength(beats.length);
        expect(sum(beats)).toBe(4 * bar!);
        inView(notes, span);
        spelt(notes, flats, signature);
        const home = pc(notes.at(-1)!);
        const mine = kinds.filter((k) => (k.signature ?? 0) === (signature ?? 0));
        expect(mine.map((k) => pc(k.home))).toContain(home);
        expect(pc(notes[starts(beats).filter((b) => b < 2 * bar!).length - 1])).not.toBe(pc(home));
        expect(notes.length).toBeLessThanOrEqual(15);
        if (step !== 'black')
          for (let i = 1; i < notes.length; i++) expect(Math.abs(notes[i] - notes[i - 1])).not.toBe(6);
      }
    }
  });
  it('asks for a name among three, none twice, not the same note again, and the middle one is no safe guess', () => {
    const where = [0, 0, 0];
    for (const seed of SEEDS) {
      const all = names(step, seeded(seed), 6, true);
      all.forEach(({ note, from, flats }, i) => {
        expect(from).toContain(note);
        expect(from).toHaveLength(3);
        expect(new Set(from.map((n) => Object.values(spell(n, flats)).join(''))).size).toBe(3);
        if (i) expect(note).not.toBe(all[i - 1].note);
        where[from.indexOf(note)]++;
      });
    }
    for (const n of where) expect(n / (SEEDS.length * 6)).toBeLessThan(0.6);
  });
});

describe('step, skip or the same', () => {
  it('has some of each', () => {
    for (const seed of SEEDS) {
      const by = ways(seeded(seed)).map(([a, b]) =>
        Math.abs(layOut([{ n: a }], 'plain').placed[0].at * 2 - layOut([{ n: b }], 'plain').placed[0].at * 2),
      );
      expect([...by].sort()).toEqual([0, 1, 1, 2, 2, 3]);
    }
  });
});

describe('on paper', () => {
  const written = ({ notes, beats }: Tune<Sound>) => notes.map((n, i) => ({ n, beats: beats[i] }));
  const beamsOf = (beats: number[], unit?: number) =>
    layOut(
      written({
        notes: beats.map((b) => (b < 0 ? null : 4)),
        beats: beats.map(Math.abs),
      }),
      'plain',
      'line',
      {
        bar: 3,
        unit,
      },
    ).placed.map((p) => (('beams' in p && p.beams) || []).map((b) => b.level).join(''));
  it('sixteenths share two beams, a longer note among them one, in every order', () => {
    expect(beamsOf([0.25, 0.25, 0.25, 0.25])).toEqual(['0111', '', '', '']);
    expect(beamsOf([0.5, 0.25, 0.25])).toEqual(['01', '', '']);
    expect(beamsOf([0.25, 0.25, 0.5])).toEqual(['01', '', '']);
    expect(beamsOf([0.75, 0.25])).toEqual(['01', '']);
    // The short one's second beam is a stub towards the long one.
    const [first] = layOut(written({ notes: [4, 4], beats: [0.75, 0.25] }), 'plain').placed;
    const [whole, stub] = ('beams' in first && first.beams) as unknown as Beam[];
    expect(stub.from[0]).toBe(whole.to[0]);
    expect(stub.to[0]).toBeLessThan(stub.from[0]);
    expect(stub.to[0]).toBeGreaterThan(whole.from[0]);
  });
  it('eighth notes go in twos, in 6/8 in threes, and a triplet has its number', () => {
    expect(beamsOf([0.5, 0.5, 0.5, 0.5, 0.5, 0.5])).toEqual(['0', '', '0', '', '0', '']);
    expect(beamsOf([0.5, 0.5, 0.5, 0.5, 0.5, 0.5], 1.5)).toEqual(['0', '', '', '0', '', '']);
    const [first] = layOut(written({ notes: [4, 4, 4], beats: [THIRD, THIRD, THIRD] }), 'plain').placed;
    expect('three' in first && first.three).toBeTruthy();
    expect(gridOf({ beats: [1, THIRD, THIRD, THIRD] })).toBe(THIRD);
    expect(starts([THIRD, THIRD, THIRD, 1, THIRD, THIRD, THIRD])).toEqual([
      0,
      1 / 3,
      2 / 3,
      1,
      2,
      7 / 3,
      8 / 3,
    ]);
  });
  it('the bass clef reads C on its second space, F on its fourth line, G on its first and middle C above', () => {
    const at = (n: number) => layOut([{ n }], 'plain', 'line', { clef: 'bass' }).placed[0].at;
    expect([0, 5, -5, 12].map(at)).toEqual([1.5, 3, 0, 5]);
  });
  it('a note far from the staff keeps room above and below, and its stem reaches the staff', () => {
    for (const n of [-5, 24]) {
      const { y, height, placed } = layOut([{ n, beats: 1 }], 'plain');
      const { at, tip } = placed[0];
      expect(y(at)).toBeGreaterThan(5);
      expect(y(at)).toBeLessThan(height * 10 - 5);
      expect(tip).toBe(2);
    }
  });
});
