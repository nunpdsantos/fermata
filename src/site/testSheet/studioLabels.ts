import type { SheetLang } from './model';

/**
 * Studio's own labels that the test sheet quotes, as `{{studio:<id>}}`. Studio
 * writes its words beside the button they are on (`w('Next', 'Seguinte',
 * 'Siguiente')`), not in the locale files, so the build cannot ask for them by
 * key: they are listed here, and `studioLabels.test.ts` fails as soon as one of
 * the three is no longer, word for word, in Studio's source.
 */
const label = (en: string, pt: string, es: string): Record<SheetLang, string> => ({ en, pt, es });

export const STUDIO_LABELS = {
  next: label('Next', 'Seguinte', 'Siguiente'),
  start: label('Start', 'Começar', 'Empezar'),
  iPlay: label('I already play', 'Já sei tocar', 'Ya sé tocar'),
  byEar: label('By ear, or with chords', 'De ouvido, ou com acordes', 'De oído, o con acordes'),
  firstTune: label('Your first tune', 'A tua primeira melodia', 'Tu primera melodía'),
  home: label('Home', 'Início', 'Inicio'),
  lessons: label('Lessons', 'Aulas', 'Lecciones'),
  firstNotes: label('First notes', 'Primeiras notas', 'Primeras notas'),
  threeAtOnce: label('Three at once', 'Três de uma vez', 'Tres a la vez'),
  playAlong: label('Band', 'Banda', 'Banda'),
  chords: label('Chords', 'Acordes', 'Acordes'),
  yourSong: label('Your song', 'A tua canção', 'Tu canción'),
  playSong: label('Play your song', 'Tocar a tua canção', 'Tocar tu canción'),
  progressions: label('Progressions', 'Progressões', 'Progresiones'),
  editChords: label('Edit chords', 'Editar acordes', 'Editar acordes'),
  loop: label('Loop chords', 'Repetir acordes', 'Repetir acordes'),
  neckFacing: label('Facing you', 'De frente para ti', 'De frente a ti'),
  neckBooks: label('As in guitar books', 'Como nos livros', 'Como en los libros'),
} as const;
export type StudioLabel = keyof typeof STUDIO_LABELS;
