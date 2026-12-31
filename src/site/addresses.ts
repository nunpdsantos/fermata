/**
 * Where the public pages live and where they lead: their own addresses, and
 * the app's, opened on a lesson, a song or its home. Pure.
 */
import type { SongId } from '../studio/front/course';
import type { TrialLesson } from '../state/bootView';
import type { Grade } from '../studio/practice/skills';
import type { SiteLang } from './content';

export const ORIGIN = 'https://fermatina.com';

/** The path words, in each language. */
export const PATH_WORDS: Record<SiteLang, { lessons: string; words: string; grades: string; songs: string }> = {
  en: { lessons: 'lessons', words: 'words', grades: 'grades', songs: 'songs' },
  pt: { lessons: 'licoes', words: 'palavras', grades: 'graus', songs: 'cancoes' },
  es: { lessons: 'lecciones', words: 'palabras', grades: 'grados', songs: 'canciones' },
};

export const sitePath = {
  landing: (lang: SiteLang) => `/${lang}/`,
  /** The course: its five grades. */
  course: (lang: SiteLang) => `/${lang}/${PATH_WORDS[lang].grades}/`,
  grade: (lang: SiteLang, grade: Grade) => `/${lang}/${PATH_WORDS[lang].grades}/${grade}/`,
  songs: (lang: SiteLang) => `/${lang}/${PATH_WORDS[lang].songs}/`,
  /** The theory library. */
  index: (lang: SiteLang) => `/${lang}/${PATH_WORDS[lang].lessons}/`,
  lesson: (lang: SiteLang, slug: string) => `/${lang}/${PATH_WORDS[lang].lessons}/${slug}/`,
  glossary: (lang: SiteLang) => `/${lang}/${PATH_WORDS[lang].words}/`,
};

/**
 * The app, opened on a theory lesson or on its home, in this language (`?lesson=…&lang=…`, state/shareParams.ts);
 * `part`: at one of the lesson's explanations (`3`) or on a task's phrase (`t2.1`).
 */
export function appUrl(lang: SiteLang, lessonId?: string, part?: string): string {
  return `${ORIGIN}/?${lessonId ? `lesson=${encodeURIComponent(lessonId)}&` : ''}${lessonId && part ? `part=${part}&` : ''}lang=${lang}`;
}
/** The app on a lesson of the course (`?try=…`, state/bootView.ts). */
export const appLessonUrl = (lang: SiteLang, id: 'tune' | TrialLesson) => `${ORIGIN}/?try=${id}&lang=${lang}`;
/** The app on "Find my level" (`?try=level`). */
export const appLevelUrl = (lang: SiteLang) => `${ORIGIN}/?try=level&lang=${lang}`;
/** The app on a song or a piece of the course (`?song=…`). */
export const appSongUrl = (lang: SiteLang, id: SongId) => `${ORIGIN}/?song=${id}&lang=${lang}`;
/**
 * The app, for someone who came by "I know some theory" (`?start=theory&lang=…`,
 * state/startLink.ts, audit 2026-11-18, A19): on a first visit it opens
 * Explore instead of the first tune. The landing pages' other two ways in are the
 * course's own (release 43); the app still takes `player`, for old links.
 */
export function appTheoryUrl(lang: SiteLang): string {
  return `${ORIGIN}/?start=theory&lang=${lang}`;
}
