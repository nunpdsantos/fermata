import type { ContentLanguage } from './types';

/**
 * Old works by the names they have in Portugal and in Spain, as the course names them too; and "Traditional" for
 * whoever wrote them. A title that is not here stays as it was written: a pop song, "Clair de Lune", "Lágrima".
 */
const TITLES: Readonly<Record<string, readonly [pt: string, es: string]>> = {
  '120 Right-Hand Studies (Studio per la chitarra, Op. 1, Part I)': [
    '120 estudos para a mão direita (Studio per la chitarra, op. 1, 1.ª parte)',
    '120 estudios para la mano derecha (Studio per la chitarra, op. 1, 1.ª parte)',
  ],
  'Für Elise': ['Para Elisa', 'Para Elisa'],
  'Ode to Joy': ['Ode à Alegria', 'Himno de la alegría'],
  'Prelude in C Major (BWV 846)': ['Prelúdio em Dó maior (BWV 846)', 'Preludio en do mayor (BWV 846)'],
  'Chromatic Fantasy and Fugue': ['Fantasia Cromática e Fuga', 'Fantasía cromática y fuga'],
  'Here Comes the Bride': ['Marcha Nupcial («Lohengrin»)', 'Marcha nupcial («Lohengrin»)'],
  'Piano Sonata No. 11 (K. 331)': ['Sonata para piano n.º 11 (K. 331)', 'Sonata para piano n.º 11 (K. 331)'],
  'Twinkle Twinkle Little Star': ['Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?'],
  'Happy Birthday': ['Parabéns a você', 'Cumpleaños feliz'],
  'Bourrée from the Lute Suite in E minor, BWV 996': [
    'Bourrée da Suite para alaúde em Mi menor, BWV 996',
    'Bourrée de la Suite para laúd en mi menor, BWV 996',
  ],
  'Canon in D': ['Cânone em Ré maior', 'Canon en re mayor'],
  'Pachelbel Canon': ['Cânone de Pachelbel', 'Canon de Pachelbel'],
  "Jesu, Joy of Man's Desiring": ['Jesus, Alegria dos Homens', 'Jesús, alegría de los hombres'],
  'A Mighty Fortress Is Our God': ['Castelo Forte É o Nosso Deus', 'Castillo fuerte es nuestro Dios'],
  'Moonlight Sonata': ['Sonata ao Luar', 'Sonata «Claro de luna»'],
  'Air on the G String': ['Ária na Corda Sol', 'Aria para la cuerda de sol'],
};
const WHO: Readonly<Record<string, readonly [pt: string, es: string]>> = {
  Traditional: ['Tradicional', 'Tradicional'],
  'Patty and Mildred Hill': ['Patty e Mildred Hill', 'Patty y Mildred Hill'],
  'Traditional (The Animals)': ['Tradicional (The Animals)', 'Tradicional (The Animals)'],
  'Traditional (Mozart variations)': [
    'Tradicional (variações de Mozart)',
    'Tradicional (variaciones de Mozart)',
  ],
  'Traditional (Lowell Mason arrangement)': [
    'Tradicional (arranjo de Lowell Mason)',
    'Tradicional (arreglo de Lowell Mason)',
  ],
  'Traditional (hymn arrangements)': ['Tradicional (arranjos de hinos)', 'Tradicional (arreglos de himnos)'],
  "Charles Gounod (over Bach's Prelude)": [
    'Charles Gounod (sobre o Prelúdio de Bach)',
    'Charles Gounod (sobre el Preludio de Bach)',
  ],
};
const at = (lang: ContentLanguage) => (lang === 'pt' ? 0 : 1);
export const workTitle = (song: string, lang: ContentLanguage) =>
  lang === 'en' || !Object.hasOwn(TITLES, song) ? song : TITLES[song][at(lang)];
export const workBy = (artist: string, lang: ContentLanguage) =>
  lang === 'en' || !Object.hasOwn(WHO, artist) ? artist : WHO[artist][at(lang)];
/** The English names above, for the test that each is still said by a lesson. */
export const WORKS = { titles: Object.keys(TITLES), by: Object.keys(WHO) };
