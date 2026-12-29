/**
 * Pieces for two hands (release 40, December 2026): on the piano each hand has
 * its own staff, on the guitar the thumb plays the bass under the fingers.
 * Pure; duets.test.ts checks them.
 *
 * The first of each instrument are songs of the course with a bass of our own
 * under them, a note or two to a bar, or a waltz. The others are real pieces, copied
 * from printed scores by a program, never typed by ear, each voice as ABC
 * (lesson/duet.ts); ornaments and small notes are left out. All long out of
 * copyright:
 * - Mutopia's, in the public domain: Petzold's two minuets (BWV Anh. 114 and 115, about 1725; the first half
 *   of each) and the Musette (BWV Anh. 126), Mozart's Minuet K. 2 (1762; its first sixteen bars) and the theme
 *   of K. 331 (all of it, but for one very short note in its last run), Beethoven's "Für Elise" (its first
 *   eight bars), Clementi's Sonatina op. 36 no. 1 (1797; its first fifteen bars), Burgmüller's op. 100 (1851):
 *   nos. 1 and 5 (eight bars each) and the "Arabesque" (its first part), Tchaikovsky's "Old French Song", op.
 *   39 no. 16 (1878; its first part), Bach's Prelude BWV 846 (its first eleven bars), Chopin's Prelude op. 28
 *   no. 4 (1839; its first half), Satie's Gymnopédie no. 1 (1888; its first sixteen), Carcassi's preludes from
 *   his method, op. 59, and his studies op. 60 nos. 1 and 3, and Sor's op. 35 no. 14 (eight bars of each, the
 *   last without what leads on).
 * - Mutopia's, typeset by Louie van Bommel, CC BY 3.0 and 4.0, from "Guitar-Skole af A. Eggers" (Royal Library,
 *   Copenhagen): Carulli's waltzes op. 241 nos. 1 and 4 and "Tempo di Valse", Sor's op. 35 no. 1, op. 44 no. 2 and
 *   "Ländler" (the first part of each).
 * - Mutopia's, typeset by Stephen Rhen, CC BY 3.0: Giuliani's op. 50 no. 13.
 * The chords of the Gymnopédie stand with the hand that plays them. On the
 * guitar a note printed for both voices is the thumb's alone here. The Minuet
 * there is our own arrangement: the printed bass without its first chord, and
 * its lowest notes an octave higher.
 */
import {
  lengthOf,
  linesOf,
  played,
  typed,
  voice,
  type Duet,
  type Event,
  type Measured,
  type Typed,
  type Way,
} from '../lesson/duet';
import { starts } from '../lesson/pulse';
import { EARNED, type DuetId, type Said } from './course';
import { atRest, withFingers } from './fingers';
import { SONGS } from './tunes';

export interface Piece {
  id: DuetId;
  name: string | Said;
  for: Way;
  /** How many times slower than the course's own pace it goes. */
  slow?: number;
  /** As it is written, a line at a time. */
  lines: readonly Duet[];
}

/** A song of the course, from the lesson's C on the piano and an octave above it on the guitar, as a hand plays it. */
function tuneOf(id: string, by: number): Event[][] {
  return SONGS.find((s) => s.id === id)!.lines.map((line) => played(line, by));
}
/** The songs' own bass, a voice to a line. */
const BASSES: readonly {
  song: string;
  slow: number;
  bar?: number;
  up?: number;
  /** So many half steps from where the song is read alone, for one in another key: it goes to C, where its chords are easiest. */
  by?: number;
  piano: readonly string[];
  guitar?: readonly string[];
}[] = [
  {
    song: 'mary',
    slow: 1.5,
    piano: ['C,8 | G,4 C,4', 'C,8 | G,4 C,4'],
    guitar: ['C8 | G,4 C4', 'C8 | G,4 C4'],
  },
  {
    song: 'joy',
    slow: 1.2,
    piano: ['C,8 | G,8 | C,8 | G,8', 'C,8 | G,8 | C,8 | G,4 C,4'],
    guitar: ['C8 | G,8 | C8 | G,8', 'C8 | G,8 | C8 | G,4 C4'],
  },
  {
    song: 'star',
    slow: 1.2,
    piano: [
      'C,4 E,4 | F,4 E,4 | D,4 C,4 | G,4 C,4',
      'E,4 D,4 | C,4 G,4 | E,4 D,4 | C,4 G,4',
      'C,4 E,4 | F,4 E,4 | D,4 C,4 | G,4 C,4',
    ],
    guitar: [
      'C4 E4 | F4 E4 | D4 C4 | G,4 C4',
      'E4 D4 | C4 G,4 | E4 D4 | C4 G,4',
      'C4 E4 | F4 E4 | D4 C4 | G,4 C4',
    ],
  },
  {
    song: 'saints',
    slow: 1.1,
    piano: [
      'C,8 | C,8 | C,8 | C,8',
      'C,8 | C,8 | C,8 | G,8',
      'C,8 | C,8 | C,8 | F,8',
      'F,8 | C,8 | C,4 G,4 | C,8',
    ],
    guitar: ['C8 | C8 | C8 | C8', 'C8 | C8 | C8 | G,8', 'C8 | C8 | C8 | F8', 'F8 | C8 | C4 G,4 | C8'],
  },
  // The tune of grade 1's "A little dance" with its waltz, for the hand that only heard it then.
  {
    song: 'cuckoo',
    slow: 1.2,
    bar: 3,
    piano: [
      'C,2 [E,G,]2 [E,G,]2 | C,2 [E,G,]2 [E,G,]2 | B,,2 [F,G,]2 [F,G,]2 | C,2 [E,G,]2 z2',
      'B,,2 [F,G,]2 [F,G,]2 | B,,2 [F,G,]2 [F,G,]2 | C,2 [E,G,]2 [E,G,]2 | C,2 [E,G,]2 [E,G,]2',
      'C,2 [E,G,]2 [E,G,]2 | C,2 [E,G,]2 [E,G,]2 | B,,2 [F,G,]2 [F,G,]2 | C,2 [E,G,]2 z2',
    ],
  },
  // The left hands of "The dominant seventh" and "The fifth of the fifth" (lesson/accompany.ts), under their tunes.
  {
    song: 'birthday',
    slow: 1.3,
    bar: 3,
    up: 1,
    by: 7,
    piano: [
      'z2 | C,2 E,2 G,2 | B,,2 F,2',
      'G,2 | B,,2 F,2 G,2 | C,2 E,2',
      'G,2 | C,2 E,2 G,2 | C,2 F,2',
      'A,2 | C,2 G,2 B,,2 | C,4',
    ],
    guitar: ['z2 | C6 | G,4', 'z2 | G,6 | C4', 'z2 | C6 | F4', 'z2 | C4 G,2 | C4'],
  },
  {
    song: 'jingle',
    slow: 1,
    piano: [
      'C,4 E,4 | G,4 E,4 | C,4 E,4 | G,4 E,4',
      'F,4 C,4 | G,4 E,4 | D,4 ^F,4 | G,4 F,4',
      'E,4 C,4 | G,4 E,4 | C,4 E,4 | G,4 E,4',
      'F,4 C,4 | G,4 E,4 | B,,4 G,4 | C,4 z4',
    ],
    guitar: [
      'C4 G,4 | C4 G,4 | C4 G,4 | C4 G,4',
      'F4 C4 | C4 G,4 | D4 ^F4 | G,4 F4',
      'C4 G,4 | C4 G,4 | C4 G,4 | C4 G,4',
      'F4 C4 | C4 G,4 | G,4 B,4 | C4 z4',
    ],
  },
];
const PRINTED: readonly (Omit<Piece, 'lines'> & Measured & { lines: readonly Typed[] })[] = [
  {
    id: 'hands-minuet',
    name: ['Minuet in G (Petzold)', 'Minueto em Sol (Petzold)', 'Minueto en sol (Petzold)'],
    for: 'piano',
    bar: 3,
    signature: 1,
    slow: 1.1,
    lines: [
      {
        right: 'd2 G A B c | d2 G2 G2 | e2 c d e ^f | g2 G2 G2',
        left: '[G,B,D]4 A,2 | B,6 | C6 | B,6',
      },
      {
        right: 'c2 d c B A | B2 c B A G | ^F2 G A B G | A6',
        left: 'A,6 | G,6 | D2 B,2 G,2 | D2 D, C B, A,',
      },
      {
        right: 'd2 G A B c | d2 G2 G2 | e2 c d e ^f | g2 G2 G2',
        left: 'B,4 A,2 | G,2 B,2 G,2 | C6 | B,2 C B, A, G,',
      },
      {
        right: 'c2 d c B A | B2 c B A G | A2 B A G ^F | G6',
        left: 'A,4 ^F,2 | G,4 B,2 | C2 D2 D,2 | G,4 G,,2',
      },
    ],
  },
  {
    id: 'hands-minor',
    name: ['Minuet in G minor (Petzold)', 'Minueto em Sol menor (Petzold)', 'Minueto en sol menor (Petzold)'],
    for: 'piano',
    bar: 3,
    signature: -2,
    slow: 1.1,
    lines: [
      {
        right: '_b2 a2 g2 | a2 d2 d2 | g2 G A _B c | d6',
        left: 'G,6 | F,6 | _E,6 | D,2 D C _B, A,',
      },
      {
        right: '_e2 f _e d c | d2 _e d c _B | c2 d c _B c | A6',
        left: '[G,_B,]4 A,2 | _B,4 G,2 | A,2 ^F,2 G,2 | D,2 D C _B, A,',
      },
      {
        right: '_b2 a2 g2 | a2 d2 d2 | g2 G A _B c | d6',
        left: 'G,6 | F,6 | _E,6 | D,2 D C B, A,',
      },
      {
        right: 'f2 g f _e d | _e2 f _e d c | d2 g2 c2 | [DF_B]6',
        left: '[B,D]4 G,2 | C2 A,2 F,2 | _B,2 _E,2 [F,A,]2 | _B,2 _B,,4',
      },
    ],
  },
  {
    id: 'hands-mozart',
    name: ['Minuet in F (Mozart)', 'Minueto em Fá (Mozart)', 'Minueto en fa (Mozart)'],
    for: 'piano',
    bar: 3,
    signature: -1,
    slow: 1.1,
    lines: [
      {
        right: 'f a c2 c2 | d f _B2 _B2 | A c F2 E2 | E4 F2',
        left: 'F,4 A,2 | _B,4 _B,2 | C4 C,2 | F,2 C,2 F,,2',
      },
      {
        right: 'C E G2 G2 | C F A2 A2 | (3C E G _B2 A2 | A4 G2',
        left: 'C,6 | C,6 | C,2 E,2 F,2 | C2 G,2 C,2',
      },
      {
        right: 'c _e A2 A2 | _B d G2 G2 | A c ^F2 ^F2 | ^F4 G2',
        left: '^F,6 | G,6 | C2 D2 D,2 | G,2 D,2 G,,2',
      },
      {
        right: '_B d G2 G2 | A c F2 F2 | G _B E2 E2 | E4 F2',
        left: 'E,6 | F,6 | _B,2 C2 C,2 | F,2 C,2 F,,2',
      },
    ],
  },
  {
    id: 'hands-french',
    name: [
      'Old French Song (Tchaikovsky)',
      'Velha Canção Francesa (Tchaikovsky)',
      'Vieja canción francesa (Chaikovski)',
    ],
    for: 'piano',
    bar: 2,
    up: 0.5,
    signature: -2,
    slow: 1.3,
    lines: [
      {
        right: 'D G A _B c d3 d c d _e c d3 d',
        left: 'x _B, C D C _B,4 _E2 C2 _B,2 G,2',
        left2: 'x G,4- G,2 G,2- G,4- G,2 G,2-',
      },
      {
        right: 'c d _e c | d _e/ d/ c _B | A3- A/ G/ | G3 D',
        left: '_E2 C2 | _B,2 x2 | C4 | [G,_B,]2 G,,2',
        left2: 'G,4- | G,2 G,2 | ^F,2 D,2 | x4',
      },
      {
        right: 'G A _B c | d3 d | c d _e c | d3 d',
        left: '_B, C D C | _B,4 | _E2 C2 | _B,2 x2',
        left2: 'G,4- | G,2 G,2- | G,4- | G,2 G,2-',
      },
      {
        right: 'c d _e c | d _e/ d/ c _B | A3- A/ G/ | G4',
        left: '_E2 C2 | _B,2 x2 | C4 | [G,_B,]4',
        left2: 'G,4- | G,2 G,2 | ^F,2 D,2 | x4',
      },
    ],
  },
  {
    id: 'hands-elise',
    name: ['Für Elise (Beethoven)', 'Para Elisa (Beethoven)', 'Para Elisa (Beethoven)'],
    for: 'piano',
    bar: 1.5,
    unit: 0.5,
    up: 0.5,
    slow: 1.2,
    lines: [
      {
        right: 'e/ ^d/ | e/ ^d/ e/ B/ d/ c/ | A z/ C/ E/ A/ | B z/ E/ ^G/ B/ | c z/ E/ e/ ^d/',
        left: 'z | x3 | A,,/ E,/ A,/ z/ z | E,,/ E,/ ^G,/ z/ z | A,,/ E,/ A,/ z/ z',
      },
      {
        right: 'e/ ^d/ e/ B/ d/ c/ | A z/ C/ E/ A/ | B z/ E/ c/ B/ | A2',
        left: 'x3 | A,,/ E,/ A,/ z/ z | E,,/ E,/ ^G,/ z/ z | A,,/ E,/ A,/ z/',
      },
      {
        right: 'e/ ^d/ | e/ ^d/ e/ B/ d/ c/ | A z/ C/ E/ A/ | B z/ E/ ^G/ B/ | c z/ E/ e/ ^d/',
        left: 'z | x3 | A,,/ E,/ A,/ z/ z | E,,/ E,/ ^G,/ z/ z | A,,/ E,/ A,/ z/ z',
      },
      {
        right: 'e/ ^d/ e/ B/ d/ c/ | A z/ C/ E/ A/ | B z/ E/ c/ B/ | A2',
        left: 'x3 | A,,/ E,/ A,/ z/ z | E,,/ E,/ ^G,/ z/ z | A,,/ E,/ A,/ z/',
      },
    ],
  },
  {
    id: 'hands-musette',
    name: ['Musette in D', 'Musette em Ré', 'Musette en re'],
    for: 'piano',
    bar: 2,
    signature: 2,
    slow: 1.3,
    lines: [
      {
        right: 'a2 g/ ^f/ e/ d/ | a2 g/ ^f/ e/ d/ | ^F/ G/ A G ^F | E A ^F D',
        left: 'D,, D, D,, D, | D,, D, D,, D, | ^F,/ G,/ A, G, ^F, | E, A, ^F, D,',
      },
      {
        right: 'a2 g/ ^f/ e/ d/ | a2 g/ ^f/ e/ d/ | ^F/ G/ A G ^F | E A D2',
        left: 'D,, D, D,, D, | D,, D, D,, D, | ^F,/ G,/ A, G, ^F, | E, A, D,2',
      },
      {
        right: '^c/ d/ e ^c/ d/ e | a e e2 | a e a e | d/ ^c/ B/ A/ B E',
        left: 'A,, A, A,, A, | A,, A, A,, A, | A,, A, A,, A, | A,, A, E,, E,',
      },
      {
        right: 'e ^d E d- | d ^c a ^g | e ^d E d- | d ^c a ^g',
        left: 'E,, E, E,, E, | E,, E, E,, E, | E,, E, E,, E, | E,, E, E,, E,',
      },
      {
        right: 'e/ ^d/ ^c/ ^d/ e/ ^d/ ^c/ ^d/ | e ^G A d | ^c/ d/ e A D | ^C/ D/ E A,2',
        left: 'E,, E, E,, E, | E,, D, ^C, D, | E,2 A,, D, | ^C,/ D,/ E, A,,2',
      },
      {
        right: 'a2 g/ ^f/ e/ d/ | a2 g/ ^f/ e/ d/ | ^F/ G/ A G ^F | E A ^F D',
        left: 'D,, D, D,, D, | D,, D, D,, D, | ^F,/ G,/ A, G, ^F, | E, A, ^F, D,',
      },
      {
        right: 'a2 g/ ^f/ e/ d/ | a2 g/ ^f/ e/ d/ | ^F/ G/ A G ^F | E A D2',
        left: 'D,, D, D,, D, | D,, D, D,, D, | ^F,/ G,/ A, G, ^F, | E, A, D,2',
      },
    ],
  },
  {
    id: 'hands-arabesque',
    name: ['Arabesque (Burgmüller)', 'Arabesca (Burgmüller)', 'Arabesca (Burgmüller)'],
    for: 'piano',
    bar: 2,
    slow: 1.4,
    lines: [
      {
        right: 'z4 | z4 | A/ B/ c/ B/ A z | A/ B/ c/ d/ e z',
        left: '[A,CE]2 [A,CE]2 | [A,CE]2 [A,CE]2 | [A,CE]2 [A,CE]2 | [A,CE]2 [A,CE]2',
      },
      {
        right: "d/ e/ f/ g/ a z | a/ b/ c'/ d'/ e' z | z e e f | d z d2-",
        left: '[A,DF]2 [A,DF]2 | [A,CE]2 [A,CE]2 | [G,CE]2 [G,CE]2 | [G,B,F]2 [G,B,F]2',
      },
      {
        right: "d g d e | c2 c' z",
        left: '[G,B,F]2 [G,B,F]2 | [CE]3 z',
      },
    ],
  },
  {
    id: 'hands-sonatina',
    name: ['Sonatina in C (Clementi)', 'Sonatina em Dó (Clementi)', 'Sonatina en do (Clementi)'],
    for: 'piano',
    lines: [
      {
        right: 'c2 e c G2 G2 | c2 e c G2 g2 | f e d c B c B c | d c B A G2 z2',
        left: 'C,2 z2 z4 | C,2 z2 z4 | C,2 z2 C,2 z2 | G,,2 z2 G, F, E, D,',
      },
      {
        right: 'c2 e c G2 G2 | e2 g e c2 e c | d B c A B G A ^F | G A B c d e ^f g',
        left: 'C,2 z2 z4 | C2 z2 z2 ^F,2 | G,2 C,2 D,2 D,,2 | G,,2 z2 z4',
      },
      {
        right: "A2 a2 a2 a2 | B c d e ^f g a b | c2 c'2 c'2 c'2 | d g b d' c' b a g",
        left: '^F, D A, D ^F, D A, D | G,2 z2 z4 | A, D C D A, D C D | B,2 z2 z4',
      },
      {
        right: '^f e g ^f a g ^f e | e d c B d c B A | G4 z4',
        left: 'C2 z2 C,2 z2 | D,2 z2 D,,2 z2 | G,, B,, D, G, G,,2 z2',
      },
    ],
  },
  {
    id: 'hands-sonata',
    name: ['Sonata in A, theme (Mozart)', 'Sonata em Lá, tema (Mozart)', 'Sonata en la, tema (Mozart)'],
    for: 'piano',
    bar: 3,
    unit: 1.5,
    signature: 3,
    slow: 1.4,
    lines: [
      {
        right: '^c3/2 d/ ^c e2 e | B3/2 ^c/ B d2 d | A2 A B2 B | ^c2 e/ d/ ^c2 B',
        right2: 'x6 | x6 | x6 | x2 B A2 ^G',
        left: 'E2 E E2 E | E2 E E2 E | [^F,E]2 [^F,E] [^G,E]2 [^G,E] | [A,E]2 D, E,3',
        left2: 'A,3/2 B,/ A, ^C2 ^C | ^G,3/2 A,/ ^G, B,2 B, | x6 | x6',
      },
      {
        right: '^c3/2 d/ ^c e2 e | B3/2 ^c/ B d2 d | A2 B ^c2 [^FBd] | [EA^c]2 [DE^GB] [^CEA]2 z',
        left: 'E2 E E2 E | E2 E E2 E | [^F,E]2 [^G,E] [A,E]2 D, | E,2 E,, A,,2 z',
        left2: 'A,3/2 B,/ A, ^C2 ^C | ^G,3/2 A,/ ^G, B,2 B, | x6 | x6',
      },
      {
        right: 'e3/2 ^f/ e ^f2 ^f | a3/2 ^g/ ^f ^f e e | e ^c A e d B | e ^c A [A^c]2 [^GB]',
        left: 'A, ^C E A, D ^F | A, D ^F A, ^C E | [A,^C]2 z [^G,D]2 z | [A,^C]2 [^F,^D] [E,E]3',
      },
      {
        right: '^c3/2 d/ ^c e2 e | B3/2 ^c/ B d2 d | A2 B ^c2 [^FBd] | [EA^c]2 [E^GB] [^GB]2 [A^c]',
        right2: 'x6 | x6 | x6 | x3 E3',
        left: 'E2 E E2 E | E2 E E2 E | [^F,E]2 [^G,E] [A,E]2 D, | E,2 E,, A,,3',
        left2: 'A,3/2 B,/ A, ^C2 ^C | ^G,3/2 A,/ ^G, B,2 B, | x6 | x6',
      },
      {
        right: '[EA^c]2 [E^Gd] [EAe]2 ^f/ a/ | A2 ^c/ B/ A2 z',
        right2: 'x6 | x2 ^G A2 x',
        left: '[A,,A,]2 [B,,B,] [^C,^C]2 [D,D] | [E,^C]2 [E,D] [A,^C]2 z',
      },
    ],
  },
  {
    id: 'hands-prelude',
    name: ['Prelude in C (Bach)', 'Prelúdio em Dó (Bach)', 'Preludio en do (Bach)'],
    for: 'piano',
    slow: 1.6,
    lines: [
      {
        right:
          'z G/ c/ e/ G/ c/ e/ z G/ c/ e/ G/ c/ e/ | z A/ d/ f/ A/ d/ f/ z A/ d/ f/ A/ d/ f/ | z G/ d/ f/ G/ d/ f/ z G/ d/ f/ G/ d/ f/',
        left: 'z/ E3/2- E2 z/ E3/2- E2 | z/ D3/2- D2 z/ D3/2- D2 | z/ D3/2- D2 z/ D3/2- D2',
        left2: 'C4 C4 | C4 C4 | B,4 B,4',
      },
      {
        right:
          'z G/ c/ e/ G/ c/ e/ z G/ c/ e/ G/ c/ e/ | z A/ e/ a/ A/ e/ a/ z A/ e/ a/ A/ e/ a/ | z ^F/ A/ d/ ^F/ A/ d/ z ^F/ A/ d/ ^F/ A/ d/',
        left: 'z/ E3/2- E2 z/ E3/2- E2 | z/ E3/2- E2 z/ E3/2- E2 | z/ D3/2- D2 z/ D3/2- D2',
        left2: 'C4 C4 | C4 C4 | C4 C4',
      },
      {
        right:
          'z G/ d/ g/ G/ d/ g/ z G/ d/ g/ G/ d/ g/ | z E/ G/ c/ E/ G/ c/ z E/ G/ c/ E/ G/ c/ | z E/ G/ c/ E/ G/ c/ z E/ G/ c/ E/ G/ c/',
        left: 'z/ D3/2- D2 z/ D3/2- D2 | z/ C3/2- C2 z/ C3/2- C2 | z/ C3/2- C2 z/ C3/2- C2',
        left2: 'B,4 B,4 | B,4 B,4 | A,4 A,4',
      },
      {
        right: 'z D/ ^F/ c/ D/ ^F/ c/ z D/ ^F/ c/ D/ ^F/ c/ | z D/ G/ B/ D/ G/ B/ z D/ G/ B/ D/ G/ B/',
        left: 'z/ A,3/2- A,2 z/ A,3/2- A,2 | z/ B,3/2- B,2 z/ B,3/2- B,2',
        left2: 'D,4 D,4 | G,4 G,4',
      },
    ],
  },
  {
    id: 'hands-chopin',
    name: ['Prelude in E minor (Chopin)', 'Prelúdio em Mi menor (Chopin)', 'Preludio en mi menor (Chopin)'],
    for: 'piano',
    signature: 1,
    slow: 1.3,
    lines: [
      {
        right: 'B6 c2 | B6 c2 | B6 c2 | B6 _B2',
        left: '[G,B,E] [G,B,E] [G,B,E] [G,B,E] [G,B,E] [G,B,E] [G,B,E] [G,B,E] | [^F,A,E] [^F,A,E] [^F,A,E] [^F,A,E] [^F,A,^D] [^F,A,^D] [^F,A,^D] [^F,A,^D] | [F,A,^D] [F,A,^D] [F,A,^D] [F,A,^D] [F,A,D] [F,A,D] [F,^G,D] [F,^G,D] | [E,^G,D] [E,^G,D] [E,^G,D] [E,^G,D] [E,G,D] [E,G,D] [E,G,^C] [E,G,^C]',
      },
      {
        right: 'A6 B2 | A6 B2 | A6 B3/2 A/ | A6 ^G2-',
        left: '[E,G,C] [E,G,C] [E,G,C] [E,G,C] [E,^F,C] [E,^F,C] [E,^F,C] [E,^F,C] | [E,^F,C] [E,^F,C] [E,^F,C] [E,^F,C] [^D,^F,C] [^D,^F,C] [^D,^F,C] [^D,^F,C] | [D,^F,C] [D,^F,C] [D,^F,C] [D,^F,C] [D,^F,C] [D,^F,C] [D,^F,C] [D,^F,C] | [D,F,C] [D,F,C] [D,F,C] [D,F,C] [D,F,B,] [D,F,B,] [D,F,B,] [D,F,B,]',
      },
      {
        right: '^G2 A B d c E A | ^F6 A2 | ^F6 A2 | G ^F C B, ^D ^F (3d c B',
        left: '[C,E,B,] [C,E,B,] [C,E,A,] [C,E,A,] [C,E,A,] [C,E,A,] [C,E,A,] [C,E,A,] | [B,,E,A,] [B,,E,A,] [B,,^D,A,] [B,,^D,A,] [C,E,A,] [C,E,A,] [C,E,A,] [C,E,A,] | [B,,^D,A,] [B,,^D,A,] [B,,^D,A,] [B,,^D,A,] [C,E,A,] [C,E,A,] [C,E,A,] [C,E,A,] | [B,,^D,A,]2 z2 z4',
      },
    ],
  },
  {
    id: 'hands-candeur',
    name: ['Frankness (Burgmüller)', 'A Candura (Burgmüller)', 'El candor (Burgmüller)'],
    for: 'piano',
    slow: 1.2,
    lines: [
      {
        right: "g e d c g e d c | c' a g f c' a g f | g e d c B c e f | g e d c B c d e",
        left: '[C,E,G,]8 | [C,F,A,]8 | [C,E,G,]8- | [C,E,G,]8',
      },
      {
        right: 'g f e d g f e d | f e d c f e d c | B A c B d c B A | G B c d g2 z2',
        left: '[B,,F,G,]8 | [C,E,G,]8 | [D,^F,C]8 | [G,B,]6 z2',
      },
    ],
  },
  {
    id: 'hands-innocence',
    name: ['Innocence (Burgmüller)', 'Inocência (Burgmüller)', 'Inocencia (Burgmüller)'],
    for: 'piano',
    bar: 3,
    signature: -1,
    slow: 1.5,
    lines: [
      {
        right:
          "a/ g/ f/ e/ f/ e/ d/ c/ d/ c/ _B/ A/ | c _B _B2 z2 | g/ f/ e/ d/ c/ d/ e/ f/ g/ a/ _b/ c'/ | _b a a2 z2",
        left: '[F,A,C]6 | [F,G,D]2 [F,G,D]2 [F,G,D]2 | [E,_B,C]6 | [F,A,C]2 [F,A,C]2 [F,A,^C]2',
      },
      {
        right: 'a/ g/ f/ e/ f/ e/ d/ ^c/ d2 | g/ f/ e/ d/ e/ d/ c/ B/ c/ B/ A/ G/ | _A G A G e d | c2 z2 z2',
        left: '[F,A,D]4 [F,A,D]2 | [G,CE]4 [G,CE]2 | [G,B,F]2 [G,B,F]2 [G,B,F]2 | [CE] C B, C _B, G,',
      },
    ],
  },
  {
    id: 'hands-gymno',
    name: ['Gymnopédie No. 1 (Satie)', 'Gymnopédie n.º 1 (Satie)', 'Gymnopédie n.º 1 (Satie)'],
    for: 'piano',
    bar: 3,
    signature: 2,
    slow: 1.2,
    lines: [
      {
        right: 'z6 | z6 | z6 | z6',
        left: 'z2 [B,D^F]4 | z2 [A,^C^F]4 | z2 [B,D^F]4 | z2 [A,^C^F]4',
        left2: 'G,,6 | D,,6 | G,,6 | D,,6',
      },
      {
        right: 'x2 ^f2 a2 | g2 ^f2 ^c2 | B2 ^c2 d2 | A6',
        left: 'z2 [B,D^F]4 | z2 [A,^C^F]4 | z2 [B,D^F]4 | z2 [A,^C^F]4',
        left2: 'G,,6 | D,,6 | G,,6 | D,,6',
      },
      {
        right: '^F6- | ^F6- | ^F6- | ^F6',
        left: 'z2 [B,D^F]4 | z2 [A,^C^F]4 | z2 [B,D^F]4 | z2 [A,^C^F]4',
        left2: 'G,,6 | D,,6 | G,,6 | D,,6',
      },
      {
        right: 'x2 ^f2 a2 | g2 ^f2 ^c2 | B2 ^c2 d2 | A6',
        left: 'z2 [B,D^F]4 | z2 [A,^C^F]4 | z2 [B,D^F]4 | z2 [A,^C^F]4',
        left2: 'G,,6 | D,,6 | G,,6 | D,,6',
      },
    ],
  },
  {
    id: 'thumb-waltz',
    name: ['Waltz in C (Carulli)', 'Valsa em Dó (Carulli)', 'Vals en do (Carulli)'],
    for: 'guitar',
    bar: 1.5,
    unit: 0.5,
    lines: [
      {
        right: 'x [ce] [ce] | x [Bf] [Bf] | x [ce] [ce] | d B G',
        left: 'C3 | D3 | C3 | x3',
      },
      {
        right: 'x [ce] [ce] | x [Bf] [Bf] | G A B | c2 x',
        left: 'C3 | D3 | x3 | C2 z',
      },
      {
        right: 'x [GB] [GB] | x [Gc] [Gc] | x [Bf] [Bf] | x [ce] [ce]',
        left: 'F3 | E3 | D3 | C3',
      },
      {
        right: 'x [GB] [GB] | x [Gc] [Gc] | f d B | c2 x',
        left: 'F3 | E3 | D3 | C2 z',
      },
    ],
  },
  {
    id: 'thumb-allegretto',
    name: ['Allegretto in C (Sor)', 'Allegretto em Dó (Sor)', 'Allegretto en do (Sor)'],
    for: 'guitar',
    bar: 2,
    slow: 1.2,
    lines: [
      {
        right: 'x G E c | G e c2 | x G E c | G e c2',
        left: 'C4- | C4 | C4- | C4',
      },
      {
        right: 'G f d2 | G e c2 | B d c e | d B G2',
        left: 'B,4 | C4 | G4- | G4',
      },
      {
        right: 'x G E c | G e c2 | x G E c | G e c2',
        left: 'C4- | C4 | C4 | C4',
      },
      {
        right: 'G f d2 | G e c2 | x d x B | c2 z2',
        left: 'B,4 | C4 | F2 G2 | E G C2',
      },
    ],
  },
  {
    id: 'thumb-andante',
    name: ['Andante in C (Sor)', 'Andante em Dó (Sor)', 'Andante en do (Sor)'],
    for: 'guitar',
    lines: [
      {
        right: 'c2 G2 c2 e2 | g2 e2 c2 G2',
        left: 'C8- | C6 E2',
      },
      {
        right: 'A2 f2 d2 c2 | B2 d2 G4',
        left: 'F8 | G4 z2 F2',
      },
      {
        right: 'c2 G2 c2 e2 | g2 e2 c2 G2',
        left: 'E8- | E6 E2',
      },
      {
        right: 'A2 d4 B2 | c8',
        left: 'F4 G4 | C2 G2 E2 C2',
      },
    ],
  },
  {
    id: 'thumb-valse',
    name: ['Waltz in G (Carulli)', 'Valsa em Sol (Carulli)', 'Vals en sol (Carulli)'],
    for: 'guitar',
    bar: 1.5,
    unit: 0.5,
    signature: 1,
    lines: [
      {
        right: '[GB] [GB] [Ac] | x d G | x e G | x d G',
        left: 'x3 | B,3 | C3 | B,3',
      },
      {
        right: '[GB] [GB] [Ac] | x d G | x c A | G2 z',
        left: 'x3 | B,3 | D3 | G,2 x',
      },
      {
        right: 'x ^f c | x g B | x c A | x B G',
        left: 'D3 | D3 | D3 | D3',
      },
      {
        right: 'x ^f c | x g B | x c A | [G,G]2 z',
        left: 'D3 | D3 | D3 | x3',
      },
    ],
  },
  {
    id: 'thumb-prelude',
    name: ['Prelude in C (Carcassi)', 'Prelúdio em Dó (Carcassi)', 'Preludio en do (Carcassi)'],
    for: 'guitar',
    slow: 1.2,
    lines: [
      {
        right: 'x G c e x G c e | x A c e x A c e',
        left: 'C4 E4 | A,4 C4',
      },
      {
        right: 'x A d f x A d f | x G B f x G d f',
        left: 'D4 F4 | G,4 B,4',
      },
      {
        right: 'x G c e x G ^c e | x A d f x A d f',
        left: 'C4 A,4 | D4 F4',
      },
      {
        right: 'x G c e x G B f | [Gce]4 x4',
        left: 'G,4 G,4 | C4 z4',
      },
    ],
  },
  {
    id: 'thumb-tempo',
    name: ['Waltz in D (Carulli)', 'Valsa em Ré (Carulli)', 'Vals en re (Carulli)'],
    for: 'guitar',
    bar: 1.5,
    unit: 0.5,
    up: 0.5,
    signature: 2,
    slow: 1.1,
    lines: [
      {
        right: 'A | A/ d/ ^f d | d ^c A | A/ ^c/ g e | e d A',
        left: 'z | D3 | A,2 z | A,3 | D2 z',
      },
      {
        right: 'A/ d/ ^f d | A/ ^c/ g e | ^f/ d/ A/ ^f/ e/ ^c/ | d z A',
        left: 'D3 | A,3 | D A A, | D x z',
      },
      {
        right: 'A/ ^c/ e [^ce] | A/ d/ ^f [d^f] | A/ ^c/ g [^cg] | ^f e d',
        left: 'A,2 A, | A,2 A, | A,2 A, | D3',
      },
      {
        right: 'A/ ^c/ e [^ce] | A/ d/ ^f [d^f] | A/ ^c/ g [d^f] | [^ce] z A',
        left: 'A,2 A, | A,2 A, | A,2 A, | A, x z',
      },
      {
        right: 'A/ d/ ^f d | d ^c A | A/ ^c/ g e | e d A',
        left: 'D3 | A,2 z | A,3 | D2 z',
      },
      {
        right: 'A/ d/ ^f d | A/ ^c/ g e | ^f/ d/ A/ ^f/ e/ ^c/ | d z',
        left: 'D3 | A,3 | D A A, | D x',
      },
    ],
  },
  {
    id: 'thumb-minor',
    name: [
      'Prelude in A minor (Carcassi)',
      'Prelúdio em Lá menor (Carcassi)',
      'Preludio en la menor (Carcassi)',
    ],
    for: 'guitar',
    slow: 1.7,
    lines: [
      {
        right:
          'x/ A/ c/ A/ c/ A/ x/ A/ x/ A/ c/ A/ c/ A/ x/ A/ | x/ A/ B/ A/ B/ A/ x/ A/ x/ ^G/ B/ ^G/ B/ ^G/ x/ ^G/',
        left: 'A,3 A, F3 F | D3 D E3 E',
      },
      {
        right:
          'x/ A/ c/ A/ e/ A/ c/ A/ x/ G/ B/ G/ f/ G/ B/ G/ | x/ G/ c/ G/ e/ G/ c/ G/ x/ ^G/ d/ ^G/ e/ ^G/ d/ ^G/',
        left: 'A,4 G,4 | C4 B,4',
      },
      {
        right:
          'x/ A/ c/ A/ x/ A/ c/ A/ x/ A/ B/ A/ x/ ^G/ B/ ^G/ | x/ A/ c/ A/ e/ A/ c/ A/ x/ ^G/ B/ ^G/ e/ ^G/ B/ ^G/',
        left: 'A,2 F2 D2 E2 | A,4 E,4',
      },
      {
        right: 'x/ A/ c/ A/ e/ A/ c/ A/ x/ ^G/ d/ ^G/ e/ ^G/ d/ ^G/ | x/ E/ A/ E/ c/ A/ e/ c/ A2 x2',
        left: 'A,4 E,4 | A,4 A,2 z2',
      },
    ],
  },
  {
    id: 'thumb-study',
    name: ['Study in A minor (Giuliani)', 'Estudo em Lá menor (Giuliani)', 'Estudio en la menor (Giuliani)'],
    for: 'guitar',
    slow: 1.7,
    lines: [
      {
        right:
          'z/ A/ c/ A/ e/ A/ c/ A/ x/ A/ x/ A/ x/ A/ x/ A/ | z/ A/ d/ A/ f/ A/ d/ A/ x/ A/ x/ A/ x/ A/ x/ A/',
        left: 'A,2 z2 A, B, C A, | D2 z2 D E F D',
      },
      {
        right:
          'z/ ^G/ B/ ^G/ e/ ^G/ B/ ^G/ x/ ^G/ x/ ^G/ x/ ^G/ x/ ^G/ | z/ A/ c/ A/ e/ A/ c/ A/ z/ ^G/ d/ ^G/ e/ ^G/ d/ ^G/',
        left: 'E2 z2 E F E D | C4 B,4',
      },
      {
        right:
          'z/ A/ c/ A/ e/ A/ c/ A/ x/ A/ x/ A/ x/ A/ x/ A/ | z/ A/ d/ A/ f/ A/ d/ A/ x/ A/ x/ A/ x/ A/ x/ A/',
        left: 'A,2 z2 A, B, C A, | D2 z2 D E F D',
      },
      {
        right:
          'z/ A/ c/ A/ e/ A/ c/ A/ z/ A/ c/ A/ e/ A/ c/ A/ | z/ A/ B/ A/ e/ A/ B/ A/ z/ ^G/ B/ ^G/ e/ ^G/ B/ ^G/',
        left: 'E4 E,4 | E4 E,4',
      },
      {
        right:
          'z/ A/ c/ e/ z/ ^G/ d/ e/ z/ A/ c/ e/ z/ ^G/ B/ e/ | z/ A/ c/ e/ z/ ^G/ d/ e/ z/ A/ c/ e/ z/ ^G/ B/ e/ | x8',
        left: 'A,2 E,2 A,2 E,2 | A,2 E,2 A,2 E,2 | A,2 z2 z4',
      },
    ],
  },
  {
    id: 'thumb-dark',
    name: [
      'Prelude in B minor (Carcassi)',
      'Prelúdio em Si menor (Carcassi)',
      'Preludio en si menor (Carcassi)',
    ],
    for: 'guitar',
    bar: 3,
    signature: 2,
    slow: 1.6,
    lines: [
      {
        right:
          '(3x ^F B (3d B ^F (3^f d B | (3x ^F B (3d B ^F (3^f d B | (3x G B (3e B G (3g e B | (3x G B (3e B G (3g e B',
        left: 'B,4 x2 | B,4 x2 | E,4 x2 | E,4 x2',
      },
      {
        right:
          '(3x ^F ^A (3^c ^A ^F (3^f ^c ^A | (3x ^F ^A (3^c ^A ^F (3^f ^c ^A | (3x ^F B (3d B ^F (3^f d B | (3x ^F B (3d B ^F (3^f d B',
        left: '^F,4 x2 | ^F,4 x2 | B,4 x2 | B,4 x2',
      },
      {
        right:
          '(3x G B (3d B G (3g d B | (3x G B (3d B G (3g d B | (3x E G (3c G E (3g c G | (3x E G (3c G E (3g c G',
        left: 'G,4 x2 | G,4 x2 | E,4 x2 | E,4 x2',
      },
      {
        right:
          '(3x ^F B (3d B ^F (3^f d B | (3x ^F ^A (3^c ^A ^F (3^f ^c ^A | (3x ^F B (3d B d (3^f d B | (3d B ^F x4',
        left: '^F,4 x2 | ^F,4 x2 | B,6- | B,2 B,2 z2',
      },
    ],
  },
  {
    id: 'thumb-carcassi',
    name: ['Study in A (Carcassi)', 'Estudo em Lá (Carcassi)', 'Estudio en la (Carcassi)'],
    for: 'guitar',
    signature: 3,
    slow: 1.7,
    lines: [
      {
        right: '(3x A ^c (3^f A ^c (3e A ^c (3x A ^c | (3x B d (3^f B d (3e B d (3x B d',
        left: 'A,6 A,2 | ^G,6 ^G,2',
      },
      {
        right: '(3x B d (3a B d (3^g B d (3x B d | (3x ^c e (3b ^c e (3a ^c e (3x ^c e',
        left: 'E,6 E,2 | A,6 A,2',
      },
      {
        right: '(3x A ^c (3^g A ^c (3^f A ^c (3x A ^c | (3x G ^c (3^f G ^c (3e G ^c (3x G ^c',
        left: 'A,6 A,2 | ^A,6 ^A,2',
      },
      {
        right: '(3x ^F A (3e ^F A (3x ^F A (3^d ^F A | (3x ^G B (3e ^G B E2 x2',
        left: 'B,4 B,4 | E,6 x2',
      },
    ],
  },
  {
    id: 'thumb-scales',
    name: ['Study in C (Carcassi)', 'Estudo em Dó (Carcassi)', 'Estudio en do (Carcassi)'],
    for: 'guitar',
    slow: 1.4,
    lines: [
      {
        right: 'x c B A G F E D | x e d c B A G F',
        left: 'C2 x6 | C2 x6',
      },
      {
        right: 'x g f e d c B A | G ^F E D C B, A, D',
        left: 'E2 x6 | x8',
      },
      {
        right: 'x G ^F E D C B, A, | x B A G ^F E D C',
        left: 'G,2 x6 | G,2 x6',
      },
      {
        right: 'x d c B A G F E | D C B, A, G, F E D',
        left: 'B,2 x6 | x8',
      },
    ],
  },
  {
    id: 'thumb-landler',
    name: ['Ländler in E (Sor)', 'Ländler em Mi (Sor)', 'Ländler en mi (Sor)'],
    for: 'guitar',
    bar: 1.5,
    unit: 0.5,
    up: 0.5,
    signature: 4,
    slow: 1.2,
    lines: [
      {
        right: 'B | E/ B/ ^G/ e/ B | E/ B/ ^G/ e/ B | ^D/ B/ A/ ^f/ B | ^D/ B/ A/ ^f/ B',
        left: 'z | E3 | E3 | ^D3 | ^D3',
      },
      {
        right: 'E/ ^G/ B/ e/ ^g/ b/ | b ^c a | B, [A^f] [A^f] | [^Ge]2',
        left: 'E2 z | A,3 | B,3 | E2',
      },
    ],
  },
  {
    id: 'thumb-study14',
    name: ['Study in A minor (Sor)', 'Estudo em Lá menor (Sor)', 'Estudio en la menor (Sor)'],
    for: 'guitar',
    slow: 1.2,
    lines: [
      {
        right: 'A3/2 B/ c3/2 d/ e2 f2 | B2 e4 d2',
        left: 'A,4 z2 [DA]2 | [E^G]4 E,2 ^G2',
      },
      {
        right: 'c2 B2 A3/2 c/ (3c B A | ^G2 B2 z2 c3/2 B/',
        left: 'A2 G2 F2 D2 | E4 E,2 z2',
      },
      {
        right: 'A3/2 B/ c3/2 d/ e2 ^f2 | g3 f e2 c2',
        left: 'A,4 z2 [Dc]2 | [GB]4 c2 E2',
      },
      {
        right: 'A2 d2 B3/2 c/ d3/2 B/ | c4 z4',
        left: 'F4 G4 | C3/2 G/ E3/2 G/ C2 z2',
      },
    ],
  },
  {
    id: 'thumb-minuet',
    name: ['Minuet in G (Petzold)', 'Minueto em Sol (Petzold)', 'Minueto en sol (Petzold)'],
    for: 'guitar',
    bar: 3,
    signature: 1,
    slow: 1.2,
    lines: [
      {
        right: 'd2 G A B c | d2 G2 G2 | e2 c d e ^f | g2 G2 G2',
        left: 'G,4 A,2 | B,6 | C6 | B,6',
      },
      {
        right: 'c2 d c B A | B2 c B A G | ^F2 G A B G | A6',
        left: 'A,6 | G,6 | D2 B,2 G,2 | D2 D C B, A,',
      },
      {
        right: 'd2 G A B c | d2 G2 G2 | e2 c d e ^f | g2 G2 G2',
        left: 'B,4 A,2 | G,2 B,2 G,2 | C6 | B,2 C B, A, G,',
      },
      {
        right: 'c2 d c B A | B2 c B A G | A2 B A G ^F | G6',
        left: 'A,4 ^F,2 | G,4 B,2 | C2 D2 D2 | G,6',
      },
    ],
  },
];

const own = ({ song, slow, bar, up, by, ...basses }: (typeof BASSES)[number], way: Way): Piece[] => {
  if (!basses[way]) return [];
  const { name } = SONGS.find((s) => s.id === song)!;
  const lines = tuneOf(song, by ?? (way === 'piano' ? 0 : 12)).map((right, i) => ({
    right,
    left: voice(basses[way]![i]),
  }));
  const piece = {
    id: `${way === 'piano' ? 'hands' : 'thumb'}-${song}` as DuetId,
    name,
    for: way,
    slow,
    lines: way === 'piano' ? atRest(linesOf(lines, way, { bar, up })) : linesOf(lines, way, { bar, up }),
  };
  return [piece];
};
const read = ({ lines, bar, up, unit, signature, ...piece }: (typeof PRINTED)[number]): Piece => ({
  ...piece,
  lines: withFingers(piece.id, linesOf(lines.map(typed), piece.for, { bar, up, unit, signature })),
});
const ORDER = Object.keys(EARNED);
export const DUETS: readonly Piece[] = [
  ...BASSES.flatMap((b) => [...own(b, 'piano'), ...own(b, 'guitar')]),
  ...PRINTED.map(read),
].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
/** The line that a beat of the whole is in, counted from its first note. */
export function lineAt({ lines }: Pick<Piece, 'lines'>, beat: number) {
  const begins = starts(lines.map((l) => lengthOf(l.parts[0].events)));
  return begins.filter((b) => b <= beat).length - 1;
}
/**
 * The piece of each instrument: the theme of Mozart's Sonata K. 331, all of it,
 * or Petzold's Minuet with its bass. How many of its lines make its first half,
 * and what is looked at before a note is played: bars, counted from nought.
 * For the lesson "A whole piece" (WholeLesson.tsx).
 */
export const WHOLE = {
  piano: {
    piece: DUETS.find((d) => d.id === 'hands-sonata')!,
    half: 2,
    key: { from: [0, 9, 7], home: 9, sharp: [5, 0, 7] },
    beats: 2,
    glances: { opening: [0, 2], next: [1, 3], pause: [2, 4], end: [16, 18] },
    stops: 11,
  },
  guitar: {
    piece: DUETS.find((d) => d.id === 'thumb-minuet')!,
    half: 2,
    key: { from: [0, 7, 5], home: 7, sharp: [5] },
    beats: 3,
    glances: { opening: [0, 2], next: [2, 4], pause: [6, 8], end: [14, 16] },
    stops: 9,
  },
} as const;
