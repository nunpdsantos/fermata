/**
 * The Quiz of the course says notes as its lessons do (release 33): with Dó Ré
 * Mi on, in Portuguese and Spanish, a note is "Fá♯" and a key or a chord's name
 * "F♯ (Fá♯) maior", the letter first. The bank, the answers and their grading
 * keep the letters; only what is read changes. Classic's Drill stays in letters.
 */
import { stringToNote } from '../../core/types/music';
import { solfegeName } from '../../i18n/solfege';
import { useAppStore } from '../../state/store';
import { studio } from '../../studio/session';
import { normalizeDisplay } from './grading';
import type { NoteNames } from './drillText';

const names = (lang: 'pt' | 'es'): NoteNames => {
  const note = (display: string) => solfegeName(stringToNote(normalizeDisplay(display)), lang) ?? display;
  return { note, key: (display) => `${display} (${note(display)})` };
};
const NAMES = { pt: names('pt'), es: names('es') };

/** How notes are said, or undefined where they are letters. */
export function useNoteNames(): NoteNames | undefined {
  const on = useAppStore((s) => s.showSolfege);
  const language = useAppStore((s) => s.language);
  return studio && on && (language === 'pt' || language === 'es') ? NAMES[language] : undefined;
}
