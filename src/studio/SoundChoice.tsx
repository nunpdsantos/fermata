import { useEffect, useRef, useState } from 'react';
import { cancelScheduledAudio, playTimedNotes, resumeAudio, setMasterVolume } from '../core/services/audio';
import * as guitarSampler from '../services/guitarSampler';
import * as pianoSampler from '../services/pianoSampler';
import { getSynthConfig } from '../services/synthConfig';
import { GUITAR_SOUNDS, PIANO_SOUNDS, USUAL_SOUND, type GuitarSound, type PianoSound } from '../state/sounds';
import { useAppStore } from '../state/store';
import { tone } from './music';
import { useWords } from './words';

/** What is heard of a sound: a chord from its lowest note to its highest, one string or key at a time. */
const PHRASE = { piano: [48, 55, 60, 64, 67, 72], guitar: [43, 47, 50, 55, 59, 67] } as const;
const GAP_S = 0.17;
const RINGS_S = 1.6;
function hear(which: 'piano' | 'guitar') {
  const { volume, synthPreset } = useAppStore.getState();
  cancelScheduledAudio();
  setMasterVolume(volume);
  playTimedNotes(
    PHRASE[which].map((midi, i, all) => ({
      note: tone(midi),
      at: i * GAP_S,
      duration: (all.length - i) * GAP_S + RINGS_S,
      volume: 0.6,
      ...(which === 'guitar' && { string: i }),
    })),
    getSynthConfig(synthPreset),
  );
}

/** Which of its sounds the instrument has: one press, and it is heard. */
export function SoundChoice() {
  const { w } = useWords();
  const which = useAppStore((s) => s.instrument);
  const has = useAppStore((s) => (which === 'piano' ? s.pianoSound : s.guitarSound)) ?? USUAL_SOUND;
  /** The one on its way, and one that did not come. */
  const [coming, wait] = useState<string | null>(null);
  const [missing, miss] = useState(false);
  const asked = useRef(0);
  /** This sheet is still there: a sound that comes later is taken, and not played into something else. */
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  const names: Record<PianoSound | GuitarSound, string> = {
    clear: w('Clear', 'Claro', 'Claro'),
    warm: w('Warm', 'Quente', 'Cálido'),
    upright: w('Upright', 'Vertical', 'Vertical'),
    deep: w('Deep', 'Profundo', 'Profundo'),
  };
  const sounds: readonly (PianoSound | GuitarSound)[] = which === 'piano' ? PIANO_SOUNDS : GUITAR_SOUNDS;
  async function choose(name: PianoSound | GuitarSound) {
    const turn = ++asked.current;
    miss(false);
    wait(name);
    // Inside the press itself: later a phone would not let it sound.
    void resumeAudio().catch(() => undefined);
    const app = useAppStore.getState();
    const came =
      which === 'piano'
        ? await pianoSampler.choose(name as PianoSound)
        : await guitarSampler.choose(name as GuitarSound);
    if (turn !== asked.current) return;
    wait(null);
    miss(!came);
    if (!came) return;
    if (which === 'piano') app.setPianoSound(name as PianoSound);
    else app.setGuitarSound(name as GuitarSound);
    // Another instrument was taken meanwhile, or the sheet is gone.
    if (here.current && useAppStore.getState().instrument === which) hear(which);
  }
  return (
    <>
      <h3>{w('Sound', 'Som', 'Sonido')}</h3>
      <div className="ft-pairs ft-sounds" data-testid="sound-choice">
        {sounds.map((name) => (
          <button
            key={name}
            aria-pressed={has === name}
            aria-busy={coming === name || undefined}
            onClick={() => void choose(name)}
          >
            {names[name]}
            {coming === name && ' …'}
          </button>
        ))}
      </div>
      {missing && (
        <p className="ft-mute" role="status">
          {w(
            'That sound did not arrive. Check your connection and try again.',
            'Esse som não chegou. Verifica a ligação e tenta outra vez.',
            'Ese sonido no ha llegado. Comprueba la conexión e inténtalo otra vez.',
          )}
        </p>
      )}
    </>
  );
}
