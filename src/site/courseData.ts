/**
 * The course as the public pages show it: its grades, parts, lessons,
 * exercises, songs and pieces, read from the app's own data
 * (src/studio/front/course.ts, tunes.ts, duets.ts, src/studio/practice/
 * skills.ts) and never copied. A lesson or a song added there is on the pages
 * at the next build. No store, and none of the questions or their answers.
 */
import type { NaturalNote } from '../core/types/music';
import { solfegeName } from '../i18n/solfege';
import { gradeOf, LEVELS, type Said, type SongId } from '../studio/front/course';
import { DUETS } from '../studio/front/duets';
import { PART } from '../studio/front/opening';
import { SONGS } from '../studio/front/tunes';
import { GRADES, SKILLS, stepsIn, type Grade } from '../studio/practice/skills';
import { COMPOSERS, ORIGINS } from './origins';
import { SITE_LANGS, type SiteLang } from './content';

export { GRADES, type Grade };

/** What the course says, in one language. */
export const said = (lang: SiteLang, text: Said | string): string => (typeof text === 'string' ? text : text[SITE_LANGS.indexOf(lang)]);

export const partsOf = (grade: Grade) => LEVELS.filter((level) => level.grade === grade);

/** Notes in the names of exercises are written `{C}`: here as the app gives them to a newcomer, who in Portuguese and in Spanish reads Dó Ré Mi (useSteps.ts, src/studio/newcomer.ts). */
const named = (lang: SiteLang, name: string) =>
  name.replace(/\{(\w)\}/g, (_, natural) => solfegeName({ natural: natural as NaturalNote, accidental: '' }, lang) ?? (natural as string));
/** The exercises of a grade, by skill. */
export const exercisesOf = (grade: Grade, lang: SiteLang) =>
  SKILLS.map((skill) => ({
    id: skill.id as string,
    name: said(lang, skill.name),
    // Where the hands do something else on the guitar, both are named: a page does not know which is the reader's.
    steps: stepsIn(skill, grade).map(({ name, guitar }) =>
      [name, ...(guitar ? [guitar] : [])].map((one) => named(lang, said(lang, one))).join(' · '),
    ),
  })).filter(({ steps }) => steps.length);

/** What a song is played on: a melody on either instrument, or a piece written for one of them. */
export type Played = 'melody' | 'piano' | 'guitar';
export const PLAYED: readonly Played[] = ['melody', 'piano', 'guitar'];
export interface Listed {
  id: SongId;
  grade: Grade;
  played: Played;
  name: string;
  /** "opening", "first half": how much of it there is, when not all. */
  part?: string;
  /** Who wrote it and when, or where it comes from. */
  origin: string;
  composer?: string;
}

const originOf = (id: SongId, lang: SiteLang): Pick<Listed, 'origin' | 'composer'> => {
  const from = ORIGINS[id];
  if ('from' in from) return { origin: said(lang, from.from) };
  const { name, born, died } = COMPOSERS[from.by];
  const composer = said(lang, name);
  return { composer, origin: `${composer} (${born}–${died})${from.when ? `, ${said(lang, from.when)}` : ''}` };
};

/** Every song and piece, in the course's order. */
export const songsOf = (lang: SiteLang): Listed[] =>
  [...SONGS.map((song) => ({ ...song, played: 'melody' as const })), ...DUETS.map((piece) => ({ ...piece, played: piece.for }))].map(({ id, name, played }) => ({
    id,
    grade: gradeOf(id),
    played,
    name: said(lang, name),
    ...(PART[id] && { part: said(lang, PART[id]) }),
    ...originOf(id, lang),
  }));

/** How much there is, in one grade or in all. */
export function countsOf(grade?: Grade): { lessons: number; exercises: number; pieces: number } {
  const own = GRADES.filter((g) => grade === undefined || g === grade);
  const sum = (count: (g: Grade) => number) => own.reduce((n, g) => n + count(g), 0);
  return {
    lessons: sum((g) => partsOf(g).reduce((n, part) => n + part.lessons.length, 0)),
    exercises: sum((g) => SKILLS.reduce((n, skill) => n + stepsIn(skill, g).length, 0)),
    // A tune that comes back for two hands, or for the guitar, is one of them, not two.
    pieces: new Set([...SONGS, ...DUETS].filter(({ id }) => own.includes(gradeOf(id))).map(({ name }) => said('en', name))).size,
  };
}
