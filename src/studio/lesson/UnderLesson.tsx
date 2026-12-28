import { midi, tone } from '../music';
import { useWords } from '../words';
import { deal, type Card } from './cards';
import { FITTING, later, MATCH, OF, PARTY, STAR, strummed, type Place } from './chords';
import { PadTime } from './PadTime';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP, sung, together } from './pulse';
import { Quiz } from './reading';
import { write } from './spelling';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const THREE: readonly Place[] = [1, 4, 5];
/** "Chords for a tune": a chord fits where it has the tune's notes. */
export default function UnderLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('under');
  const { name, note, shape, home, signature, octave, piano } = useChords(player);
  const bit = (notes: readonly number[]) => {
    const beats = notes.map(() => 4 / notes.length);
    return write({ notes: notes.map((n) => n + home), beats, signature });
  };
  /** The bit of tune with the chord under it. */
  const hear = ({ notes, under }: Card, finished?: () => void) => {
    const tune = { notes: notes.map((x) => x.n), beats: notes.map((x) => x.beats!) };
    // The tune sounds where it is written; on the piano its chord then goes below it, as a left hand would play it.
    const low = shape(under!).notes.map((n) => (piano ? tone(midi(n) - 12) : n));
    const chord = strummed([low], [4], GAP, { guitar: !piano, told: false });
    player.phrase('card', together(sung(tune, octave.low, GAP), later(chord, 0)), finished);
  };
  const quiz = { hear, more: w('Another one', 'Outra', 'Otra') };
  const pads = { pads: THREE, label: say.time.label };
  return (
    <LessonFrame
      id="under"
      player={player}
      screens={{
        match: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={w('Which chord fits?', 'Que acorde encaixa?', '¿Qué acorde encaja?')}
            copy={w(
              'The chord has the tune’s notes in it.',
              'O acorde tem lá dentro as notas da melodia.',
              'El acorde contiene las notas de la melodía.',
            )}
            cards={deal(MATCH, runs, ({ notes, chord }) => ({
              notes: bit(notes),
              signature,
              under: chord,
              options: THREE.map((c) => {
                const inside = OF[c].map((n) => note(n + home)).join(' ');
                return {
                  label: (
                    <>
                      {name(c)}
                      <small>{inside}</small>
                    </>
                  ),
                };
              }),
              right: THREE.indexOf(chord),
              yes: say.yes + name(chord),
              no: w('No, ', 'Não, ', 'No, ') + name(chord) + w(' fits', ' encaixa', ' encaja'),
            }))}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={w('Does the chord fit?', 'O acorde encaixa?', '¿Encaja el acorde?')}
            // A note that only goes by may be another one: the band's five are all good for that.
            copy={w(
              'A long note wants a chord that has it.',
              'Uma nota longa pede um acorde que a tenha.',
              'Una nota larga pide un acorde que la tenga.',
            )}
            cards={deal(FITTING, runs, ({ notes, chord, fits }) => ({
              notes: bit(notes),
              signature,
              under: chord,
              options: [
                { label: w('It fits', 'Encaixa', 'Encaja') },
                { label: w('It clashes', 'Destoa', 'Choca') },
              ],
              right: fits ? 0 : 1,
              yes: fits
                ? w('Yes, it fits', 'Sim, encaixa', 'Sí, encaja')
                : w('Right, it clashes', 'Certo, destoa', 'Sí, choca'),
              no: fits
                ? w('No, it fits', 'Não, encaixa', 'No, encaja')
                : w('No, it clashes', 'Não, destoa', 'No, choca'),
            }))}
            byEar
          />
        ),
        star: (props) => (
          <PadTime
            {...props}
            {...pads}
            ask={w('Play the chords in time', 'Toca os acordes a tempo', 'Toca los acordes a tiempo')}
            line={STAR}
            won={w('You played along', 'Acompanhaste a melodia', 'Has acompañado la melodía')}
            wonCopy={w(
              'Twinkle, Twinkle, Little Star',
              'Brilha, brilha, estrelinha',
              'Estrellita, ¿dónde estás?',
            )}
          />
        ),
        party: (props) => (
          <PadTime
            {...props}
            {...pads}
            ask={w('One press for each chord', 'Um toque em cada acorde', 'Un toque en cada acorde')}
            copy={w(
              'Every 3 beats; bar 7 has two, on 1 and on 3.',
              'A cada 3 tempos; o compasso 7 tem dois.',
              'Cada 3 tiempos; el compás 7 tiene dos.',
            )}
            line={PARTY}
            won={w('What a party!', 'Que festa!', '¡Qué fiesta!')}
            wonCopy={w('Happy Birthday', 'Parabéns a você', 'Cumpleaños feliz')}
          />
        ),
      }}
    />
  );
}
