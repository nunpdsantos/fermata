import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { later, pile, strummed, triad, type Place } from '../lesson/chords';
import { Echoes } from '../lesson/Hunt';
import { sizeOf, type Pair } from '../lesson/intervals';
import { KINDS, turned } from '../lesson/minors';
import type { StepProps } from '../lesson/parts';
import { GAP, sung, together } from '../lesson/pulse';
import { Quiz } from '../lesson/reading';
import { chordOf, KINDS as FOUR, type Kind } from '../lesson/sounds';
import { flatsOver, spell, write } from '../lesson/spelling';
import { useChords } from '../lesson/useChords';
import { useIntervals } from '../lesson/useIntervals';
import { useInside, useModes } from '../lesson/useModes';
import { usePhrases } from '../lesson/usePhrases';
import type { Player } from '../lesson/usePlayer';
import { useRhythms } from '../lesson/useRhythms';
import { useWords } from '../words';
import { useCadences, useMeanings } from '../lesson/useCadences';
import { Contour } from './Contour';
import { OCTAVE, pairs, seeded, voices, ways } from './make';
import {
  after,
  anywhere,
  apart,
  bottoms,
  cadences,
  changed,
  colours,
  endings,
  ENDINGS,
  fiveOf,
  fives,
  fivesBack,
  flatsOfFive,
  fours,
  foursBack,
  heard,
  kinds,
  kindsBack,
  melody,
  moods,
  motions,
  others,
  phrases,
  POOLS,
  rhythms as tunesOf,
  scales,
  scalesBack,
  shapes,
  sides,
  sixths,
  thirds,
  turnedBack,
  WIDE_VIEW,
  widely,
  type Five,
  type Scaled,
  type Wide,
  type Cadence,
  type Pool,
} from './makeHeard';
import { Endings } from './Endings';
import type { Screens } from './Practice';
import type { EarStep } from './skills';
import { seedOf } from './seeds';

const HIDDEN = [{ n: 0, hidden: true }];
const NEAR = [2, 3, 4, 5];
const FAR = [3, 4, 5, 8];
const WIDE = [3, 5, 6, 8];
const CADENCES: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
/** The scales that are told apart together. */
const MODES: readonly Scaled[] = ['major', 'dorian', 'mixolydian', 'minor'];
const MINORS: readonly Scaled[] = ['minor', 'harmonic', 'melodic'];
const FAR_OFF: readonly Scaled[] = ['spanish', 'hungarian', 'whole', 'chromatic'];
const ALL_SCALES: readonly Scaled[] = [
  'major',
  'harmonic',
  'melodic',
  'dorian',
  'mixolydian',
  'spanish',
  'hungarian',
  'whole',
  'chromatic',
];

/** A step of "Ear": notes, lines and chords to tell by listening alone, and to play back. */
export function useEar(step: EarStep, player: Player): Screens {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const { octave, note, name, mood, major, minor, dim, hear: ring, shape, piano } = useChords(player);
  const gaps = useIntervals(player);
  const rhythms = useRhythms(player);
  const pool: Pool = step === 'three' || step === 'octave' ? step : 'five';
  const [made] = useState(() => {
    const rnd = seeded(seedOf('ear.' + step));
    const tunes = [melody(POOLS.five, rnd, { bars: 2 }), melody(POOLS.octave, rnd, { bars: 2 })];
    return {
      names: heard(pool, rnd),
      changed: changed(pool, 4, rnd),
      side: sides(4, rnd),
      echo: phrases(pool, step === 'three' || step === 'steps' ? [3, 3, 4] : [4, 5, 5], rnd),
      ways: ways(rnd),
      shapes: shapes(rnd),
      moods: [moods(rnd), moods(rnd)],
      colours: colours(rnd),
      up: apart(NEAR, 1, rnd),
      far: apart(FAR, 1, rnd),
      down: apart(NEAR, -1, rnd),
      both: apart(FAR, 1, rnd),
      ends: endings(rnd),
      after: after(rnd),
      thirds: thirds(rnd),
      rhythms: pairs(rnd() < 0.5 ? 'eighths' : 'dot', rnd),
      lines: phrases('five', [5, 5, 6], rnd),
      kinds: [kinds(rnd), kinds(rnd)],
      kindsBack: kindsBack(rnd),
      bottoms: [bottoms(rnd), bottoms(rnd)],
      others: others(rnd),
      turnedBack: turnedBack(rnd),
      sixths: sixths(rnd),
      fours: [fours(rnd), fours(rnd)],
      foursBack: foursBack(rnd),
      wides: [widely([10, 11, 12], rnd), widely([5, 6, 7], rnd), widely([6, 10, 11], rnd)],
      wideBack: widely([6, 10, 11], rnd, 4),
      close: cadences(['authentic', 'plagal'], rnd),
      open: cadences(['half', 'deceptive'], rnd),
      cadences: cadences(CADENCES, rnd, 5),
      motions: motions(rnd),
      every: [
        widely([1, 2, 3, 4], rnd).map((x) => ({ ...x, from: [1, 2, 3, 4] })),
        widely([8, 9, 10, 11], rnd).map((x) => ({ ...x, from: [8, 9, 10, 11] })),
        anywhere(rnd, 5, -1),
        anywhere(rnd),
      ],
      everyBack: widely([1, 3, 6, 8, 9, 10, 11], rnd, 4),
      fives: [fives(rnd), fives(rnd)],
      fivesBack: fivesBack(rnd),
      scales: [
        scales(MODES, rnd, 5),
        scales(MINORS, rnd, 4),
        scales(FAR_OFF, rnd, 5, true),
        scales(ALL_SCALES, rnd, 6),
      ],
      scalesBack: scalesBack(rnd),
      duets: step === 'duet' ? Array.from({ length: 4 }, () => voices(rnd, 4)) : [],
      voices: [voices(rnd, 3), voices(rnd, 3)],
      voices2: [voices(rnd, 3), voices(rnd, 3)],
      wide: [apart(WIDE, 1, rnd), apart(WIDE, -1, rnd), apart(WIDE, 1, rnd), apart([6, 5, 6], -1, rnd, 4)],
      heardIn: tunesOf(rnd),
      dark: [melody(POOLS.minor, rnd, { bars: 2 }), melody(POOLS.harmonic, rnd, { bars: 2 })],
      long: [melody(POOLS.five, rnd), melody(POOLS.octave, rnd, { full: true })],
      tunes,
    };
  });
  const ears = { label: say.ears, byEar: true };
  const another = w('Another one', 'Outra', 'Otra');
  const was = w('No, it was ', 'Não, foi ', 'No, era ');
  const line = (notes: readonly number[], finished?: () => void) =>
    player.line('card', notes.map(octave.tone), { gap: 0.65, ring: 0.75 }, finished);
  const hear = ({ notes, shown }: Card, finished?: () => void) =>
    line(
      (shown ?? notes).map((x) => x.n!),
      finished,
    );
  /** With their names, which say what the staff says. */
  const named = (notes: readonly number[], flats?: readonly number[]) =>
    write({ notes, flats }).map((x) => ({ ...x, name: noteName(spell(x.n!, flats)) }));
  const options = (all: readonly string[]) => all.map((label) => ({ label }));
  const capital = (x: string) => x[0].toUpperCase() + x.slice(1);
  /** Major or minor. */
  const shade = (dark: boolean) => ({
    options: options([major, minor].map(capital)),
    right: dark ? 1 : 0,
    yes: say.yes + mood(dark),
    no: w('No, ', 'Não, ', 'No, ') + mood(dark),
  });
  const shadeOf = {
    ask: w('Major or minor?', 'Maior ou menor?', '¿Mayor o menor?'),
    copy: w('Minor sounds darker.', 'O menor soa mais escuro.', 'El menor suena más oscuro.'),
  };
  const chord = (props: StepProps, all: (typeof made.moods)[number], broken?: boolean) => (
    <Quiz
      {...props}
      {...ears}
      {...shadeOf}
      cards={all.map(({ root, minor: dark }): Card => {
        const notes = triad(root, dark);
        return {
          notes: HIDDEN,
          shown: broken ? named([...notes, notes[1], root], flatsOver(notes)) : [pile(notes)],
          ...shade(dark),
        };
      })}
      hear={broken ? hear : ring}
      more={w('Another chord', 'Outro acorde', 'Otro acorde')}
    />
  );
  /** How far apart, one after another or at once. */
  const interval = (
    props: StepProps,
    label: string,
    all: readonly Pair[],
    sizes: readonly number[],
    at?: boolean,
  ) => (
    <Quiz
      {...props}
      {...gaps.quiz}
      label={label}
      ask={gaps.ask}
      cards={all.map((pair) => ({
        ...gaps.card(pair, sizes, true),
        ...(at && { notes: HIDDEN, shown: [pile(pair)] }),
      }))}
      {...(at && { hear: ring })}
      byEar
    />
  );
  /** Major, minor or diminished; in the end, augmented too. */
  const aug = w('augmented', 'aumentado', 'aumentado');
  const word: Record<Kind, string> = { major, minor, dim, aug };
  const kind = (
    props: StepProps,
    all: readonly { root: number; kind: Kind }[],
    broken?: boolean,
    from: readonly Kind[] = KINDS,
  ) => (
    <Quiz
      {...props}
      {...ears}
      ask={w('Which kind is it?', 'De que tipo é?', '¿De qué tipo es?')}
      copy={
        from === FOUR
          ? w('Augmented floats.', 'O aumentado flutua.', 'El aumentado flota.')
          : w('Diminished sounds tense.', 'O diminuto soa tenso.', 'El disminuido suena tenso.')
      }
      cards={all.map(({ root, kind: k }): Card => {
        const notes = chordOf(root, k);
        const flats = flatsOver(notes);
        return {
          notes: HIDDEN,
          shown: broken ? named([...notes, notes[1], root], flats) : [pile(notes, flats)],
          options: options(from.map((x) => capital(word[x]))),
          right: from.indexOf(k),
          yes: say.yes + word[k],
          no: w('No, ', 'Não, ', 'No, ') + word[k],
          span: { under: 1, over: from === FOUR ? 16 : 14 },
        };
      })}
      hear={broken ? hear : ring}
      more={w('Another chord', 'Outro acorde', 'Otro acorde')}
    />
  );
  /** Which note of a chord is at the bottom; `opened`: from there up first, and then all at once. */
  const bottom = (props: StepProps, all: typeof made.others, opened?: boolean) => (
    <Quiz
      {...props}
      {...ears}
      ask={w('Which note is lowest?', 'Que nota está em baixo?', '¿Qué nota está abajo?')}
      first={w('Listen to a chord', 'Ouve um acorde', 'Escucha un acorde')}
      copy={
        opened
          ? w(
              'The first note is the lowest.',
              'A primeira nota é a de baixo.',
              'La primera nota es la de abajo.',
            )
          : w(
              'Sing the lowest note you hear.',
              'Canta a mais grave que ouves.',
              'Canta la más grave que oyes.',
            )
      }
      cards={all.map(({ root, position }): Card => {
        const up = root % 12 ? root + (root < 0 ? 12 : 0) : 0;
        const letters = (p: 0 | 1 | 2) => turned(up, p).map(note).join(' ');
        return {
          notes: HIDDEN,
          shown: [pile(turned(root, position))],
          options: ([0, 1, 2] as const).map((p) => ({
            label: (
              <>
                {note(turned(up, p)[0])}
                <small>{letters(p)}</small>
              </>
            ),
            said: letters(p),
          })),
          right: position,
          yes: say.yes + letters(position),
          no: w('No, ', 'Não, ', 'No, ') + letters(position),
          span: { under: 3, over: 14 },
        };
      })}
      hear={(card, finished) => {
        if (!opened) return ring(card, finished);
        const { n, over = [] } = card.shown![0];
        const notes = [n!, ...over.map((x) => x.n)].map(octave.tone).map((x) => x!);
        player.phrase(
          'card',
          strummed([...notes.map((x) => [x]), notes], [1, 1, 1, 3], 0.45, { guitar: !piano, told: false }),
          finished,
        );
      }}
      more={w('Another chord', 'Outro acorde', 'Otro acorde')}
    />
  );
  /** Two notes so many half steps apart, one after the other or at once. */
  const wide = (
    props: StepProps,
    label: string,
    all: readonly (Wide & { from?: readonly number[] })[],
    sizes: readonly number[],
    at?: boolean,
    copy?: string,
  ) => (
    <Quiz
      {...props}
      {...ears}
      label={label}
      ask={gaps.ask}
      first={w('Listen to two notes', 'Ouve duas notas', 'Escucha dos notas')}
      copy={copy}
      cards={all.map(({ pair, flats, from = sizes }): Card => {
        const both = named(pair, flats);
        return {
          notes: at ? HIDDEN : [both[0], { ...both[1], name: undefined, hidden: true }],
          shown: at ? [pile(pair, flats)] : both,
          ...gaps.widths(from, Math.abs(pair[1] - pair[0])),
          span: { over: WIDE_VIEW },
        };
      })}
      hear={at ? ring : hear}
      more={say.two}
      named
    />
  );
  /** Five kinds of chord, the last with a fourth note. */
  const fiveNames: Record<Five, string> = {
    ...word,
    dominant: w('dominant 7th', '7.ª da dominante', '7.ª de dominante'),
  };
  const five = (props: StepProps, all: (typeof made.fives)[number], broken?: boolean) => (
    <Quiz
      {...props}
      {...ears}
      ask={w('Which kind is it?', 'De que tipo é?', '¿De qué tipo es?')}
      first={w('Listen to a chord', 'Ouve um acorde', 'Escucha un acorde')}
      copy={
        broken
          ? w('Are there three notes, or four?', 'São três notas, ou quatro?', '¿Son tres notas, o cuatro?')
          : w(
              'At rest, or wanting to move on?',
              'Está em casa, ou quer seguir?',
              '¿En reposo, o quiere seguir?',
            )
      }
      cards={all.map(({ root, kind: k, from }): Card => {
        const notes = fiveOf(root, k);
        const flats = flatsOfFive(root, k);
        return {
          notes: HIDDEN,
          shown: broken ? named(notes, flats) : [pile(notes, flats)],
          options: options(from.map((x) => capital(fiveNames[x]))),
          right: from.indexOf(k),
          yes: say.yes + fiveNames[k],
          no: w('No, ', 'Não, ', 'No, ') + fiveNames[k],
          span: { under: 1, over: 16 },
        };
      })}
      hear={broken ? hear : ring}
      wordy
      more={w('Another chord', 'Outro acorde', 'Otro acorde')}
    />
  );
  /** Which scale: up, or now and then down. */
  const modes = useModes();
  const inside = useInside();
  /** Among three minors the plain one has a name of its own. */
  const called = (k: Scaled, from: readonly Scaled[]) =>
    k === 'minor' && from.includes('melodic')
      ? w('Natural minor', 'Menor natural', 'Menor natural')
      : modes[k];
  const scale = (props: StepProps, label: string, all: (typeof made.scales)[number], copy: string) => (
    <Quiz
      {...props}
      {...ears}
      label={label}
      ask={w('Which scale is it?', 'Que escala é?', '¿Qué escala es?')}
      first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
      copy={copy}
      cards={all.map(({ kind: k, notes, flats, from }): Card => ({
        notes: HIDDEN,
        shown: write({ notes, flats }),
        options: options(from.map((x) => called(x, from))),
        right: from.indexOf(k),
        yes: say.yes + inside(called(k, from)),
        no: w('No, ', 'Não, ', 'No, ') + inside(called(k, from)),
        span: { over: WIDE_VIEW },
      }))}
      hear={({ notes, shown }, finished) => {
        const all = (shown ?? notes).map((x) => x.n!);
        player.line('card', all.map(octave.tone), { gap: all.length > 9 ? 0.3 : 0.42, ring: 0.5 }, finished);
      }}
      wordy
      more={w('Another scale', 'Outra escala', 'Otra escala')}
    />
  );
  const row = (chords: readonly Place[], hidden: readonly number[]) => ({
    notes: [],
    chart: { chords, names: chords.map(name), hidden },
  });
  const chords = {
    ...ears,
    more: another,
    hear: ({ chart }: Card, finished?: () => void) =>
      player.phrase(
        'card',
        strummed(
          chart!.chords.map((c) => shape(c).notes),
          chart!.chords.map(() => 1.5),
          GAP,
          { guitar: !piano },
        ),
        finished,
      ),
  };
  /** One of the three chords, by its name. */
  const which = (place: Place, from: readonly Place[]) => ({
    options: options(from.map(name)),
    right: from.indexOf(place),
    yes: say.yes + name(place),
    no: was + name(place),
  });
  const cadence = useCadences();
  const means = useMeanings();
  const ending = (props: StepProps, all: typeof made.close, from: readonly Cadence[], copy: string) => (
    <Quiz
      {...props}
      {...chords}
      ask={w('How does it end?', 'Como acaba?', '¿Cómo acaba?')}
      first={w('Listen to four chords', 'Ouve quatro acordes', 'Escucha cuatro acordes')}
      copy={copy}
      cards={all.map(({ kind: k, chords: line }) => ({
        ...row(line, [2, 3]),
        options: from.map((x) => {
          const last = ENDINGS[x].map(name).join(' → ');
          return {
            label: (
              <>
                {cadence[x]}
                <small>{last}</small>
              </>
            ),
            said: `${cadence[x]}: ${last}`,
          };
        }),
        right: from.indexOf(k),
        yes: `${say.yes}${cadence[k].toLowerCase()}: ${means[k]}`,
        no: `${w('No, ', 'Não, ', 'No, ')}${cadence[k].toLowerCase()}: ${means[k]}`,
      }))}
      wordy
    />
  );
  /** Two voices to write down, the one or the other: that which is not asked for is there. */
  const voice = (props: StepProps, all: typeof made.voices, upper: boolean) => {
    const [mine, other] = upper ? (['high', 'low'] as const) : (['low', 'high'] as const);
    return (
      <Echoes
        {...props}
        label={
          upper
            ? w('Upper voice', 'Voz de cima', 'Voz de arriba')
            : w('Lower voice', 'Voz de baixo', 'Voz de abajo')
        }
        first={w('Listen to two voices', 'Ouve duas vozes', 'Escucha dos voces')}
        ask={
          upper
            ? w('Now play the upper voice', 'Agora toca a voz de cima', 'Ahora toca la voz de arriba')
            : w('Now play the lower voice', 'Agora toca a voz de baixo', 'Ahora toca la voz de abajo')
        }
        rounds={all.map((x) => x[mine].notes)}
        lengths={all.map((x) => x[mine].beats)}
        others={all.map((x) => ({ ...x[other], low: upper }))}
        staff={{ timed: true, bar: 4 }}
        span={{ over: WIDE_VIEW }}
        won={w('You heard them apart', 'Ouviste cada uma', 'Has oído cada una')}
      />
    );
  };
  const names: Screens[string] = (props) => (
    <Quiz
      {...props}
      {...ears}
      ask={w('Which note was it?', 'Que nota foi?', '¿Qué nota era?')}
      copy={
        w('First you hear ', 'Primeiro ouves ', 'Primero oyes ') +
        note(made.names[0].home) +
        w(', then another.', ', depois outra.', ', luego otra.')
      }
      cards={made.names.map(({ home, note: n, from }) => ({
        notes: [
          { n: home, name: note(home) },
          { n, hidden: true },
        ],
        shown: named([home, n]),
        options: options(from.map(note)),
        right: from.indexOf(n),
        yes: say.yes + note(n),
        no: was + note(n),
      }))}
      hear={hear}
      more={say.other}
      named
    />
  );
  const change: Screens[string] = (props) => (
    <Quiz
      {...props}
      {...ears}
      ask={w('Which note changed?', 'Que nota mudou?', '¿Qué nota cambia?')}
      copy={w(
        'One does not sound as written.',
        'Uma não soa como está escrita.',
        'Una no suena como está escrita.',
      )}
      cards={made.changed.map(({ line, other, at }) => ({
        notes: write({ notes: line }),
        shown: named(other),
        right: at,
        yes: w('Yes, that one', 'Sim, foi essa', 'Sí, era esa'),
        no: w('No, this one', 'Não, foi esta', 'No, era esta'),
      }))}
      hear={hear}
      more={another}
      named
    />
  );
  const echo: Screens[string] = (props) => (
    <Echoes
      {...props}
      label={w('Play it back', 'Repete', 'Repítela')}
      rounds={made.echo}
      staff={{}}
      won={w('All three, by ear', 'As três, de ouvido', 'Las tres, de oído')}
    />
  );
  const screens: Record<EarStep, Screens> = {
    three: {
      names,
      which: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={say.which}
          cards={made.changed.map(({ line, other }, i) => {
            const two = made.side[i] ? [other, line] : [line, other];
            const right = made.side[(i + 1) % 4];
            return {
              notes: HIDDEN,
              shown: named(two[right]),
              options: two.map((notes) => ({ label: notes.map(note).join('  ') })),
              right,
              yes: w('Yes, that one', 'Sim, foi essa', 'Sí, era esa'),
              no: w('No, the other one', 'Não, foi a outra', 'No, era la otra'),
            };
          })}
          hear={hear}
          more={another}
          named
          rows
        />
      ),
      echo,
    },
    steps: {
      ways: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('Step, skip or the same?', 'Passo, salto ou a mesma?', '¿Paso, salto o la misma?')}
          first={w('Listen to two notes', 'Ouve duas notas', 'Escucha dos notas')}
          cards={made.ways.map(([a, b]) => {
            const right = Math.min(2, Math.abs(OCTAVE.indexOf(a) - OCTAVE.indexOf(b)));
            const how = [
              w('The same note', 'A mesma nota', 'La misma nota'),
              w('A step', 'Um passo', 'Un paso'),
              w('A skip', 'Um salto', 'Un salto'),
            ][right];
            return {
              notes: [{ n: a }, { n: b, hidden: true }],
              shown: [{ n: a }, { n: b }],
              options: options([
                w('Same', 'Mesma', 'Misma'),
                w('Step', 'Passo', 'Paso'),
                w('Skip', 'Salto', 'Salto'),
              ]),
              right,
              yes: how,
              no: how,
            };
          })}
          hear={hear}
          more={say.two}
        />
      ),
      shapes: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('Which shape was it?', 'Que desenho foi?', '¿Qué dibujo era?')}
          cards={made.shapes.map((two, i) => ({
            notes: HIDDEN,
            shown: write({ notes: two[made.side[i]] }),
            options: two.map((notes, k) => ({
              label: <Contour notes={notes} />,
              said:
                k +
                1 +
                ': ' +
                notes
                  .slice(1)
                  .map((n, j) => (n > notes[j] ? w('up', 'sobe', 'sube') : w('down', 'desce', 'baja')))
                  .join(', '),
            })),
            right: made.side[i],
            yes: w('Yes, that one', 'Sim, foi esse', 'Sí, era ese'),
            no: w('No, the other one', 'Não, foi o outro', 'No, era el otro'),
          }))}
          hear={hear}
          more={w('Another one', 'Outro', 'Otro')}
        />
      ),
      echo,
    },
    five: { names, change, echo },
    octave: { names, change, echo },
    mood: {
      broken: (props) => chord(props, made.moods[0], true),
      chord: (props) => chord(props, made.moods[1]),
      tune: (props) => (
        <Quiz
          {...props}
          {...ears}
          {...shadeOf}
          cards={made.colours.map(({ minor: dark, notes }) => ({
            notes: HIDDEN,
            shown: named(notes, [3]),
            ...shade(dark),
          }))}
          hear={hear}
          more={another}
          named
        />
      ),
    },
    intervals: {
      up: (props) => interval(props, w('Going up', 'A subir', 'Subiendo'), made.up, NEAR),
      far: (props) => interval(props, w('Going up', 'A subir', 'Subiendo'), made.far, FAR),
      down: (props) => interval(props, w('Going down', 'A descer', 'Bajando'), made.down, NEAR),
      both: (props) =>
        interval(props, w('Both at once', 'As duas juntas', 'Las dos juntas'), made.both, FAR, true),
      find: (props) => (
        <Echoes
          {...props}
          label={say.find}
          rounds={made.down.slice(0, 4)}
          staff={{}}
          won={w('All four, by ear', 'As quatro, de ouvido', 'Las cuatro, de oído')}
          after={(i) => made.down[i].map(note).join('–') + ': ' + gaps.long(sizeOf(made.down[i])) + '.'}
        />
      ),
    },
    chords: {
      after: (props) => (
        <Quiz
          {...props}
          {...chords}
          ask={w('Which came after ', 'Qual veio depois de ', '¿Cuál va después de ') + name(1) + '?'}
          first={w('Listen to two chords', 'Ouve dois acordes', 'Escucha dos acordes')}
          cards={made.after.map((place) => ({ ...row([1, place], [1]), ...which(place, [4, 5]) }))}
        />
      ),
      ends: (props) => (
        <Quiz
          {...props}
          {...chords}
          ask={w('Did it come home?', 'Voltou a casa?', '¿Ha vuelto a casa?')}
          copy={w('Home is ', 'A casa é ', 'La casa es ') + name(1) + '.'}
          cards={made.ends.map((all) => {
            const home = all.at(-1) === 1;
            return {
              ...row(all, [1, 2, 3]),
              options: options([w('Home', 'Em casa', 'En casa'), w('Not yet', 'Ainda não', 'Aún no')]),
              right: home ? 0 : 1,
              yes: home
                ? w('Yes, home', 'Sim, em casa', 'Sí, en casa')
                : w('Right, not yet', 'Certo, ainda não', 'Eso, aún no'),
              no: home
                ? w('No, it is home', 'Não, está em casa', 'No, está en casa')
                : w('No, not yet', 'Não, ainda não', 'No, aún no'),
            };
          })}
        />
      ),
      third: (props) => (
        <Quiz
          {...props}
          {...chords}
          ask={w('Which is the third?', 'Qual é o terceiro?', '¿Cuál es el tercero?')}
          first={w('Listen to four chords', 'Ouve quatro acordes', 'Escucha cuatro acordes')}
          cards={made.thirds.map((all) => ({ ...row(all, [2]), ...which(all[2], [1, 4, 5]) }))}
        />
      ),
    },
    write: {
      rhythm: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('What rhythm was it?', 'Que ritmo foi?', '¿Qué ritmo era?')}
          cards={rhythms.which(made.rhythms, 0)}
          hear={rhythms.hear}
          more={w('Another one', 'Outro', 'Otro')}
          rows
        />
      ),
      notes: (props) => (
        <Echoes
          {...props}
          label={w('Write it', 'Escreve', 'Escribe')}
          rounds={made.lines}
          staff={{}}
          won={w('Every note found', 'Todas as notas certas', 'Todas las notas halladas')}
        />
      ),
      tune: (props) => (
        <Echoes
          {...props}
          label={w('Two bars', 'Dois compassos', 'Dos compases')}
          rounds={made.tunes.map((t) => t.notes)}
          lengths={made.tunes.map((t) => t.beats)}
          staff={{ timed: true }}
          won={w('The notes of two tunes!', 'As notas de duas melodias!', '¡Las notas de dos melodías!')}
        />
      ),
    },
    kinds: {
      broken: (props) => kind(props, made.kinds[0], true),
      chord: (props) => kind(props, made.kinds[1]),
      echo: (props) => (
        <Echoes
          {...props}
          label={w('Play it back', 'Repete', 'Repítela')}
          rounds={made.kindsBack}
          staves={made.kindsBack.map((notes) => ({ flats: flatsOver(notes) }))}
          staff={{}}
          won={w('All three kinds', 'Os três tipos', 'Los tres tipos')}
        />
      ),
    },
    bottom: {
      broken: (props) =>
        bottom(
          props,
          made.bottoms[0].map((position) => ({ root: 0, position })),
          true,
        ),
      chord: (props) =>
        bottom(
          props,
          made.bottoms[1].map((position) => ({ root: 0, position })),
        ),
      others: (props) => bottom(props, made.others),
      echo: (props) => (
        <Echoes
          {...props}
          label={w('Play it back', 'Repete', 'Repítela')}
          rounds={made.turnedBack}
          staff={{}}
          won={w('All three, by ear', 'As três, de ouvido', 'Las tres, de oído')}
        />
      ),
    },
    sixths: {
      up: (props) => interval(props, w('Going up', 'A subir', 'Subiendo'), made.wide[0], WIDE),
      kinds: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('Major or minor?', 'Maior ou menor?', '¿Mayor o menor?')}
          first={w('Listen to a sixth', 'Ouve uma sexta', 'Escucha una sexta')}
          copy={w(
            'Major: 9 half steps. Minor: 8.',
            'Maior: 9 meios-tons. Menor: 8.',
            'Mayor: 9 semitonos. Menor: 8.',
          )}
          cards={made.sixths.map(({ minor: dark, pair }) => ({
            notes: gaps.second(pair),
            shown: gaps.notes(pair),
            ...shade(dark),
          }))}
          hear={hear}
          more={say.two}
          named
        />
      ),
      down: (props) => interval(props, w('Going down', 'A descer', 'Bajando'), made.wide[1], WIDE),
      both: (props) =>
        interval(props, w('Both at once', 'As duas juntas', 'Las dos juntas'), made.wide[2], WIDE, true),
      find: (props) => (
        <Echoes
          {...props}
          label={say.find}
          rounds={made.wide[3]}
          staff={{}}
          won={w('All four, by ear', 'As quatro, de ouvido', 'Las cuatro, de oído')}
          after={(i) => made.wide[3][i].map(note).join('–') + ': ' + gaps.long(sizeOf(made.wide[3][i])) + '.'}
        />
      ),
    },
    dictation: {
      rhythm: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('What rhythm was it?', 'Que ritmo foi?', '¿Qué ritmo era?')}
          cards={rhythms.which(made.heardIn, 0)}
          hear={rhythms.hear}
          more={w('Another one', 'Outro', 'Otro')}
          rows
        />
      ),
      dark: (props) => (
        <Echoes
          {...props}
          label={w('In minor', 'Em menor', 'En menor')}
          rounds={made.dark.map((t) => t.notes)}
          lengths={made.dark.map((t) => t.beats)}
          staves={made.dark.map(({ bar }) => ({ bar }))}
          staff={{ timed: true }}
          span={{ under: 5, over: 9 }}
          won={w('The notes of two tunes!', 'As notas de duas melodias!', '¡Las notas de dos melodías!')}
        />
      ),
      long: (props) => (
        <Echoes
          {...props}
          label={w('Four bars', 'Quatro compassos', 'Cuatro compases')}
          rounds={made.long.map((t) => t.notes)}
          lengths={made.long.map((t) => t.beats)}
          staves={made.long.map(({ bar }) => ({ bar }))}
          staff={{ timed: true }}
          won={w('Two whole tunes, by ear', 'Duas melodias, de ouvido', 'Dos melodías, de oído')}
        />
      ),
    },
    augmented: {
      broken: (props) => kind(props, made.fours[0], true, FOUR),
      chord: (props) => kind(props, made.fours[1], false, FOUR),
      echo: (props) => (
        <Echoes
          {...props}
          label={w('Play it back', 'Repete', 'Repítela')}
          rounds={made.foursBack.map((x) => x.notes)}
          staves={made.foursBack.map((x) => ({ flats: flatsOver(x.notes) }))}
          staff={{}}
          won={w('All four kinds', 'Os quatro tipos', 'Los cuatro tipos')}
          after={(i) => capital(word[made.foursBack[i].kind]) + '.'}
        />
      ),
    },
    sevenths: {
      up: (props) =>
        wide(
          props,
          w('Almost an octave', 'Quase uma oitava', 'Casi una octava'),
          made.wides[0],
          [10, 11, 12],
          false,
          w(
            'A major 7th is a half step short.',
            'À 7.ª maior falta meio-tom.',
            'A la 7.ª mayor le falta un semitono.',
          ),
        ),
      tritone: (props) =>
        wide(
          props,
          w('In the middle', 'No meio', 'En medio'),
          made.wides[1],
          [5, 6, 7],
          false,
          w('A tritone wants to move.', 'O trítono quer andar.', 'El tritono quiere moverse.'),
        ),
      both: (props) =>
        wide(props, w('Both at once', 'As duas juntas', 'Las dos juntas'), made.wides[2], [6, 10, 11], true),
      find: (props) => (
        <Echoes
          {...props}
          label={say.find}
          rounds={made.wideBack.map((x) => x.pair)}
          staves={made.wideBack.map(({ flats }) => ({ flats }))}
          staff={{}}
          span={{ over: WIDE_VIEW }}
          won={w('All four, by ear', 'As quatro, de ouvido', 'Las cuatro, de oído')}
          after={(i) => {
            const { pair, flats } = made.wideBack[i];
            const two = pair.map((n) => noteName(spell(n, flats))).join('–');
            return `${two}: ${gaps.wide[pair[1] - pair[0]]}.`;
          }}
        />
      ),
    },
    cadences: {
      closed: (props) => (
        <Endings
          {...props}
          two={['authentic', 'plagal']}
          copy={w(
            'Cadence: how a phrase ends.',
            'Cadência: como acaba uma frase.',
            'Cadencia: cómo acaba una frase.',
          )}
        />
      ),
      close: (props) =>
        ending(
          props,
          made.close,
          ['authentic', 'plagal'],
          w('Both come home.', 'As duas voltam a casa.', 'Las dos vuelven a casa.'),
        ),
      opened: (props) => (
        <Endings
          {...props}
          two={['half', 'deceptive']}
          copy={w('These do not come home.', 'Estas não voltam a casa.', 'Estas no vuelven a casa.')}
        />
      ),
      open: (props) =>
        ending(
          props,
          made.open,
          ['half', 'deceptive'],
          w(
            'One stops halfway, one turns away.',
            'Uma para a meio, a outra desvia-se.',
            'Una se para a medias, otra se desvía.',
          ),
        ),
      all: (props) =>
        ending(
          props,
          made.cadences,
          CADENCES,
          w('Is it home, or not?', 'Está em casa, ou não?', '¿Está en casa, o no?'),
        ),
    },
    voices: {
      ways: (props) => (
        <Quiz
          {...props}
          {...ears}
          ask={w('Which way do they go?', 'Para onde vão?', '¿Hacia dónde van?')}
          first={w('Listen to two voices', 'Ouve duas vozes', 'Escucha dos voces')}
          cards={made.motions.map(({ same, voices: { high, low } }): Card => {
            const lines = (tune: typeof high) => tune.notes.map((n, i) => ({ n, beats: tune.beats[i] }));
            const together = w('The same way', 'No mesmo sentido', 'En el mismo sentido');
            const against = w('Opposite ways', 'Em sentidos contrários', 'En sentidos contrarios');
            return {
              notes: [{ n: 9, hidden: true }],
              shown: lines(high),
              other: { notes: lines(low), low: true },
              options: options([together, against]),
              right: same ? 0 : 1,
              yes: say.yes + (same ? together : against).toLowerCase(),
              no: w('No, ', 'Não, ', 'No, ') + (same ? together : against).toLowerCase(),
              span: { over: WIDE_VIEW },
            };
          })}
          hear={({ shown, other }, finished) => {
            const tune = (notes: Card['notes']) => ({
              notes: notes.map((x) => x.n),
              beats: notes.map((x) => x.beats!),
            });
            player.phrase(
              'card',
              together(
                sung(tune(shown!), octave.low, 0.8),
                later(sung(tune(other!.notes), octave.low, 0.8, 0.6), 0),
              ),
              finished,
            );
          }}
          rows
          more={w('Two more voices', 'Outras duas vozes', 'Otras dos voces')}
        />
      ),
      low: (props) => voice(props, made.voices, false),
      high: (props) => voice(props, made.voices2, true),
    },
    every: {
      small: (props) =>
        wide(
          props,
          w('Close together', 'Perto uma da outra', 'Cerca una de otra'),
          made.every[0],
          [],
          false,
          w(
            'One half step, two, three or four.',
            'Um meio-tom, dois, três ou quatro.',
            'Un semitono, dos, tres o cuatro.',
          ),
        ),
      large: (props) =>
        wide(props, w('Far apart', 'Longe uma da outra', 'Lejos una de otra'), made.every[1], []),
      down: (props) => wide(props, w('Going down', 'A descer', 'Bajando'), made.every[2], []),
      both: (props) =>
        wide(props, w('Both at once', 'As duas juntas', 'Las dos juntas'), made.every[3], [], true),
      find: (props) => (
        <Echoes
          {...props}
          label={say.find}
          rounds={made.everyBack.map((x) => x.pair)}
          staves={made.everyBack.map(({ flats }) => ({ flats }))}
          staff={{}}
          span={{ over: WIDE_VIEW }}
          won={w('All four, by ear', 'As quatro, de ouvido', 'Las cuatro, de oído')}
          after={(i) => {
            const { pair, flats } = made.everyBack[i];
            const two = pair.map((n) => noteName(spell(n, flats))).join('–');
            return `${two}: ${gaps.wide[pair[1] - pair[0]]}.`;
          }}
        />
      ),
    },
    dominant: {
      broken: (props) => five(props, made.fives[0], true),
      chord: (props) => five(props, made.fives[1]),
      echo: (props) => (
        <Echoes
          {...props}
          label={w('Play it back', 'Repete', 'Repítela')}
          rounds={made.fivesBack.map(({ root, kind: k }) => fiveOf(root, k))}
          staves={made.fivesBack.map(({ root, kind: k }) => ({ flats: flatsOfFive(root, k) }))}
          staff={{}}
          won={w('All four, by ear', 'Os quatro, de ouvido', 'Los cuatro, de oído')}
          after={(i) => capital(fiveNames[made.fivesBack[i].kind]) + '.'}
        />
      ),
    },
    scales: {
      modes: (props) =>
        scale(
          props,
          w('The modes', 'Os modos', 'Los modos'),
          made.scales[0],
          w(
            'Is it bright or dark? Then hear the end.',
            'Clara ou escura? Depois ouve o fim.',
            '¿Clara u oscura? Luego oye el final.',
          ),
        ),
      minors: (props) =>
        scale(
          props,
          w('Three minors', 'Três menores', 'Tres menores'),
          made.scales[1],
          w('Listen to the last steps.', 'Ouve os últimos passos.', 'Escucha los últimos pasos.'),
        ),
      far: (props) =>
        scale(
          props,
          w('From elsewhere', 'De outros lugares', 'De otros lugares'),
          made.scales[2],
          w(
            'Wide steps, or all alike?',
            'Passos largos, ou todos iguais?',
            '¿Pasos anchos, o todos iguales?',
          ),
        ),
      echo: (props) => (
        <Echoes
          {...props}
          label={w('Play it back', 'Repete', 'Repítela')}
          rounds={made.scalesBack.map((x) => x.notes)}
          staves={made.scalesBack.map(({ flats }) => ({ flats }))}
          staff={{}}
          span={{ over: WIDE_VIEW }}
          won={w('Two scales, by ear', 'Duas escalas, de ouvido', 'Dos escalas, de oído')}
          after={(i) => modes[made.scalesBack[i].kind] + '.'}
        />
      ),
      all: (props) =>
        scale(
          props,
          w('All of them', 'Todas', 'Todas'),
          made.scales[3],
          w('Listen to the end of it.', 'Ouve bem o fim.', 'Escucha bien el final.'),
        ),
    },
    duet: {
      low: (props) => voice(props, made.duets.slice(0, 1), false),
      high: (props) => voice(props, made.duets.slice(1, 2), true),
      both: (props) => (
        <Echoes
          {...props}
          label={w('Both voices', 'As duas vozes', 'Las dos voces')}
          first={w('Listen to two voices', 'Ouve duas vozes', 'Escucha dos voces')}
          ask={made.duets
            .slice(2)
            .flatMap(() => [
              w('First the lower voice', 'Primeiro a voz de baixo', 'Primero la voz de abajo'),
              w('And now the upper one', 'E agora a de cima', 'Y ahora la de arriba'),
            ])}
          rounds={made.duets.slice(2).flatMap(({ low, high }) => [low.notes, high.notes])}
          lengths={made.duets.slice(2).flatMap(({ low, high }) => [low.beats, high.beats])}
          others={made.duets.slice(2).flatMap(({ low, high }) => [high, { ...low, low: true }])}
          // The first of each two is written with nothing to go by.
          unseen={[0, 2]}
          staff={{ timed: true, bar: 4 }}
          span={{ over: WIDE_VIEW }}
          won={w('Two voices, four bars', 'Duas vozes, quatro compassos', 'Dos voces, cuatro compases')}
        />
      ),
    },
  };
  return screens[step];
}
