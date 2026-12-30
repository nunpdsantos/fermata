import { useCallback } from 'react';
import { noteToString, type Note } from '../core/types/music.ts';
import { useAppStore } from '../state/store.ts';
import { solfegeName, solfegeLanguage, withSolfege } from '../i18n/solfege.ts';

/**
 * The fixed-do name to show beside a note's letter, or null: null unless the
 * learner turned "Also show Dó, Ré, Mi" on AND the language is PT or ES.
 */
export function useSolfege(): (note: Note) => string | null {
  const on = useAppStore((s) => s.showSolfege);
  const language = useAppStore((s) => s.language);
  return useCallback((note: Note) => (on && solfegeLanguage(language) ? solfegeName(note, language) : null), [on, language]);
}

/** A note's name for a label: "D (Ré)" with the setting on (PT / ES), else "D" — the same as withGlyphs. */
export function useNoteLabel(): (note: Note) => string {
  const solfege = useSolfege();
  return useCallback((note: Note) => withSolfege(note, solfege(note)), [solfege]);
}

/**
 * A note's name on a key or a fret of the theory lessons' instruments. With
 * Dó, Ré, Mi on it is "Ré" in place of the letter, as on the course's own
 * instruments (Codex F35).
 * Letters come as `noteToString` writes them ('F#'): what is drawn goes through
 * `withGlyphs`.
 */
export function useInstrumentName(): (note: Note) => string {
  const solfege = useSolfege();
  return useCallback((note: Note) => solfege(note) ?? noteToString(note), [solfege]);
}
