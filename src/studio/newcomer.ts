import { useEffect } from 'react';
import { solfegeLanguage } from '../i18n/solfege';
import { useAppStore } from '../state/store';
import { setStudio, useStudio } from './session';

/**
 * A newcomer who reads Portuguese or Spanish learned the notes as Dó, Ré, Mi
 * (the owner's decision of 10 November 2026, which Classic's start screen
 * carries out). Once only: whoever turns it off in Settings keeps it off.
 */
export function useNewcomerSolfege() {
  const language = useAppStore((s) => s.language);
  const owed = useStudio((s) => s.welcome && !s.solfege);
  useEffect(() => {
    if (!owed || !solfegeLanguage(language)) return;
    setStudio({ solfege: true });
    useAppStore.getState().setShowSolfege(true);
  }, [language, owed]);
}
