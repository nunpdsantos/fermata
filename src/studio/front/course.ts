import type { LessonId } from '../lesson/place';
import {
  nextIn,
  PRACTICES,
  REVIEWS,
  STEPS,
  type Grade,
  type PracticeId,
  type Practised,
} from '../practice/skills';

/** The course as the map shows it. */
export type Said = readonly [en: string, pt: string, es: string];
export interface Lesson {
  id: string;
  name: Said;
  open: 'tune' | LessonId;
}
export interface Level {
  grade: Grade;
  name: Said;
  /** What you can do at the end of it. */
  end: Said;
  lessons: readonly Lesson[];
}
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
/** The third level of grade 2, added in release 40: a hand for the melody and one for what goes under it. */
const HANDS: readonly Lesson[] = [
  { id: 'bass', name: ['The low notes', 'As notas graves', 'Las notas graves'], open: 'bass' },
  { id: 'turns', name: ['Taking turns', 'À vez', 'Por turnos'], open: 'turns' },
  { id: 'both', name: ['Both together', 'As duas juntas', 'Las dos juntas'], open: 'both' },
  { id: 'walk', name: ['The bass moves', 'O baixo mexe-se', 'El bajo se mueve'], open: 'walk' },
  { id: 'waltz', name: ['Bass, then chord', 'Baixo e acorde', 'Bajo y acorde'], open: 'waltz' },
  { id: 'piece', name: ['Your first piece', 'A tua primeira peça', 'Tu primera pieza'], open: 'piece' },
];
const SEVENTH: readonly Lesson[] = [
  { id: 'lead', name: ['The minor scale', 'A escala menor', 'La escala menor'], open: 'lead' },
  { id: 'dim', name: ['Three kinds of chord', 'Três tipos de acorde', 'Tres tipos de acorde'], open: 'dim' },
  { id: 'turn', name: ['Chords turned over', 'Acordes invertidos', 'Acordes invertidos'], open: 'turn' },
  {
    id: 'dusk',
    name: ['Home in minor', 'De volta a casa, em menor', 'De vuelta a casa, en menor'],
    open: 'dusk',
  },
  { id: 'swing', name: ['Beats of three', 'Tempos de três', 'Tiempos de tres'], open: 'swing' },
  {
    id: 'circle',
    name: ['The circle of fifths', 'O círculo das quintas', 'El círculo de quintas'],
    open: 'circle',
  },
];
/** The second level of grade 3, added in release 38, as are those of grades 4 and 5. */
const READING: readonly Lesson[] = [
  { id: 'grand', name: ['Two staves', 'Duas pautas', 'Dos pentagramas'], open: 'grand' },
  { id: 'clefs', name: ['The C clef', 'A clave de Dó', 'La clave de Do'], open: 'clefs' },
  { id: 'sixth', name: ['Sixths', 'Sextas', 'Sextas'], open: 'sixth' },
  { id: 'gallop', name: ['Four to a beat', 'Quatro por tempo', 'Cuatro por tiempo'], open: 'gallop' },
  { id: 'trio', name: ['Three to a beat', 'Três por tempo', 'Tres por tiempo'], open: 'trio' },
  { id: 'off', name: ['Off the beat', 'Entre pulsações', 'A contratiempo'], open: 'off' },
];
const EIGHTH: readonly Lesson[] = [
  { id: 'melodic', name: ['Melodic minor', 'A menor melódica', 'La menor melódica'], open: 'melodic' },
  {
    id: 'tones',
    name: ['Two strange scales', 'Duas escalas estranhas', 'Dos escalas extrañas'],
    open: 'tones',
  },
  {
    id: 'aug',
    name: ['Four kinds of chord', 'Quatro tipos de acorde', 'Cuatro tipos de acorde'],
    open: 'aug',
  },
  {
    id: 'seventh',
    name: ['Sevenths and the tritone', 'Sétimas e o trítono', 'Séptimas y el tritono'],
    open: 'seventh',
  },
  {
    id: 'pulse',
    name: ['Which note is the beat', 'Que figura vale um tempo', 'Qué figura vale un tiempo'],
    open: 'pulse',
  },
  { id: 'ground', name: ['The bass line', 'A linha do baixo', 'La línea del bajo'], open: 'ground' },
];
const PLAYING: readonly Lesson[] = [
  { id: 'touch', name: ['Loud and soft', 'Forte e suave', 'Fuerte y suave'], open: 'touch' },
  { id: 'shift', name: ['Move a tune', 'Transpor uma melodia', 'Transportar una melodía'], open: 'shift' },
  { id: 'broken', name: ['Broken chords', 'Acordes arpejados', 'Acordes arpegiados'], open: 'broken' },
  { id: 'round', name: ['Two voices', 'Duas vozes', 'Dos voces'], open: 'round' },
  {
    id: 'penta',
    name: ['The five-note scale', 'A escala pentatónica', 'La escala pentatónica'],
    open: 'penta',
  },
  {
    id: 'blues',
    name: ['Twelve bars of blues', 'Doze compassos de blues', 'Doce compases de blues'],
    open: 'blues',
  },
];
const NINTH: readonly Lesson[] = [
  {
    id: 'dominant',
    name: ['The dominant seventh', 'A sétima da dominante', 'La séptima de dominante'],
    open: 'dominant',
  },
  {
    id: 'close',
    name: ['Cadences in a real piece', 'Cadências numa peça a sério', 'Cadencias en una pieza real'],
    open: 'close',
  },
  { id: 'modes', name: ['Modes', 'Modos', 'Modos'], open: 'modes' },
  {
    id: 'travel',
    name: ['Scales from elsewhere', 'Escalas de outros lados', 'Escalas de otros lados'],
    open: 'travel',
  },
  { id: 'ornament', name: ['Ornaments', 'Ornamentos', 'Adornos'], open: 'ornament' },
  { id: 'whole', name: ['A whole piece', 'Uma peça inteira', 'Una pieza entera'], open: 'whole' },
];
const BUILDING: readonly Lesson[] = [
  {
    id: 'soft',
    name: ['Two softer sevenths', 'Duas sétimas mais suaves', 'Dos séptimas más suaves'],
    open: 'soft',
  },
  { id: 'away', name: ['Changing key', 'Mudar de tom', 'Cambiar de tono'], open: 'away' },
  {
    id: 'secondary',
    name: ['The fifth of the fifth', 'A dominante da dominante', 'La dominante de la dominante'],
    open: 'secondary',
  },
  { id: 'odd', name: ['Five and seven beats', 'Cinco e sete tempos', 'Cinco y siete tiempos'], open: 'odd' },
  { id: 'colours', name: ['Two more modes', 'Mais dois modos', 'Dos modos más'], open: 'colours' },
  {
    id: 'form',
    name: ['The shape of a piece', 'A forma de uma peça', 'La forma de una pieza'],
    open: 'form',
  },
];
export const LEVELS: readonly Level[] = [
  {
    grade: 1,
    name: ['Hear and play', 'Ouvir e tocar', 'Escuchar y tocar'],
    end: ['Play a tune by ear', 'Tocar uma melodia de ouvido', 'Tocar una melodía de oído'],
    lessons: FIRST,
  },
  {
    grade: 1,
    name: ['First notes', 'Primeiras notas', 'Primeras notas'],
    end: ['Read your first tune', 'Ler a tua primeira melodia', 'Leer tu primera melodía'],
    lessons: SECOND,
  },
  {
    grade: 1,
    name: ['Keeping time', 'Ritmo', 'Ritmo'],
    end: ['Play a tune in time', 'Tocar uma melodia a tempo', 'Tocar una melodía a tiempo'],
    lessons: THIRD,
  },
  {
    grade: 1,
    name: ['Scales and keys', 'Escalas e tonalidades', 'Escalas y tonalidades'],
    end: [
      'Play one tune in two keys',
      'Tocar uma melodia em duas tonalidades',
      'Tocar una melodía en dos tonalidades',
    ],
    lessons: FOURTH,
  },
  {
    grade: 2,
    name: ['Intervals', 'Intervalos', 'Intervalos'],
    end: ['Work out a tune you know', 'Descobrir uma melodia que conheces', 'Sacar una melodía que conoces'],
    lessons: FIFTH,
  },
  {
    grade: 2,
    name: ['Chords', 'Acordes', 'Acordes'],
    end: ['Play a whole song', 'Tocar uma canção inteira', 'Tocar una canción entera'],
    lessons: SIXTH,
  },
  {
    grade: 2,
    name: ['Melody and bass', 'Melodia e baixo', 'Melodía y bajo'],
    end: ['Play a piece with bass', 'Tocar uma peça com baixo', 'Tocar una pieza con bajo'],
    lessons: HANDS,
  },
  {
    grade: 3,
    name: ['Minor keys', 'Tonalidades menores', 'Tonalidades menores'],
    end: [
      'Read an old tune in minor',
      'Ler uma melodia antiga em menor',
      'Leer una melodía antigua en menor',
    ],
    lessons: SEVENTH,
  },
  {
    grade: 3,
    name: ['Read and count', 'Ler e contar', 'Leer y contar'],
    end: ['Play a line of ragtime', 'Tocar uma linha de ragtime', 'Tocar una línea de ragtime'],
    lessons: READING,
  },
  {
    grade: 4,
    name: ['New sounds', 'Novos sons', 'Nuevos sonidos'],
    end: [
      'Play the bass of a famous piece',
      'Tocar o baixo de uma peça famosa',
      'Tocar el bajo de una pieza famosa',
    ],
    lessons: EIGHTH,
  },
  {
    grade: 4,
    name: ['Ways to play', 'Maneiras de tocar', 'Maneras de tocar'],
    end: ['Play a whole blues', 'Tocar um blues inteiro', 'Tocar un blues entero'],
    lessons: PLAYING,
  },
  {
    grade: 5,
    name: ['Real pieces', 'Peças a sério', 'Piezas de verdad'],
    end: ['Read a whole piece', 'Ler uma peça inteira', 'Leer una pieza entera'],
    lessons: NINTH,
  },
  {
    grade: 5,
    name: ['New colours', 'Novas cores', 'Nuevos colores'],
    end: ['Hear the shape of a piece', 'Ouvir a forma de uma peça', 'Oír la forma de una pieza'],
    lessons: BUILDING,
  },
];
/** The levels as they were numbered until release 37, each by its first lesson: what a save from then calls the learner's level. */
const ONCE: readonly Lesson['open'][] = [
  'tune',
  'staff',
  'eighth',
  'more',
  'count',
  'triad',
  'lead',
  'melodic',
  'dominant',
];
const levelOf = (first: unknown) => LEVELS.findIndex(({ lessons }) => lessons[0].open === first);
/** The learner's level in a save: by its first lesson since release 38, by its number before; the first one if it is neither. */
export const savedLevel = ({ at, level }: { at?: unknown; level?: unknown }) =>
  Math.max(0, levelOf(at) < 0 ? levelOf(ONCE[level as number]) : levelOf(at));
/** The same, to be saved: with its old number too, or that of the level before it, for a tab still open on an older release. */
export function levelSaved(level: number) {
  const old = [...LEVELS.slice(0, level + 1)].reverse().find((l) => ONCE.includes(l.lessons[0].open))!;
  return { level: ONCE.indexOf(old.lessons[0].open), at: LEVELS[level].lessons[0].open };
}
/** Every lesson in order, and the level it is in. */
export const COURSE = LEVELS.flatMap(({ lessons }, level) => lessons.map((lesson) => ({ ...lesson, level })));
/**
 * Where the learner is in a level, as a place in the course: the lesson last
 * begun there while it is not finished, else the first one after it still to
 * play, else the first one before it. Undefined once the level is done.
 */
export function placeIn(level: number, last: Lesson['open'] | null, done: (l: Lesson) => boolean) {
  const all = COURSE.map((_, i) => i).filter((i) => COURSE[i].level === level);
  const from = Math.max(
    0,
    all.findIndex((i) => COURSE[i].open === last),
  );
  return [...all.slice(from), ...all.slice(0, from)].find((i) => !done(COURSE[i]));
}
/** The next level of the same grade with something still to play, round to the first; undefined when all of it has been. */
export function levelAfter(level: number, done: (l: Lesson) => boolean) {
  const all = LEVELS.map((_, i) => i).filter((i) => LEVELS[i].grade === LEVELS[level].grade);
  const from = all.indexOf(level) + 1;
  return [...all.slice(from), ...all.slice(0, from)].find((i) => !LEVELS[i].lessons.every(done));
}
/** The lessons of a grade. */
export const lessonsIn = (grade: Grade) => COURSE.filter((l) => LEVELS[l.level].grade === grade);
/**
 * What to practise now. The lesson just finished has its own exercises, offered
 * once: gone past, they wait for the end of the grade, where whatever is left
 * comes in the order of the lessons, and then the review of it all.
 */
export function practiceNow(
  grade: Grade,
  last: Lesson['open'] | null,
  steps: Practised,
  passed: readonly PracticeId[],
  done: (l: Lesson) => boolean,
) {
  const lesson = COURSE.find((l) => l.open === last);
  const own =
    lesson && done(lesson)
      ? STEPS.filter((s) => s.after === last && s.grade === grade && !passed.includes(s.id))
      : [];
  const now = nextIn(own, steps);
  if (now || !lessonsIn(grade).every(done)) return now;
  const place = (after: string) => COURSE.findIndex((l) => l.open === after);
  // The review is of everything: last, whatever lesson it goes with.
  const ends = REVIEWS.map((x) => x.id);
  const rest = PRACTICES.filter((s) => s.grade === grade).sort(
    (a, b) => Number(ends.includes(a.id)) - Number(ends.includes(b.id)) || place(a.after) - place(b.after),
  );
  return nextIn(rest, steps);
}
/** Not on the map: what "I already play" offers. */
export const FOR_PLAYERS: Lesson = {
  id: 'key',
  name: ['Why chords fit together', 'Porque encaixam os acordes', 'Por qué encajan los acordes'],
  open: 'key',
};
/**
 * On the map each lesson of a level stands one step higher, from the bottom line
 * of its staff: E to C, as half steps from C. Touched, it sounds what is drawn.
 */
export const CLIMB: readonly number[] = [4, 5, 7, 9, 11, 12];
/** The songs of the course (tunes.ts, songbook.ts), and the lesson after which each can be played whole, in the order they come. */
export const EARNED = {
  hans: 'page',
  buns: 'eighth',
  mary: 'eighth',
  joy: 'dot',
  jingle: 'dot',
  cuckoo: 'dance',
  star: 'more',
  ducks: 'more',
  moon: 'sign',
  jacques: 'sign',
  alouette: 'sign',
  macdonald: 'sign',
  wenceslas: 'sign',
  london: 'third',
  yankee: 'third',
  largo: 'third',
  birthday: 'work',
  mananitas: 'work',
  cucaracha: 'work',
  auld: 'work',
  lullaby: 'work',
  wish: 'work',
  susanna: 'work',
  malhao: 'work',
  verde: 'work',
  pont: 'work',
  saints: 'song',
  merry: 'lead',
  romance: 'lead',
  swan: 'lead',
  birch: 'lead',
  peces: 'lead',
  korob: 'lead',
  reis: 'lead',
  row: 'swing',
  weasel: 'swing',
  spider: 'swing',
  mambru: 'swing',
  silent: 'swing',
  tarantella: 'swing',
  rider: 'swing',
  green: 'circle',
  minuet: 'grand',
  ocells: 'melodic',
  mountain: 'tones',
  danny: 'aug',
  prelude: 'seventh',
  bourree: 'pulse',
  elise: 'pulse',
  kalinka: 'pulse',
  moonlight: 'pulse',
  canon: 'ground',
  mozart: 'close',
  gymno: 'close',
  sailor: 'modes',
  joe: 'modes',
  hava: 'travel',
  sakura: 'travel',
  vito: 'travel',
  turca: 'ornament',
  // Two hands (duets.ts), each instrument in the order of the course.
  'hands-mary': 'both',
  'hands-joy': 'both',
  'hands-star': 'walk',
  'hands-saints': 'walk',
  'hands-cuckoo': 'piece',
  'hands-birthday': 'turn',
  'hands-jingle': 'grand',
  'hands-minuet': 'grand',
  'hands-minor': 'grand',
  'hands-candeur': 'sixth',
  'hands-mozart': 'trio',
  'hands-french': 'off',
  'hands-elise': 'pulse',
  'hands-sonatina': 'touch',
  'hands-innocence': 'touch',
  'hands-arabesque': 'broken',
  'hands-musette': 'round',
  'hands-prelude': 'dominant',
  'hands-gymno': 'close',
  'hands-sonata': 'whole',
  'hands-chopin': 'soft',
  'thumb-mary': 'both',
  'thumb-joy': 'both',
  'thumb-star': 'walk',
  'thumb-saints': 'walk',
  'thumb-waltz': 'piece',
  'thumb-allegretto': 'lead',
  'thumb-andante': 'lead',
  'thumb-birthday': 'turn',
  'thumb-prelude': 'turn',
  'thumb-valse': 'swing',
  'thumb-jingle': 'grand',
  'thumb-tempo': 'gallop',
  'thumb-scales': 'ground',
  'thumb-minor': 'broken',
  'thumb-study': 'broken',
  'thumb-dark': 'dominant',
  'thumb-carcassi': 'close',
  // Its top notes are at the seventh fret: with the exercise in the fifth position (hand.far).
  'thumb-landler': 'close',
  'thumb-study14': 'travel',
  'thumb-minuet': 'whole',
} as const satisfies Record<string, LessonId>;
export type SongId = keyof typeof EARNED;
/** The lesson on a song's rhythm, where that comes later than the one that opens the song: the beat waits for it. */
export const RHYTHM = {
  birthday: 'gallop',
  // These have notes shorter than half a beat: at one's own pace until then.
  london: 'gallop',
  yankee: 'gallop',
  largo: 'gallop',
  susanna: 'gallop',
  malhao: 'gallop',
  verde: 'gallop',
  peces: 'gallop',
  silent: 'gallop',
  green: 'gallop',
  'hands-birthday': 'gallop',
  'thumb-birthday': 'gallop',
} as const satisfies Partial<Record<SongId, Lesson['open']>>;
export const rhythmOf = (id: SongId): Lesson['open'] | undefined =>
  (RHYTHM as Partial<Record<SongId, Lesson['open']>>)[id];
export type DuetId = Extract<SongId, `hands-${string}` | `thumb-${string}`>;
/** The grade whose lessons teach a song. */
export const gradeOf = (id: SongId): Grade =>
  LEVELS.find((l) => l.lessons.some((x) => x.open === EARNED[id]))!.grade;
