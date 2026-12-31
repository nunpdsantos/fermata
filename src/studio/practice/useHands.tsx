import { HandsInTime, ReadHands } from '../lesson/BothHands';
import { linesOf, typed, wholeOf, type Duet } from '../lesson/duet';
import { InTime, ReadLine } from '../lesson/reading';
import { PACES } from '../lesson/staff';
import type { Player } from '../lesson/usePlayer';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { isStandard } from '../lesson/strings';
import { HANDS, isPlayed, nameOf, spanOf, type Fingered, type Together, type Way } from './hands';
import { LookAt } from './LookAt';
import { HearIt, InStandardTuning, TuneIt } from './OwnInstrument';
import type { Screens } from './Practice';
import type { HandStep } from './skills';
import { Which } from './Which';
import { useHasNone } from './without';

/** Laid out once for each line, however often its screen is drawn. */
const lines = new WeakMap<Together, readonly Duet[]>();
const linesFor = (it: Together, way: Way) => {
  const made = lines.get(it) ?? linesOf([typed({ right: it.right, left: it.left })], way, { bar: it.bar });
  lines.set(it, made);
  return made;
};
const letters = (text?: string) => (text === undefined ? undefined : [...text]);

/** The screens of a step of "Hands", on the learner's instrument. */
export function useHands(step: HandStep, player: Player): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const none = useHasNone(player.piano);
  const way = player.piano ? 'piano' : 'guitar';
  const retune = !player.piano && !isStandard(player.opens);
  /** A line, its fingers, and what the instrument has to have in view for it. */
  const line = ({
    under,
    on,
    stops,
    chords,
    notes,
    beats,
    bar,
    signature,
    flats,
    clef,
    short,
    slurs,
    levels,
  }: Fingered) => ({
    tune: { notes, beats, bar, signature, flats, clef, short, slurs, levels },
    fingers: { under: letters(under)!, on: letters(on), stops, chords },
    span: spanOf(notes),
  });
  return Object.fromEntries(
    HANDS[step][way].map((it, i): [string, Exclude<Screens[string], false>] => {
      const id = nameOf(it, i);
      // Strings and frets are written down for a guitar tuned as most are.
      if (retune && (isPlayed(it) || it.is === 'tune'))
        return [id, (props) => <InStandardTuning key={id} {...props} />];
      switch (it.is) {
        case 'tune':
          return [id, (props) => <TuneIt key={id} {...props} />];
        case 'hear':
          return [id, (props) => <HearIt key={id} {...props} />];
        case 'look':
          return [
            id,
            (props) => (
              <LookAt
                key={id}
                {...props}
                look={it}
                copy={
                  step === 'sit' && !i
                    ? player.piano
                      ? w(
                          'At a real piano. On a screen, go on.',
                          'Num piano a sério. No ecrã, segue.',
                          'En un piano de verdad. En pantalla, sigue.',
                        )
                      : w(
                          'With a real guitar. On a screen, go on.',
                          'Com uma guitarra a sério. No ecrã, segue.',
                          'Con guitarra de verdad. En pantalla, sigue.',
                        )
                    : undefined
                }
              />
            ),
          ];
        case 'which':
          return [
            id,
            (props) => (
              <Which
                key={id}
                {...props}
                hand={it.hand}
                copy={
                  player.piano
                    ? w(
                        '1 is the thumb, 5 the little finger.',
                        '1 é o polegar, 5 o mindinho.',
                        '1 es el pulgar, 5 el meñique.',
                      )
                    : w(
                        'p thumb, i index, m middle, a ring.',
                        'p polegar, i indicador, m médio, a anelar.',
                        'p pulgar, i índice, m medio, a anular.',
                      )
                }
              />
            ),
          ];
        case 'line': {
          const { tune, fingers, span } = line(it);
          return [
            id,
            (props) => (
              <ReadLine
                key={id}
                {...props}
                {...tune}
                label={w('At your own pace', 'Ao teu ritmo', 'A tu ritmo')}
                ask={(none && it.bare && w(...it.bare)) || (it.ask && w(...it.ask))}
                copy={it.copy && w(...it.copy)}
                fingers={fingers}
                span={span}
                guided
                known
                end
                won={w(...it.won)}
              />
            ),
          ];
        }
        case 'time': {
          const { tune, fingers, span } = line(it);
          return [
            id,
            (props) => (
              <InTime
                key={id}
                {...props}
                label={say.time.label}
                ask={it.ask && w(...it.ask)}
                copy={it.copy && w(...it.copy)}
                tunes={[{ ...tune, span }]}
                fingers={fingers}
                paces={PACES.map((p) => p * (it.slow ?? 1))}
                guided
                end
                won={w(...it.won)}
              />
            ),
          ];
        }
        default: {
          const all = linesFor(it, way);
          const common = {
            lines: all,
            whole: wholeOf(all),
            won: w(...it.won),
            copy: w(...it.copy),
            slow: 1.3,
          };
          return [
            id,
            (props) =>
              it.is === 'both' ? (
                <ReadHands
                  key={id}
                  {...props}
                  {...common}
                  label={w('At your own pace', 'Ao teu ritmo', 'A tu ritmo')}
                  hands={['right', 'left']}
                  guided
                />
              ) : (
                <HandsInTime key={id} {...props} {...common} label={say.time.label} guided />
              ),
          ];
        }
      }
    }),
  );
}
