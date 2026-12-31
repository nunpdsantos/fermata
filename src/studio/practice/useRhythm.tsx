import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { counts, countsOf } from '../lesson/keeping';
import { figuresOf } from '../lesson/layOut';
import { countedIn, exact, GAP, heardAt, starts } from '../lesson/pulse';
import { InTime, Quiz, Watch } from '../lesson/reading';
import { Rhythm } from '../lesson/Rhythm';
import { usePhrases } from '../lesson/usePhrases';
import type { Player } from '../lesson/usePlayer';
import { useRhythms } from '../lesson/useRhythms';
import { sizeOf, type Sound, type Tune } from '../lesson/staff';
import { useStaffWords } from '../lesson/useStaffWords';
import { useWords } from '../words';
import {
  gaps,
  HEAR,
  isChanging,
  metered,
  orders,
  pairs,
  seeded,
  taps,
  twoHands,
  values,
  type Cell,
} from './make';
import type { Screens } from './Practice';
import type { RhythmStep } from './skills';
import { TwoHands } from './TwoHands';
import { seedOf } from './seeds';

/** Seconds to a beat, for rhythms with four notes in one, slower after each miss. */
const SLOW = [60 / 60, 60 / 50, 60 / 42];
const PACES = [60 / 72, 60 / 60, 60 / 50];
const QUICK: readonly RhythmStep[] = ['sixteenths', 'off', 'triplets', 'mixed', 'across'];
/** One rhythm for each hand. */
type Hands = 'hands' | 'both';
const forHands = (step: RhythmStep): step is Hands => step === 'hands' || step === 'both';
/** Counted by eighth notes, or halves of a beat, as it is written. */
const SLOWER: readonly RhythmStep[] = [...QUICK, 'silent', 'quick', 'ties', 'beat', 'bars'];
const E = 4;
const tuneOf = (cell: Cell, unit?: number): Tune<Sound> => ({
  notes: cell.map((b) => (b < 0 ? null : E)),
  beats: cell.map(Math.abs),
  unit,
});
const long = (cell: Cell) => exact(cell.reduce((a, b) => a + Math.abs(b), 0));

/** A step of "Rhythm": what it is about is heard, counted, completed, told apart, and tapped. */
export function useRhythm(step: RhythmStep, player: Player): Screens {
  const { w } = useWords();
  const { figure } = useStaffWords();
  const say = usePhrases();
  const { which, hear, written } = useRhythms(player);
  const [made] = useState(() => {
    const rnd = seeded(seedOf('rhythm.' + step));
    const none = { hands: [], values: [], gaps: [], pairs: [], metered: [], orders: [] };
    if (forHands(step)) return { ...none, hands: twoHands(rnd, 3, step), taps: taps(step, rnd) };
    if (isChanging(step))
      return { ...none, metered: metered(step, rnd), orders: orders(step, rnd), taps: taps(step, rnd) };
    return {
      ...none,
      values: values(step, rnd),
      gaps: gaps(step, rnd),
      pairs: pairs(step, rnd),
      taps: taps(step, rnd),
    };
  });
  const about: Record<RhythmStep, readonly [ask: string, won: string]> = {
    long: [
      w('Hear how long each lasts', 'Ouve quanto dura cada uma', 'Oye cuánto dura cada una'),
      w('One, two and four beats', 'Um, dois e quatro tempos', 'Uno, dos y cuatro tiempos'),
    ],
    rests: [
      w('Hear the silences', 'Ouve os silêncios', 'Escucha los silencios'),
      w(
        'A rest is counted, not played',
        'A pausa conta-se, não se toca',
        'El silencio se cuenta, no se toca',
      ),
    ],
    eighths: [
      w('Hear the quick pairs', 'Ouve os pares rápidos', 'Escucha las parejas rápidas'),
      w('Two eighth notes, one beat', 'Duas colcheias, um tempo', 'Dos corcheas, un tiempo'),
    ],
    three: [
      w('Count to three', 'Conta até três', 'Cuenta hasta tres'),
      w('Three beats in every bar', 'Três tempos em cada compasso', 'Tres tiempos en cada compás'),
    ],
    dot: [
      w('Hear long, then quick', 'Ouve: longa, depois rápida', 'Escucha: larga y rápida'),
      w('A dot adds half', 'O ponto soma metade', 'El puntillo suma la mitad'),
    ],
    sixteenths: [
      w('Hear four to a beat', 'Ouve quatro num tempo', 'Escucha cuatro en un tiempo'),
      w('Four sixteenths, one beat', 'Quatro semicolcheias, um tempo', 'Cuatro semicorcheas, un tiempo'),
    ],
    off: [
      w('Hear the one between beats', 'Ouve a que cai entre tempos', 'Escucha entre los tiempos'),
      w('It starts between two beats', 'Começa entre dois tempos', 'Empieza entre dos tiempos'),
    ],
    triplets: [
      w('Hear three to a beat', 'Ouve três num tempo', 'Escucha tres en un tiempo'),
      w('The 3 says: three in one beat', 'O 3 diz: três num tempo', 'El 3 dice: tres en un tiempo'),
    ],
    mixed: [
      w('Hear short, long, short', 'Ouve: curta, longa, curta', 'Oye: corta, larga, corta'),
      w('Three notes, one beat', 'Três notas, um tempo', 'Tres notas, un tiempo'),
    ],
    silent: [
      w('Hear the beats with no note', 'Ouve os tempos sem nota', 'Oye los tiempos sin nota'),
      w('The note comes after the beat', 'A nota vem depois do tempo', 'La nota va tras el tiempo'),
    ],
    compound: [
      w('Hear three long beats', 'Ouve três tempos longos', 'Oye tres tiempos largos'),
      w('Nine eighth notes in a bar', 'Nove colcheias por compasso', 'Nueve corcheas por compás'),
    ],
    quick: [
      w('Hear the short pairs', 'Ouve os pares curtos', 'Oye las parejas cortas'),
      w('Two sixteenths, one eighth', 'Duas semicolcheias, uma colcheia', 'Dos semicorcheas, una corchea'),
    ],
    halves: [
      w('Count the half notes', 'Conta as mínimas', 'Cuenta las blancas'),
      w('Here a half note is one beat', 'Aqui a mínima vale um tempo', 'Aquí la blanca vale un tiempo'),
    ],
    small: [
      w('Count three eighth notes', 'Conta três colcheias', 'Cuenta tres corcheas'),
      w('Three eighths fill the bar', 'Três colcheias por compasso', 'Tres corcheas por compás'),
    ],
    meters: [
      w('Count three eighth notes', 'Conta três colcheias', 'Cuenta tres corcheas'),
      w('Here an eighth note is one beat', 'Aqui a colcheia vale um tempo', 'Aquí la corchea vale un tiempo'),
    ],
    hands: ['', ''],
    both: ['', ''],
    ties: [
      w('Hear a note that goes on', 'Ouve a nota que continua', 'Oye la nota que sigue'),
      w('Two notes, one sound', 'Duas notas, um só som', 'Dos notas, un solo sonido'),
    ],
    across: [
      w('Listen between the beats', 'Ouve entre os tempos', 'Escucha entre los tiempos'),
      w('Off the beat all the way', 'Sempre entre pulsações', 'Siempre entre los pulsos'),
    ],
    beat: [
      w('Follow the eighth notes', 'Segue as colcheias', 'Sigue las corcheas'),
      w('The eighth note stays the same', 'A colcheia não muda', 'La corchea no cambia'),
    ],
    bars: [
      w('Count every bar', 'Conta cada compasso', 'Cuenta cada compás'),
      w(
        'The beat stays, the bar changes',
        'O tempo fica, o compasso muda',
        'El pulso sigue, el compás cambia',
      ),
    ],
  };
  const [ask, won] = about[step];
  const [heard] = HEAR[step];
  /** Under the notes: how they are counted; among very short ones, only where a beat begins. */
  const names =
    QUICK.includes(step) && step !== 'off' && step !== 'across'
      ? starts(heard.beats).map((b) => (b % 1 ? '' : String((b % heard.bar!) + 1)))
      : (heard.unit || heard.changes ? countsOf : counts)(heard, w('&', 'e', 'y'));
  /** "3/4". */
  const figures = ({ bar = 4, unit }: Pick<Tune, 'bar' | 'unit'>) => figuresOf(bar, unit).join('/');
  const beats = (n: number) =>
    sizeOf(n) + ' ' + (n <= 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
  const eighths = (n: number) =>
    n +
    ' ' +
    (n === 1 ? w('eighth note', 'colcheia', 'corchea') : w('eighth notes', 'colcheias', 'corcheas'));
  /** What is counted there, by the figure that the lower number of the time signature stands for. */
  const counted = (unit?: number) => (n: number) => {
    const many = n > 1;
    const figure: Record<number, string> = {
      0.5: w('eighth note', 'colcheia', 'corchea'),
      1: w('quarter note', 'semínima', 'negra'),
      2: w('half note', 'mínima', 'blanca'),
    };
    return sizeOf(n) + ' ' + figure[countedIn(unit)] + (many ? 's' : '');
  };
  const another = w('Another one', 'Outra', 'Otra');
  const spoken = (cell: Cell) =>
    cell.map((b) => (b < 0 ? w('rest ', 'pausa ', 'silencio ') : '') + figure(Math.abs(b))).join(', ');
  if (forHands(step)) {
    const two = { more: w('Another rhythm', 'Outro ritmo', 'Otro ritmo'), paces: SLOW };
    const right = w('Right hand', 'Mão direita', 'Mano derecha');
    const left = w('Left hand', 'Mão esquerda', 'Mano izquierda');
    return {
      hear: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={say.watch}
          ask={w('Hear two rhythms at once', 'Ouve dois ritmos juntos', 'Oye dos ritmos a la vez')}
          copy={w(
            'Right hand above, left below.',
            'Direita em cima, esquerda em baixo.',
            'Derecha arriba, izquierda abajo.',
          )}
          won={w(
            'First one hand, then both',
            'Primeiro uma mão, depois as duas',
            'Primero una mano, luego las dos',
          )}
          duets={made.hands.slice(0, 1)}
          taps={[]}
          heard
        />
      ),
      left: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={left}
          ask={w('Tap the lower line', 'Bate a linha de baixo', 'Toca la línea de abajo')}
          copy={w('The upper one plays by itself.', 'A de cima toca sozinha.', 'La de arriba suena sola.')}
          won={say.tap.won}
          duets={made.hands.slice(0, 2)}
          taps={['low']}
          heard
        />
      ),
      right: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={right}
          ask={w('Tap the upper line', 'Bate a linha de cima', 'Toca la línea de arriba')}
          copy={w('The lower one plays by itself.', 'A de baixo toca sozinha.', 'La de abajo suena sola.')}
          won={say.tap.won}
          duets={made.hands.slice(0, 2)}
          taps={['high']}
          heard
        />
      ),
      both: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={w('Both hands', 'As duas mãos', 'Las dos manos')}
          ask={w('Now both hands', 'Agora as duas mãos', 'Ahora las dos manos')}
          won={w('Two rhythms, one you', 'Dois ritmos ao mesmo tempo!', '¡Dos ritmos a la vez!')}
          duets={made.hands}
          taps={['low', 'high']}
        />
      ),
    };
  }
  const no = w('No, ', 'Não, ', 'No, ');
  return {
    hear: (props) => (
      <Watch
        {...props}
        label={say.watch}
        ask={ask}
        won={won}
        tune={heard}
        names={names}
        beat
        gap={GAP * 1.3 * heardAt(heard.unit)}
        meter
      />
    ),
    meter:
      made.metered.length > 0 &&
      ((props) => (
        <Quiz
          {...props}
          label={say.look}
          ask={w('Which time signature?', 'Que compasso é?', '¿Qué compás es?')}
          copy={
            step === 'beat'
              ? w(
                  'Do they group in twos, or in threes?',
                  'Agrupam-se a dois, ou a três?',
                  '¿Se agrupan de dos en dos, o de tres?',
                )
              : w(
                  'Count the beats in the bar.',
                  'Conta os tempos do compasso.',
                  'Cuenta los tiempos del compás.',
                )
          }
          cards={made.metered.map(({ tune, options, right }): Card => ({
            notes: written(tune),
            rhythm: tune,
            options: options.map((x) => ({ label: figures(x) })),
            right,
            yes: say.yes + figures(tune),
            no: no + figures(tune),
            bar: tune.bar,
            unit: tune.unit,
          }))}
          hear={hear}
          more={another}
          help
        />
      )),
    value:
      made.values.length > 0 &&
      ((props) => (
        <Quiz
          {...props}
          label={w('How long', 'Quanto dura', 'Cuánto dura')}
          cards={made.values.map(({ show, unit, bar, inEighths, options, right, tied }): Card => {
            const size = inEighths ? eighths : bar ? counted(unit) : beats;
            const ties = tied ? show.map((_, i) => i).slice(1) : undefined;
            return {
              ask: inEighths
                ? w('How many eighth notes long?', 'Dura quantas colcheias?', '¿Cuántas corcheas dura?')
                : bar
                  ? w('In ', 'Em ', 'En ') +
                    figuresOf(bar, unit).join('/') +
                    w(', how long is this?', ', quanto dura isto?', ', ¿cuánto dura esto?')
                  : show.length > 1
                    ? w('How many beats in all?', 'Quantos tempos ao todo?', '¿Cuántos tiempos en total?')
                    : w('How many beats?', 'Quantos tempos dura?', '¿Cuántos tiempos dura?'),
              notes: written({ ...tuneOf(show), ties }),
              rhythm: { ...tuneOf(show, unit), ties, bar: unit === 1.5 ? 6 : Infinity },
              options: options.map((n) => ({ label: inEighths ? n : sizeOf(n), said: size(n) })),
              right: options.indexOf(right),
              yes: say.yes + size(right),
              no: w('No, ', 'Não, ', 'No, ') + size(right),
              bar: Infinity,
              unit,
            };
          })}
          copy={
            step === 'halves'
              ? w('The half note is the beat.', 'A mínima é o tempo.', 'La blanca es el tiempo.')
              : step === 'meters' || step === 'small'
                ? w(
                    'The lower number says what to count.',
                    'O número de baixo diz o que contar.',
                    'El número de abajo dice qué contar.',
                  )
                : step === 'ties' && w('Add up the two notes.', 'Soma as duas notas.', 'Suma las dos notas.')
          }
          hear={hear}
          more={another}
          help
        />
      )),
    gap:
      made.gaps.length > 0 &&
      ((props) => {
        const byEar = !!made.gaps[0]?.byEar;
        return (
          <Quiz
            {...props}
            label={byEar ? say.ears : say.fill}
            ask={
              byEar
                ? w('What is hidden?', 'O que está escondido?', '¿Qué está oculto?')
                : made.gaps[0].bar === 3
                  ? w('Fill the bar: 3 beats', 'Completa os 3 tempos', 'Completa los 3 tiempos')
                  : w('Fill the bar: 4 beats', 'Completa os 4 tempos', 'Completa los 4 tiempos')
            }
            cards={made.gaps.map(({ cells, gap, options, bar, unit }): Card => ({
              notes: cells.flatMap((c, i) =>
                i === gap ? [{ n: E, beats: long(c), hidden: true }] : written(tuneOf(c)),
              ),
              shown: written(tuneOf(cells.flat())),
              // The hidden one is counted too: so many beats are missing.
              rhythm: {
                ...tuneOf(
                  cells.flatMap((c, i) => (i === gap ? [long(c)] : c)),
                  unit,
                ),
                bar,
              },
              options: options.map((c) => ({ label: <Rhythm tune={tuneOf(c, unit)} />, said: spoken(c) })),
              right: options.findIndex((c) => c.join() === cells[gap].join()),
              yes: byEar
                ? w('Yes, that was it', 'Sim, era isso', 'Sí, era eso')
                : bar === 3
                  ? w('Yes, that makes three', 'Sim, assim dá três', 'Sí, así suman tres')
                  : w('Yes, that makes four', 'Sim, assim dá quatro', 'Sí, así suman cuatro'),
              no: byEar
                ? w('No, listen again', 'Não, ouve outra vez', 'No, escucha otra vez')
                : bar === 3
                  ? w('No, count to three', 'Não, conta até três', 'No, cuenta hasta tres')
                  : w('No, count to four', 'Não, conta até quatro', 'No, cuenta hasta cuatro'),
              bar,
              unit,
            }))}
            hear={hear}
            byEar={byEar}
            more={say.another}
            help={!byEar}
          />
        );
      }),
    order:
      made.orders.length > 0 &&
      ((props) => (
        <Quiz
          {...props}
          label={say.ears}
          ask={w('Which change was it?', 'Que mudança foi?', '¿Qué cambio era?')}
          first={w('Listen for the strong beats', 'Ouve os tempos fortes', 'Escucha los tiempos fuertes')}
          copy={w('It changes half way.', 'Muda a meio.', 'Cambia a la mitad.')}
          cards={made.orders.map(({ tune, options, right }): Card => ({
            notes: [{ n: E, hidden: true }],
            shown: written(tune),
            options: options.map((two) => ({ label: two.map(figures).join(' → ') })),
            right,
            yes: say.yes + options[right].map(figures).join(' → '),
            no: no + options[right].map(figures).join(' → '),
            bar: tune.bar,
            unit: tune.unit,
            changes: tune.changes,
            meter: true,
          }))}
          hear={hear}
          byEar
          wordy
          more={another}
        />
      )),
    which:
      made.pairs.length > 0 &&
      ((props) => (
        <Quiz
          {...props}
          label={say.ears}
          ask={say.which}
          cards={which(made.pairs, 0)}
          hear={hear}
          byEar
          rows
          more={w('Another one', 'Outro', 'Otro')}
        />
      )),
    tap: (props) => (
      <InTime
        {...props}
        {...say.tap}
        tunes={made.taps}
        more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
        paces={SLOWER.includes(step) ? SLOW : PACES}
        drum
        meter
      />
    ),
  };
}
