import { useEffect, useState } from 'react';
import { firstLessonOf, TRACKS } from '../data/tracks';
import { solfegeLanguage } from '../i18n/solfege';
import type { LearnerProfile } from '../state/learnerProfile';
import { chooseStartDoor } from '../state/startDoors';
import { useAppStore, type InstrumentType } from '../state/store';
import { setStudio, useStudio } from './session';
import { useWords } from './words';

/** One line for a first visit: what this is and what it costs. */
export function WelcomeLine() {
  const { w } = useWords();
  const language = useAppStore((s) => s.language);
  const given = useStudio((s) => s.solfege);
  // A newcomer who reads Portuguese or Spanish learned the notes as Dó, Ré, Mi
  // (the owner's decision of 10 November 2026, which Classic's start screen
  // carries out). Once only: whoever turns it off in Settings keeps it off.
  useEffect(() => {
    if (given || !solfegeLanguage(language)) return;
    setStudio({ solfege: true });
    useAppStore.getState().setShowSolfege(true);
  }, [language, given]);
  return (
    <p className="ft-welcome" data-testid="studio-welcome">
      {w(
        'Learn how music works by playing it.',
        'Aprende como funciona a música, a tocar.',
        'Aprende cómo funciona la música, tocando.',
      )}{' '}
      <strong>{w('Free, no account.', 'Grátis, sem conta.', 'Gratis, sin cuenta.')}</strong>
    </p>
  );
}

/** The two ways in. Someone who plays says what they play, in the same place. */
export function WelcomeDoors() {
  const { t, w } = useWords();
  const [asking, ask] = useState(false);
  const instrument = useAppStore((s) => s.instrument);
  function enter(profile: LearnerProfile, plays: InstrumentType) {
    setStudio({ welcome: false });
    chooseStartDoor(profile, plays);
    if (profile === 'player') useAppStore.getState().openLearnTarget(firstLessonOf(TRACKS.chords));
  }
  return (
    <div className="ft-doors" data-testid="studio-doors">
      {asking ? (
        <div role="group" aria-labelledby="ft-plays" className="ft-ask">
          <p id="ft-plays">{w('What do you play?', 'O que tocas?', '¿Qué tocas?')}</p>
          {/* The button just tapped is gone: focus goes to the question's first answer. */}
          <button autoFocus onClick={() => enter('player', 'piano')}>
            Piano
          </button>
          <button onClick={() => enter('player', 'guitar')}>{w('Guitar', 'Guitarra', 'Guitarra')}</button>
        </div>
      ) : (
        <div>
          <button onClick={() => enter('new', instrument)}>{t('start.door.new.title')}</button>
          <button onClick={() => ask(true)}>{t('start.door.player.title')}</button>
        </div>
      )}
    </div>
  );
}
