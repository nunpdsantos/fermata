import type { Said } from '../front/course';
import type { LessonId } from '../lesson/place';

/** Five grades, at about the level of the official ones; those that can be played already. */
export const GRADES = [1, 2, 3, 4, 5] as const;
export type Grade = (typeof GRADES)[number];
export const READY: readonly Grade[] = [1, 2, 3, 4, 5];

/**
 * What home offers to practise, besides the lessons: the steps of each skill,
 * grade by grade, each a little harder than the one before. Nothing is locked.
 * An id is what is saved (courseSave.ts): never rename one. The app's first
 * file reads this one: it brings nothing with it.
 */
export interface Step {
  id: PracticeId;
  grade: Grade;
  /** The lesson after which home offers it: one on the same subject. A lesson nothing goes with offers nothing. */
  after: LessonId;
  /** `{F}` stands for the note, by its letter or as Dó Ré Mi. */
  name: Said;
  /** On the guitar, where the hands do something else. */
  guitar?: Said;
  /** Written music that neither instrument is read from: there for who wants it, and never what comes next. */
  extra?: true;
  /** Seen once, it is known: it does not come back another day. */
  once?: true;
  /** The figures it is about, below nought rests: what stands beside its name. */
  sign?: readonly number[];
}
export interface Skill {
  id: SkillId;
  name: Said;
  /** For home on a small phone, where the whole name has no room. */
  short?: Said;
  steps: readonly Step[];
}
export type SkillId = 'read' | 'rhythm' | 'ear' | 'sing' | 'build' | 'hand';
export type ReadStep =
  | 'five'
  | 'octave'
  | 'skips'
  | 'black'
  | 'far'
  | 'bass'
  | 'keys'
  | 'sight'
  | 'grand'
  | 'dark'
  | 'tenor'
  | 'turn'
  | 'signs'
  | 'alto'
  | 'voices'
  | 'long'
  | 'four'
  | 'clefs'
  | 'chords'
  | 'page'
  | TwoStep;
/** Those for two hands (makeTwo.ts): three beside the lessons where they meet, then one a grade. */
export const TWO = ['turns', 'both', 'waltz', 'two', 'moving', 'eight'] as const;
export type TwoStep = (typeof TWO)[number];
/** Those with one line, or one hand after the other (make.ts). */
export type LineStep = Exclude<ReadStep, TwoStep>;
export const isTwo = (step: ReadStep): step is TwoStep => (TWO as readonly ReadStep[]).includes(step);
export type RhythmStep =
  | 'long'
  | 'eighths'
  | 'rests'
  | 'three'
  | 'dot'
  | 'sixteenths'
  | 'off'
  | 'triplets'
  | 'mixed'
  | 'silent'
  | 'compound'
  | 'hands'
  | 'quick'
  | 'halves'
  | 'small'
  | 'meters'
  | 'both'
  | 'ties'
  | 'across'
  | 'beat'
  | 'bars';
/** Questions to answer with notes of one's own, one step a grade (questions.ts). */
export const ANSWERS = ['answer', 'reply', 'sad', 'licks', 'modal'] as const;
export type AnswerStep = (typeof ANSWERS)[number];
export const isAnswer = (step: string): step is AnswerStep => (ANSWERS as readonly string[]).includes(step);
export type EarStep =
  | 'three'
  | 'steps'
  | 'five'
  | 'mood'
  | 'octave'
  | 'intervals'
  | 'chords'
  | 'write'
  | 'kinds'
  | 'bottom'
  | 'sixths'
  | 'dictation'
  | 'augmented'
  | 'sevenths'
  | 'cadences'
  | 'voices'
  | 'every'
  | 'dominant'
  | 'scales'
  | 'duet';
export type SingStep =
  | 'one'
  | 'three'
  | 'five'
  | 'chord'
  | 'octave'
  | 'wide'
  | 'minor'
  | 'sight'
  | 'harmonic'
  | 'sixths'
  | 'keys'
  | 'two'
  | 'melodic'
  | 'signs'
  | 'jumps'
  | 'clefs'
  | 'four'
  | 'modes'
  | 'free'
  | 'all';
export type BuildStep =
  | 'steps'
  | 'major'
  | 'mood'
  | 'signs'
  | 'intervals'
  | 'chords'
  | 'keys'
  | 'three'
  | 'minor'
  | 'dim'
  | 'turned'
  | 'relatives'
  | 'melodic'
  | 'aug'
  | 'blues'
  | 'seven'
  | 'sevenths'
  | 'modes'
  | 'cadences'
  | 'every';
/** What the hands do, on each instrument (hands.ts). */
export type HandStep =
  | 'own'
  | 'sit'
  | 'fingers'
  | 'left'
  | 'turns'
  | 'scale'
  | 'broken'
  | 'both'
  | 'quiet'
  | 'keys'
  | 'turned'
  | 'loud'
  | 'minor'
  | 'arpeggio'
  | 'pedal'
  | 'chromatic'
  | 'alberti'
  | 'far'
  | 'repeat'
  | 'leap'
  | 'plan';
export type PracticeId =
  | `read.${ReadStep}`
  | `rhythm.${RhythmStep}`
  | `ear.${EarStep | AnswerStep}`
  | `sing.${SingStep}`
  | `build.${BuildStep}`
  | `hand.${HandStep}`
  | `review.${Grade}`;

export const SKILLS: readonly Skill[] = [
  {
    id: 'read',
    name: ['Reading', 'Ler', 'Leer'],
    steps: [
      { id: 'read.five', grade: 1, after: 'five', name: ['From {C} to {G}', 'De {C} a {G}', 'De {C} a {G}'] },
      {
        id: 'read.octave',
        grade: 1,
        after: 'more',
        name: ['A whole octave', 'Uma oitava inteira', 'Una octava entera'],
      },
      { id: 'read.skips', grade: 1, after: 'half', name: ['Skips', 'Saltos', 'Saltos'] },
      {
        id: 'read.black',
        grade: 1,
        after: 'black',
        name: ['Sharps and flats', 'Sustenidos e bemóis', 'Sostenidos y bemoles'],
      },
      {
        id: 'read.far',
        grade: 2,
        after: 'count',
        name: ['Very high, very low', 'Muito agudo, muito grave', 'Muy agudo, muy grave'],
      },
      {
        id: 'read.bass',
        grade: 2,
        after: 'bass',
        name: ['The bass clef', 'A clave de Fá', 'La clave de Fa'],
      },
      {
        id: 'read.turns',
        grade: 2,
        after: 'turns',
        name: ['One hand, then the other', 'Uma mão, depois a outra', 'Una mano, luego la otra'],
        guitar: ['Fingers, then thumb', 'Os dedos, depois o polegar', 'Los dedos, luego el pulgar'],
      },
      {
        id: 'read.both',
        grade: 2,
        after: 'both',
        name: ['Two hands at once', 'Duas mãos ao mesmo tempo', 'Dos manos a la vez'],
        guitar: ['Fingers over the thumb', 'Dedos por cima do polegar', 'Dedos sobre el pulgar'],
      },
      {
        id: 'read.waltz',
        grade: 2,
        after: 'waltz',
        name: ['Bass, then chord', 'Baixo e acorde', 'Bajo y acorde'],
      },
      {
        id: 'read.keys',
        grade: 2,
        after: 'triad',
        name: ['Other keys', 'Outras tonalidades', 'Otras tonalidades'],
      },
      {
        id: 'read.sight',
        grade: 2,
        after: 'song',
        name: ['At first sight', 'À primeira vista', 'A primera vista'],
      },
      { id: 'read.grand', grade: 3, after: 'grand', name: ['Two staves', 'Duas pautas', 'Dos pentagramas'] },
      {
        id: 'read.dark',
        grade: 3,
        after: 'dusk',
        name: ['Minor keys', 'Tonalidades menores', 'Tonalidades menores'],
      },
      {
        id: 'read.tenor',
        extra: true,
        grade: 3,
        after: 'clefs',
        name: ['The tenor clef', 'A clave de Dó na 4.ª linha', 'La clave de Do en cuarta'],
      },
      {
        id: 'read.turn',
        extra: true,
        grade: 3,
        after: 'clefs',
        name: ['From clef to clef', 'De clave em clave', 'De clave en clave'],
      },
      {
        id: 'read.two',
        grade: 3,
        after: 'grand',
        name: ['Melody and bass', 'Melodia e baixo', 'Melodía y bajo'],
      },
      {
        id: 'read.signs',
        grade: 4,
        after: 'shift',
        name: ['Three sharps or flats', 'Três sustenidos ou bemóis', 'Tres sostenidos o bemoles'],
      },
      {
        id: 'read.alto',
        extra: true,
        grade: 4,
        after: 'shift',
        name: ['The alto clef', 'A clave de Dó na 3.ª linha', 'La clave de Do en tercera'],
      },
      { id: 'read.voices', grade: 4, after: 'round', name: ['Two voices', 'Duas vozes', 'Dos voces'] },
      {
        id: 'read.long',
        grade: 4,
        after: 'blues',
        name: ['Eight bars', 'Oito compassos', 'Ocho compases'],
      },
      {
        id: 'read.moving',
        grade: 4,
        after: 'broken',
        name: ['A bass that moves', 'Um baixo que anda', 'Un bajo que se mueve'],
      },
      {
        id: 'read.four',
        grade: 5,
        after: 'away',
        name: ['Four sharps or flats', 'Quatro sustenidos ou bemóis', 'Cuatro sostenidos o bemoles'],
      },
      {
        id: 'read.clefs',
        extra: true,
        grade: 5,
        after: 'whole',
        name: ['All the clefs in turn', 'Todas as claves', 'Todas las claves'],
      },
      {
        id: 'read.chords',
        grade: 5,
        after: 'soft',
        name: ['Chords on two staves', 'Acordes em duas pautas', 'Acordes en dos pentagramas'],
      },
      {
        id: 'read.page',
        grade: 5,
        after: 'form',
        name: ['A page at first sight', 'Uma página à primeira vista', 'Una página a primera vista'],
      },
      {
        id: 'read.eight',
        grade: 5,
        after: 'whole',
        name: ['Both parts, eight bars', 'Duas partes, oito compassos', 'Dos partes, ocho compases'],
      },
    ],
  },
  {
    id: 'rhythm',
    name: ['Rhythm', 'Ritmo', 'Ritmo'],
    steps: [
      {
        id: 'rhythm.long',
        grade: 1,
        after: 'time',
        name: ['Quarter, half, whole', 'Da semínima à semibreve', 'Negra, blanca, redonda'],
        sign: [1, 2, 4],
      },
      {
        id: 'rhythm.eighths',
        grade: 1,
        after: 'eighth',
        name: ['Eighth notes', 'Colcheias', 'Corcheas'],
        sign: [0.5, 0.5],
      },
      { id: 'rhythm.rests', grade: 1, after: 'rest', name: ['Rests', 'Pausas', 'Silencios'], sign: [-1, -2] },
      {
        id: 'rhythm.three',
        grade: 1,
        after: 'three',
        name: ['Three beats to a bar', 'Compasso de três tempos', 'Compás de tres tiempos'],
        sign: [3],
      },
      {
        id: 'rhythm.dot',
        grade: 1,
        after: 'dot',
        name: ['Dotted quarter note', 'Semínima com ponto', 'Negra con puntillo'],
        sign: [1.5, 0.5],
      },
      {
        id: 'rhythm.sixteenths',
        grade: 2,
        after: 'third',
        name: ['Sixteenth notes', 'Semicolcheias', 'Semicorcheas'],
        sign: [0.25, 0.25, 0.25, 0.25],
      },
      {
        id: 'rhythm.triplets',
        grade: 2,
        after: 'song',
        name: ['Triplets and 6/8', 'Tercinas e 6/8', 'Tresillos y 6/8'],
        sign: [1 / 3, 1 / 3, 1 / 3],
      },
      {
        id: 'rhythm.small',
        grade: 2,
        after: 'waltz',
        name: ['Three-eight time', 'Compasso 3/8', 'Compás de 3/8'],
        sign: [0.5, 0.5, 0.5],
      },
      {
        id: 'rhythm.mixed',
        grade: 3,
        after: 'gallop',
        name: ['Quick figures', 'Figuras rápidas', 'Figuras rápidas'],
        sign: [0.25, 0.5, 0.25],
      },
      {
        id: 'rhythm.off',
        grade: 3,
        after: 'off',
        name: ['Syncopation', 'Síncopas', 'Síncopas'],
        sign: [0.5, 1, 0.5],
      },
      {
        id: 'rhythm.silent',
        grade: 3,
        after: 'off',
        name: ['Rests on the beat', 'Pausas no tempo', 'Silencios en el tiempo'],
        sign: [-0.5, 0.5],
      },
      {
        id: 'rhythm.ties',
        grade: 3,
        after: 'swing',
        name: ['Tied notes', 'Notas ligadas', 'Notas ligadas'],
      },
      {
        id: 'rhythm.compound',
        grade: 3,
        after: 'swing',
        name: ['9/8 and 12/8', '9/8 e 12/8', '9/8 y 12/8'],
        sign: [1.5, 1.5, 1.5],
      },
      { id: 'rhythm.hands', grade: 3, after: 'trio', name: ['Two hands', 'Duas mãos', 'Dos manos'] },
      {
        id: 'rhythm.quick',
        grade: 4,
        after: 'tones',
        name: ['Sixteenths in 6/8', 'Semicolcheias em 6/8', 'Semicorcheas en 6/8'],
        sign: [0.5, 0.25, 0.25, 0.5],
      },
      {
        id: 'rhythm.halves',
        grade: 4,
        after: 'pulse',
        name: ['2/2 and 3/2', '2/2 e 3/2', '2/2 y 3/2'],
        sign: [2, 1, 1],
      },
      {
        id: 'rhythm.meters',
        grade: 4,
        after: 'pulse',
        name: ['3/8 and 6/4', '3/8 e 6/4', '3/8 y 6/4'],
        sign: [1, 1, 1],
      },
      {
        id: 'rhythm.both',
        grade: 4,
        after: 'broken',
        name: ['Both hands moving', 'As duas mãos a mexer', 'Las dos manos en marcha'],
      },
      {
        id: 'rhythm.across',
        grade: 5,
        after: 'odd',
        name: ['Syncopation all along', 'Síncopas seguidas', 'Síncopas seguidas'],
        sign: [0.5, 1, 1, 0.5],
      },
      {
        id: 'rhythm.beat',
        grade: 5,
        after: 'odd',
        name: ['When the beat changes', 'Quando o tempo muda', 'Cuando cambia el pulso'],
        sign: [0.5, 0.5, 0.5],
      },
      {
        id: 'rhythm.bars',
        grade: 5,
        after: 'odd',
        name: ['When the bar changes', 'Quando o compasso muda', 'Cuando cambia el compás'],
      },
    ],
  },
  {
    id: 'ear',
    name: ['Ear', 'Ouvido', 'Oído'],
    steps: [
      { id: 'ear.three', grade: 1, after: 'ear', name: ['{C} {D} {E}', '{C} {D} {E}', '{C} {D} {E}'] },
      { id: 'ear.steps', grade: 1, after: 'skip', name: ['Step or skip', 'Passo ou salto', 'Paso o salto'] },
      { id: 'ear.five', grade: 1, after: 'copy', name: ['From {C} to {G}', 'De {C} a {G}', 'De {C} a {G}'] },
      {
        id: 'ear.mood',
        grade: 1,
        after: 'minor',
        name: ['Major or minor', 'Maior ou menor', 'Mayor o menor'],
      },
      {
        id: 'ear.answer',
        grade: 1,
        after: 'dance',
        name: ['Question and answer', 'Pergunta e resposta', 'Pregunta y respuesta'],
      },
      {
        id: 'ear.octave',
        grade: 2,
        after: 'count',
        name: ['A whole octave', 'Uma oitava inteira', 'Una octava entera'],
      },
      { id: 'ear.intervals', grade: 2, after: 'guess', name: ['Intervals', 'Intervalos', 'Intervalos'] },
      { id: 'ear.chords', grade: 2, after: 'home', name: ['Three chords', 'Três acordes', 'Tres acordes'] },
      {
        id: 'ear.write',
        grade: 2,
        after: 'under',
        name: ['Write what you hear', 'Escreve o que ouves', 'Escribe lo que oyes'],
      },
      {
        id: 'ear.reply',
        grade: 2,
        after: 'home',
        name: ['Answer in three-four', 'Responde em 3/4', 'Responde en 3/4'],
      },
      {
        id: 'ear.kinds',
        grade: 3,
        after: 'dim',
        name: ['Three kinds of chord', 'Três tipos de acorde', 'Tres tipos de acorde'],
      },
      {
        id: 'ear.bottom',
        grade: 3,
        after: 'turn',
        name: ['Chords turned over', 'Acordes invertidos', 'Acordes invertidos'],
      },
      { id: 'ear.sixths', grade: 3, after: 'sixth', name: ['Sixths', 'Sextas', 'Sextas'] },
      {
        id: 'ear.dictation',
        grade: 3,
        after: 'off',
        name: ['Write a whole tune', 'Escreve uma melodia', 'Escribe una melodía'],
      },
      {
        id: 'ear.sad',
        grade: 3,
        after: 'dusk',
        name: ['Answer in minor', 'Responde em menor', 'Responde en menor'],
      },
      {
        id: 'ear.augmented',
        grade: 4,
        after: 'aug',
        name: ['Four kinds of chord', 'Quatro tipos de acorde', 'Cuatro tipos de acorde'],
      },
      {
        id: 'ear.sevenths',
        grade: 4,
        after: 'seventh',
        name: ['Sevenths and the tritone', 'Sétimas e trítono', 'Séptimas y tritono'],
      },
      { id: 'ear.cadences', grade: 4, after: 'ground', name: ['Cadences', 'Cadências', 'Cadencias'] },
      { id: 'ear.voices', grade: 4, after: 'round', name: ['Two voices', 'Duas vozes', 'Dos voces'] },
      {
        id: 'ear.licks',
        grade: 4,
        after: 'penta',
        name: ['Answer with five notes', 'Responde com cinco notas', 'Responde con cinco notas'],
      },
      {
        id: 'ear.every',
        grade: 5,
        after: 'dominant',
        name: ['Every interval', 'Todos os intervalos', 'Todos los intervalos'],
      },
      {
        id: 'ear.dominant',
        grade: 5,
        after: 'secondary',
        name: ['Five kinds of chord', 'Cinco tipos de acorde', 'Cinco tipos de acorde'],
      },
      {
        id: 'ear.scales',
        grade: 5,
        after: 'travel',
        name: ['Ten scales', 'Dez escalas', 'Diez escalas'],
      },
      {
        id: 'ear.duet',
        grade: 5,
        after: 'whole',
        name: ['Two voices, four bars', 'Duas vozes, 4 compassos', 'Dos voces, 4 compases'],
      },
      {
        id: 'ear.modal',
        grade: 5,
        after: 'modes',
        name: ['Answer in Dorian', 'Responde em dórico', 'Responde en dórico'],
      },
    ],
  },
  {
    id: 'sing',
    name: ['Singing', 'Solfejo', 'Solfeo'],
    steps: [
      { id: 'sing.one', grade: 1, after: 'names', name: ['One note', 'Uma nota', 'Una nota'] },
      { id: 'sing.three', grade: 1, after: 'page', name: ['{C} {D} {E}', '{C} {D} {E}', '{C} {D} {E}'] },
      {
        id: 'sing.five',
        grade: 1,
        after: 'dance',
        name: ['From {C} to {G}', 'De {C} a {G}', 'De {C} a {G}'],
      },
      { id: 'sing.chord', grade: 1, after: 'scale', name: ['{C} {E} {G}', '{C} {E} {G}', '{C} {E} {G}'] },
      {
        id: 'sing.octave',
        grade: 2,
        after: 'fifth',
        name: ['A whole octave', 'Uma oitava inteira', 'Una octava entera'],
      },
      {
        id: 'sing.wide',
        grade: 2,
        after: 'work',
        name: ['Fourths and fifths', 'Quartas e quintas', 'Cuartas y quintas'],
      },
      { id: 'sing.minor', grade: 2, after: 'mood', name: ['In {A} minor', 'Em {A} menor', 'En {A} menor'] },
      {
        id: 'sing.sight',
        grade: 2,
        after: 'song',
        name: ['At first sight', 'À primeira vista', 'A primera vista'],
      },
      {
        id: 'sing.harmonic',
        grade: 3,
        after: 'lead',
        name: ['Harmonic minor', 'Menor harmónica', 'Menor armónica'],
      },
      { id: 'sing.sixths', grade: 3, after: 'sixth', name: ['Sixths', 'Sextas', 'Sextas'] },
      {
        id: 'sing.keys',
        grade: 3,
        after: 'circle',
        name: ['Other keys', 'Outras tonalidades', 'Otras tonalidades'],
      },
      {
        id: 'sing.two',
        grade: 3,
        after: 'gallop',
        name: ['Sing and tap', 'Cantar e bater', 'Cantar y marcar'],
      },
      {
        id: 'sing.melodic',
        grade: 4,
        after: 'melodic',
        name: ['Melodic minor', 'Menor melódica', 'Menor melódica'],
      },
      {
        id: 'sing.signs',
        grade: 4,
        after: 'shift',
        name: ['Three sharps or flats', 'Três sustenidos ou bemóis', 'Tres sostenidos o bemoles'],
      },
      {
        id: 'sing.jumps',
        grade: 4,
        after: 'seventh',
        name: ['Sevenths and the tritone', 'Sétimas e trítono', 'Séptimas y tritono'],
      },
      {
        id: 'sing.clefs',
        extra: true,
        grade: 4,
        after: 'shift',
        name: ['Other clefs', 'Outras claves', 'Otras claves'],
      },
      {
        id: 'sing.four',
        grade: 5,
        after: 'away',
        name: ['Four sharps or flats', 'Quatro sustenidos ou bemóis', 'Cuatro sostenidos o bemoles'],
      },
      { id: 'sing.modes', grade: 5, after: 'modes', name: ['In the modes', 'Nos modos', 'En los modos'] },
      {
        id: 'sing.free',
        grade: 5,
        after: 'colours',
        name: ['Without a key', 'Sem tonalidade', 'Sin tonalidad'],
      },
      {
        id: 'sing.all',
        grade: 5,
        after: 'form',
        name: ['All of it at first sight', 'Tudo à primeira vista', 'Todo a primera vista'],
      },
    ],
  },
  {
    id: 'build',
    name: ['Chords and scales', 'Acordes e escalas', 'Acordes y escalas'],
    // Not "Chords": home has a tool of that name.
    short: ['Scales', 'Escalas', 'Escalas'],
    steps: [
      {
        id: 'build.steps',
        grade: 1,
        after: 'half',
        name: ['Half and whole steps', 'Tons e meios-tons', 'Tonos y semitonos'],
      },
      {
        id: 'build.major',
        grade: 1,
        after: 'scale',
        name: ['The major scale', 'A escala maior', 'La escala mayor'],
      },
      {
        id: 'build.mood',
        grade: 1,
        after: 'minor',
        name: ['The first five notes', 'As primeiras cinco notas', 'Las primeras cinco notas'],
      },
      {
        id: 'build.signs',
        grade: 1,
        after: 'sign',
        name: ['Key signatures', 'Armações de clave', 'Armaduras'],
      },
      { id: 'build.intervals', grade: 2, after: 'wide', name: ['Intervals', 'Intervalos', 'Intervalos'] },
      {
        id: 'build.chords',
        grade: 2,
        after: 'mood',
        name: ['Major and minor chords', 'Acordes maiores e menores', 'Acordes mayores y menores'],
      },
      {
        id: 'build.keys',
        grade: 2,
        after: 'fifth',
        name: ['Two sharps or flats', 'Dois sustenidos ou bemóis', 'Dos sostenidos o bemoles'],
      },
      {
        id: 'build.three',
        grade: 2,
        after: 'song',
        name: ['The three main chords', 'Os três acordes principais', 'Los tres acordes principales'],
      },
      {
        id: 'build.minor',
        grade: 3,
        after: 'lead',
        name: ['The minor scales', 'As escalas menores', 'Las escalas menores'],
      },
      {
        id: 'build.dim',
        grade: 3,
        after: 'dim',
        name: ['Three kinds of chord', 'Três tipos de acorde', 'Tres tipos de acorde'],
      },
      {
        id: 'build.turned',
        grade: 3,
        after: 'turn',
        name: ['Chords turned over', 'Acordes invertidos', 'Acordes invertidos'],
      },
      {
        id: 'build.relatives',
        grade: 3,
        after: 'circle',
        name: ['Relative keys', 'Tonalidades relativas', 'Tonalidades relativas'],
      },
      {
        id: 'build.melodic',
        grade: 4,
        after: 'melodic',
        name: ['Three minor scales', 'Três escalas menores', 'Tres escalas menores'],
      },
      {
        id: 'build.aug',
        grade: 4,
        after: 'aug',
        name: ['Four kinds of chord', 'Quatro tipos de acorde', 'Cuatro tipos de acorde'],
      },
      {
        id: 'build.blues',
        grade: 4,
        after: 'blues',
        name: ['Five notes, and the blues', 'Cinco notas, e o blues', 'Cinco notas, y el blues'],
      },
      {
        id: 'build.seven',
        grade: 4,
        after: 'ground',
        name: ['The seven chords of a key', 'Os sete acordes do tom', 'Los siete acordes del tono'],
      },
      {
        id: 'build.sevenths',
        grade: 5,
        after: 'soft',
        name: ['Seventh chords', 'Acordes de sétima', 'Acordes de séptima'],
      },
      { id: 'build.modes', grade: 5, after: 'colours', name: ['Modes', 'Modos', 'Modos'] },
      {
        id: 'build.cadences',
        grade: 5,
        after: 'secondary',
        name: ['Cadences and fifths', 'Cadências e dominantes', 'Cadencias y dominantes'],
      },
      {
        id: 'build.every',
        grade: 5,
        after: 'away',
        name: ['Many keys', 'Muitas tonalidades', 'Muchas tonalidades'],
      },
    ],
  },
  {
    // Last: a review keeps what was done by the place of each skill here.
    id: 'hand',
    name: ['Hands', 'Mãos', 'Manos'],
    steps: [
      {
        id: 'hand.own',
        once: true,
        grade: 1,
        after: 'high',
        name: ['Your own piano', 'O teu piano', 'Tu piano'],
        guitar: ['Your own guitar', 'A tua guitarra', 'Tu guitarra'],
      },
      {
        id: 'hand.sit',
        once: true,
        grade: 1,
        after: 'high',
        name: ['How to sit', 'Como te sentas', 'Cómo te sientas'],
      },
      {
        id: 'hand.fingers',
        once: true,
        grade: 1,
        after: 'five',
        name: ['Right hand, five fingers', 'Mão direita, cinco dedos', 'Mano derecha, cinco dedos'],
        guitar: ['Thumb and three fingers', 'Polegar e três dedos', 'Pulgar y tres dedos'],
      },
      {
        id: 'hand.left',
        grade: 1,
        after: 'page',
        name: ['Left hand, five fingers', 'Mão esquerda, cinco dedos', 'Mano izquierda, cinco dedos'],
        guitar: ['Index and middle in turn', 'Indicador e médio à vez', 'Índice y medio por turnos'],
      },
      {
        id: 'hand.turns',
        grade: 1,
        after: 'dance',
        name: ['One hand, then the other', 'Uma mão, depois a outra', 'Una mano, luego la otra'],
        guitar: ['A finger for each fret', 'Um dedo para cada traste', 'Un dedo para cada traste'],
      },
      {
        id: 'hand.scale',
        grade: 2,
        after: 'count',
        name: ['The thumb goes under', 'O polegar passa por baixo', 'El pulgar pasa por debajo'],
        guitar: ['A scale, finger by finger', 'Uma escala, dedo a dedo', 'Una escala, dedo a dedo'],
      },
      {
        id: 'hand.broken',
        grade: 2,
        after: 'triad',
        name: ['Chords, note by note', 'Acordes, nota a nota', 'Acordes, nota a nota'],
      },
      {
        id: 'hand.both',
        grade: 2,
        after: 'both',
        name: ['Both hands, a mirror', 'As duas mãos, em espelho', 'Las dos manos, en espejo'],
        guitar: ['Thumb and finger at once', 'Polegar e dedo juntos', 'Pulgar y dedo a la vez'],
      },
      {
        id: 'hand.plan',
        once: true,
        grade: 2,
        after: 'turns',
        name: ['How to learn a piece', 'Como estudar uma peça', 'Cómo estudiar una pieza'],
      },
      {
        id: 'hand.quiet',
        grade: 2,
        after: 'piece',
        name: ['Joined and short', 'Ligado e curto', 'Ligado y corto'],
        guitar: ['Stopping a string', 'Calar uma corda', 'Apagar una cuerda'],
      },
      {
        id: 'hand.keys',
        grade: 3,
        after: 'lead',
        name: ['New keys, by finger', 'Tons novos, dedo a dedo', 'Tonos nuevos, dedo a dedo'],
      },
      {
        id: 'hand.turned',
        grade: 3,
        after: 'turn',
        name: ['The shapes of a chord', 'As formas de um acorde', 'Las formas de un acorde'],
        guitar: ['Changing chords', 'Mudar de acorde', 'Cambiar de acorde'],
      },
      {
        id: 'hand.loud',
        grade: 3,
        after: 'gallop',
        name: ['Soft and loud', 'Suave e forte', 'Suave y fuerte'],
        guitar: ['Free and rest strokes', 'Com e sem apoio', 'Tirando y apoyando'],
      },
      {
        id: 'hand.minor',
        grade: 3,
        after: 'dusk',
        name: ['The minor scale', 'A escala menor', 'La escala menor'],
        guitar: ['The thumb leads', 'O polegar manda', 'El pulgar manda'],
      },
      {
        id: 'hand.arpeggio',
        grade: 4,
        after: 'broken',
        name: ['Arpeggios', 'Arpejos', 'Arpegios'],
      },
      {
        id: 'hand.pedal',
        grade: 4,
        after: 'touch',
        name: ['The pedal', 'O pedal', 'El pedal'],
        guitar: ['A small barre', 'A meia pestana', 'La media cejilla'],
      },
      {
        id: 'hand.chromatic',
        grade: 4,
        after: 'melodic',
        name: ['The chromatic scale', 'A escala cromática', 'La escala cromática'],
      },
      {
        id: 'hand.alberti',
        grade: 4,
        after: 'ground',
        name: ['A rocking left hand', 'A esquerda a balançar', 'La izquierda se balancea'],
        guitar: ['Slurs', 'Ligados', 'Ligados'],
      },
      {
        id: 'hand.far',
        grade: 5,
        after: 'close',
        name: ['Scales on black keys', 'Escalas nas teclas pretas', 'Escalas en teclas negras'],
        guitar: ['Fifth position', 'A quinta posição', 'La quinta posición'],
      },
      {
        id: 'hand.repeat',
        grade: 5,
        after: 'ornament',
        name: ['Repeated notes', 'Notas repetidas', 'Notas repetidas'],
        guitar: ['Tremolo', 'Trémulo', 'Trémolo'],
      },
      {
        id: 'hand.leap',
        grade: 5,
        after: 'travel',
        name: ['Leaps', 'Saltos', 'Saltos'],
        guitar: ['Changing position', 'Mudar de posição', 'Cambiar de posición'],
      },
    ],
  },
];
export const STEPS = SKILLS.flatMap((s) => s.steps);
const LAST: Partial<Record<Grade, LessonId>> = { 1: 'song', 2: 'song', 3: 'circle', 4: 'ground', 5: 'whole' };
/** The last thing in a grade: one exercise of each skill. */
export const REVIEWS: readonly Step[] = READY.map((grade) => ({
  id: `review.${grade}`,
  grade,
  after: LAST[grade]!,
  name: [`Grade ${grade} review`, `Revisão do grau ${grade}`, `Repaso del grado ${grade}`],
}));
export const PRACTICES: readonly Step[] = [...STEPS, ...REVIEWS];
export const skillOf = (id: PracticeId) => SKILLS.find((s) => s.steps.some((x) => x.id === id));
/** How many times each step has been done; one never done is not there. */
export type Practised = Partial<Record<PracticeId, number>>;
/**
 * The name a step is written down by. "Hands" teaches the piano one thing and
 * the guitar another: what was practised on the one is still to come on the other.
 */
export type OwnId = PracticeId | `hand.${HandStep}:guitar`;
export type Kept<T = number> = Partial<Record<OwnId, T>>;
export const ownId = (id: PracticeId, guitar: boolean) =>
  (guitar && id.startsWith('hand.') ? `${id}:guitar` : id) as OwnId;
export const OWN_IDS: readonly OwnId[] = [...new Set(PRACTICES.flatMap(({ id }) => [id, ownId(id, true)]))];
/** What was written down of each step, as far as one of the instruments goes. */
export const ofInstrument = <T>(kept: Kept<T>, guitar: boolean) =>
  Object.fromEntries(
    PRACTICES.flatMap(({ id }) => {
      const it = kept[ownId(id, guitar)];
      return it === undefined ? [] : [[id, it]];
    }),
  ) as Partial<Record<PracticeId, T>>;
/** The steps of a skill in one grade. */
export const stepsIn = (skill: Skill, grade: Grade) => skill.steps.filter((s) => s.grade === grade);
/** Those of them that count. */
export const coreIn = (skill: Skill, grade: Grade) => stepsIn(skill, grade).filter((s) => !s.extra);
/** The first of some steps still to do; those that are extra wait to be chosen. */
export const nextIn = (steps: readonly Step[], done: Practised) => steps.find((s) => !s.extra && !done[s.id]);
