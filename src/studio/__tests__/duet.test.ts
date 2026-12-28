import { describe, expect, it } from 'vitest';
import {
  heardFrom,
  judgeDuet,
  lengthOf,
  linesOf,
  momentsOf,
  pressesOf,
  reachOf,
  typed,
  voice,
  wholeOf,
  writeDuet,
  type Duet,
  type Tap,
} from '../lesson/duet';

const two = (right: string, left: string, measured?: Parameters<typeof linesOf>[2]): Duet =>
  linesOf([typed({ right, left })], 'piano', measured)[0];
const notes = (abc: string) => voice(abc).map((e) => e.notes.map((x) => x.n));

describe('a voice typed as in the songbook', () => {
  it('has notes, chords, rests, lengths and triplets', () => {
    expect(notes("C, C c c' ^F _B")).toEqual([[-12], [0], [12], [24], [6], [10]]);
    expect(voice('C C2 C3 C/ C4').map((e) => e.beats)).toEqual([0.5, 1, 1.5, 0.25, 2]);
    expect(notes('[CEG]2 z2')).toEqual([[0, 4, 7], []]);
    expect(lengthOf(voice('(3CDE F2'))).toBe(2);
    expect(voice('_B')[0].notes[0].flat).toBe(true);
    expect(voice('^A')[0].notes[0].flat).toBeUndefined();
    expect(voice('x2')[0].silent).toBe(true);
  });
  it('holds what is tied, in a chord note by note, and strikes the rest', () => {
    const [, second] = voice('[C-E]2 [CF]2');
    expect(second.notes.map((x) => !!x.held)).toEqual([true, false]);
    // The same key again without a tie is struck again.
    expect(voice('C2 C2')[1].notes[0].held).toBeUndefined();
  });
  it('hands a tie on to the next line, which strikes it only when it is played alone', () => {
    const lines = linesOf(
      [typed({ right: 'E4', left: 'C,4-' }), typed({ right: 'F4', left: 'C,4' })],
      'piano',
    );
    expect(pressesOf(lines[1]).map((p) => p.n)).toEqual(expect.arrayContaining([5, -12]));
    expect(pressesOf(wholeOf(lines)).map((p) => [p.at, p.n])).toEqual(
      expect.arrayContaining([
        [0, 4],
        [0, -12],
        [2, 5],
      ]),
    );
    expect(pressesOf(wholeOf(lines))).toHaveLength(3);
  });
});

describe('two hands together', () => {
  const duet = two('E2 D2 C4', 'C,8');
  it('are pressed at the same moment where they begin together, and one key once', () => {
    expect(momentsOf(pressesOf(duet)).map((m) => [m.at, [...m.notes].sort((a, b) => a - b)])).toEqual([
      [0, [-12, 4]],
      [1, [2]],
      [2, [0]],
    ]);
    expect(reachOf(pressesOf(duet))).toEqual([-12, 4]);
    // Both hands on one key: it is one press.
    expect(pressesOf(two('C4', 'C4'))).toHaveLength(1);
  });
  it('one hand alone is asked for that hand alone', () => {
    expect(pressesOf(duet, ['left']).map((p) => p.n)).toEqual([-12]);
    expect(pressesOf(duet, ['right']).map((p) => p.n)).toEqual([4, 2, 0]);
  });
  it('sound as they are written, each hand as loud as it is asked to be', () => {
    const heard = heardFrom(duet, 60, 0.6, { right: 0.7, left: 0.3 });
    const loud = heard.notes.filter((n) => n.volume !== 0);
    expect(loud).toHaveLength(4);
    expect(new Set(loud.map((n) => n.volume)).size).toBe(2);
  });
  it('two voices that meet on one note press it once, for as long as the longer and as loud as the louder', () => {
    const heard = heardFrom(two('C4', 'C8'), 60, 1, { right: 0.7, left: 0.3 });
    expect(heard.notes.map((n) => [n.duration, n.volume])).toEqual([[expect.closeTo(4 * 0.96), 0.7]]);
  });
  it('a sign is written once in a bar, for all the voices of a staff together, and again where it is taken back', () => {
    const signs = (d: Duet) => writeDuet(d).map((p) => p.map((x) => x.sign ?? ''));
    expect(signs(two('^F2 ^F2 F2 G2 | ^F8', 'C,8 | C,8'))[0]).toEqual(['♯', '', '♮', '', '♯']);
    // The key signature says it already.
    expect(signs(two('^F4 F4', 'C,8', { signature: 1 }))[0]).toEqual(['', '♮']);
  });
});

describe('played with the beat', () => {
  const duet = two('C2 D2 E2 F2 | G2 F2 E2 D2 | C2 D2 E2 F2', 'C,8 | G,8 | C,8');
  const presses = pressesOf(duet);
  const [FROM, GAP] = [2, 0.6];
  const right = presses.map((p) => ({ n: p.n, beat: p.at }));
  const judge = (played: { n: number; beat: number }[], hands: ('right' | 'left')[] = ['right', 'left']) =>
    judgeDuet(
      played.map(({ n, beat }): Tap => ({ n, t: FROM + beat * GAP })),
      pressesOf(duet, hands),
      FROM,
      GAP,
    );
  it('is good when each key comes at its beat, however the two of a moment are ordered', () => {
    expect(judge(right).good).toBe(true);
    const [a, b, ...rest] = right;
    expect(judge([b, a, ...rest]).good).toBe(true);
    // A little early or late still counts.
    expect(judge(right.map((t, i) => ({ ...t, beat: t.beat + (i % 2 ? 0.12 : -0.12) }))).good).toBe(true);
  });
  it('says which hand did not come out', () => {
    const wrong = right.map((t, i) => (presses[i].hand === 'left' ? { ...t, n: t.n + 1 } : t));
    const { hands, good } = judge(wrong);
    expect(good).toBe(false);
    expect(Object.fromEntries(hands.map((h) => [h.hand, h.good]))).toEqual({ right: true, left: false });
  });
  it('is not good when nothing is pressed, nor when everything is a beat late', () => {
    expect(judge([])).toMatchObject({ good: false, tried: false });
    expect(judge(right.map((t) => ({ ...t, beat: t.beat + 1 }))).good).toBe(false);
  });
  it('a quick run does not make the long notes before it any harder', () => {
    const run = two('C4 E/ F/ E/ D/ C2', 'z8');
    const played = pressesOf(run).map((p) => ({ n: p.n, t: FROM + (p.at + (p.at ? 0 : 0.25)) * GAP }));
    // The first alone is late, by more than a sixteenth note's half: the player's own delay is not what explains it.
    const { presses: how } = judgeDuet(played, pressesOf(run), FROM, GAP);
    expect(how).toEqual([true, true, true, true, true, true]);
  });
  it('one hand is judged by itself', () => {
    expect(
      judge(
        right.filter((_, i) => presses[i].hand === 'left'),
        ['left'],
      ).good,
    ).toBe(true);
  });
});
