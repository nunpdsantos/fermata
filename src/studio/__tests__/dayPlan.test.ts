import { describe, expect, it } from 'vitest';
import { COURSE, EARNED, gradeOf, LEVELS, type Lesson, type SongId } from '../front/course';
import {
  dayOf,
  kept,
  plan,
  readDay,
  readWhen,
  rowsOf,
  songKept,
  SPACES,
  ticked,
  type Learner,
  type Thing,
} from '../front/dayPlan';
import { GRADES, PRACTICES, STEPS, type PracticeId } from '../practice/skills';

type Id = (typeof STEPS)[number]['id'];
const DAY = 20_000;
const upTo = (n: number) => (l: Lesson) => COURSE.findIndex((x) => x.id === l.id) < n;
/** Somebody who has done so many lessons, and all the exercises that go with them. */
const learner = (lessons: number, more: Partial<Learner> = {}): Learner => {
  const last = COURSE[Math.max(0, lessons - 1)];
  return {
    level: (COURSE[lessons] ?? COURSE.at(-1)!).level,
    last: last.open,
    done: upTo(lessons),
    steps: Object.fromEntries(
      STEPS.filter((s) => COURSE.findIndex((l) => l.open === s.after) < lessons).map((s) => [s.id, 1]),
    ),
    passed: [],
    when: {},
    known: [],
    timed: [],
    halfway: [],
    way: 'piano',
    ...more,
  };
};
const slots = (things: readonly Thing[]) => things.map((t) => t.slot);

describe('the day', () => {
  it('is the one on the clock of the wall, whatever the hour', () => {
    expect(dayOf(new Date(2026, 11, 28, 0, 5))).toBe(dayOf(new Date(2026, 11, 28, 23, 55)));
    expect(dayOf(new Date(2026, 11, 29, 0, 5))).toBe(dayOf(new Date(2026, 11, 28, 12)) + 1);
  });
});

describe('when an exercise comes back', () => {
  it('waits longer each time it goes well, and never longer than the longest', () => {
    let at = kept(undefined, DAY, 0, 6);
    let day = DAY;
    const waits = [];
    for (let i = 0; i < 7; i++) {
      waits.push(SPACES[at[1]]);
      day += SPACES[at[1]];
      at = kept(at, day, 1, 6);
    }
    expect(waits).toEqual([3, 7, 16, 35, 35, 35, 35]);
  });
  it('the first time, comes back tomorrow only if it did not go well', () => {
    expect([0, 6, 7, 13].map((slips) => SPACES[kept(undefined, DAY, slips, 6)[1]])).toEqual([3, 3, 1, 1]);
  });
  it('comes back tomorrow when it went badly, and as soon as before when it went so-so', () => {
    expect(kept([DAY, 3], DAY + 16, 13, 6)).toEqual([DAY + 16, 0]);
    expect(kept([DAY, 3], DAY + 16, 8, 6)).toEqual([DAY + 16, 3]);
    expect(kept([DAY, 3], DAY + 16, 6, 6)).toEqual([DAY + 16, 4]);
  });
  it('done again before its time says nothing new', () => {
    expect(kept([DAY, 2], DAY + 2, 0, 6)).toEqual([DAY + 2, 2]);
  });
});

describe('the plan', () => {
  it('has three or four things at every place of the course, each once, on both instruments', () => {
    for (const way of ['piano', 'guitar'] as const)
      for (let n = 1; n < COURSE.length; n++) {
        const who = learner(n, { way });
        const rows = rowsOf(plan(who, DAY), who);
        const why = `${way} ${COURSE[n].id}`;
        expect(rows.length, why).toBeGreaterThanOrEqual(3);
        expect(rows.length, why).toBeLessThanOrEqual(4);
        expect(new Set(rows.map((r) => r.id)).size, why).toBe(rows.length);
        expect(rows.find((r) => r.slot === 'lesson')!.id, why).toBe(COURSE[n].open);
        for (const { kind, id } of rows)
          if (kind === 'song') expect(id, why).not.toMatch(way === 'piano' ? /^thumb-/ : /^hands-/);
      }
  });
  it('begins with what has waited longest past its time, and leaves out what has not come yet', () => {
    const ids = Object.keys(learner(8).steps) as (typeof STEPS)[number]['id'][];
    const when = Object.fromEntries(ids.map((id) => [id, [DAY - 1, 2] as const]));
    const of = (more: Learner['when']) =>
      plan(learner(8, { when: { ...when, ...more } }), DAY).find((t) => t.slot === 'again')?.id;
    expect(of({})).toBeUndefined();
    expect(of({ [ids[0]]: [DAY - 2, 0], [ids[1]]: [DAY - 9, 0] })).toBe(ids[1]);
    // One from before anybody wrote down when it was done waits behind the rest.
    const { [ids[0]]: _, ...rest } = when;
    expect(plan(learner(8, { when: rest }), DAY).find((t) => t.slot === 'again')?.id).toBe(ids[0]);
  });
  it('warms the hands up: what they have not learnt yet, then what has waited longest, never twice in a day', () => {
    const warm = (more: Partial<Learner>) => plan(learner(12, more), DAY).find((t) => t.slot === 'warm')?.id;
    // Of grade 1, whose lessons are done as far as these go.
    const of = (...ids: Id[]) => Object.fromEntries(ids.map((id) => [id, 1]));
    expect(warm({ steps: {} })).toBe('hand.own');
    // Gone past, it is not asked for every day.
    expect(warm({ steps: {}, passed: ['hand.own', 'hand.sit'] })).toBe('hand.fingers');
    const known = of('hand.own', 'hand.sit', 'hand.fingers', 'hand.left');
    const passed: Id[] = ['hand.turns'];
    // How to sit is known once seen: what is played comes back.
    expect(warm({ steps: known, passed, when: { 'hand.sit': [DAY - 40, 0] } })).toBe('hand.left');
    expect(warm({ steps: known, passed, when: { 'hand.left': [DAY, 0] } })).toBeUndefined();
  });
  it('has a song: one left half-way, else one still to play with the beat, else the next one earned', () => {
    const who = learner(16);
    const song = (more: Partial<Learner>) =>
      plan({ ...who, ...more }, DAY).find((t) => t.slot === 'song')?.id as SongId;
    const first = song({});
    expect(gradeOf(first)).toBe(1);
    expect(upTo(16)(COURSE.find((l) => l.open === EARNED[first])!)).toBe(true);
    const [a, b] = (Object.keys(EARNED) as SongId[]).filter((id) => !/^(hands|thumb)-/.test(id));
    expect(song({ known: [a], timed: [] })).toBe(a);
    expect(song({ known: [a], timed: [], halfway: [b] })).toBe(b);
    expect(song({ known: [first], timed: [first] })).not.toBe(first);
  });
});

describe('followed day after day', () => {
  it.each(['piano', 'guitar'] as const)(
    'on the %s an exercise comes within days of its lesson, and no two mornings running begin with the same one unless it is due',
    (way) => {
      const done = new Set<string>(['tune']);
      const taught: Record<string, number> = { tune: DAY };
      const first: Partial<Record<PracticeId, number>> = {};
      let day = DAY;
      let who: Learner = { ...learner(1), steps: {}, way, done: (l) => done.has(l.open) };
      for (const grade of GRADES) {
        const from = day;
        who = { ...who, level: LEVELS.findIndex((l) => l.grade === grade) };
        const warm: (string | undefined)[] = [];
        /** All of the grade: after the last one the days go on. */
        const over = () =>
          PRACTICES.every((s) => s.grade !== grade || s.extra || who.steps[s.id]) &&
          COURSE.every((l) => LEVELS[l.level].grade !== grade || done.has(l.open));
        for (let things = plan(who, day); !over(); things = plan(who, ++day)) {
          expect(things.length, `grade ${grade}, day ${day - from}`).toBeGreaterThanOrEqual(3);
          expect(things.length).toBeLessThanOrEqual(4);
          expect(day - from, `grade ${grade} has an end`).toBeLessThan(40);
          warm.push(things.find((t) => t.slot === 'warm')?.id);
          for (let row = rowsOf(things, who)[0]; row;) {
            const { kind, id } = row;
            things = [...ticked(things, kind, id, who)];
            if (kind === 'lesson') {
              const { open, level } = COURSE.find((l) => l.open === id)!;
              done.add(open);
              taught[open] = day;
              who = { ...who, last: open, level };
            } else if (kind === 'song')
              who = {
                ...who,
                known: [...who.known, id as SongId],
                timed: [...who.timed, id as SongId],
              };
            else {
              const it = id as PracticeId;
              first[it] ??= day;
              who = {
                ...who,
                steps: { ...who.steps, [it]: (who.steps[it] ?? 0) + 1 },
                when: { ...who.when, [it]: kept(who.when[it], day, 0, 4) },
              };
            }
            row = rowsOf(things, who).find((r) => !r.done)!;
          }
        }
        for (const s of STEPS.filter((s) => s.grade === grade && !s.extra))
          expect(first[s.id]! - taught[s.after], `${s.id} after ${s.after}`).toBeLessThanOrEqual(7);
        warm.forEach((id, i) => {
          if (id && i > 1) expect(new Set(warm.slice(i - 2, i + 1)).size, `${id}, day ${i}`).not.toBe(1);
        });
      }
    },
  );
});

describe('after the last grade', () => {
  const steps = Object.fromEntries(PRACTICES.map((s) => [s.id, 1]));
  const all: Learner = { ...learner(1), level: LEVELS.length - 1, steps, done: () => true };
  it('there is still something each day: the hands, something to read, something else, and a piece', () => {
    const seen = new Set<string | undefined>();
    let { when } = all;
    for (let day = DAY; day < DAY + 14; day++) {
      const things = plan({ ...all, when }, day);
      const of = (slot: string) => things.find((t) => t.slot === slot)?.id;
      expect(of('warm')).toMatch(/^hand\./);
      expect(of('owed')).toMatch(/^read\./);
      expect(of('again')).toMatch(/^(rhythm|ear|sing|build)\./);
      expect(of('song')).toBeTruthy();
      expect(new Set(things.map((t) => t.id)).size).toBe(4);
      for (const { id } of things.slice(0, 3))
        when = { ...when, [id!]: kept(when[id as PracticeId], day, 0, 4) };
      seen.add(of('owed'));
    }
    // A fortnight reads more than a handful of things.
    expect(seen.size).toBeGreaterThan(5);
  });
  it('a song played with the beat comes back: after a week, or sooner if it did not go at the first try', () => {
    expect(songKept(undefined, DAY, 0)).toEqual([DAY, 2]);
    expect(songKept(undefined, DAY, 2)).toEqual([DAY, 1]);
    const [id] = (Object.keys(EARNED) as SongId[]).filter(
      (id) => gradeOf(id) === 5 && !/^(hands|thumb)-/.test(id),
    );
    const who: Learner = { ...all, known: [id], timed: [id], days: { [id]: [DAY - 7, 2] } };
    const song = (day: number) => plan(who, day).find((t) => t.slot === 'song')!.id;
    // One day in three is for one of those; the others for what is new.
    const days = [0, 1, 2].map((i) => song(DAY + i));
    expect(days.filter((x) => x === id)).toHaveLength(1);
    expect(plan({ ...who, days: { [id]: [DAY - 3, 2] } }, DAY + 1).some((t) => t.id === id)).toBe(false);
  });
  it('with several exercises waiting has no new lesson, but one left half-way stays', () => {
    const n = COURSE.findIndex(
      (_, i) => i && !slots(plan(learner(i, { steps: {} }), DAY)).includes('lesson'),
    );
    expect(n).toBeGreaterThan(0);
    const who = learner(n, { steps: {} });
    const day = plan({ ...who, begun: (l) => l.id === COURSE[n].id }, DAY);
    expect(slots(day)).toContain('lesson');
    expect(day.length).toBeLessThanOrEqual(4);
  });
  it('never has the same thing twice', () => {
    const songs = Object.keys(EARNED) as SongId[];
    const days = Object.fromEntries(songs.map((id) => [id, [DAY, 0] as const]));
    for (const grade of GRADES) {
      const lessons = COURSE.filter((l) => LEVELS[l.level].grade <= grade).length;
      const own = STEPS.filter((s) => s.grade === grade);
      for (const a of own)
        for (const b of own) {
          const who = learner(lessons, {
            level: COURSE[lessons - 1].level,
            known: songs,
            timed: songs,
            days,
          });
          const steps = Object.fromEntries(
            Object.entries(who.steps).filter(([id]) => id !== a.id && id !== b.id),
          );
          const when = Object.fromEntries(Object.keys(steps).map((id) => [id, [DAY, 0] as const]));
          const ids = plan({ ...who, steps, when }, DAY).flatMap((t) => t.id ?? []);
          expect(new Set(ids).size, `${a.id}, ${b.id}: ${ids}`).toBe(ids.length);
        }
    }
  });
  it('one played before anybody wrote down when comes back too, after those with a day', () => {
    const [a, b] = (Object.keys(EARNED) as SongId[]).filter(
      (id) => gradeOf(id) === 5 && !/^(hands|thumb)-/.test(id),
    );
    const every = Object.keys(EARNED) as SongId[];
    const song = (who: Learner) =>
      [0, 1, 2].map((i) => plan(who, DAY + i).find((t) => t.slot === 'song')?.id);
    expect(song({ ...all, known: every, timed: every }).every(Boolean)).toBe(true);
    const back = song({ ...all, known: [a, b], timed: [a, b], days: { [b]: [DAY - 9, 2] } });
    expect([back.includes(b), back.includes(a)]).toEqual([true, false]);
  });
  it('an earlier grade has no such days: the next one is there', () => {
    const level = LEVELS.findIndex((l) => l.grade === 2);
    expect(plan({ ...all, level }, DAY)).toEqual([]);
  });
  it('what came back well three times leaves its place to what is harder', () => {
    const old = { 'read.five': [DAY - 60, 3], 'ear.duet': [DAY - 40, 0] } as Learner['when'];
    const when = { ...Object.fromEntries(PRACTICES.map((s) => [s.id, [DAY, 4]])), ...old };
    expect(plan({ ...all, when }, DAY).find((t) => t.slot === 'again')!.id).toBe('ear.duet');
  });
});

describe('a thing that is done', () => {
  const who = learner(1);
  const things = plan(who, DAY);
  it('has its tick, and the day keeps what it was', () => {
    const at = slots(things).indexOf('lesson');
    const now = ticked(things, 'lesson', 'high', who);
    expect(now[at]).toEqual({ slot: 'lesson', id: 'high', done: true });
    // The next lesson of the day is the one after it, not the same one again.
    const after = { ...who, done: upTo(2), last: 'high' as const };
    const rows = rowsOf(now, after).filter((r) => r.slot === 'lesson');
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
  it('is any lesson, if it was another; but not an exercise that is not in the day', () => {
    expect(ticked(things, 'lesson', 'mood', who).filter((t) => t.done)).toHaveLength(1);
    expect(ticked(things, 'practice', 'read.octave', who)).toBe(things);
  });
});

describe('an exercise for the hands', () => {
  const [hand] = STEPS.filter((s) => s.id.startsWith('hand.'));
  const things: Thing[] = [{ slot: 'warm', id: hand.id, done: true }, { slot: 'lesson' }];
  it('done on the piano is still to do on the guitar', () => {
    const piano = learner(3, { when: { [hand.id]: [DAY, 0] } });
    expect(rowsOf(things, piano, DAY)[0].done).toBe(true);
    const guitar = learner(3, { way: 'guitar' });
    expect(rowsOf(things, guitar, DAY)[0]).toEqual({ slot: 'warm', id: hand.id, kind: 'practice' });
    expect(rowsOf(things, { ...guitar, when: { [hand.id]: [DAY - 1, 0] } }, DAY)[0].done).toBeUndefined();
    // Gone past there, it does not come back for the ✓ it has on the piano.
    expect(rowsOf(things, { ...guitar, passed: [hand.id] }, DAY).map((r) => r.slot)).toEqual(['lesson']);
  });
});

describe('what was saved', () => {
  it('comes back as it was, and anything else is left out', () => {
    const who = learner(8);
    const day = { day: DAY, of: { 1: ticked(plan(who, DAY), 'lesson', COURSE[8].open, who) } };
    expect(readDay(JSON.parse(JSON.stringify(day)))).toEqual(day);
    for (const bad of [null, 3, {}, { day: 'x', of: {} }, { day: 1 }]) expect(readDay(bad)).toBeNull();
    expect(readDay({ day: DAY, of: { 1: [{ slot: 'again', id: 'gone.now' }], 2: 'x' } })).toEqual({
      day: DAY,
      of: {},
    });
    // The day of a grade's last piece has nothing more in it; an exercise is no song.
    expect(readDay({ day: DAY, of: { 5: [] } })).toEqual({ day: DAY, of: { 5: [] } });
    expect(readDay({ day: DAY, of: { 1: [{ slot: 'song', id: 'read.five' }] } })!.of).toEqual({});
    expect(readDay({ day: DAY, of: { 1: [{ slot: 'warm', id: 'joy' }] } })!.of).toEqual({});
    expect(readDay({ day: DAY, of: { 1: [{ slot: 'again', id: 'joy' }] } })!.of[1]).toHaveLength(1);
    expect(readWhen({ 'read.five': [DAY, 2], 'gone.now': [DAY, 0], 'read.four': [DAY, 9] })).toEqual({
      'read.five': [DAY, 2],
    });
    expect(readWhen('x')).toEqual({});
  });
});
