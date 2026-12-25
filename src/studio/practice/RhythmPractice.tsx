import { useState } from 'react';
import type { Card } from '../lesson/cards';
import { counts } from '../lesson/keeping';
import { exact, GAP, starts } from '../lesson/pulse';
import { InTime, Quiz, Watch } from '../lesson/reading';
import { Rhythm } from '../lesson/Rhythm';
import { usePhrases } from '../lesson/usePhrases';
import { usePlayer } from '../lesson/usePlayer';
import { useRhythms } from '../lesson/useRhythms';
import { sizeOf, type Sound, type Tune } from '../lesson/staff';
import { useWords } from '../words';
import { gaps, HEAR, pairs, seeded, taps, values, type Cell } from './make';
import { Practice } from './Practice';
import type { RhythmStep } from './skills';

/** Seconds to a beat, for rhythms with four notes in one, slower after each miss. */
const SLOW = [60 / 60, 60 / 50, 60 / 42];
const PACES = [60 / 72, 60 / 60, 60 / 50];
const QUICK: readonly RhythmStep[] = ['sixteenths', 'off', 'triplets'];
const E = 4;
const tuneOf = (cell: Cell, unit?: number): Tune<Sound> => ({
  notes: cell.map((b) => (b < 0 ? null : E)),
  beats: cell.map(Math.abs),
  unit,
});
const long = (cell: Cell) => exact(cell.reduce((a, b) => a + Math.abs(b), 0));

/** A step of "Rhythm": what it is about is heard, counted, completed, told apart, and tapped. */
export default function RhythmPractice({ step }: { step: RhythmStep }) {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { which, hear, written } = useRhythms(player);
  const [made] = useState(() => {
    const rnd = seeded(Math.random() * 2 ** 32);
    return {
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
  };
  const [ask, won] = about[step];
  const [heard] = HEAR[step];
  /** Under the notes: how they are counted; among very short ones, only where a beat begins. */
  const names =
    QUICK.includes(step) && step !== 'off'
      ? starts(heard.beats).map((b) => (b % 1 ? '' : String((b % heard.bar!) + 1)))
      : counts(heard, w('&', 'e', 'y'));
  const beats = (n: number) =>
    sizeOf(n) + ' ' + (n <= 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
  const eighths = (n: number) =>
    n +
    ' ' +
    (n === 1 ? w('eighth note', 'colcheia', 'corchea') : w('eighth notes', 'colcheias', 'corcheas'));
  const another = w('Another one', 'Outra', 'Otra');
  const first = made.taps[0];
  const spoken = (cell: Cell) =>
    cell.map((b) => (b < 0 ? w('rest ', 'pausa ', 'silencio ') : '') + sizeOf(Math.abs(b))).join(', ');
  return (
    <Practice
      id={`rhythm.${step}`}
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={ask}
            won={won}
            tune={heard}
            names={names}
            beat
            gap={GAP * 1.3}
            meter
          />
        ),
        value: (props) => (
          <Quiz
            {...props}
            label={w('How long', 'Quanto dura', 'Cuánto dura')}
            cards={made.values.map(({ show, unit, inEighths, options, right }): Card => {
              const size = inEighths ? eighths : beats;
              return {
                ask: inEighths
                  ? w('How many eighth notes long?', 'Dura quantas colcheias?', '¿Cuántas corcheas dura?')
                  : show.length > 1
                    ? w('How many beats in all?', 'Quantos tempos ao todo?', '¿Cuántos tiempos en total?')
                    : w('How many beats?', 'Quantos tempos dura?', '¿Cuántos tiempos dura?'),
                notes: written(tuneOf(show)),
                options: options.map((n) => ({ label: inEighths ? n : sizeOf(n), said: size(n) })),
                right: options.indexOf(right),
                yes: say.yes + size(right),
                no: w('No, ', 'Não, ', 'No, ') + size(right),
                bar: Infinity,
                unit,
              };
            })}
            hear={hear}
            more={another}
          />
        ),
        gap: (props) => {
          const { byEar } = made.gaps[0];
          return (
            <Quiz
              {...props}
              label={say.fill}
              ask={
                byEar
                  ? w('What is hidden?', 'O que está escondido?', '¿Qué está oculto?')
                  : step === 'rests'
                    ? w('Which rest is missing?', 'Que pausa falta?', '¿Qué silencio falta?')
                    : w('Which note is missing?', 'Que figura falta?', '¿Qué figura falta?')
              }
              copy={
                byEar
                  ? undefined
                  : step === 'three'
                    ? w(
                        'Each bar holds three beats.',
                        'Cada compasso tem três tempos.',
                        'Cada compás tiene tres tiempos.',
                      )
                    : w(
                        'Each bar holds four beats.',
                        'Cada compasso tem quatro tempos.',
                        'Cada compás tiene cuatro tiempos.',
                      )
              }
              cards={made.gaps.map(({ cells, gap, options, bar, unit }): Card => ({
                notes: cells.flatMap((c, i) =>
                  i === gap ? [{ n: E, beats: long(c), hidden: true }] : written(tuneOf(c)),
                ),
                shown: written(tuneOf(cells.flat())),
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
            />
          );
        },
        which: (props) => (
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
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={say.lead(first.unit ? first.bar! * 2 : first.bar!)}
            tunes={made.taps}
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
            paces={QUICK.includes(step) ? SLOW : PACES}
            drum
            meter
          />
        ),
      }}
    />
  );
}
