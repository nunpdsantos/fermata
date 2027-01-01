/**
 * What is not all here: a song or a piece of which the app plays one part is
 * said to be that part, in the list and while it is played. From the sources
 * (duets.ts, songbook.ts); partOf.test.ts looks for names that are no more.
 */
import type { Said, SongId } from './course';

const OPENING: Said = ['opening', 'início', 'comienzo'];
/** Its values are twice the printed ones, for quarter notes to be the beat (pieces.ts). */
const DOUBLED: Said = [
  'opening, in longer notes',
  'início, em notas mais longas',
  'comienzo, en notas más largas',
];
const FIRST: Said = ['first part', '1.ª parte', '1.ª parte'];
const HALF: Said = ['first half', '1.ª metade', '1.ª mitad'];
const THEME: Said = ['theme', 'tema', 'tema'];
const REFRAIN: Said = ['refrain', 'refrão', 'estribillo'];
const of = (what: Said, ids: readonly SongId[]) => ids.map((id) => [id, what] as const);
export const PART: Partial<Record<SongId, Said>> = Object.fromEntries([
  ...of(OPENING, [
    'hands-mozart',
    'hands-elise',
    'hands-sonatina',
    'hands-prelude',
    'hands-gymno',
    'hands-candeur',
    'hands-innocence',
    'thumb-prelude',
    'thumb-minor',
    'thumb-dark',
    'thumb-carcassi',
    'thumb-scales',
    'thumb-study14',
    'rider',
    'swan',
    'prelude',
    'moonlight',
    'gymno',
    'elise',
    'canon',
  ]),
  ...of(DOUBLED, ['turca']),
  ...of(FIRST, [
    'hands-arabesque',
    'hands-french',
    'thumb-waltz',
    'thumb-valse',
    'thumb-tempo',
    'thumb-allegretto',
    'thumb-andante',
    'thumb-landler',
    'romance',
    'vito',
    'bourree',
    'mozart',
    'hava',
  ]),
  ...of(HALF, [
    'hands-minuet',
    'hands-minor',
    'hands-chopin',
    'thumb-minuet',
    'minuet',
    'joy',
    'hands-joy',
    'thumb-joy',
  ]),
  ...of(THEME, ['largo', 'mountain']),
  ...of(REFRAIN, ['jingle', 'hands-jingle', 'thumb-jingle']),
]);
