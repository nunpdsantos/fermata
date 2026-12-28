/**
 * Forty more songs (26 December 2026), each in the key the app plays it in, as
 * ABC, the way tunes are typed: C is the lesson's C and c the one above, C an
 * eighth note, C2 a quarter note, C/ a sixteenth, z a rest, ^F a sharp, _B a
 * flat, (3 a triplet, - a tie, | where a bar ends. Every black key is written
 * out, whatever the signature says. songbook.test.ts checks each line.
 *
 * Copied from printed scores by a program, moved to another key, never typed by
 * ear; where a second printing was at hand the two were compared. All long out
 * of copyright, and traditional unless said here:
 * - Wikipedia's scores, read in December 2026: "Alle meine Entchen", "Alouette", "London Bridge", "Las mañanitas",
 *   "La cucaracha", "Auld Lang Syne", "Sur le pont d'Avignon", "Korobeiniki" (Russian, 1861), "Pop Goes the Weasel",
 *   "Itsy Bitsy Spider", "Malbrough" (French, 18th century, and the tune of "For He's a Jolly Good Fellow"), "Old Joe
 *   Clark", "Jingle Bells" (Pierpont, 1857; its refrain), Brahms's lullaby (1868; without its ornaments), Bach's
 *   Prelude BWV 846 (1722; its first four bars), Beethoven's Sonata op. 27 no. 2 (1801; the triplets of its first four
 *   bars).
 * - Mutopia's: Dvořák's Largo (1893; the English horn), Schumann op. 68 no. 8 (1848; its first eight bars), Grieg op. 46
 *   no. 4 (1875), Satie's Gymnopédie (1888; its first two phrases), "Spanish Romance" (19th century, nobody knows
 *   whose; its first part). The files of Schumann's and of the "Romance" are under ShareAlike licences, so both tunes
 *   were compared with older pages, note by note: Schumann's with the first edition (Schuberth, 1848, the Dresden
 *   library's copy), the same in all eight bars; the "Romance" with the undated manuscript "Estudio de Dn. Antonio
 *   Rubira", the same in bars 1 to 15 but for a grace note, and its last note is shorter there.
 * - Flute Tunes': "Old MacDonald", "Good King Wenceslas" (13th century), "Yankee Doodle", "We Wish You a Merry
 *   Christmas", "Silent Night" (Gruber, 1818), "Los peces en el río", "Neapolitan Tarantella", "El cant dels ocells",
 *   "Danny Boy" (the "Londonderry Air", 1855), "Kalinka" (Larionov, 1860; its refrain, verse and refrain), "Sakura",
 *   "El Vito" (its first two parts).
 * - Collections in ABC: "Mary Had a Little Lamb"; from Musica Viva "Oh! Susanna" (Foster, 1848), "Swan Lake"
 *   (Tchaikovsky, 1876; its first eight bars) and "The Birch Tree" (Russian); from Portugal "Malhão", "Verde Gaio" and
 *   "Cantar dos Reis" (Trás-os-Montes).
 */
import { THIRD, type Sound } from '../lesson/staff';
import type { Song } from './tunes';

const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** A line of ABC: its notes as half steps from the lesson's C, their lengths, what is tied to the note before, and which black keys are flats. */
export function abc(line: string) {
  const [notes, beats, ties, flats]: [Sound[], number[], number[], number[]] = [[], [], [], []];
  /** Notes of a triplet still to come. */
  let three = 0;
  for (const [, triplet, sign, letter, marks, times, half, by, tie] of line.matchAll(
    /(\(3)?([\^_])?([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)(-?)/g,
  )) {
    if (triplet) three = 3;
    beats.push(three ? THIRD : Number(times || 1) / (half ? Number(by || 2) : 1) / 2);
    if (three) three--;
    const n =
      LETTERS[letter.toUpperCase()] +
      (letter > 'Z' ? 12 : 0) -
      12 * (marks.startsWith(',') ? marks.length : -marks.length) +
      (sign === '^' ? 1 : sign ? -1 : 0);
    notes.push(letter === 'z' ? null : n);
    if (sign === '_') flats.push((n + 12) % 12);
    if (tie) ties.push(notes.length);
  }
  return { notes, beats, ...(ties.length && { ties }), flats };
}

type Entry = Pick<Song, 'name' | 'bar' | 'up' | 'unit' | 'signature' | 'span' | 'slow'> & {
  lines: readonly string[];
};
export const BOOK: Record<string, Entry> = {
  // Grade 1
  mary: {
    name: ['Mary Had a Little Lamb', 'A Maria tinha um cordeirinho', 'María tenía un corderito'],
    lines: ['E D C D E E E2 | D D D2 E G G2', 'E D C D E E E C | D D E D C4'],
  },
  jingle: {
    name: ['Jingle Bells', 'Jingle Bells', 'Navidad, Navidad'],
    lines: [
      'E2 E2 E4 | E2 E2 E4 | E2 G2 C3 D | E8',
      'F2 F2 F3 F | F2 E2 E2 E E | E2 D2 D2 E2 | D4 G4',
      'E2 E2 E4 | E2 E2 E4 | E2 G2 C3 D | E8',
      'F2 F2 F3 F | F2 E2 E2 E E | G2 G2 F2 D2 | C4 z4',
    ],
  },
  ducks: {
    name: ['All My Little Ducklings', 'Todos os patinhos', 'Todos los patitos'],
    lines: ['C D E F G2 G2 | A A A A G4 | A A A A G4', 'F F F F E2 E2 | D D D D C4'],
  },
  alouette: {
    name: 'Alouette',
    lines: [
      'F3 G A2 A2 | G F G A F2 C2 | F3 G A2 A2 | G F G A F4',
      'F F F F F A c2 | c d c _B A G F2',
      'c c c2 C C C2 | c c c2 C C C2 | c2 _B2 A2 G2',
      'F3 G A2 A2 | G F G A F2 C2 | F3 G A2 A2 | G F G A F4',
    ],
    signature: -1,
    span: { over: 14 },
  },
  macdonald: {
    name: ['Old MacDonald Had a Farm', 'Na quinta do tio Manel', 'En la granja de Pepito'],
    lines: [
      'F2 F2 F2 C2 | D2 D2 C4 | A2 A2 G2 G2 | F6 C2',
      'F2 F2 F2 C2 | D2 D2 C4 | A2 A2 G2 G2 | F6 C C',
      'F2 F2 F2 C C | F2 F2 F4 | F F F2 F F F2 | F F F F F2 F2',
      'F2 F2 F2 C2 | D2 D2 C4 | A2 A2 G2 G2 | F8',
    ],
    signature: -1,
  },
  wenceslas: {
    name: 'Good King Wenceslas',
    lines: [
      'F2 F2 F2 G2 | F2 F2 C4 | D2 C2 D2 E2 | F4 F4',
      'F2 F2 F2 G2 | F2 F2 C4 | D2 C2 D2 E2 | F4 F4',
      'c2 _B2 A2 G2 | A2 G2 F4 | D2 C2 D2 E2 | F4 F4',
      'C2 C2 D2 E2 | F2 F2 G4 | c2 _B2 A2 G2 | F4 _B4 | F8',
    ],
    signature: -1,
  },
  // Grade 2
  london: {
    name: ['London Bridge Is Falling Down', 'A ponte de Londres', 'El puente de Londres'],
    lines: ['G3/2 A/ G F | E F G2 | D E F2 | E F G2', 'G3/2 A/ G F | E F G2 | D2 G2 | E C3'],
    bar: 2,
  },
  yankee: {
    name: 'Yankee Doodle',
    lines: [
      'G G A B | G B A D | G G A B | G2 ^F D',
      'G G A B | c B A G | ^F D E ^F | G2 G2',
      'E3/2 ^F/ E D | E ^F G E | D3/2 E/ D C | B,2 D2',
      'E3/2 ^F/ E D | E ^F G E | D G ^F A | G2 G2',
    ],
    bar: 2,
    signature: 1,
    span: { under: 1, over: 12 },
  },
  largo: {
    name: [
      'New World Symphony, Largo (Dvořák)',
      'Sinfonia do Novo Mundo, Largo (Dvořák)',
      'Sinfonía del Nuevo Mundo, Largo (Dvořák)',
    ],
    lines: [
      'E3/2 G/ G2 E3/2 D/ C2 | D3/2 E/ G3/2 E/ D4',
      'E3/2 G/ G2 E3/2 D/ C2 | D E D3/2 C/ C4',
      'A3/2 c/ c2 B G A2 | A c B G A4',
      'A3/2 c/ c2 B G A2 | A c B G A4',
      'E3/2 G/ G2 E D C2 | D3/2 E/ G3/2 E/ D4',
      'E3/2 G/ G2 c3/2 d/ e2 | d3/2 c/ d A c4',
    ],
    span: { over: 16 },
    slow: 1.5,
  },
  mananitas: {
    name: 'Las mañanitas',
    lines: [
      'C C | F3 F E F | G3 E F G | A3 F G A | _B4',
      '_B _B | A3 G F E | G2 F E F G | A2 _B2 G2 | F4',
      'A2 | G2 E E F G | A2 F2 A2 | G2 E E F G | A4',
      'F F | _B3 _B c _B | A2 F E F G | A2 _B2 G2 | F4',
    ],
    bar: 3,
    up: 1,
    signature: -1,
  },
  cucaracha: {
    name: 'La cucaracha',
    lines: [
      'C C C | F2 A C C C | F2 A4 | F F E E D D | C3',
      'C C C | E2 G C C C | E2 G4 | c d c _B A G | F6',
      'C C F F A A | c2 A4 | c d c _B A c | _B2 G4',
      'C C E E G G | _B2 G4 | c d c _B A G | A2 F4',
    ],
    bar: 3,
    up: 1.5,
    signature: -1,
    span: { over: 14 },
  },
  auld: {
    name: 'Auld Lang Syne',
    lines: [
      'C2 | F3 F F2 A2 | G3 F G2 A2 | F3 F A2 c2 | d6',
      'd2 | c3 A A2 F2 | G3 F G2 A2 | F3 D D2 C2 | F6',
      'd2 | c3 A A2 F2 | G3 F G2 d2 | c3 A A2 c2 | d6',
      'd2 | c3 A A2 F2 | G3 F G2 A2 | F3 D D2 C2 | F6',
    ],
    up: 1,
    signature: -1,
    span: { over: 14 },
  },
  lullaby: {
    name: ['Lullaby (Brahms)', 'Canção de embalar (Brahms)', 'Canción de cuna (Brahms)'],
    lines: [
      'E E | G3 E E2 | G2 z2 E G | c2 B3 A | A2 G2',
      'D E | F2 D2 D E | F2 z2 D F | B A G2 B2 | c2 z2',
      'C C | c4 A F | G4 E C | F2 G2 A2 | G4',
      'C C | c4 A F | G4 E C | F2 E2 D2 | C4',
    ],
    bar: 3,
    up: 1,
    slow: 1.3,
  },
  wish: {
    name: 'We Wish You a Merry Christmas',
    lines: [
      'C2 | F2 F G F E | D2 D2 D2 | G2 G A G F | E2 C2',
      'C2 | A2 A _B A G | F2 D2 C C | D2 G2 E2 | F4',
      'C2 | F2 F2 F2 | E4 E2 | F2 E2 D2 | C4',
      'G2 | A2 G G F F | c2 C2 C C | D2 G2 E2 | F4',
      'C2 | F2 F G F E | D2 D2 D2 | G2 G A G F | E2 C2',
      'C2 | A2 A _B A G | F2 D2 C C | D2 G2 E2 | F4',
    ],
    bar: 3,
    up: 1,
    signature: -1,
  },
  susanna: {
    name: 'Oh! Susanna',
    lines: [
      'C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D C | D3',
      'C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D D | C3 z',
      'F2 F2 | A A2 A | G G E C | D3',
      'C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D D | C3',
    ],
    bar: 2,
    up: 0.5,
  },
  malhao: {
    name: 'Malhão',
    lines: [
      'z c/ c/ c B/ A/ | G G3 z B B A/ G/ | c c3',
      'z c/ c/ c B/ A/ | G G3 z B B A/ G/ | c c3',
      'z G/ G/ G A | G B/ B/ B A G G/ F/ E D | C C3',
      'z G/ G/ G A | G B/ B/ B A G G/ F/ E D | C C3',
    ],
    up: 2,
  },
  verde: {
    name: 'Verde Gaio',
    lines: [
      'E/ E/ | A A B c | A G2 E/ E/ | A A B c | A G',
      'c3/2 B/ | A G F E | D C2 C/ D/ | E3/2 D/ E F | D C2',
      'E/ E/ | A/ A/ A/ A/ A/ A/ B/ c/ | A G2 E/ E/ | A/ A/ A/ A/ A/ A/ B/ c/ | A G',
      'c3/2 B/ | A G F E | D C2 C/ D/ | E3/2 D/ E F | D C',
      'c3/2 B/ | A G F E | D C2 C/ D/ | E3/2 D/ E F | D C2',
    ],
    bar: 2,
    up: 0.5,
  },
  pont: {
    name: "Sur le pont d'Avignon",
    lines: [
      'F F | F2 G G | G2 A _B | c F E F | G C',
      'F F | F2 G G | G2 A _B | c F G E | F2',
      'F F | F F G2 | F2 F F | F F G2 | F2',
      'F F | F2 G G | G2 A _B | c F E F | G C',
      'F F | F2 G G | G2 A _B | c F G E | F2',
    ],
    bar: 2,
    up: 1,
    signature: -1,
  },
  // Grade 3
  romance: {
    name: ['Spanish Romance', 'Romance anónimo', 'Romance anónimo'],
    lines: [
      'B2 B2 B2 | B2 A2 G2 | G2 ^F2 E2 | E2 G2 B2',
      'e2 e2 e2 | e2 d2 c2 | c2 B2 A2 | A2 B2 c2',
      'B2 c2 B2 | ^d2 c2 B2 | B2 A2 G2 | G2 ^F2 E2',
      '^F2 ^F2 ^F2 | ^F2 G2 ^F2 | E2 E2 E2 | E4 z2',
    ],
    bar: 3,
    signature: 1,
    span: { under: -4, over: 16 },
  },
  swan: {
    name: [
      'Swan Lake (Tchaikovsky)',
      'O lago dos cisnes (Tchaikovsky)',
      'El lago de los cisnes (Chaikovski)',
    ],
    lines: [
      'A4 D E F G | A3 F A3 F',
      'A3 D F D _B, F | D4 z',
      'G F E | A4 D E F G | A3 F A3 F',
      'A3 D F D _B, F | D6 z2',
    ],
    signature: -1,
    span: { under: 2, over: 9 },
  },
  birch: {
    name: ['The Birch Tree', 'A bétula', 'El abedul'],
    lines: [
      'A A A A | G2 F F | E2 D2',
      'A A c A | G G F F | E2 D2',
      'E3 F | G2 F F | E2 D2',
      'E3 F | G A F F | E2 D2',
    ],
    bar: 2,
    signature: -1,
  },
  peces: {
    name: 'Los peces en el río',
    lines: [
      'G2 G G | G2 ^F E | ^F E ^F ^D | B,2 z2',
      'A2 A A | A2 G ^F | G ^F G ^F | E2 z2',
      'G2 G G | G2 ^F E | ^F E ^F ^D | B,2 z2',
      'A2 A A | A2 G ^F | G ^F G ^F | E2 z',
      'E/ ^F/ | G G G G | G2 G G | A G A G | ^F ^F z',
      '^F/ G/ | A G A G | ^F2 ^F E | ^D E ^F G | E E z2',
      'G2 G G | G2 G G | A G A G | ^F2 z',
      '^F/ G/ | A G A G | ^F2 ^F E | ^D E ^F G | E2 z2',
    ],
    bar: 2,
    signature: 1,
    span: { under: 1, over: 9 },
  },
  korob: {
    name: 'Korobeiniki',
    lines: [
      'B,3 ^D ^F2 ^D B, | E3 G B2 A G',
      '^F3 G A2 B2 | G2 E2 E4',
      'c3 d e2 d c | B3 c B2 A G',
      '^F3 G A2 B2 | G2 E2 E4',
    ],
    signature: 1,
    span: { under: 1, over: 16 },
  },
  reis: {
    name: 'Cantar dos Reis',
    lines: [
      'C2 | A4 G2 | F2 A2 G2 | F6 | D4',
      'F2 | E4 D2 | C2 E2 D2 | C6 | A,4',
      'C2 | A4 A2 | A2 G2 A2 | _B4 A2 | G4',
      'F2 | E4 D2 | C2 D2 E2 | F6',
    ],
    bar: 3,
    up: 1,
    signature: -1,
    span: { under: 3, over: 12 },
  },
  weasel: {
    name: 'Pop Goes the Weasel',
    lines: ['C2 C D2 D | E G E C3', 'C2 C D2 D | E3 C z z', 'C2 C D2 D | E G E C3', 'A z z D2 F | E3 C z z'],
    bar: 3,
    unit: 1.5,
  },
  spider: {
    name: ['Incy Wincy Spider', 'A dona aranha', 'La araña pequeñita'],
    lines: [
      'C | F2 F F2 G | A3 A2 A | G2 F G2 A | F6',
      'A3 A2 _B | c3 c3 | _B2 A _B2 c | A6',
      'F3 F2 G | A3 A3 | G2 F G2 A | F3',
      'E2 E | F2 F F2 G | A3 A2 A | G2 F G2 A | F3- F2',
    ],
    bar: 3,
    up: 0.5,
    unit: 1.5,
    signature: -1,
  },
  mambru: {
    name: ["Malbrough s'en va-t-en guerre", "Malbrough s'en va-t-en guerre", 'Mambrú se fue a la guerra'],
    lines: [
      'C | A2 A A2 G | _B3 A _B A | G G G G F G | A3 F2',
      'C | A2 A A2 G | _B3 A2 c | A2 F G2 G | F3- F2',
      'c | c2 A d2 d | c3 c3 | c2 A d2 d | c3- c2',
    ],
    bar: 3,
    up: 0.5,
    unit: 1.5,
    signature: -1,
    span: { over: 14 },
  },
  silent: {
    name: ['Silent Night', 'Noite feliz', 'Noche de paz'],
    lines: [
      'G3/2 A/ G E3 | G3/2 A/ G E2 z | d2 d B3 | c2 c G2 z',
      'A2 A c3/2 B/ A | G3/2 A/ G E2 z | A2 A c3/2 B/ A | G3/2 A/ G E2 z',
      'd2 d f3/2 d/ B | c3 e2 z | c G E G3/2 F/ D | C6',
    ],
    bar: 3,
    unit: 1.5,
    span: { over: 17 },
    slow: 1.5,
  },
  tarantella: {
    name: ['Neapolitan Tarantella', 'Tarantela napolitana', 'Tarantela napolitana'],
    lines: [
      'd2 d | A2 A d2 d | A2 A A2 A | _B2 _B _B c _B | _B2 A',
      'A _B A | A2 G G A G | G2 F F G F | F2 E F2 E | D3',
      'd2 d | A2 A d2 d | A2 A A2 A | _B2 _B _B c _B | _B2 A',
      'A _B A | A2 G G A G | G2 F F G F | F2 E F2 E | D3',
    ],
    bar: 3,
    up: 1.5,
    unit: 1.5,
    signature: -1,
    span: { over: 14 },
  },
  rider: {
    name: ['The Wild Horseman (Schumann)', 'O cavaleiro selvagem (Schumann)', 'El jinete salvaje (Schumann)'],
    lines: [
      'E | A E A c A c | e c f e c',
      'A | B ^G c B ^G E | A E c B z',
      'E | A E A c A c | e c f e c',
      'A | B ^G c B ^G E | A E ^G A z',
    ],
    bar: 3,
    up: 0.5,
    unit: 1.5,
    span: { under: -4, over: 17 },
  },
  // Grade 4
  ocells: {
    name: 'El cant dels ocells',
    lines: [
      'B, | E ^F G A B2 z e | ^d B c d B2 z c | d c e e ^d3/2 c/ B2',
      'B4 ^G A B c | A2 z A d c B A | B2 z A/ G/ ^F G A G | B4 E2 z2',
      'B4 ^G A B/ c/ d/ c/ | c/ A3/2 z A d c B A | B2 z A/ G/ ^F G A G | B4 E2 z',
    ],
    up: 0.5,
    signature: 1,
    span: { under: 1, over: 16 },
    slow: 1.2,
  },
  mountain: {
    name: [
      'In the Hall of the Mountain King (Grieg)',
      'Na gruta do rei da montanha (Grieg)',
      'En la gruta del rey de la montaña (Grieg)',
    ],
    lines: [
      'A, B, C D E C E2 | ^D B, ^D2 D _B, D2',
      'A, B, C D E C E A | G E C E G4',
      'E ^F ^G A B ^G B2 | c ^G c2 B ^G B2',
      'E ^F ^G A B ^G B2 | c ^G c2 B4',
      'A, B, C D E C E2 | ^D B, ^D2 D _B, D2',
      'A, B, C D E C E A | G E C E G4',
    ],
    span: { under: 3, over: 12 },
  },
  danny: {
    name: 'Danny Boy',
    lines: [
      'B, C D | E3 D E A G E | D C A,3 C E F | G3 A G E C E | D4- D',
      'B, C D | E3 D E A G E | D C A,3 B, C D | E3 F E D C B, | C4- C',
      'G A B | c3 B B A G E | G E C3 G A B | c3 B B A G E | D4- D',
      'G G G | e3 d d c A c | G E C3 B, C D | E A G E D C A, B, | C8',
    ],
    up: 1.5,
    span: { under: 3, over: 16 },
    slow: 1.2,
  },
  prelude: {
    name: ['Prelude in C (Bach)', 'Prelúdio em Dó (Bach)', 'Preludio en do (Bach)'],
    lines: [
      'C/ E/ G/ c/ e/ G/ c/ e/ C/ E/ G/ c/ e/ G/ c/ e/',
      'C/ D/ A/ d/ f/ A/ d/ f/ C/ D/ A/ d/ f/ A/ d/ f/',
      'B,/ D/ G/ d/ f/ G/ d/ f/ B,/ D/ G/ d/ f/ G/ d/ f/',
      'C/ E/ G/ c/ e/ G/ c/ e/ C/ E/ G/ c/ e/ G/ c/ e/',
    ],
    span: { under: 1, over: 17 },
    slow: 1.5,
  },
  kalinka: {
    name: 'Kalinka',
    lines: [
      'A4 | G4 E2 F2 | G4 E2 F2 | G4 F2 E2 | D4',
      'A2 A2 | G2 G2 E2 F2 | G4 E2 F2 | G4 F2 E2 | D4 z4',
      'A4 c4 | _B4 A2 G2 | F8 | C8',
      'A4 c4 | _B4 A2 G2 | F8 | C8',
      'D4 D2 E2 | G2 F2 E2 D2 | c4 _B4 | A4',
      'A4 | G4 E2 F2 | G4 E2 F2 | G4 F2 E2 | D4',
      'A2 A2 | G2 G2 E2 F2 | G4 E2 F2 | G4 F2 E2 | D4',
    ],
    up: 2,
    unit: 2,
    signature: -1,
  },
  moonlight: {
    name: ['Moonlight Sonata (Beethoven)', 'Sonata ao Luar (Beethoven)', 'Claro de luna (Beethoven)'],
    lines: [
      '(3B,EG (3B,EG (3B,EG (3B,EG',
      '(3B,EG (3B,EG (3B,EG (3B,EG',
      '(3CEG (3CEG (3CFA (3CFA',
      '(3B,^DA (3B,EG (3B,E^F (3A,^D^F',
    ],
    unit: 2,
    signature: 1,
    span: { under: 3, over: 9 },
    slow: 1.9,
  },
  // Grade 5
  gymno: {
    name: ['Gymnopédie No. 1 (Satie)', 'Gymnopédie n.º 1 (Satie)', 'Gymnopédie n.º 1 (Satie)'],
    lines: [
      'z2 e2 g2 | f2 e2 B2 | A2 B2 c2 | G6',
      'E6- | E6- | E6- | E6',
      'z2 e2 g2 | f2 e2 B2 | A2 B2 c2 | G6',
      'B6 | e6 | D6- | D6- | D6',
    ],
    bar: 3,
    span: { under: -2, over: 19 },
    slow: 1.3,
  },
  joe: {
    name: 'Old Joe Clark',
    lines: [
      'A B c B | A G ^F A/ A/ | A B c B | A2 A2',
      'A B c B | A G ^F2 | D D/ D/ E/ D/ ^C | D2 D2',
      'D2 D2 | A G ^F2 | D2 D2 | E2 E2',
      'D2 D2 | A G ^F2 | D ^F E C | D2 D2',
    ],
    bar: 2,
    signature: 1,
  },
  sakura: {
    name: 'Sakura',
    lines: [
      'A2 A2 B4 | A2 A2 B4',
      'A2 B2 c2 B2 | A2 B A F4 | E2 C2 E2 F2 | E2 E C B,4',
      'A2 B2 c2 B2 | A2 B A F4 | E2 C2 E2 F2 | E2 E C B,4',
      'A2 A2 B4 | A2 A2 B4 | E2 F2 B A F2 | E6 z2',
    ],
    span: { under: 1, over: 12 },
  },
  vito: {
    name: 'El Vito',
    lines: [
      'z e e | e2 e | e2 d | d2 c- | c B c | e B2 | c A2 | ^G2 E',
      'z e e | e2 e | e2 d | d2 c- | c B c | e B2 | c A2 | ^G2 E',
      'z E ^G | B2 ^G | z A B | A2 ^G | z A B | c A2 | B G2 | F2 E',
      'z E ^G | B2 ^G | z A B | A2 ^G | z A B | c A2 | B G2 | F2 E',
    ],
    bar: 1.5,
    unit: 0.5,
    span: { under: -4, over: 16 },
  },
};
