import { COURSE, FOR_PLAYERS, gradeOf, LEVELS, type Lesson, type Said, type SongId } from './course';
import {
  PRACTICES,
  READY,
  SKILLS,
  skillOf,
  type Grade,
  type PracticeId,
  type SkillId,
} from '../practice/skills';
import type { Way } from '../lesson/duet';
import { DUETS } from './duets';
import { SONGS } from './tunes';

/**
 * What the search finds of the course: its lessons, its exercises, its songs
 * and the rooms of home, by their names in the three languages and by the
 * words people have for them ("notas no piano", "quaver", "ditado").
 */
export type Found =
  | { kind: 'lesson'; lesson: Lesson; name: Said; grade?: Grade }
  /** `on`: it is only there on the other instrument, which opening it takes up. */
  | { kind: 'practice'; id: PracticeId; name: Said; guitar?: Said; grade: Grade; skill?: SkillId; on?: Way }
  | { kind: 'skill'; id: SkillId; name: Said }
  /** `of`: a piece for two hands, written for that instrument alone. */
  | { kind: 'song'; id: SongId; name: Said; grade: Grade; of?: Way }
  | {
      kind: 'room';
      id:
        | 'home'
        | 'explore'
        | 'drills'
        | 'level'
        | 'band'
        | 'chords'
        | 'songs'
        | 'concert'
        | 'theory'
        | 'quiz'
        | 'list';
      name: Said;
    }
  | { kind: 'level'; id: Grade; name: Said };

/** Words nobody would find in a name, but would type. */
const LESSON_WORDS: Record<string, string> = {
  tune: 'start begin beginner first piano play ode joy começar inicio principio principiante tocar ode alegria empezar himno',
  high: 'high low pitch agudo grave alto baixo bajo',
  beat: 'tempo pulse steady rhythm ritmo compasso marcar',
  long: 'length duration duração duracion ritmo figuras',
  names:
    'note notes keys keyboard piano letters where which nota notas teclas teclado letras nomes nombres do re mi fa sol la si',
  ear: 'twinkle star listen ouvir ouvido brilha estrelinha oido escuchar estrellita',
  staff:
    'sheet music score read reading treble clef lines ler leitura partitura clave sol linhas leer lectura lineas nota notas note notes',
  guide: 'read reading treble clef middle c ler leitura clave sol leer lectura nota notas note notes',
  five: 'read reading ler leitura leer lectura nota notas note notes',
  skip: 'read reading ler leitura leer lectura degrau',
  time: 'quarter half whole crotchet minim semibreve rhythm seminima minima semibreve ritmo negra blanca redonda',
  page: 'read reading sheet ler leitura partitura leer lectura hanschen',
  eighth: 'eighth quaver rhythm colcheia colcheias ritmo corchea corcheas hot cross buns',
  rest: 'rest rests silence pause pausa pausas ritmo silencio',
  three: '3/4 waltz bar measure time signature valsa compasso ternario vals compas',
  dot: 'dotted quarter crotchet augmentation seminima com ponto aumentacao negra con puntillo ritmo rhythm',
  copy: 'echo ear rhythm eco ritmo',
  dance: '3/4 cuckoo cuco',
  more: 'read reading a b c ler leitura la si do leer lectura nota notas',
  half: 'semitone tone interval semitom meio tom intervalo semitono',
  black:
    '♯ ♭ # accidentals black keys alterations acidentes alteracoes teclas pretas teclas negras alteraciones',
  scale: 'c major scale escala do maior mayor escalas',
  minor: 'happy sad alegre triste acorde escala',
  sign: '♯ ♭ # key signature g f armacao clave armadura tonalidade tonalidades sol fa tonalidad',
  count: 'interval intervals intervalo intervalos',
  third: 'interval major minor intervalo maior menor mayor terca terceira tercera',
  fifth: 'interval perfect intervalo justa',
  wide: 'interval sixth seventh octave intervalo sexta setima oitava septima octava',
  guess: 'interval ear training intervalo ouvido oido',
  work: 'happy birthday parabens cumpleanos feliz ouvido oido ear',
  triad: 'chord chords triad acorde acordes triade triades triada',
  mood: 'chord chords major minor acorde acordes maior menor mayor happy sad alegre triste',
  home: 'chord cadence dominant tonic acorde acordes cadencia dominante tonica',
  change: 'chord chords acorde acordes',
  under: 'chord chords harmony accompany acorde acordes harmonia acompanhar armonia acompañar',
  song: 'chord chords saints acorde acordes santos',
  bass: 'bass clef left hand f thumb melody clave fa mao esquerda polegar melodia baixo mano izquierda pulgar bajo',
  turns: 'left right hand melody bass melodia baixo mao mano bajo',
  both: 'two hands together melody bass thumb pinch duas maos melodia baixo polegar dos manos bajo pulgar',
  walk: 'melody bass melodia baixo bajo',
  waltz: '3/4 waltz melody bass valsa melodia baixo vals bajo',
  piece: 'cuckoo carulli melody bass melodia baixo bajo',
  lead: 'natural harmonic minor menor natural harmonica armonica',
  dim: 'diminished major minor diminuto maior menor disminuido mayor',
  turn: 'inversion inversions inversao inversoes inversion inversiones',
  dusk: 'cadence minor cadencia tonalidade',
  swing: '6/8 compound compasso composto compas compuesto',
  circle: 'fifths key signatures armacoes armaduras tonalidades quintas',
  melodic: 'scale escala',
  tones: 'whole tone chromatic tons inteiros cromatica tonos enteros',
  aug: 'augmented aumentado',
  seventh: 'interval 7 7th intervalo tritono',
  pulse: 'time signature 2/2 3/8 6/4 cut compasso fraccao compas compases',
  ground: 'canon pachelbel left hand mao esquerda mano izquierda',
  dominant: 'v7 g7 chord acorde setima septima',
  close: 'cadence perfect plagal half cadencia perfeita meia perfecta semicadencia mozart',
  modes: 'dorian mixolydian dorico mixolidio modal',
  travel: 'spanish arab hungarian world scale hispano arabe hungara escala',
  ornament: 'trill mordent grace turn trilo mordente apogiatura trino apoyatura grupeto',
  whole: 'minuet minueto bach petzold',
  key: 'chords guitar g em c d progression acordes guitarra progressao progresion',
};
const IMPROVISE =
  'improvise improvisar improvisation improvisacao improvisacion call response pergunta resposta pregunta respuesta';
const PRACTICE_WORDS: Partial<Record<PracticeId, string>> = {
  'read.bass': 'left hand mao esquerda mano izquierda clave',
  'read.keys': 'key signature armacao armadura',
  'read.dark': 'key signature armacao armadura menor minor',
  'read.tenor': 'clave c clef',
  'read.alto': 'clave c clef viola',
  'read.grand': 'piano treble bass',
  'read.clefs': 'treble bass sol fa',
  'read.turns': 'sight polegar pulgar thumb',
  'read.both': 'two hands sight duas maos dos manos polegar pulgar thumb',
  'read.waltz': 'sight polegar pulgar thumb valsa vals waltz',
  'read.two': 'two hands sight duas maos dos manos polegar pulgar thumb',
  'read.moving': 'sight thumb polegar pulgar',
  'read.eight': 'sight thumb polegar pulgar alberti',
  'rhythm.long': 'crotchet minim semibreve minima',
  'rhythm.eighths': 'quaver quavers',
  'rhythm.rests': 'silence',
  'rhythm.three': '3/4 waltz valsa vals',
  'hand.own':
    'microphone midi cable tuner tune microfone cabo afinador afinar microfono cable afinador my own meu minha mi instrument instrumento connect ligar conectar',
  'hand.fingers': 'finger number numbers numero numeros dedo dedos',
  'hand.plan':
    'practice practise plan study plano estudo estudar pratica praticar treino ensaio estudio estudiar practica practicar ensayo routine rotina rutina',
  'hand.quiet': 'legato staccato articulation articulaçao articulacion',
  'hand.pedal': 'sustain damper sustentaçao resonancia',
  'hand.alberti': 'alberti bass baixo bajo',
  'rhythm.small': '3/8 eighth colcheia corchea',
  'rhythm.dot': 'dot crotchet ponto puntillo',
  'rhythm.sixteenths': 'semiquaver semiquavers',
  'rhythm.off': 'syncopated sincopa contratempo',
  'rhythm.triplets': 'triplet tercina tresillo quialtera compound composto compuesto',
  'rhythm.compound': 'compound compasso composto compas compuesto',
  'rhythm.quick': 'semiquaver compound composto compuesto',
  'rhythm.ties': 'tie ligadura',
  'rhythm.across': 'syncopated sincopa contratempo',
  'rhythm.beat': 'time signature compasso compas',
  'rhythm.bars': 'time signature compasso compas',
  'ear.mood': 'chord acorde acordes chords happy sad alegre triste',
  'ear.answer': IMPROVISE + ' compose compor componer invent',
  'ear.reply': IMPROVISE + ' compose compor componer',
  'ear.sad': IMPROVISE + ' minor',
  'ear.licks': IMPROVISE + ' pentatonic blues solo',
  'ear.modal': IMPROVISE + ' mode modo',
  'ear.write': 'dictation ditado dictado',
  'ear.dictation': 'dictation ditado dictado',
  'ear.voices': 'dictation ditado dictado',
  'ear.duet': 'dictation ditado dictado',
  'ear.kinds': 'diminished major minor diminuto maior menor disminuido mayor',
  'ear.bottom': 'inversion inversao inversoes inversiones',
  'ear.augmented': 'augmented diminished aumentado diminuto disminuido',
  'ear.dominant': 'seventh 7 setima septima diminished diminuto disminuido',
  'ear.scales': 'major minor modes maior menor mayor modos',
  'sing.minor': 'minor menor',
};
/** What is another exercise on the guitar has other words there. */
const GUITAR_WORDS: Partial<Record<PracticeId, string>> = {
  'hand.own': PRACTICE_WORDS['hand.own'],
  'hand.fingers': 'finger names pluck p i m a nomes dedilhar nombres pulsar',
  'hand.turns': 'finger number numbers numero numeros dedo dedos',
  'hand.quiet': 'staccato damp mute muting rest abafar silencio pausa',
  'hand.loud': 'stroke apoio apoyo apoyando tirando',
  'hand.pedal': 'barre bar pestana cejilla',
  'hand.alberti': 'hammer on pull off slur legato ligado ascendente descendente',
  'hand.leap': 'shift position',
};
const SKILL_WORDS: Record<SkillId, string> = {
  read: 'read reading sheet music notes sight ler leitura notas partitura leer lectura',
  rhythm: 'rhythm values lengths clap tap figuras ritmo duraçoes bater duraciones palmas',
  ear: 'ear training listen hear ouvido ouvir treino auditivo oido escuchar entrenamiento',
  sing: 'sing solfege sight singing voice cantar canto solfejo voz solfeo do re mi',
  build:
    'chord chords scale scales theory build harmony acorde escala tom tonalidade teoria construir harmonia tono tonalidad armonia',
  hand: 'hands fingers fingering technique posture maos dedos dedilhaçao digitaçao tecnica postura manos digitacion number numbers numero numeros dedo dedos',
};
const ROOMS: readonly [Extract<Found, { kind: 'room' }>['id'], Said, string][] = [
  ['home', ['Home', 'Início', 'Inicio'], 'today plan day daily hoje plano dia hoy'],
  ['explore', ['Explore', 'Explorar', 'Explorar'], 'explore instrument free livre libre instrumento'],
  [
    'songs',
    ['Songs', 'Canções', 'Canciones'],
    'song tunes pieces music musica musicas cançao cancao melodias pecas cancion piezas repertorio list lista next you seguinte proxima siguiente',
  ],
  // Home says how far it is, and has it once the grade is done.
  [
    'concert',
    ['Concert', 'Concerto', 'Concierto'],
    'recital perform end final acabar tocar para alguem alguien',
  ],
  [
    'drills',
    ['Exercises', 'Exercícios', 'Ejercicios'],
    'exercise practice practise training skills exercicio treinar treino praticar ejercicio entrenar practicar',
  ],
  [
    'level',
    ['Find my level', 'Encontrar o meu nível', 'Encontrar mi nivel'],
    'level placement test already play grade nivel grau grado teste prueba ja ya toco',
  ],
  [
    'band',
    ['Play with a band', 'Tocar com uma banda', 'Tocar con una banda'],
    'band jam improvise backing improvisar base acompanhamento acompañamiento',
  ],
  [
    'chords',
    ['Make a song with chords', 'Fazer uma canção com acordes', 'Hacer una canción con acordes'],
    'chords progression compose write acordes progressao compor progresion componer',
  ],
  [
    'quiz',
    ['Quiz', 'Quiz', 'Quiz'],
    'questions test exam drill perguntas teste exame treino preguntas examen prueba',
  ],
  [
    'theory',
    ['Theory', 'Teoria', 'Teoría'],
    'theory lesson lessons read aula aulas teoria harmonia leccion lecciones armonia',
  ],
  [
    'list',
    ['List of lessons', 'Lista de aulas', 'Lista de lecciones'],
    'all contents index map todas indice mapa conteudo contenido temario programa',
  ],
];

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const wordsOf = (s: string) =>
  fold(s)
    .split(/[^a-z0-9/#♯♭]+/)
    .filter(Boolean);
/** Small words that say nothing about what is looked for. */
const SMALL = new Set(
  wordsOf(
    'the a an of on in to my how what is are and for with i want o os as um uma no na nos nas de da do dos das em e que como para com quero onde el la los las un una en del y con donde quiero se',
  ),
);

type Entry = { found: Found; names: string[]; words: string[]; guitar?: Pick<Entry, 'names' | 'words'> };
const plain = (name: Said) => name.map((n) => fold(n.replace(/[{}]/g, '')));
const called = (name: Said, words: string) => ({
  names: plain(name),
  // "A linha do baixo" is not about the note Dó: a small word counts only where it is written as a name.
  words: [
    ...name.flatMap((n) =>
      n
        .replace(/[{}]/g, '')
        .split(/\s+/)
        .filter((x) => !SMALL.has(x))
        .flatMap(wordsOf),
    ),
    ...wordsOf(words),
  ],
});
/** An exercise that is another one on the guitar is found there by that name, and not by it at the piano. */
const entry = (found: Found, words: string): Entry => ({
  found,
  ...called(found.name, words),
  ...('guitar' in found && found.guitar && { guitar: called(found.guitar, GUITAR_WORDS[found.id] ?? words) }),
});
const said = (name: string | Said): Said => (typeof name === 'string' ? [name, name, name] : name);

const ENTRIES: readonly Entry[] = [
  ...ROOMS.map(([id, name, words]) => entry({ kind: 'room', id, name }, words)),
  ...READY.map((grade) =>
    entry(
      { kind: 'level', id: grade, name: [`Grade ${grade}`, `Grau ${grade}`, `Grado ${grade}`] },
      'level nivel',
    ),
  ),
  ...SKILLS.map(({ id, name }) => entry({ kind: 'skill', id, name }, SKILL_WORDS[id])),
  ...COURSE.map((lesson) =>
    entry(
      { kind: 'lesson', lesson, name: lesson.name, grade: LEVELS[lesson.level].grade },
      LESSON_WORDS[lesson.id] ?? '',
    ),
  ),
  entry({ kind: 'lesson', lesson: FOR_PLAYERS, name: FOR_PLAYERS.name }, LESSON_WORDS.key),
  ...PRACTICES.map(({ id, name, guitar, grade }) => {
    const skill = skillOf(id);
    return entry(
      { kind: 'practice', id, name, guitar, grade, skill: skill?.id },
      (PRACTICE_WORDS[id] ?? '') +
        ' ' +
        (skill?.name.join(' ') ?? 'review test exam revisao teste exame repaso examen'),
    );
  }),
  ...SONGS.map(({ id, name }) =>
    entry({ kind: 'song', id, name: said(name), grade: gradeOf(id) }, 'song cancao cancion'),
  ),
  ...DUETS.map(({ id, name, for: of }) =>
    entry(
      { kind: 'song', id, name: said(name), grade: gradeOf(id), of },
      'song piece cancao peca cancion pieza ' +
        (of === 'piano' ? 'both hands two duas maos ambas dos manos' : 'melody bass melodia baixo bajo'),
    ),
  ),
];

/**
 * The rows for what was typed, the nearest first: every word of it, by its
 * beginning. If nothing has them all, whatever has the most of them, and more
 * than half: "ler notas no piano" is about reading, though no lesson says all three.
 */
export function findInCourse(query: string, most = 6, way: Way = 'piano'): Found[] {
  const here = findOn(query, most, way);
  if (here.length) return here;
  // Only the other instrument has it: said, and opened there.
  const on = way === 'piano' ? 'guitar' : 'piano';
  return findOn(query, most, on).flatMap((f) => (f.kind === 'practice' && f.guitar ? [{ ...f, on }] : []));
}
function findOn(query: string, most: number, way: Way): Found[] {
  // "Mi piano" is what the app calls "Tu piano", and no note of the scale.
  const typed = fold(query)
    .trim()
    .replace(/^mi (?=(piano|guitarra|instrumento)$)/, 'tu ');
  const all = wordsOf(typed);
  const asked = all.filter((x) => !SMALL.has(x));
  const words = asked.length ? asked : all;
  if (!words.length) return [];
  const met = (have: readonly string[], word: string) =>
    have.some((h) =>
      word.length < 3 ? h === word : h.startsWith(word) || (h.length > 4 && word.startsWith(h)),
    );
  const mine = ENTRIES.filter(({ found }) => !('of' in found) || found.of === way).map((e) =>
    way === 'guitar' && e.guitar ? { ...e, ...e.guitar } : e,
  );
  const has = mine.map((e) => words.filter((x) => met(e.words, x)).length);
  const best = Math.max(...has);
  if (best <= words.length / 2) return [];
  // "Dó" is a note, not every piece in C.
  const short = words.every((x) => x.length < 3);
  return mine
    .flatMap((e, i) => {
      if (has[i] < best || (short && e.found.kind === 'song' && !e.names.includes(typed))) return [];
      const named = e.names.some((n) => n === typed)
        ? 0
        : e.names.some((n) => words.every((x) => met(wordsOf(n), x)))
          ? 1
          : 2;
      return [{ e, rank: named, i }];
    })
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .slice(0, most)
    .map(({ e }) => e.found);
}

/** How many letters are wrong, left out, too many, or the other way round. */
function apart(a: string, b: string): number {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      const turned = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (same ? 0 : 1),
        turned ? rows[i - 2][j - 2] + 1 : Infinity,
      );
    }
  }
  return rows[a.length][b.length];
}
/**
 * What was meant, where nothing has what was typed: "chrods", "ritimo",
 * "Betoven". Each word of four letters or more becomes the nearest one there
 * is, a letter away, or two in a long one. None, where no word changes.
 */
export function nearestTo(query: string, more: readonly string[] = []): string | null {
  const known = [...new Set([...ENTRIES.flatMap((e) => [...e.words, ...(e.guitar?.words ?? [])]), ...more])];
  let changed = false;
  const words = wordsOf(query).map((word) => {
    if (word.length < 4 || known.some((k) => k.startsWith(word))) return word;
    const far = word.length < 6 ? 1 : 2;
    const [best] = known
      .filter((k) => k.length > 3 && Math.abs(k.length - word.length) <= far)
      .map((k) => ({ k, by: apart(word, k) }))
      .filter(({ by }) => by <= far)
      .sort((a, b) => a.by - b.by);
    if (!best) return word;
    changed = true;
    return best.k;
  });
  return changed ? words.join(' ') : null;
}
