import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { pile, strummed, triad, type Place } from '../lesson/chords';
import { Echoes } from '../lesson/Hunt';
import { sizeOf, type Pair } from '../lesson/intervals';
import type { StepProps } from '../lesson/parts';
import { GAP } from '../lesson/pulse';
import { Quiz } from '../lesson/reading';
import { write } from '../lesson/spelling';
import { useChords } from '../lesson/useChords';
import { useIntervals } from '../lesson/useIntervals';
import { usePhrases } from '../lesson/usePhrases';
import type { Player } from '../lesson/usePlayer';
import { useRhythms } from '../lesson/useRhythms';
import { useWords } from '../words';
import { Contour } from './Contour';
import { OCTAVE, pairs, seeded, ways } from './make';
import {
  after,
  apart,
  changed,
  colours,
  endings,
  heard,
  melody,
  moods,
  phrases,
  POOLS,
  shapes,
  sides,
  thirds,
  type Pool,
} from './makeHeard';
import type { Screens } from './Practice';
import type { EarStep } from './skills';

const HIDDEN = [{ n: 0, hidden: true }];
const NEAR = [2, 3, 4, 5];
const FAR = [3, 4, 5, 8];

/** A step of "Ear": notes, lines and chords to tell by listening alone, and to play back. */
export function useEar(step: EarStep, player: Player): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const { octave, note, name, mood, major, minor, hear: ring, shape, piano } = useChords(player);
  const gaps = useIntervals(player);
  const rhythms = useRhythms(player);
  const pool: Pool = step === 'three' || step === 'octave' ? step : 'five';
  const [made] = useState(() => {
    const rnd = seeded(Math.random() * 2 ** 32);
    const tunes = [melody(POOLS.five, rnd, { bars: 2 }), melody(POOLS.octave, rnd, { bars: 2 })];
    return {
      names: heard(pool, rnd),
      changed: changed(pool, step === 'three' ? 4 : 5, rnd),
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
  const named = (notes: readonly number[]) => write({ notes }).map((x) => ({ ...x, name: note(x.n!) }));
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
          shown: broken ? named([...notes, notes[1], root]) : [pile(notes)],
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
  const row = (chords: readonly Place[], hidden: readonly number[]) => ({
    notes: [],
    chart: { chords, names: chords.map(name), hidden },
  });
  const chords = {
    ...ears,
    more: w('Another one', 'Outra vez', 'Otra vez'),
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
      copy={w('One is not as written.', 'Uma não está como escrita.', 'Una no está como escrita.')}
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
            shown: write({ notes, flats: [3] }).map((x) => ({ ...x, name: note(x.n!) })),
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
          ask={w('Which rhythm was it?', 'Que ritmo foi?', '¿Qué ritmo era?')}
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
          won={w('All three written', 'As três escritas', 'Las tres escritas')}
        />
      ),
      tune: (props) => (
        <Echoes
          {...props}
          label={w('Two bars', 'Dois compassos', 'Dos compases')}
          rounds={made.tunes.map((t) => t.notes)}
          lengths={made.tunes.map((t) => t.beats)}
          staff={{ timed: true }}
          won={w('You wrote two tunes', 'Escreveste duas melodias', 'Has escrito dos melodías')}
        />
      ),
    },
  };
  return screens[step];
}
