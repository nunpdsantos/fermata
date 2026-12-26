import { describe, expect, it } from 'vitest';
import { ODE } from '../front/ode';
import { band, OF, triad } from '../lesson/chords';
import * as P from '../lesson/playing';
import { joined } from '../lesson/pieces';
import { LOUD, starts, sung } from '../lesson/pulse';
import { JACQUES, MAJOR } from '../lesson/scales';
import { signed, write } from '../lesson/spelling';
import { ASK, lengthOf, stepOf, turn, type Sound } from '../lesson/staff';
import { majorOf } from '../lesson/useKeyNames';
import { midi, mod } from '../music';
import { between, known, printed, scale, set, sum, whole, within } from './helpers/facts';

const notesOf = (notes: readonly Sound[]) => notes.filter((n) => n !== null);

describe('loud and soft', () => {
  it('Haydn’s surprise is the printed one, and the chord falls on its second beat', () => {
    printed(P.TIPTOE[0], 'c8 c e e g g e4 f8 f d d b b g4', 0, 0);
    printed(P.TIPTOE[1], "c8 c e e g g e4 c'8 c fis, fis g4 g,8 r", 0, 0);
    // The second time: "g r" and then the chord, D, B and G.
    printed({ notes: P.SOFTER.notes.slice(P.TIPTOE[0].notes.length, -1), beats: P.SOFTER.beats.slice(P.TIPTOE[0].notes.length, -1) }, "c8 c e e g g e4 c'8 c fis, fis g r", 0, 0); // prettier-ignore
    expect(P.CRASH).toBe(lengthOf(P.SOFTER) - 1);
    expect(P.SOFTER.notes.slice(-2)).toEqual([null, null]);
    expect(set(P.CHORD)).toEqual(known('G'));
    expect(P.crash(1, P.CRASH).notes.every((n) => n.at === P.CRASH && n.volume === 1)).toBe(true);
    for (const t of [P.SURPRISE, P.SOFTER, P.LOUDLY]) {
      whole(t);
      within(t.notes, t.span);
    }
  });
  it('a sign is heard: louder, softer, cut short, joined', () => {
    const loud = (t: Parameters<typeof sung>[0]) => sung(t, 60).notes.map((n) => n.volume!);
    expect(loud(P.LOUDLY)[0]).toBeGreaterThan(loud(P.SOFTLY)[0] * 2);
    expect(P.LEVELS.map((l) => LOUD[l])).toEqual([...P.LEVELS.map((l) => LOUD[l])].sort((a, b) => a - b));
    const lasts = (t: Parameters<typeof sung>[0]) => sung(t, 60, 1).notes.map((n) => n.duration!);
    expect(lasts(P.CUT)[0]).toBeLessThan(lasts(P.SMOOTH)[0] / 2);
    for (const { is, tune } of P.GOINGS) {
      whole(tune);
      const v = loud(tune);
      if (is === 'louder') expect(v.at(-1)! > v[0] * 2, is).toBe(true);
      if (is === 'softer') expect(v.at(-1)! < v[0] / 2, is).toBe(true);
      expect(!!tune.short, is).toBe(is === 'short');
      expect(!!tune.slurs, is).toBe(is === 'smooth');
      if (is === 'short' || is === 'smooth') expect(new Set(v).size).toBe(1);
    }
    // Which way the notes go does not tell: louder comes going up and going down.
    for (const kind of ['louder', 'softer', 'short', 'smooth'])
      expect(new Set(P.GOINGS.filter((g) => g.is === kind).map(({ tune }) => Math.sign(tune.notes[1]! - tune.notes[0]!))).size).toBe(2); // prettier-ignore
  });
});

describe('the same tune in another key', () => {
  it('is Beethoven’s, moved, and no note needs a sign of its own', () => {
    for (const [tune, home] of [
      [P.JOY_C, 0],
      [P.JOY_D, 2],
      [P.JOY_E_FLAT, 3],
      [P.JOY_A, -3],
    ] as const) {
      expect(tune.notes).toEqual(ODE.map((n) => n + home));
      expect(majorOf(tune.signature!)).toBe(mod(home));
      expect(write(tune).some((x) => x.sign)).toBe(false);
      whole(tune);
    }
  });
  it('a scale has as many signs as its key', () => {
    for (const { signature, from } of P.SIGNATURES) {
      expect(from).toContain(signature);
      const notes = P.scaleIn(signature);
      expect(notes.map((n) => mod(n - majorOf(signature)))).toEqual(scale('major').map(mod));
      const signs = write({ notes, flats: signature < 0 ? signed(signature) : undefined }).map((x) => x.sign);
      // The home note comes twice: in F major and G major it has no sign, in B flat and E flat it has.
      const signsHere = new Set(notes.map(mod).filter((_, i) => signs[i])).size;
      expect(signsHere, String(signature)).toBe(Math.abs(signature));
      expect(new Set(signs.filter(Boolean))).toEqual(new Set([signature < 0 ? '♭' : '♯']));
      within(notes, { under: 2, over: 21 });
    }
  });
});

describe('broken chords', () => {
  it('Mozart’s two hands are the printed ones', () => {
    printed(
      joined(P.LEFT),
      "c8 g' e g c, g' e g d g f g c, g' e g c, a' f a c, g' e g b, g' d g c, g' e g",
      0,
      0,
    );
    printed(P.RIGHT, "c2 e4 g b,4. c16 d c4 r4 a'2 g4 c g f8 e16 f e4 r4", 7, 0);
    expect(sum(P.RIGHT.beats)).toBe(sum(joined(P.LEFT).beats));
    whole(P.RIGHT);
    within(P.RIGHT.notes, P.RIGHT_SPAN);
    within(joined(P.LEFT).notes, P.LEFT_SPAN);
  });
  it('each has the notes of its chord and of no other it is offered with', () => {
    expect(set(P.IN_TURN.notes)).toEqual(set(P.AT_ONCE));
    for (const { notes, root, from } of P.BROKEN) {
      expect(set(notes)).toEqual(set(triad(root)));
      expect(from.filter((r) => String(set(triad(r))) === String(set(notes)))).toEqual([root]);
      within(notes, { under: 1 });
    }
  });
});

describe('two voices', () => {
  it('"Frère Jacques" whole, and the second voice two bars behind', () => {
    printed(
      joined(P.ROUND),
      "c4 d e c c d e c e f g2 e4 f g2 g8 a g f e4 c g'8 a g f e4 c c g c2 c4 g c2",
      0,
      0,
    );
    whole(joined(P.ROUND));
    const known = JACQUES.notes.slice(0, 8);
    expect(known.map((n) => n - known[0])).toEqual(joined(P.ROUND).notes.slice(0, 8));
    expect(P.SECOND.beats.slice(0, 2)).toEqual([4, 4]);
    expect(sum(P.SECOND.beats)).toBe(sum(joined(P.ROUND).beats) + P.APART);
  });
  it('what sounds together never clashes on a beat', () => {
    for (const { one, other } of P.VOICES) {
      expect(sum(one.beats)).toBe(P.APART);
      if (!other) continue;
      expect(sum(other.beats)).toBe(P.APART);
      const at = (l: typeof one) => (b: number) => l.notes[starts(l.beats).filter((x) => x <= b).length - 1]!;
      // On the strong beats: together, or a third, a fifth, a sixth, an octave apart.
      for (const b of [0, 2, 4, 6])
        expect([0, 3, 4, 5, 7, 8, 9], `${at(one)(b)} ${at(other)(b)}`).toContain(mod(Math.abs(at(one)(b) - at(other)(b)))); // prettier-ignore
    }
    expect(P.VOICES.filter((v) => v.other)).toHaveLength(3);
  });
});

describe('the five-note scale', () => {
  it('has no half steps, and one of every four notes is not in it', () => {
    expect(P.PENTA).toEqual(scale('pentatonic_major'));
    expect(between(P.PENTA)).not.toContain(1);
    for (const four of P.ODD_ONE) {
      expect(four.filter((n) => !P.isIn(P.PENTA, n))).toHaveLength(1);
      expect(four.every((n) => MAJOR.includes(mod(n)))).toBe(true);
    }
  });
  it('"Amazing Grace" is the printed one, an octave and a fifth below on paper, and has nothing else', () => {
    const lines = [
      'd,4 g2 b8 g b2 a4 g2 e4 d2',
      'd4 g2 b8 g b2 a4 d2',
      'b4 d4. b8 d b g2 d4 e4. g8 g e d2',
      'd4 g2 b8 g b2 a4 g2',
    ];
    printed(P.GRACE[0], lines[0], 7, -7);
    printed(P.GRACE[1], lines[1], 1, -7);
    printed(P.GRACE[2], lines[2], 8, -7);
    printed(P.GRACE[3], lines[3], 1, -7);
    for (const n of P.GRACE_TUNE.notes) expect(P.isIn(P.PENTA, n!)).toBe(true);
    whole(P.GRACE_TUNE);
    within(P.GRACE_TUNE.notes, P.GRACE_SPAN);
    const { length, notes } = P.drone(1, 3, lengthOf(P.GRACE_TUNE));
    expect(length).toBe(3 + lengthOf(P.GRACE_TUNE));
    expect(Math.max(...notes.map((n) => n.at + n.duration))).toBe(length);
  });
});

describe('the blues', () => {
  it('is the app’s own scale over twelve bars of three chords', () => {
    expect(P.BLUES_SCALE).toEqual(scale('blues'));
    expect(P.SCALES.minor).toEqual(scale('natural_minor'));
    expect(P.TWELVE.chords).toEqual([1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 1]);
    expect(sum(P.TWELVE.beats)).toBe(48);
  });
  it('its tune keeps to the scale, and every bar begins on a note of its chord', () => {
    for (const n of notesOf(P.BLUES_TUNE.notes)) expect(P.BLUES_SCALE.map(mod)).toContain(mod(n));
    whole(P.BLUES_TUNE);
    expect(lengthOf(P.BLUES_TUNE)).toBe(48);
    expect(band(P.TWELVE, 0, 1, 0).length).toBe(48);
    const from = starts(P.BLUES_TUNE.beats);
    P.TWELVE.chords.forEach((place, i) => {
      const n = P.BLUES_TUNE.notes[from.indexOf(i * 4)];
      // C over F is its fifth; over the tenth bar F itself.
      if (n !== null) expect(OF[place].map(mod), `bar ${i + 1}`).toContain(mod(n));
    });
    within(P.BLUES_TUNE.notes);
  });
  it('a scale to be heard is written with a letter for each of its notes', () => {
    for (const { is, root } of [...P.PENTA_EARS, ...P.BLUES_EARS])
      within(P.SCALES[is].map((n) => n + root), { over: 17 }); // prettier-ignore
    expect(P.MAJOR_TUNE.notes.map((n) => stepOf(n))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
});

it('every list of questions is long enough, and turns round', () => {
  for (const list of [P.TOUCHES, P.GOINGS, P.SIGNATURES, P.BROKEN, P.VOICES, P.ODD_ONE, P.PENTA_EARS, P.BLUES_EARS] as (readonly unknown[])[]) {
    const seen = new Set([0, 1, 2].flatMap((run) => Array.from({ length: ASK }, (_, i) => turn(list, run, i))));
    expect(seen.size).toBe(new Set(list).size);
  } // prettier-ignore
  expect(midi(P.crash(1, 0).notes[0].note)).toBe(43);
});
