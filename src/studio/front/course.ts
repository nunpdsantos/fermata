import type { LessonId } from '../lesson/place';

/** The course as the path shows it. A lesson with no `open` is still to be written. */
export type Said = readonly [en: string, pt: string, es: string];
export interface Lesson {
  id: string;
  name: Said;
  open?: 'tune' | LessonId;
}
export interface Level {
  name: Said;
  /** What you can do at the end of it. */
  end: Said;
}
export const LEVELS: readonly Level[] = [
  {
    name: ['Hear and play', 'Ouvir e tocar', 'Escuchar y tocar'],
    end: ['Play a tune by ear', 'Tocar uma melodia de ouvido', 'Tocar una melodía de oído'],
  },
  {
    name: ['First notes', 'Primeiras notas', 'Primeras notas'],
    end: ['Read your first tune', 'Ler a tua primeira melodia', 'Leer tu primera melodía'],
  },
  {
    name: ['Keeping time', 'Ritmo', 'Ritmo'],
    end: ['Play a tune in time', 'Tocar uma melodia a tempo', 'Tocar una melodía a tiempo'],
  },
  {
    name: ['Scales and keys', 'Escalas e tonalidades', 'Escalas y tonalidades'],
    end: [
      'Play one tune in two keys',
      'Tocar a mesma melodia em dois tons',
      'Tocar una melodía en dos tonos',
    ],
  },
  {
    name: ['Intervals', 'Intervalos', 'Intervalos'],
    end: ['Work out a tune you know', 'Descobrir uma melodia que conheces', 'Sacar una melodía que conoces'],
  },
  {
    name: ['Chords', 'Acordes', 'Acordes'],
    end: ['Play a whole song', 'Tocar uma canção inteira', 'Tocar una canción entera'],
  },
];
/** Level 1: each lesson one step higher on the staff, from middle C. */
export const FIRST_LEVEL: readonly Lesson[] = [
  { id: 'tune', name: ['Your first tune', 'A tua primeira melodia', 'Tu primera melodía'], open: 'tune' },
  { id: 'high', name: ['Low and high', 'Grave e agudo', 'Grave y agudo'], open: 'high' },
  { id: 'beat', name: ['The beat', 'A pulsação', 'El pulso'], open: 'beat' },
  { id: 'long', name: ['Long and short', 'Longo e curto', 'Largo y corto'], open: 'long' },
  { id: 'names', name: ['Notes have names', 'As notas têm nome', 'Las notas tienen nombre'], open: 'names' },
  { id: 'ear', name: ['A tune by ear', 'Uma melodia de ouvido', 'Una melodía de oído'], open: 'ear' },
];
/** White keys from middle C, as half steps: what each step of the path sounds like. */
export const CLIMB: readonly number[] = [0, 2, 4, 5, 7, 9];
