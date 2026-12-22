import { describe, expect, it } from 'vitest';
import { readSymbol } from '../../components/explore/progression/progressionModel';
import { noteToString } from '../../core/types/music';
import { guitarVoicings, nearestGrip, interpret, spelledNotes, type Voicing } from '../music';

/** The open and barre shapes every beginner's chart prints, written out by hand: frets from the 6th string to the 1st. */
const STANDARD: Record<string, string> = {
  C: 'x32010',
  D: 'xx0232',
  E: '022100',
  F: '133211',
  G: '320003',
  A: 'x02220',
  Am: 'x02210',
  Em: '022000',
  Dm: 'xx0231',
  Bm: 'x24432',
  C7: 'x32310',
  D7: 'xx0212',
  E7: '020100',
  G7: '320001',
  A7: 'x02020',
  B7: 'x21202',
  Fmaj7: 'xx3210',
  Am7: 'x02010',
};
const chart = ({ stops }: Voicing) =>
  [0, 1, 2, 3, 4, 5].map((row) => stops.find((s) => s.row === row)?.fret ?? 'x').join('');
const voicings = (symbol: string, capo = 0) =>
  guitarVoicings(interpret(readSymbol(symbol)!, 0).actual, 'standard', capo);

describe('Studio opens a guitar chord on the shape players know', () => {
  it.each(Object.entries(STANDARD))('%s is %s', (symbol, shape) => {
    expect(chart(voicings(symbol)[0])).toBe(shape);
  });
  it('moves the same shapes up with a capo: B♭ with a capo on 3 is the G shape', () => {
    expect(chart(voicings('Bb', 3)[0])).toBe('653336');
  });
  it.each([
    ['E', 'E G# B'],
    ['Am', 'A C E'],
    ['C/E', 'E G C'],
    ['C/D', 'D C E G'],
    ['G7', 'G B D F'],
  ])('names the notes of %s once each, from the bass up the chord: %s', (symbol, names) => {
    const { actual } = interpret(readSymbol(symbol)!, 0);
    const [grip] = guitarVoicings(actual, 'standard', 0);
    expect(spelledNotes(actual, grip).map(noteToString).join(' ')).toBe(names);
  });
  it('keeps the hand in place between major and minor', () => {
    for (const [from, to, shape] of [
      ['E', 'Em', '022000'],
      ['A', 'Am', 'x02210'],
      ['D', 'Dm', 'xx0231'],
    ]) {
      const next = voicings(to);
      expect(chart(next[nearestGrip(voicings(from)[0], next)])).toBe(shape);
    }
  });
});
