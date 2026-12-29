import { cleanup } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import i18n from '../../i18n';
import { WHOLE } from '../front/duets';
import CloseLesson from '../lesson/CloseLesson';
import { BIRTHDAY_CHORDS } from '../lesson/accompany';
import DominantLesson from '../lesson/DominantLesson';
import { momentsOf, pressesOf, wholeOf } from '../lesson/duet';
import ModesLesson from '../lesson/ModesLesson';
import OrnamentLesson from '../lesson/OrnamentLesson';
import {
  HAVA,
  HUNGARIAN_A,
  joined,
  SAILOR,
  SPANISH_E,
  THEME,
  THEME_BASSES,
  TURCA,
  TURNS,
} from '../lesson/pieces';
import { FEELS } from '../lesson/pulse';
import { leadIn, lengthOf, PACES } from '../lesson/staff';
import TravelLesson from '../lesson/TravelLesson';
import WholeLesson from '../lesson/WholeLesson';
import { midi } from '../music';
import {
  all,
  audio,
  choose,
  click,
  copy,
  finish,
  heading,
  heard,
  looks,
  opener,
  perform,
  performTwo,
  press,
  ready,
  reset,
  speaksPlainly,
  up,
  toPress,
} from './helpers/lessonDriver';

const SCREENS = {
  dominant: DominantLesson,
  close: CloseLesson,
  modes: ModesLesson,
  travel: TravelLesson,
  ornament: OrnamentLesson,
  whole: WholeLesson,
};
const open = opener(SCREENS);
reset();
const choices = () => all('.ft-choices button').map((x) => x.textContent);
const played = (notes: readonly (number | null)[]) => up(notes.filter((n) => n !== null));
/** Every note that sounded, whoever played it. */
const sounded = () => audio.phrases.flat().map((n) => midi(n.note));
const allRight = () =>
  looks()
    .filter(Boolean)
    .every((x) => x === 'right');

describe('The dominant seventh', () => {
  it('is a major chord with one more note on top', async () => {
    open('dominant', 'add');
    expect([heading(), copy()]).toEqual(['Add F on top', '']);
    await press(64);
    expect(heading()).toMatch(/^✗/);
    await press(65);
    expect(heading()).toBe('✓G7');
    await click('Another chord');
    expect(heading()).toBe('Add B♭ on top');
    await press(70);
    expect(heading()).toBe('✓C7');
    await click('Another chord');
    await press(72);
    expect([heading(), ready()]).toEqual(['✓D7', true]);
  });
  it('is told from other sevenths by its steps, and by ear', async () => {
    open('dominant', 'look');
    await choose(0);
    expect(heading()).toBe('✓Yes, G7');
    await click('Another chord');
    await choose(0);
    expect(heading()).toBe('✗No, 4+3+4');
    cleanup();
    open('dominant', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 64, 67, 70]);
    await finish();
    expect(choices()).toEqual(['Major', 'Minor', 'Dominant 7th']);
    await choose(2);
    expect(heading()).toBe('✓Yes, dominant 7th');
  });
  it('goes home by two half steps, and stands in for the plain chord in a song', async () => {
    open('dominant', 'home');
    expect([heading(), copy()]).toEqual(['Now play C and E', 'B → C, F → E: a half step each.']);
    await press(60, 64);
    expect(heading()).toBe('✓Home: C major');
    cleanup();
    open('dominant', 'hand');
    expect(copy()).toBe('C · F · G7 · C');
    await press(...toPress(BIRTHDAY_CHORDS.once.piano.tune, 48));
    expect(heading()).toBe('✓Three chords, one hand');
    cleanup();
    open('dominant', 'party');
    await perform('Start', BIRTHDAY_CHORDS.whole.piano.tune, PACES[0], { low: 48 });
    expect([heading(), copy()]).toEqual(['✓What a party!', 'Happy Birthday']);
  });
});

describe('Cadences in a real piece', () => {
  it('the same beginning ends twice, over its own bass', async () => {
    open('close', 'two');
    for (const [i, name] of [/^First/, /^Second/].entries()) {
      await click(name);
      for (const n of THEME_BASSES[i].notes) if (n !== null) expect(sounded()).toContain(60 + n);
      await finish();
    }
    expect([heading(), copy()]).toEqual([
      'An open end, and a closed one',
      'An ending like that is a cadence.',
    ]);
  });
  it('is told by the last two bass notes, and by ear', async () => {
    open('close', 'bass');
    expect(choices()).toEqual(['Authentic5 → 1', 'Plagal4 → 1', 'Half… → 5', 'Deceptive5 → 6']);
    await choose(0);
    expect(heading()).toBe('✓Yes, authentic: 5 goes home');
    await click('Another ending');
    await choose(0);
    expect(heading()).toBe('✗No, half: it stops on 5');
    cleanup();
    open('close', 'ear');
    await click('Listen');
    await finish();
    await choose(0);
    expect(heading()).toBe('✓Yes, authentic: 5 goes home');
  });
  it('is read, and played over Mozart’s left hand', async () => {
    open('close', 'play');
    await press(...played(joined(THEME).notes));
    expect([heading(), copy()]).toEqual([
      '✓A question, and its answer',
      'Sonata in A, theme, Mozart: here in C.',
    ]);
    cleanup();
    open('close', 'time');
    await perform('Start', { ...joined(THEME), bar: 3, unit: 1.5 }, PACES[0] * FEELS[1.5].pace);
    expect(allRight()).toBe(true);
    for (const n of joined(THEME_BASSES).notes) if (n !== null) expect(sounded()).toContain(60 + n);
    expect(ready()).toBe(true);
  });
});

describe('Modes', () => {
  it('one note makes each of them', async () => {
    open('modes', 'dorian');
    await click(/^Minor/);
    expect(heard()).toContain(70);
    await finish();
    await click(/^Dorian/);
    expect(heard()).toContain(71);
    await finish();
    expect(copy()).toBe('The white keys, from D: B, not B♭.');
    cleanup();
    open('modes', 'mixo');
    await click(/^Major/);
    await finish();
    await click(/^Mixolydian/);
    await finish();
    expect(copy()).toBe('The white keys, from G: F, not F♯.');
  });
  it('are told by where they end, and by ear', async () => {
    open('modes', 'look');
    expect(choices()).toEqual(['MajorC', 'DorianD', 'MixolydianG', 'MinorA']);
    await choose(1);
    expect(heading()).toBe('✓Yes, Dorian');
    cleanup();
    open('modes', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 62, 64, 65, 67, 69, 70, 72]);
    await finish();
    await choose(0);
    expect(heading()).toBe('✗No, Mixolydian');
  });
  it('carry a sailors’ song', async () => {
    open('modes', 'play');
    await press(...played(joined(SAILOR).notes));
    expect(copy()).toBe('Drunken Sailor');
    cleanup();
    open('modes', 'time');
    await perform('Start', { ...joined(SAILOR), bar: 2 }, PACES[0]);
    expect([allRight(), heading()]).toEqual([true, '✓All hands on deck!']);
  });
});

describe('Scales from elsewhere', () => {
  it('are climbed step by step, the wide ones too', async () => {
    open('travel', 'spain');
    expect(heading()).toBe('Go up a half step');
    await press(65);
    expect(heading()).toBe('Go up three half steps');
    // The keys on the way are counted; one too far is wrong.
    await press(69);
    expect(heading()).toMatch(/^✗/);
    await press(...up(SPANISH_E.slice(2)));
    expect(heading()).toBe('✓The Spanish-Arab scale');
    cleanup();
    open('travel', 'hungary');
    await press(...up(HUNGARIAN_A.slice(1)));
    expect(heading()).toBe('✓The Hungarian scale');
  });
  it('are told by their wide steps, by sight and by ear', async () => {
    open('travel', 'look');
    expect(choices()).toEqual(['Harmonic minor', 'Spanish-Arab', 'Hungarian']);
    await choose(1);
    expect(heading()).toBe('✓Yes, Spanish-Arab');
    cleanup();
    open('travel', 'ear');
    await click('Listen');
    expect(heard()).toEqual([60, 61, 64, 65, 67, 68, 70, 72]);
    await finish();
    await choose(2);
    expect(heading()).toBe('✗No, Spanish-Arab');
  });
  it('carry a wedding dance', async () => {
    open('travel', 'play');
    await press(...played(joined(HAVA).notes));
    expect([heading(), copy()]).toEqual(['✓An old Jewish melody', 'Hava Nagila']);
    cleanup();
    open('travel', 'time');
    await perform('Start', HAVA[0], PACES[0]);
    expect(allRight()).toBe(true);
  });
});

describe('Ornaments', () => {
  it('one sign on paper, many notes to hear', async () => {
    open('ornament', 'two');
    await click(/^Trill/);
    expect(heard()).toEqual([67, 69, 67, 69, 67, 69, 67, 69, 67]);
    expect(all('.ft-score .ft-head').length).toBeLessThan(5);
    await finish();
    await click(/^Mordent/);
    expect(heard()).toEqual([67, 65, 67]);
    await finish();
    expect(heading()).toBe('One sign, many notes');
  });
  it('are told by the line they draw, and by ear', async () => {
    open('ornament', 'look');
    await choose(1);
    expect(heading()).toBe('✓Yes, mordent');
    cleanup();
    open('ornament', 'ear');
    await click('Listen');
    await finish();
    expect(choices()).toEqual(['Trill', 'Mordent', 'Turn', 'Grace note']);
    await choose(0);
    expect(heading()).toBe('✗No, mordent');
  });
  it('make a tune everyone knows, over its march', async () => {
    open('ornament', 'play');
    await press(...played(TURNS.notes));
    expect([heading(), copy()]).toEqual(['✓Do you know it already?', 'Turkish March, Mozart']);
    cleanup();
    open('ornament', 'time');
    await perform('Start', TURNS, PACES[0]);
    // The march stops where the tune does.
    const end = Math.max(...audio.phrases.at(-1)!.map((n) => n.at));
    expect(end).toBeLessThanOrEqual((leadIn(TURNS) + lengthOf(TURNS)) * PACES[0]);
    expect(heading()).toBe('✓And now all of it');
    await perform('The whole phrase', TURCA, PACES[0]);
    expect([allRight(), heading(), ready()]).toEqual([true, '✓Bravo!', true]);
  });
});

describe('A whole piece', () => {
  const asked = {
    piano: [
      ['Which key is it in?', 1, '✓Yes, A major'],
      ['How many beats to a bar?', 0, '✓Yes, two'],
      ['Is it home yet?', 1, '✓Right, it stops on B'],
      ['Is it home yet?', 0, '✓Yes, home is A'],
    ],
    guitar: [
      ['Which key is it in?', 1, '✓Yes, G major'],
      ['How many beats to a bar?', 1, '✓Yes, three'],
      ['Is it home yet?', 1, '✓Right, it stops on A'],
      ['Is it home yet?', 0, '✓Yes, home is G'],
    ],
  } as const;
  it.each(['piano', 'guitar'] as const)(
    'on the %s is looked at first: its key, its beats, where it stops and where it ends',
    async (instrument) => {
      useAppStore.setState({ instrument });
      open('whole', 'look');
      for (const [i, [ask, right, said]] of asked[instrument].entries()) {
        if (i) await click('What else?');
        expect(heading()).toBe(ask);
        await choose(right);
        expect(heading()).toBe(said);
        await finish();
      }
      expect(ready()).toBe(true);
    },
  );
  // Each by itself: with all of its notes one after another they take a busy computer long.
  describe.each(['piano', 'guitar'] as const)('on the %s, with both hands,', (instrument) => {
    const { piece, half } = WHOLE[instrument];
    const low = instrument === 'piano' ? 60 : 48;
    it.each([
      ['one', piece.lines.slice(0, half), '✓Half way there'],
      ['two', piece.lines.slice(half), '✓And now it is home'],
    ] as const)(
      'half %s is read',
      async (step, lines, won) => {
        useAppStore.setState({ instrument });
        open('whole', step);
        for (const { notes } of momentsOf(pressesOf(wholeOf(lines))))
          await press(...notes.map((n) => n + low));
        expect([heading(), ready()]).toEqual([won, true]);
      },
      30_000,
    );
    it('it is played whole', async () => {
      useAppStore.setState({ instrument });
      const pace = PACES[0] * piece.slow! * FEELS[piece.lines[0].unit ?? 1].pace;
      open('whole', 'whole');
      await performTwo('Start', wholeOf(piece.lines), pace, { low });
      expect([ready(), heading()]).toEqual([
        true,
        instrument === 'piano' ? '✓You played a whole theme!' : '✓You played sixteen bars!',
      ]);
    }, 30_000);
  });
});

it('in Portuguese the notes and the chords have their names', async () => {
  await i18n.changeLanguage('pt');
  useAppStore.setState({ showSolfege: true });
  open('dominant', 'add');
  expect(heading()).toBe('Junta o Fá por cima');
  await press(65);
  expect(heading()).toBe('✓Sol7');
  cleanup();
  open('modes', 'look');
  expect(choices()).toEqual(['MaiorDó', 'DóricoRé', 'MixolídioSol', 'MenorLá']);
  useAppStore.setState({ showSolfege: false });
  await i18n.changeLanguage('en');
});

describe.each(['en', 'pt', 'es'])('in %s', (lang) => speaksPlainly(SCREENS, lang));
