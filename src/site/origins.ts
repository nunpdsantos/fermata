/**
 * Whose each song and piece of the course is, for the public page that lists
 * them: who wrote it and when, or where it comes from. What the files with the
 * music say of it (src/studio/front/songbook.ts, duets.ts, src/studio/lesson/),
 * in one place and in three languages, with the years each composer lived,
 * which is why the music may be used. A new song without its line here does
 * not compile; origins.test.ts checks the years.
 */
import type { Said, SongId } from '../studio/front/course';

export interface Composer {
  name: Said;
  born: number;
  died: number;
}
const same = (name: string): Said => [name, name, name];
const who = (name: string | Said, born: number, died: number): Composer => ({ name: typeof name === 'string' ? same(name) : name, born, died });
export const COMPOSERS = {
  bach: who('Johann Sebastian Bach', 1685, 1750),
  beethoven: who('Ludwig van Beethoven', 1770, 1827),
  brahms: who('Johannes Brahms', 1833, 1897),
  burgmuller: who('Friedrich Burgmüller', 1806, 1874),
  carcassi: who('Matteo Carcassi', 1792, 1853),
  carulli: who('Ferdinando Carulli', 1770, 1841),
  chopin: who('Frédéric Chopin', 1810, 1849),
  clementi: who('Muzio Clementi', 1752, 1832),
  dvorak: who('Antonín Dvořák', 1841, 1904),
  foster: who('Stephen Foster', 1826, 1864),
  giuliani: who('Mauro Giuliani', 1781, 1829),
  grieg: who('Edvard Grieg', 1843, 1907),
  gruber: who('Franz Xaver Gruber', 1787, 1863),
  larionov: who(['Ivan Larionov', 'Ivan Larionov', 'Iván Lariónov'], 1830, 1889),
  mozart: who('Wolfgang Amadeus Mozart', 1756, 1791),
  pachelbel: who('Johann Pachelbel', 1653, 1706),
  petzold: who('Christian Petzold', 1677, 1733),
  pierpont: who('James Lord Pierpont', 1822, 1893),
  satie: who('Erik Satie', 1866, 1925),
  schumann: who('Robert Schumann', 1810, 1856),
  sor: who('Fernando Sor', 1778, 1839),
  tchaikovsky: who(['Pyotr Tchaikovsky', 'Piotr Tchaikovsky', 'Piotr Chaikovski'], 1840, 1893),
} as const;
export type ComposerId = keyof typeof COMPOSERS;

/** By a composer, with when it was written where the files say so; or from somewhere, nobody knows by whom. */
export type Origin = { by: ComposerId; when?: string | Said } | { from: Said };
const by = (id: ComposerId, when?: string | Said): Origin => ({ by: id, ...(when && { when }) });
const from = (en: string, pt: string, es: string): Origin => ({ from: [en, pt, es] });

const about = (year: number): Said => [`about ${year}`, `cerca de ${year}`, `hacia ${year}`];
const MARY = from('American nursery rhyme, 19th century', 'Canção infantil americana, século XIX', 'Canción infantil estadounidense, siglo XIX');
const JOY = by('beethoven', '1824');
const STAR = from('French tune, 18th century', 'Melodia francesa, século XVIII', 'Melodía francesa, siglo XVIII');
const SAINTS = from('African-American spiritual', 'Espiritual afro-americano', 'Espiritual afroamericano');
const CUCKOO = from('German song, printed in 1842', 'Canção alemã, impressa em 1842', 'Canción alemana, impresa en 1842');
const MINUET = by('petzold', about(1725));
const ELISE = by('beethoven', '1810');
const GYMNO = by('satie', '1888');
const THEME = by('mozart', about(1783));
const PRELUDE = by('bach', '1722');
const BIRTHDAY = from('Patty and Mildred Hill, 1893. Free to use in the EU since 2017 and in the USA since 2016', 'Patty e Mildred Hill, 1893. De uso livre na UE desde 2017 e nos EUA desde 2016', 'Patty y Mildred Hill, 1893. De uso libre en la UE desde 2017 y en EE. UU. desde 2016');
const JINGLE = by('pierpont', '1857');

export const ORIGINS: Record<SongId, Origin> = {
  hans: from('German song, 19th century', 'Canção alemã, século XIX', 'Canción alemana, siglo XIX'),
  buns: from('English street cry and nursery rhyme', 'Pregão e canção infantil inglesa', 'Pregón y canción infantil inglesa'),
  mary: MARY,
  joy: JOY,
  jingle: JINGLE,
  cuckoo: CUCKOO,
  star: STAR,
  ducks: from('Traditional, Germany', 'Tradicional, Alemanha', 'Tradicional, Alemania'),
  moon: from('French song, 18th century', 'Canção francesa, século XVIII', 'Canción francesa, siglo XVIII'),
  jacques: from('French round, 18th century', 'Cânone francês, século XVIII', 'Canon francés, siglo XVIII'),
  alouette: from('Traditional, French Canada', 'Tradicional, Canadá francês', 'Tradicional, Canadá francés'),
  macdonald: from('Traditional, in English', 'Tradicional, em inglês', 'Tradicional, en inglés'),
  wenceslas: from('Tune from the 13th century', 'Melodia do século XIII', 'Melodía del siglo XIII'),
  london: from('Traditional, England', 'Tradicional, Inglaterra', 'Tradicional, Inglaterra'),
  yankee: from('American song, 18th century', 'Canção americana, século XVIII', 'Canción estadounidense, siglo XVIII'),
  largo: by('dvorak', '1893'),
  birthday: BIRTHDAY,
  mananitas: from('Traditional, Mexico', 'Tradicional, México', 'Tradicional, México'),
  cucaracha: from('Traditional, Mexico', 'Tradicional, México', 'Tradicional, México'),
  auld: from('Scottish song, 18th century', 'Canção escocesa, século XVIII', 'Canción escocesa, siglo XVIII'),
  lullaby: by('brahms', '1868'),
  wish: from('Traditional, England', 'Tradicional, Inglaterra', 'Tradicional, Inglaterra'),
  susanna: by('foster', '1848'),
  malhao: from('Traditional, Portugal', 'Tradicional, Portugal', 'Tradicional, Portugal'),
  verde: from('Traditional, Portugal', 'Tradicional, Portugal', 'Tradicional, Portugal'),
  pont: from('Traditional, France', 'Tradicional, França', 'Tradicional, Francia'),
  saints: SAINTS,
  merry: from('English carol, 18th century or older', 'Canto de Natal inglês, século XVIII ou mais antigo', 'Villancico inglés, siglo XVIII o anterior'),
  romance: from('19th century, author unknown', 'Século XIX, autor desconhecido', 'Siglo XIX, autor desconocido'),
  swan: by('tchaikovsky', '1876'),
  birch: from('Traditional, Russia', 'Tradicional, Rússia', 'Tradicional, Rusia'),
  peces: from('Traditional carol, Spain', 'Canto de Natal tradicional, Espanha', 'Villancico tradicional, España'),
  korob: from('Russian song, 1861', 'Canção russa, 1861', 'Canción rusa, 1861'),
  reis: from('Traditional, Trás-os-Montes, Portugal', 'Tradicional, Trás-os-Montes', 'Tradicional, Trás-os-Montes, Portugal'),
  row: from('American round, words from 1852, tune from 1881', 'Cânone americano, letra de 1852, melodia de 1881', 'Canon estadounidense, letra de 1852, melodía de 1881'),
  weasel: from('Traditional, England', 'Tradicional, Inglaterra', 'Tradicional, Inglaterra'),
  spider: from('Traditional, in English', 'Tradicional, em inglês', 'Tradicional, en inglés'),
  mambru: from('French song, 18th century', 'Canção francesa, século XVIII', 'Canción francesa, siglo XVIII'),
  silent: by('gruber', '1818'),
  tarantella: from('Traditional, Naples', 'Tradicional, Nápoles', 'Tradicional, Nápoles'),
  rider: by('schumann', '1848'),
  green: from('English song, 1580', 'Canção inglesa, 1580', 'Canción inglesa, 1580'),
  minuet: MINUET,
  ocells: from('Traditional, Catalonia', 'Tradicional, Catalunha', 'Tradicional, Cataluña'),
  mountain: by('grieg', '1875'),
  danny: from('Irish tune, the “Londonderry Air”, 1855', 'Melodia irlandesa, o «Londonderry Air», 1855', 'Melodía irlandesa, el «Londonderry Air», 1855'),
  prelude: PRELUDE,
  bourree: by('bach', ['early 1700s', 'início do século XVIII', 'principios del siglo XVIII']),
  elise: ELISE,
  kalinka: by('larionov', '1860'),
  moonlight: by('beethoven', '1801'),
  canon: by('pachelbel', ['before 1706', 'antes de 1706', 'antes de 1706']),
  mozart: THEME,
  gymno: GYMNO,
  sailor: from('Sailors’ song, older than 1840', 'Canção de marinheiros, anterior a 1840', 'Canción de marineros, anterior a 1840'),
  joe: from('Traditional, United States', 'Tradicional, Estados Unidos', 'Tradicional, Estados Unidos'),
  hava: from('Old Hasidic melody', 'Antiga melodia hassídica', 'Antigua melodía jasídica'),
  sakura: from('Traditional, Japan', 'Tradicional, Japão', 'Tradicional, Japón'),
  vito: from('Traditional, Andalusia', 'Tradicional, Andaluzia', 'Tradicional, Andalucía'),
  turca: THEME,
  'hands-mary': MARY,
  'hands-joy': JOY,
  'hands-star': STAR,
  'hands-saints': SAINTS,
  'hands-cuckoo': CUCKOO,
  'hands-birthday': BIRTHDAY,
  'hands-jingle': JINGLE,
  'hands-minuet': MINUET,
  'hands-minor': MINUET,
  'hands-candeur': by('burgmuller', '1851'),
  'hands-mozart': by('mozart', '1762'),
  'hands-french': by('tchaikovsky', '1878'),
  'hands-elise': ELISE,
  'hands-sonatina': by('clementi', '1797'),
  'hands-innocence': by('burgmuller', '1851'),
  'hands-arabesque': by('burgmuller', '1851'),
  'hands-musette': from(
    'From Anna Magdalena Bach’s notebook, about 1725',
    'Do caderno de Anna Magdalena Bach, cerca de 1725',
    'Del cuaderno de Anna Magdalena Bach, hacia 1725',
  ),
  'hands-prelude': PRELUDE,
  'hands-gymno': GYMNO,
  'hands-sonata': THEME,
  'hands-chopin': by('chopin', '1839'),
  'thumb-mary': MARY,
  'thumb-joy': JOY,
  'thumb-star': STAR,
  'thumb-saints': SAINTS,
  'thumb-waltz': by('carulli'),
  'thumb-allegretto': by('sor'),
  'thumb-andante': by('sor'),
  'thumb-birthday': BIRTHDAY,
  'thumb-prelude': by('carcassi'),
  'thumb-valse': by('carulli'),
  'thumb-jingle': JINGLE,
  'thumb-tempo': by('carulli'),
  'thumb-scales': by('carcassi'),
  'thumb-minor': by('carcassi'),
  'thumb-study': by('giuliani'),
  'thumb-landler': by('sor'),
  'thumb-dark': by('carcassi'),
  'thumb-carcassi': by('carcassi'),
  'thumb-study14': by('sor'),
  'thumb-minuet': MINUET,
};
/** A composer dead for so long is nobody's property in the European Union, nor what they wrote. */
export const FREE_AFTER = 70;

/** Under whose name music may be written that somebody typeset and lets others use, if they are named (duets.ts). */
export const TYPESET: readonly { by: string; licence: string; of: readonly SongId[] }[] = [
  {
    by: 'Louie van Bommel',
    licence: 'CC BY 3.0, CC BY 4.0',
    of: ['thumb-waltz', 'thumb-valse', 'thumb-tempo', 'thumb-allegretto', 'thumb-andante', 'thumb-landler'],
  },
  { by: 'Stephen Rhen', licence: 'CC BY 3.0', of: ['thumb-study'] },
];
