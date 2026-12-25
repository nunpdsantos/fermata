import type { Said } from '../front/course';

/**
 * What home offers to practise, besides the lessons: one line of eight steps
 * for each skill, each a little harder than the one before. Nothing is locked.
 * An id is what is saved (courseSave.ts): never rename one. The app's first
 * file reads this one: it brings nothing with it.
 */
export interface Step {
  id: PracticeId;
  /** `{F}` stands for the note, by its letter or as Dó Ré Mi. */
  name: Said;
  /** The figures it is about, below nought rests: what stands beside its name. */
  sign?: readonly number[];
}
export interface Skill {
  id: SkillId;
  name: Said;
  steps: readonly Step[];
}
export type SkillId = 'read' | 'rhythm';
export type ReadStep = 'five' | 'octave' | 'skips' | 'black' | 'far' | 'bass' | 'keys' | 'sight';
export type RhythmStep = 'long' | 'rests' | 'eighths' | 'three' | 'dot' | 'sixteenths' | 'off' | 'triplets';
export type PracticeId = `read.${ReadStep}` | `rhythm.${RhythmStep}`;

export const SKILLS: readonly Skill[] = [
  {
    id: 'read',
    name: ['Reading', 'Ler', 'Leer'],
    steps: [
      { id: 'read.five', name: ['From {C} to {G}', 'De {C} a {G}', 'De {C} a {G}'] },
      { id: 'read.octave', name: ['A whole octave', 'Uma oitava inteira', 'Una octava entera'] },
      { id: 'read.skips', name: ['Skips', 'Saltos', 'Saltos'] },
      { id: 'read.black', name: ['Sharps and flats', 'Sustenidos e bemóis', 'Sostenidos y bemoles'] },
      { id: 'read.far', name: ['Very high, very low', 'Muito agudo, muito grave', 'Muy agudo, muy grave'] },
      { id: 'read.bass', name: ['The bass clef', 'A clave de Fá', 'La clave de Fa'] },
      { id: 'read.keys', name: ['Other keys', 'Outras tonalidades', 'Otras tonalidades'] },
      { id: 'read.sight', name: ['At first sight', 'À primeira vista', 'A primera vista'] },
    ],
  },
  {
    id: 'rhythm',
    name: ['Rhythm', 'Ritmo', 'Ritmo'],
    steps: [
      {
        id: 'rhythm.long',
        name: ['Quarter, half, whole', 'Semínima, mínima, semibreve', 'Negra, blanca, redonda'],
        sign: [1, 2, 4],
      },
      { id: 'rhythm.rests', name: ['Rests', 'Pausas', 'Silencios'], sign: [-1, -2] },
      { id: 'rhythm.eighths', name: ['Eighth notes', 'Colcheias', 'Corcheas'], sign: [0.5, 0.5] },
      {
        id: 'rhythm.three',
        name: ['Three beats to a bar', 'Compasso de três tempos', 'Compás de tres tiempos'],
        sign: [3],
      },
      {
        id: 'rhythm.dot',
        name: ['Dotted quarter note', 'Semínima com ponto', 'Negra con puntillo'],
        sign: [1.5, 0.5],
      },
      {
        id: 'rhythm.sixteenths',
        name: ['Sixteenth notes', 'Semicolcheias', 'Semicorcheas'],
        sign: [0.25, 0.25, 0.25, 0.25],
      },
      { id: 'rhythm.off', name: ['Syncopation', 'Síncopas', 'Síncopas'], sign: [0.5, 1, 0.5] },
      {
        id: 'rhythm.triplets',
        name: ['Triplets and 6/8', 'Tercinas e 6/8', 'Tresillos y 6/8'],
        sign: [1 / 3, 1 / 3, 1 / 3],
      },
    ],
  },
];
export const STEPS = SKILLS.flatMap((s) => s.steps);
export const skillOf = (id: PracticeId) => SKILLS.find((s) => s.steps.some((x) => x.id === id))!;
/** How many times each step has been done; one never done is not there. */
export type Practised = Partial<Record<PracticeId, number>>;
/** The first step of a skill still to do. */
export const nextIn = (skill: Skill, done: Practised) => skill.steps.find((s) => !done[s.id]);
