import type { LessonId } from '../lesson/place';

/** The course as the path shows it. */
export type Said = readonly [en: string, pt: string, es: string];
export interface Lesson {
  id: string;
  name: Said;
  open: 'tune' | LessonId;
}
export interface Level {
  name: Said;
  /** What you can do at the end of it. */
  end: Said;
  /** Its lessons, once they are written. */
  lessons?: readonly Lesson[];
}
/** On the path each lesson stands one step higher on the staff, from middle C. */
const FIRST: readonly Lesson[] = [
  { id: 'tune', name: ['Your first tune', 'A tua primeira melodia', 'Tu primera melodía'], open: 'tune' },
  { id: 'high', name: ['Low and high', 'Grave e agudo', 'Grave y agudo'], open: 'high' },
  { id: 'beat', name: ['The beat', 'A pulsação', 'El pulso'], open: 'beat' },
  { id: 'long', name: ['Long and short', 'Longo e curto', 'Largo y corto'], open: 'long' },
  { id: 'names', name: ['Notes have names', 'As notas têm nome', 'Las notas tienen nombre'], open: 'names' },
  { id: 'ear', name: ['A tune by ear', 'Uma melodia de ouvido', 'Una melodía de oído'], open: 'ear' },
];
const SECOND: readonly Lesson[] = [
  { id: 'staff', name: ['The staff', 'A pauta', 'El pentagrama'], open: 'staff' },
  { id: 'guide', name: ['Two guide notes', 'Duas notas-guia', 'Dos notas guía'], open: 'guide' },
  { id: 'five', name: ['Five notes', 'Cinco notas', 'Cinco notas'], open: 'five' },
  { id: 'skip', name: ['Steps and skips', 'Passos e saltos', 'Pasos y saltos'], open: 'skip' },
  { id: 'time', name: ['Notes in time', 'Notas a tempo', 'Notas a tiempo'], open: 'time' },
  { id: 'page', name: ['A whole page', 'Uma página inteira', 'Una página entera'], open: 'page' },
];
const THIRD: readonly Lesson[] = [
  { id: 'eighth', name: ['Two to a beat', 'Duas por tempo', 'Dos por tiempo'], open: 'eighth' },
  { id: 'rest', name: ['Silences', 'Silêncios', 'Silencios'], open: 'rest' },
  { id: 'three', name: ['Counting in three', 'Contar até três', 'Contar hasta tres'], open: 'three' },
  { id: 'dot', name: ['The dot', 'O ponto', 'El puntillo'], open: 'dot' },
  { id: 'copy', name: ['Copy the rhythm', 'Repete o ritmo', 'Repite el ritmo'], open: 'copy' },
  { id: 'dance', name: ['A little dance', 'Uma pequena dança', 'Un pequeño baile'], open: 'dance' },
];
const FOURTH: readonly Lesson[] = [
  { id: 'more', name: ['Three more notes', 'Mais três notas', 'Tres notas más'], open: 'more' },
  { id: 'half', name: ['Half and whole steps', 'Tons e meios-tons', 'Tonos y semitonos'], open: 'half' },
  { id: 'black', name: ['Sharps and flats', 'Sustenidos e bemóis', 'Sostenidos y bemoles'], open: 'black' },
  { id: 'scale', name: ['The major scale', 'A escala maior', 'La escala mayor'], open: 'scale' },
  { id: 'minor', name: ['Major and minor', 'Maior e menor', 'Mayor y menor'], open: 'minor' },
  { id: 'sign', name: ['Two keys', 'Duas tonalidades', 'Dos tonalidades'], open: 'sign' },
];
const FIFTH: readonly Lesson[] = [
  { id: 'count', name: ['How far apart', 'A que distância', 'A qué distancia'], open: 'count' },
  {
    id: 'third',
    name: ['Two kinds of third', 'Dois tipos de terceira', 'Dos tipos de tercera'],
    open: 'third',
  },
  { id: 'fifth', name: ['Fourths and fifths', 'Quartas e quintas', 'Cuartas y quintas'], open: 'fifth' },
  { id: 'wide', name: ['Wide jumps', 'Grandes saltos', 'Grandes saltos'], open: 'wide' },
  { id: 'guess', name: ['By ear alone', 'Só de ouvido', 'Solo de oído'], open: 'guess' },
  { id: 'work', name: ['Work out a tune', 'Descobre a melodia', 'Saca la melodía'], open: 'work' },
];
const SIXTH: readonly Lesson[] = [
  { id: 'triad', name: ['Three at once', 'Três de uma vez', 'Tres a la vez'], open: 'triad' },
  { id: 'mood', name: ['Bright or dark', 'Claro ou escuro', 'Claro u oscuro'], open: 'mood' },
  { id: 'home', name: ['The way home', 'O caminho para casa', 'El camino a casa'], open: 'home' },
  { id: 'change', name: ['Change in time', 'Mudar a tempo', 'Cambiar a tiempo'], open: 'change' },
  {
    id: 'under',
    name: ['Chords for a tune', 'Acordes para a melodia', 'Acordes para la melodía'],
    open: 'under',
  },
  { id: 'song', name: ['A whole song', 'Uma canção inteira', 'Una canción entera'], open: 'song' },
];
export const LEVELS: readonly Level[] = [
  {
    name: ['Hear and play', 'Ouvir e tocar', 'Escuchar y tocar'],
    end: ['Play a tune by ear', 'Tocar uma melodia de ouvido', 'Tocar una melodía de oído'],
    lessons: FIRST,
  },
  {
    name: ['First notes', 'Primeiras notas', 'Primeras notas'],
    end: ['Read your first tune', 'Ler a tua primeira melodia', 'Leer tu primera melodía'],
    lessons: SECOND,
  },
  {
    name: ['Keeping time', 'Ritmo', 'Ritmo'],
    end: ['Play a tune in time', 'Tocar uma melodia a tempo', 'Tocar una melodía a tiempo'],
    lessons: THIRD,
  },
  {
    name: ['Scales and keys', 'Escalas e tonalidades', 'Escalas y tonalidades'],
    end: [
      'Play one tune in two keys',
      'Tocar uma melodia em duas tonalidades',
      'Tocar una melodía en dos tonalidades',
    ],
    lessons: FOURTH,
  },
  {
    name: ['Intervals', 'Intervalos', 'Intervalos'],
    end: ['Work out a tune you know', 'Descobrir uma melodia que conheces', 'Sacar una melodía que conoces'],
    lessons: FIFTH,
  },
  {
    name: ['Chords', 'Acordes', 'Acordes'],
    end: ['Play a whole song', 'Tocar uma canção inteira', 'Tocar una canción entera'],
    lessons: SIXTH,
  },
];
/** Not on the path: what "I already play" offers. */
export const FOR_PLAYERS: Lesson = {
  id: 'key',
  name: ['Why chords fit together', 'Porque encaixam os acordes', 'Por qué encajan los acordes'],
  open: 'key',
};
/** White keys from middle C, as half steps: what each step of the path sounds like. */
export const CLIMB: readonly number[] = [0, 2, 4, 5, 7, 9];
/** The songs of the course (tunes.ts), and the lesson after which each can be played whole, in the order they come. */
export const EARNED = {
  hans: 'page',
  buns: 'eighth',
  joy: 'dot',
  cuckoo: 'dance',
  star: 'more',
  moon: 'sign',
  jacques: 'sign',
  birthday: 'work',
  saints: 'song',
} as const satisfies Record<string, LessonId>;
export type SongId = keyof typeof EARNED;
