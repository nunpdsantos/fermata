import { MAJOR } from '../../lesson/scales';
import type { Sound } from '../../lesson/staff';

/**
 * A line of LilyPond, the way the printed scores the tests hold the tunes to are typed: its notes from middle C, and how many quarter
 * notes each lasts. After `near` each note is the nearest one of its name to the one before.
 */
export function ly(line: string, near?: number) {
  const notes: Sound[] = [];
  const beats: number[] = [];
  let [last, lasts] = [near ?? 0, 1];
  for (const [, letter, sign, octaves, length, dot] of line.matchAll(
    /(?:^|\s)([a-gr])(is|es|s(?=[\d',\s]|$))?([',]*)(\d*)(\.?)/g,
  )) {
    if (length) lasts = (4 / Number(length)) * (dot ? 1.5 : 1);
    beats.push(lasts);
    if (letter === 'r') {
      notes.push(null);
      continue;
    }
    const step = 'cdefgab'.indexOf(letter);
    const up = [...octaves].reduce((n, x) => n + (x === "'" ? 1 : -1), 0);
    const shift = sign === 'is' ? 1 : sign ? -1 : 0;
    // Counted in letters: `last` is seven to an octave from middle C.
    const place = near === undefined ? step + 7 * (up - 1) : last + mod7(step - last + 3) - 3 + 7 * up;
    last = place;
    notes.push(MAJOR[mod7(place)] + 12 * Math.floor(place / 7) + shift);
  }
  return { notes, beats };
}
const mod7 = (n: number) => ((n % 7) + 7) % 7;
