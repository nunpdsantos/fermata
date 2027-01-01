import type { SearchResult } from '../../components/navigation/quickSearchResults';
import type { NaturalNote } from '../../core/types/music';
import { solfegeName } from '../../i18n/solfege';
import { useAppStore } from '../../state/store';
import { openLibrary } from '../actions';
import { openExplore } from '../session';
import { SKILLS } from '../practice/skills';
import type { Said } from './course';
import { findInCourse, type Found } from './find';
export { nearestTo } from './find';
import {
  begin,
  openDetour,
  openHome,
  openPractice,
  showDrills,
  showGrade,
  showNames,
  showPlacing,
  showSkill,
  showSong,
} from './front';

/** What was found, opened from wherever the learner is: over home, which it goes back to. */
function open(found: Found) {
  // The theory lessons and the Quiz are views of their own: what is on here stays as it is.
  if (found.kind === 'room' && found.id === 'theory') return openLibrary();
  if (found.kind === 'room' && found.id === 'quiz') return useAppStore.getState().setView('drill');
  openDetour();
  if (found.kind === 'lesson') begin(found.lesson);
  else if (found.kind === 'practice') {
    if (found.on) useAppStore.getState().setInstrument(found.on);
    openPractice(found.id);
  } else if (found.kind === 'level') {
    openHome();
    showGrade(found.id);
  } else if (found.id === 'home' || found.id === 'concert') openHome();
  else if (found.id === 'explore') openExplore();
  else if (found.kind === 'skill') showSkill(found.id);
  else if (found.kind === 'song') showSong(found.id);
  else if (found.id === 'songs') showSong('list');
  else if (found.id === 'list') showNames(true);
  else if (found.id === 'drills') showDrills(true);
  else if (found.id === 'level') showPlacing(true);
  else openExplore(found.id === 'band' ? 'along' : 'chords');
  // The search is gone: the keyboard goes on from the new screen's title.
  setTimeout(() => {
    if (document.activeElement === document.body)
      document.querySelector<HTMLElement>('.ft-question')?.focus();
  }, 100);
}

/** The course, as rows of the search (QuickSearch.tsx), each saying what it is and in which grade. */
export function courseRows(query: string, lang: string): SearchResult[] {
  const w = ([en, pt, es]: Said) => (lang === 'pt' ? pt : lang === 'es' ? es : en);
  const sol = useAppStore.getState().showSolfege;
  const noted = (name: string) =>
    name.replace(/\{(\w)\}/g, (_, natural) => {
      const note = { natural: natural as NaturalNote, accidental: '' as const };
      return (sol && solfegeName(note, lang)) || natural;
    });
  const piano = useAppStore.getState().instrument === 'piano';
  return findInCourse(query, 6, piano ? 'piano' : 'guitar').map((found) => {
    const what =
      found.kind === 'practice'
        ? w(SKILLS.find((s) => s.id === found.skill)?.name ?? ['Review', 'Revisão', 'Repaso'])
        : found.kind === 'song'
          ? found.of === 'piano'
            ? w(['Both hands', 'As duas mãos', 'Las dos manos'])
            : found.of
              ? w(['Melody and bass', 'Melodia e baixo', 'Melodía y bajo'])
              : w(['Song', 'Canção', 'Canción'])
          : found.kind === 'lesson'
            ? w(['Lesson', 'Aula', 'Lección'])
            : found.id === 'concert'
              ? w(['When a grade is done', 'Quando acabas um grau', 'Al acabar un grado'])
              : w(['Open', 'Abrir', 'Abrir']);
    const way = found.kind !== 'practice' ? undefined : found.on;
    const on = !way
      ? ''
      : w(way === 'piano' ? ['Piano', 'Piano', 'Piano'] : ['Guitar', 'Guitarra', 'Guitarra']) + ' · ';
    const grade = 'grade' in found && found.grade ? ` · ${w(['Grade', 'Grau', 'Grado'])} ${found.grade}` : '';
    return {
      type: 'Course' as const,
      source: 'course' as const,
      label: noted(w(((way ? way === 'guitar' : !piano) && 'guitar' in found && found.guitar) || found.name)),
      badge: on + what + grade,
      action: () => open(found),
    };
  });
}
