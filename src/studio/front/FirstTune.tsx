import { useState } from 'react';
import { OCTAVE } from '../lesson/highLow';
import { Actions, Instrument, Page, Voice } from '../lesson/parts';
import { Shape } from '../lesson/Shape';
import { useOctave } from '../lesson/useOctave';
import { usePhrases } from '../lesson/usePhrases';
import { usePlayer } from '../lesson/usePlayer';
import { atMidi, tone } from '../music';
import { useNewcomerSolfege } from '../newcomer';
import { useWords } from '../words';
import { finishTune, showTune, skipTune, tuneAt, useFront } from './front';
import { ODE, ODE_BEATS } from './ode';
import './front.css';

/** The first screen: no question, one lit key, and a tune everybody knows after fifteen taps. */
export default function FirstTune() {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const player = usePlayer();
  const octave = useOctave(player);
  /** Left half-way, it goes on from the same note. */
  const [found, setFound] = useState(() => useFront.getState().note);
  const [slip, setMiss] = useState<{ n: number; piano: boolean } | null>(null);
  useNewcomerSolfege();
  /** Opened from home or the map of the course, which a newcomer has not seen yet. */
  const [again] = useState(() => useFront.getState().past);
  const tune = ODE.map(octave.at);
  const finished = found === tune.length;
  const { now, piano } = player;
  /** A wrong key is not a wrong string: with the other instrument it is forgotten. */
  const miss = slip?.piano === piano ? slip.n : null;
  const at = now.id === 'tune' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (finished) return;
    const right = n === tune[found];
    setMiss(right ? null : { n, piano });
    if (!right) return;
    setFound(found + 1);
    tuneAt(found + 1);
    if (found + 1 === tune.length) finishTune();
  }
  const hear = () => player.line('tune', tune.map(tone), { gap: 0.48, beats: ODE_BEATS, ring: 1.4 });
  return (
    <div className="ft-frame ft-lesson ft-front" data-step="first" data-finished={finished || undefined}>
      <div className="ft-scroll">
        <Page
          label={
            found
              ? w('Your first tune', 'A tua primeira melodia', 'Tu primera melodía')
              : w('Play a tune now', 'Toca já uma melodia', 'Toca ya una melodía')
          }
          corner={
            found ? <span className="ft-tally">{`${found} / ${tune.length}`}</span> : again ? undefined : null
          }
          verdict={finished ? 'right' : miss !== null ? 'wrong' : undefined}
          title={
            finished
              ? w('You played it!', 'Tocaste-a!', '¡La has tocado!')
              : miss !== null
                ? say.green(noteName(atMidi(tune[found])))
                : !found
                  ? piano
                    ? w('Tap the green key', 'Carrega na tecla verde', 'Pulsa la tecla verde')
                    : w('Tap the green dot', 'Carrega no ponto verde', 'Pulsa el punto verde')
                  : found < 7
                    ? w('And the next', 'E a seguinte', 'Y la siguiente')
                    : w('Know this one?', 'Conheces esta?', '¿La conoces?')
          }
          copy={
            finished ? (
              <>
                <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>, Beethoven, 1824.
              </>
            ) : (
              !found &&
              !again && <small>{w('Free. No account.', 'Grátis. Sem conta.', 'Gratis. Sin cuenta.')}</small>
            )
          }
          call={!finished}
          stage={
            <Instrument
              player={player}
              hold={piano ? [octave.low, octave.low + OCTAVE] : octave.hold}
              grip={octave.show(finished ? tune : [tune[found]])}
              target={finished ? undefined : tune[found]}
              lit={at !== null ? [tune[at]] : []}
              mark={miss !== null ? { n: miss, sign: '✗', wrong: true } : undefined}
              onTap={tap}
            />
          }
        >
          <Shape notes={tune} slots={tune.length} have={found} at={at} next={finished ? undefined : ''} />
          {finished && (
            <Actions
              player={player}
              items={[
                {
                  id: 'tune',
                  label: w('Hear it in time', 'Ouvir com ritmo', 'Oírla con ritmo'),
                  run: hear,
                },
              ]}
            />
          )}
        </Page>
      </div>
      <nav className="ft-foot" data-two aria-label={w('Where next', 'Para onde ir', 'Adónde ir')}>
        <button onClick={skipTune}>{w('I already play', 'Já sei tocar', 'Ya sé tocar')}</button>
        {finished && (
          <button data-ready onClick={() => showTune(false)}>
            {w('Next', 'Seguinte', 'Siguiente')} <span aria-hidden="true">›</span>
          </button>
        )}
      </nav>
      <Voice player={player} />
    </div>
  );
}
