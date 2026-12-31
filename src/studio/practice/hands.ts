/**
 * "Hands" (release 43): how to sit, which finger plays what, and the few
 * movements each grade asks of a hand, on the piano and on the guitar. Pure;
 * hands.test.ts holds every fingering to what a hand can do.
 *
 * No screen can see a hand. What is played is heard and marked as everywhere
 * else; the rest is for the learner to look at, and says so.
 *
 * The fingerings are the usual ones of beginners' methods and of the graded
 * scale books: on the piano 1 is the thumb, on both hands; on the guitar the
 * hand on the neck has 1 to 4, from the index finger, and the one that plucks
 * has p i m a, from the thumb.
 */
import type { Said } from '../front/course';
import type { Tune, Sound } from '../lesson/staff';
import type { HandStep } from './skills';

/** A string, counted from the lowest, and a fret. */
export interface Stop {
  row: number;
  fret: number;
}
/** What to look at in one's own hands: a picture, and what is to be so. */
export interface Look {
  is: 'look';
  ask: Said;
  picture: Picture;
  points: readonly Said[];
  /** For whoever cannot: said, and not to be ticked. */
  aside?: Said;
  /** For another day: it is read now, and done then. */
  later?: true;
}
export type Picture =
  | 'piano-sit'
  | 'piano-hand'
  | 'pedal'
  | 'thumb'
  | 'guitar-sit'
  | 'arm'
  | 'pluck'
  | 'tremolo'
  | 'fret'
  | 'stay'
  | 'barre'
  | 'fifth'
  | 'move'
  | 'hammer'
  | 'slow';
/** Which finger is this one? */
export interface Which {
  is: 'which';
  hand: 'left' | 'right';
}
/** A line to play with these fingers: at one's own pace, or with the beat. */
export interface Fingered extends Pick<
  Tune<Sound>,
  'beats' | 'signature' | 'flats' | 'clef' | 'short' | 'slurs' | 'levels'
> {
  is: 'line' | 'time';
  notes: readonly Sound[];
  bar?: number;
  /** Under each note, and on the key or fret: one letter or number for each. */
  under: string;
  on?: string;
  /** Where on the neck, if not the place nearest the nut. */
  stops?: readonly Stop[];
  /** Chords put down whole, from their first note to their last (lesson/reading.tsx). */
  chords?: readonly (readonly [from: number, to: number])[];
  /** How many times slower than the course's own pace. */
  slow?: number;
  /** With the beat it is only said where it is not the count that has to be. */
  ask?: Said;
  /** For whoever has said that they have no instrument of their own. */
  bare?: Said;
  copy?: Said;
  won: Said;
}
/** Two hands, or the thumb and a finger, at once: each as ABC (lesson/duet.ts). */
export interface Together {
  is: 'both' | 'bothTime';
  right: string;
  left: string;
  bar?: number;
  won: Said;
  copy: Said;
}
/** The learner's own piano or guitar: in tune, and heard by the app. */
export type Own = { is: 'tune' } | { is: 'hear' };
export type Screen = Look | Which | Fingered | Together | Own;
export type Way = 'piano' | 'guitar';
/** What it is called among the others of its step. */
export const nameOf = ({ is }: Screen, i: number) => is + i;
/** Something is played on it, and heard: that is what a step is done by. */
export const isPlayed = ({ is }: Screen) =>
  is === 'line' || is === 'time' || is === 'both' || is === 'bothTime';

const quarters = (n: number) => Array<number>(n).fill(1);
const eighths = (n: number) => Array<number>(n).fill(0.5);
/** The same line at one's own pace, and then with the beat. */
const twice = (
  line: Omit<Fingered, 'is' | 'ask' | 'won'> & { ask: Said; won?: Said },
  time: { won: Said; copy?: Said },
): [Fingered, Fingered] => [
  {
    // The notes are heard; which finger played them is not.
    won: ['All the right notes', 'As notas todas certas', 'Todas las notas, bien'],
    ...line,
    is: 'line',
  },
  { ...line, is: 'time', ask: undefined, won: time.won, copy: time.copy },
];
const EVEN: Said = ['Even, finger by finger?', 'Igual, dedo a dedo?', '¿Igual, dedo a dedo?'];
const RIGHT: Said = ['Right hand, by the numbers', 'Mão direita, pelos números', 'Mano derecha, por números'];
const LEFT: Said = [
  'Left hand, by the numbers',
  'Mão esquerda, pelos números',
  'Mano izquierda, por números',
];
const NECK: Said = ['On the neck: fingers 1 to 4', 'No braço: dedos 1 a 4', 'En el mástil: dedos 1 a 4'];
const PLUCK: Said = ['Pluck as the letters say', 'Dedilha pelas letras', 'Pulsa según las letras'];

export const HANDS: Record<HandStep, Record<Way, readonly Screen[]>> = {
  // ---- Grade 1 ----
  own: {
    piano: [
      { is: 'hear' },
      {
        is: 'line',
        notes: [0, 0, 0, 0],
        beats: [1, 1, 1, 1],
        under: '1111',
        ask: ['Play middle C', 'Toca o dó central (C)', 'Toca el do central (C)'],
        copy: [
          'Right thumb (1), left of two black keys.',
          'Polegar direito (1): à esquerda de 2 pretas.',
          'Con el pulgar derecho (1), antes de 2 negras.',
        ],
        won: ['That is middle C', 'Esse é o dó central', 'Ese es el do central'],
      },
      {
        is: 'line',
        notes: [4, 4, 5, 7, 7, 5, 4, 2],
        beats: [1, 1, 1, 1, 1, 1, 1, 1],
        under: '33455432',
        ask: ['The tune, on your piano', 'A melodia, no teu piano', 'La melodía, en tu piano'],
        bare: ['The tune, on the screen', 'A melodia, no ecrã', 'La melodía, en la pantalla'],
        copy: [
          'Right hand: 1 is the thumb, 5 the little one.',
          'Mão direita: 1 é o polegar, 5 o mindinho.',
          'Mano derecha: 1 es el pulgar, 5 el meñique.',
        ],
        won: ['That is how it begins', 'É assim que ela começa', 'Así es como empieza'],
      },
    ],
    guitar: [
      { is: 'tune' },
      { is: 'hear' },
      {
        is: 'line',
        notes: [-8, -3, 2, 7, 11, 16],
        beats: [1, 1, 1, 1, 1, 3],
        under: 'pppima',
        on: '000000',
        ask: [
          'The six open strings, marked 0',
          'As seis cordas soltas, com um 0',
          'Las seis cuerdas al aire, con 0',
        ],
        copy: [
          'p thumb, i index, m middle, a ring finger.',
          'p polegar, i indicador, m médio, a anelar.',
          'p pulgar, i índice, m medio, a anular.',
        ],
        won: ['All six, thick to thin', 'As seis, da grossa à fina', 'Las seis, de gruesa a fina'],
      },
    ],
  },
  sit: {
    piano: [
      {
        is: 'look',
        ask: ['Sit like this', 'Senta-te assim', 'Siéntate así'],
        picture: 'piano-sit',
        points: [
          [
            'On the front half of the seat',
            'Na metade da frente do banco',
            'En la mitad delantera de la banqueta',
          ],
          ['Feet flat, shoulders low', 'Pés no chão, ombros em baixo', 'Pies en el suelo, hombros bajos'],
          [
            'Forearms level with the keys',
            'Antebraços à altura das teclas',
            'Antebrazos a la altura de las teclas',
          ],
        ],
      },
      {
        is: 'look',
        ask: ['Now your hand', 'Agora a tua mão', 'Ahora la mano'],
        picture: 'piano-hand',
        points: [
          [
            'Round, as if it held a ball',
            'Redonda, como se tivesse uma bola',
            'Redonda, como si tuviera una pelota',
          ],
          ['On the tips of the fingers', 'Na ponta dos dedos', 'En la punta de los dedos'],
          ['The wrist level, never stiff', 'O pulso nivelado, nunca preso', 'La muñeca recta, nunca rígida'],
        ],
      },
      ...twice(
        {
          notes: [4, 4, 4, 4, 4, 4, 4],
          beats: [1, 1, 1, 1, 1, 1, 2],
          under: '3333333',
          ask: ['Only finger 3, the longest', 'Só com o 3, o mais comprido', 'Solo con el 3, el más largo'],
          copy: [
            'Let the arm fall; the finger stands.',
            'Deixa cair o braço; o dedo segura.',
            'Deja caer el brazo; el dedo sostiene.',
          ],
        },
        { won: ['The same sound each time?', 'Soou sempre igual?', '¿Ha sonado siempre igual?'] },
      ),
    ],
    guitar: [
      {
        is: 'look',
        ask: ['Sit like this', 'Senta-te assim', 'Siéntate así'],
        picture: 'guitar-sit',
        points: [
          [
            'The foot under the neck on a footstool',
            'O pé do lado das cravelhas num banquinho',
            'El pie del lado del mástil en un reposapiés',
          ],
          [
            'The guitar’s waist on that thigh',
            'A cintura da guitarra nessa coxa',
            'La cintura de la guitarra en ese muslo',
          ],
          [
            'The tuning pegs as high as your eyes',
            'As cravelhas à altura dos olhos',
            'Las clavijas a la altura de los ojos',
          ],
        ],
      },
      {
        is: 'look',
        ask: ['The hand that plucks', 'A mão que dedilha', 'La mano que pulsa'],
        picture: 'arm',
        points: [
          [
            'The forearm rests on the edge',
            'O antebraço apoia-se na borda',
            'El antebrazo se apoya en el borde',
          ],
          [
            'The wrist straight, off the wood',
            'O pulso alinhado, sem tocar na madeira',
            'La muñeca recta, sin tocar la madera',
          ],
          [
            'The thumb ahead of the fingers',
            'O polegar à frente dos dedos',
            'El pulgar delante de los dedos',
          ],
        ],
      },
      ...twice(
        {
          notes: [-8, -3, 2, -3, -8, -3, 2],
          beats: [1, 1, 1, 1, 1, 1, 2],
          under: 'ppppppp',
          on: '0000000',
          ask: [
            'The thumb: the 3 low strings',
            'O polegar: as 3 cordas graves',
            'El pulgar: las 3 cuerdas graves',
          ],
          copy: [
            'p is the thumb. No hand on the neck.',
            'p é o polegar. Nada no braço.',
            'p es el pulgar. Nada en el mástil.',
          ],
        },
        { won: ['Round and full, each one?', 'Cada uma cheia e redonda?', '¿Cada una llena y redonda?'] },
      ),
    ],
  },
  fingers: {
    piano: [
      { is: 'which', hand: 'right' },
      ...twice(
        {
          notes: [0, 2, 4, 5, 7, 5, 4, 2, 0],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: '123454321',
          ask: RIGHT,
          copy: [
            'Five fingers, five keys: no moving.',
            'Cinco dedos, cinco teclas: sem mexer.',
            'Cinco dedos, cinco teclas: sin moverse.',
          ],
        },
        { won: EVEN },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'piano-hand',
        points: [
          [
            'Each finger waited over its key',
            'Cada dedo esperou na sua tecla',
            'Cada dedo ha esperado en su tecla',
          ],
          ['4 and 5 did not lie flat', 'O 4 e o 5 não se deitaram', 'El 4 y el 5 no se han tumbado'],
        ],
      },
    ],
    guitar: [
      { is: 'which', hand: 'right' },
      ...twice(
        {
          notes: [-8, -3, 2, 7, 11, 16, 11, 7, 2],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: 'pppimamip',
          on: '000000000',
          ask: PLUCK,
          copy: [
            'p i m a: thumb, index, middle, ring.',
            'p i m a: polegar, indicador, médio, anelar.',
            'p i m a: pulgar, índice, medio, anular.',
          ],
        },
        { won: ['Six strings, four fingers', 'Seis cordas, quatro dedos', 'Seis cuerdas, cuatro dedos'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'pluck',
        points: [
          [
            'Each finger ended inside the hand',
            'Cada dedo acabou dentro da mão',
            'Cada dedo ha acabado dentro de la mano',
          ],
          ['The hand itself stayed still', 'A mão ficou quieta', 'La mano se ha quedado quieta'],
        ],
      },
    ],
  },
  left: {
    piano: [
      { is: 'which', hand: 'left' },
      ...twice(
        {
          notes: [7, 5, 4, 2, 0, 2, 4, 5, 7],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: '123454321',
          clef: 'bass',
          ask: LEFT,
          copy: [
            'A new clef, for low notes. 1 is the thumb.',
            'Clave nova, para os graves. 1 é o polegar.',
            'Clave nueva, para los graves. 1 es el pulgar.',
          ],
        },
        { won: EVEN },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'piano-hand',
        points: [
          ['As round as the other hand', 'Tão redonda como a outra', 'Tan redonda como la otra'],
          ['Finger 5 stood on its tip', 'O 5 tocou com a ponta', 'El 5 ha tocado con la punta'],
        ],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [16, 16, 16, 16, 11, 11, 11, 11, 7, 7, 7, 7, 11, 11, 16],
          beats: [...quarters(14), 2],
          under: 'imimimimimimimi',
          on: '000000000000000',
          ask: ['i and m, as in walking', 'i e m, como quem anda', 'i y m, como al andar'],
          copy: [
            'Never the same one twice running.',
            'Nunca o mesmo duas vezes seguidas.',
            'Nunca el mismo dos veces seguidas.',
          ],
        },
        { won: ['i m i m, all the way?', 'i m i m, até ao fim?', '¿i m i m, hasta el final?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'pluck',
        points: [
          [
            'They still took turns on the new string',
            'Alternaram também na corda nova',
            'Han alternado también en la cuerda nueva',
          ],
          [
            'The thumb rested on a low string',
            'O polegar pousou numa corda grave',
            'El pulgar ha descansado en una cuerda grave',
          ],
        ],
      },
    ],
  },
  turns: {
    piano: [
      ...twice(
        {
          notes: [0, 2, 4, 5, 7, -5, -7, -8, -10, -12],
          beats: [1, 1, 1, 1, 4, 1, 1, 1, 1, 4],
          under: '1234512345',
          clef: 'grand',
          ask: ['One hand, then the other', 'Uma mão, depois a outra', 'Una mano, luego la otra'],
          copy: [
            'The left one is there before its turn.',
            'A esquerda já lá está antes da sua vez.',
            'La izquierda ya está allí antes de tocar.',
          ],
        },
        { won: ['No gap between the hands?', 'Sem falha entre as mãos?', '¿Sin hueco entre las manos?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'piano-hand',
        points: [
          [
            'The left hand was already in place',
            'A esquerda já estava no lugar',
            'La izquierda ya estaba en su sitio',
          ],
          [
            'Both thumbs stayed on the keys',
            'Os dois polegares ficaram nas teclas',
            'Los dos pulgares han seguido en las teclas',
          ],
        ],
      },
    ],
    guitar: [
      {
        is: 'look',
        ask: ['The hand on the neck', 'A mão no braço', 'La mano en el mástil'],
        picture: 'fret',
        points: [
          [
            'The thumb behind, across from finger 2',
            'O polegar atrás, em frente do dedo 2',
            'El pulgar detrás, frente al dedo 2',
          ],
          [
            'Fingertips, just before the fret',
            'Pontas dos dedos, mesmo antes do traste',
            'Puntas de los dedos, justo antes del traste',
          ],
          ['The palm away from the neck', 'A palma longe do braço', 'La palma lejos del mástil'],
        ],
      },
      ...twice(
        {
          notes: [17, 18, 19, 20, 12, 13, 14, 15, 17],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: 'imimimimi',
          on: '123412341',
          ask: ['A finger for each fret', 'Um dedo para cada traste', 'Un dedo para cada traste'],
          copy: [
            'Fret 1, finger 1… ♯ is one fret higher.',
            'Traste 1, dedo 1… ♯ é um traste acima.',
            'Traste 1, dedo 1… ♯: un traste más arriba.',
          ],
        },
        { won: ['Four fingers, four frets', 'Quatro dedos, quatro trastes', 'Cuatro dedos, cuatro trastes'] },
      ),
    ],
  },
  // ---- Grade 2 ----
  scale: {
    piano: [
      {
        is: 'look',
        ask: ['The thumb goes under', 'O polegar passa por baixo', 'El pulgar pasa por debajo'],
        picture: 'thumb',
        points: [
          ['It leaves as soon as 2 plays', 'Sai logo que o 2 toca', 'Sale en cuanto toca el 2'],
          [
            'The hand stays level, the elbow still',
            'A mão fica nivelada, o cotovelo quieto',
            'La mano sigue recta, el codo quieto',
          ],
        ],
      },
      {
        is: 'line',
        notes: [0, 2, 4, 5, 4, 2, 0],
        beats: [1, 1, 1, 1, 1, 1, 2],
        under: '1231321',
        ask: ['1 2 3, and under to 1', '1 2 3, e por baixo o 1', '1 2 3, y por debajo el 1'],
        copy: [
          'Coming back, 3 goes over the thumb.',
          'Na volta, o 3 passa por cima do 1.',
          'A la vuelta, el 3 pasa sobre el 1.',
        ],
        won: ['Under, and over', 'Por baixo, e por cima', 'Por debajo, y por encima'],
      },
      ...twice(
        {
          notes: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0],
          beats: [...quarters(14), 2],
          under: '123123454321321',
          ask: RIGHT,
        },
        { won: ['A whole scale, one hand', 'Uma escala inteira, uma mão', 'Una escala entera, una mano'] },
      ),
      {
        is: 'line',
        notes: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0],
        beats: [...quarters(14), 2],
        under: '543213212312345',
        clef: 'bass',
        ask: LEFT,
        copy: [
          'Here 3 goes over on the way up.',
          'Aqui o 3 passa por cima a subir.',
          'Aquí el 3 pasa por encima al subir.',
        ],
        won: ['And with the left', 'E com a esquerda', 'Y con la izquierda'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0],
          beats: [...quarters(14), 2],
          under: 'imimimimimimimi',
          on: '302302010203203',
          ask: NECK,
          copy: ['0 is an open string.', '0 é a corda solta.', '0 es la cuerda al aire.'],
        },
        {
          won: [
            'A whole scale, by finger',
            'Uma escala inteira, dedo a dedo',
            'Una escala entera, dedo a dedo',
          ],
        },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'fret',
        points: [
          [
            'Fingers stayed close to the strings',
            'Os dedos ficaram perto das cordas',
            'Los dedos han seguido cerca de las cuerdas',
          ],
          [
            'No note buzzed or went dead',
            'Nenhuma nota zumbiu nem morreu',
            'Ninguna nota ha zumbado ni se ha apagado',
          ],
        ],
      },
    ],
  },
  broken: {
    piano: [
      ...twice(
        {
          notes: [0, 4, 7, 4, 5, 9, 12, 9, 7, 11, 14, 11, 0],
          beats: [...quarters(12), 4],
          under: '1353135313531',
          ask: ['Chords with 1 3 5', 'Acordes com 1 3 5', 'Acordes con 1 3 5'],
          copy: [
            'Keep the shape while you move.',
            'Mantém a forma enquanto mudas.',
            'Mantén la forma al moverte.',
          ],
        },
        { won: ['One shape, three chords', 'Uma forma, três acordes', 'Una forma, tres acordes'] },
      ),
      {
        is: 'line',
        notes: [0, 4, 7, 4, 5, 9, 12, 9, 7, 11, 14, 11, 0],
        beats: [...quarters(12), 4],
        under: '5313531353135',
        clef: 'bass',
        ask: ['Left hand: 5 3 1', 'Mão esquerda: 5 3 1', 'Mano izquierda: 5 3 1'],
        won: ['The same, the other way', 'O mesmo, ao contrário', 'Lo mismo, al revés'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [0, 7, 12, 16, -3, 9, 12, 16, 0, 7, 12, 16],
          beats: quarters(12),
          under: 'pimapimapima',
          on: '301003103010',
          chords: [
            [0, 3],
            [4, 7],
            [8, 11],
          ],
          ask: ['p i m a, one string each', 'p i m a, uma corda cada um', 'p i m a, una cuerda cada uno'],
          copy: [
            'Put the whole chord down first.',
            'Põe primeiro o acorde todo.',
            'Pon primero el acorde entero.',
          ],
        },
        { won: ['Does the chord ring on?', 'O acorde ficou a soar?', '¿El acorde sigue sonando?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'stay',
        points: [
          [
            'Finger 1 stayed down for both chords',
            'O dedo 1 ficou nos dois acordes',
            'El dedo 1 ha seguido en los dos acordes',
          ],
          [
            'All four strings rang to the end',
            'As quatro cordas soaram até ao fim',
            'Las cuatro cuerdas han sonado hasta el final',
          ],
        ],
      },
    ],
  },
  both: {
    piano: [
      {
        is: 'both',
        right: 'C2 D2 E2 F2 | G4 F2 E2 | D2 C2 D2 F2 | G8',
        left: 'G,2 F,2 E,2 D,2 | C,4 D,2 E,2 | F,2 G,2 F,2 D,2 | C,8',
        copy: [
          'Both thumbs first, then 2 and 2, 3 and 3…',
          'Primeiro os polegares, depois 2 e 2, 3 e 3…',
          'Primero los pulgares, luego 2 y 2, 3 y 3…',
        ],
        won: ['The hands are mirrors', 'As mãos são um espelho', 'Las manos son un espejo'],
      },
      {
        is: 'bothTime',
        right: 'C2 D2 E2 F2 | G4 F2 E2 | D2 C2 D2 F2 | G8',
        left: 'G,2 F,2 E,2 D,2 | C,4 D,2 E,2 | F,2 G,2 F,2 D,2 | C,8',
        copy: [
          'The same finger in both hands.',
          'O mesmo dedo nas duas mãos.',
          'El mismo dedo en las dos manos.',
        ],
        won: ['Two hands, one movement', 'Duas mãos, um movimento', 'Dos manos, un movimiento'],
      },
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'piano-hand',
        points: [
          ['Each pair went down at once', 'Cada par desceu ao mesmo tempo', 'Cada par ha bajado a la vez'],
          [
            'Finger 4 was as sure as finger 2',
            'O 4 foi tão seguro como o 2',
            'El 4 ha sido tan seguro como el 2',
          ],
        ],
      },
    ],
    guitar: [
      {
        is: 'both',
        right: 'e2 e2 g2 g2 | e4 c4 | B2 B2 d2 d2 | c8',
        left: 'C4 C4 | A,4 A,4 | G,4 G,4 | C8',
        copy: [
          'Close the hand: p one way, m the other.',
          'p e m fecham-se um para o outro.',
          'p y m se cierran uno hacia otro.',
        ],
        won: ['Thumb and finger as one', 'Polegar e dedo num só gesto', 'Pulgar y dedo en un gesto'],
      },
      {
        is: 'bothTime',
        right: 'e2 e2 g2 g2 | e4 c4 | B2 B2 d2 d2 | c8',
        left: 'C4 C4 | A,4 A,4 | G,4 G,4 | C8',
        copy: ['Two strings, one sound.', 'Duas cordas, um só som.', 'Dos cuerdas, un solo sonido.'],
        won: ['Together every time', 'Sempre ao mesmo tempo', 'Siempre a la vez'],
      },
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'pluck',
        points: [
          ['I heard one sound, not two', 'Ouvi um som, e não dois', 'He oído un sonido, no dos'],
          [
            'The hand closed, and did not jump',
            'A mão fechou-se, sem saltar',
            'La mano se ha cerrado, sin saltar',
          ],
        ],
      },
    ],
  },
  quiet: {
    piano: [
      {
        is: 'line',
        notes: [0, 2, 4, 5, 7, 5, 4, 2, 0],
        beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
        slurs: [
          [0, 4],
          [4, 8],
        ],
        under: '123454321',
        ask: ['Joined: no gaps', 'Ligado: sem falhas', 'Ligado: sin huecos'],
        copy: [
          'The curve: one key up as the next goes down.',
          'A curva: uma tecla sobe quando a outra desce.',
          'La curva: una tecla sube cuando la otra baja.',
        ],
        won: ['Joined, like a voice?', 'Ligado, como uma voz?', '¿Ligado, como una voz?'],
      },
      {
        is: 'time',
        notes: [0, 2, 4, 5, 7, 5, 4, 2, 0],
        beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
        short: [0, 1, 2, 3, 4, 5, 6, 7],
        under: '123454321',
        ask: ['Now short: off at once', 'Agora curto: larga logo', 'Ahora corto: suelta ya'],
        copy: [
          'The dot under a note: let go as it sounds.',
          'O ponto por baixo da nota: larga-a logo.',
          'El punto bajo la nota: suéltala enseguida.',
        ],
        won: ['Two ways to play one line', 'Duas maneiras de tocar o mesmo', 'Dos maneras de tocar lo mismo'],
      },
      {
        is: 'look',
        ask: ['Play both, and listen', 'Toca as duas, e ouve', 'Toca las dos, y escucha'],
        picture: 'piano-hand',
        points: [
          ['Joined: I heard no gap', 'Ligado: não ouvi falhas', 'Ligado: no he oído huecos'],
          [
            'Short: from the hand, not the arm',
            'Curto: com a mão, não com o braço',
            'Corto: con la mano, no con el brazo',
          ],
        ],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [16, null, 11, null, 7, null, 11, null, 16],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: 'i m i m i',
          on: '0 0 0 0 0',
          ask: ['Play, then stop the string', 'Toca, e cala a corda', 'Toca, y apaga la cuerda'],
          copy: [
            'Put the next finger on it: silence.',
            'Pousa nela o dedo seguinte: silêncio.',
            'Apoya en ella el dedo siguiente: silencio.',
          ],
        },
        {
          won: ['Was every rest silent?', 'A corda calou-se em cada pausa?', '¿Calló en cada silencio?'],
        },
      ),
      {
        is: 'look',
        ask: ['Once more, and listen', 'Outra vez, e ouve', 'Otra vez, y escucha'],
        picture: 'pluck',
        points: [
          ['Nothing rang in the rests', 'Nada soou nas pausas', 'Nada ha sonado en los silencios'],
          [
            'The finger landed without a click',
            'O dedo pousou sem estalar',
            'El dedo se ha posado sin chasquido',
          ],
        ],
      },
    ],
  },
  // ---- Grade 3 ----
  keys: {
    piano: [
      ...twice(
        {
          notes: [-5, -3, -1, 0, 2, 4, 6, 7, 6, 4, 2, 0, -1, -3, -5],
          beats: [...quarters(14), 2],
          under: '123123454321321',
          signature: 1,
          ask: ['G major, right hand', 'Sol maior, mão direita', 'Sol mayor, mano derecha'],
          copy: [
            'The same numbers as C major.',
            'Os mesmos números que Dó maior.',
            'Los mismos números que Do mayor.',
          ],
        },
        { won: ['New key, same fingers', 'Tom novo, os mesmos dedos', 'Tono nuevo, los mismos dedos'] },
      ),
      ...twice(
        {
          notes: [5, 7, 9, 10, 12, 14, 16, 17, 16, 14, 12, 10, 9, 7, 5],
          beats: [...quarters(14), 2],
          under: '123412343214321',
          signature: -1,
          ask: ['F major: 1 2 3 4, then 1', 'Fá maior: 1 2 3 4, e 1', 'Fa mayor: 1 2 3 4, y 1'],
          copy: [
            'In scales the thumb stays off black keys.',
            'Nas escalas, o polegar evita as pretas.',
            'En las escalas, el pulgar evita las negras.',
          ],
        },
        { won: ['4 on the black key', 'O 4 na tecla preta', 'El 4 en la tecla negra'] },
      ),
    ],
    guitar: [
      ...twice(
        {
          notes: [-5, -3, -1, 0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
          beats: [...quarters(14), 2],
          under: 'imimimimimimimi',
          on: '302302402013023',
          signature: 1,
          ask: ['G major, two octaves', 'Sol maior, duas oitavas', 'Sol mayor, dos octavas'],
          copy: [
            'Finger 4 reaches for the low F♯.',
            'O dedo 4 estica-se até ao fá♯ grave.',
            'El dedo 4 se estira hasta el fa♯ grave.',
          ],
        },
        { won: ['From the lowest string up', 'Desde a corda mais grave', 'Desde la cuerda más grave'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'fret',
        points: [
          ['Finger 4 reached on its own', 'O dedo 4 chegou lá sozinho', 'El dedo 4 ha llegado solo'],
          [
            'The hand did not slide along for it',
            'A mão não escorregou por causa dele',
            'La mano no se ha deslizado por él',
          ],
        ],
      },
    ],
  },
  turned: {
    piano: [
      ...twice(
        {
          notes: [0, 4, 7, 4, 7, 12, 7, 12, 16, 12],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
          bar: 3,
          under: '1351251353',
          ask: ['Right: 1 3 5, 1 2 5, 1 3 5', 'Direita: 135, 125, 135', 'Derecha: 135, 125, 135'],
          copy: [
            'The middle shape has 2 in place of 3.',
            'A forma do meio leva o 2 em vez do 3.',
            'La forma del medio lleva el 2 y no el 3.',
          ],
        },
        { won: ['One chord, three shapes', 'Um acorde, três formas', 'Un acorde, tres formas'] },
      ),
      {
        is: 'line',
        notes: [0, 4, 7, 4, 7, 12, 7, 12, 16, 12],
        beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
        bar: 3,
        under: '5315315212',
        clef: 'bass',
        ask: ['Left: 5 3 1, 5 3 1, 5 2 1', 'Esquerda: 531, 531, 521', 'Izquierda: 531, 531, 521'],
        won: ['And with the left', 'E com a esquerda', 'Y con la izquierda'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [0, 7, 12, 16, -5, 7, 11, 17, 0, 7, 12, 16],
          beats: quarters(12),
          under: 'pimapimapima',
          on: '301030013010',
          chords: [
            [0, 3],
            [4, 7],
            [8, 11],
          ],
          ask: [
            'C, G7, and back to C',
            'Dó (C), Sol7 (G7), e volta a Dó',
            'Do (C), Sol7 (G7), y vuelta a Do',
          ],
          copy: [
            'Move the fingers together, not one by one.',
            'Muda os dedos juntos, não um a um.',
            'Cambia los dedos juntos, no uno a uno.',
          ],
        },
        { won: ['No gap at the change?', 'Sem falha na mudança?', '¿Sin hueco en el cambio?'] },
      ),
      {
        is: 'look',
        ask: ['Change ten times, slowly', 'Muda dez vezes, devagar', 'Cambia diez veces, despacio'],
        picture: 'fret',
        points: [
          [
            'The fingers left at the same moment',
            'Os dedos saíram ao mesmo tempo',
            'Los dedos han salido a la vez',
          ],
          ['They landed at the same moment', 'Pousaram ao mesmo tempo', 'Se han posado a la vez'],
        ],
      },
    ],
  },
  loud: {
    piano: [
      ...twice(
        {
          notes: [0, 2, 4, 5, 7, 7, 7, 5, 4, 2, 0],
          beats: [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4],
          under: '12345554321',
          levels: [
            { at: 0, is: 'p' },
            { at: 6, is: 'f' },
          ],
          ask: ['Soft, then loud', 'Suave, depois forte', 'Suave, luego fuerte'],
          copy: [
            'p is soft, f is loud. Keep the same beat.',
            'p é suave, f é forte. A pulsação não muda.',
            'p es suave, f es fuerte. El pulso no cambia.',
          ],
        },
        {
          won: [
            'Louder, and no faster?',
            'Mais forte, e não mais depressa?',
            '¿Más fuerte, y no más rápido?',
          ],
        },
      ),
      {
        is: 'both',
        right: 'E2 F2 G4 | E2 F2 G4 | F2 E2 D2 E2 | C8',
        left: 'C,8 | C,8 | G,8 | C,8',
        // A key on the screen is as loud however it is touched.
        copy: [
          'On your piano: right loud, left soft.',
          'No teu piano: direita forte, esquerda suave.',
          'En tu piano: derecha fuerte, izquierda suave.',
        ],
        won: ['Two hands, two voices', 'Duas mãos, duas vozes', 'Dos manos, dos voces'],
      },
      {
        is: 'look',
        ask: ['Once more, and listen', 'Outra vez, e ouve', 'Otra vez, y escucha'],
        picture: 'piano-hand',
        points: [
          [
            'The tune was louder than the rest',
            'A melodia soou mais do que o resto',
            'La melodía ha sonado más que el resto',
          ],
          [
            'The left hand held its long notes',
            'A esquerda segurou as notas longas',
            'La izquierda ha sostenido las notas largas',
          ],
        ],
      },
    ],
    guitar: [
      {
        is: 'look',
        ask: ['Two ways to pluck', 'Duas maneiras de tocar', 'Dos maneras de pulsar'],
        picture: 'pluck',
        points: [
          [
            'Free: the finger ends in the air',
            'Sem apoio: o dedo acaba no ar',
            'Tirando: el dedo acaba en el aire',
          ],
          [
            'Rest: it ends on the thicker string',
            'Com apoio: para na corda mais grossa ao lado',
            'Apoyando: se para en la más gruesa de al lado',
          ],
        ],
      },
      ...twice(
        {
          notes: [7, 9, 11, 12, 14, 14, 14, 12, 11, 9, 7],
          beats: [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4],
          under: 'imimimimimi',
          on: '02013331020',
          levels: [
            { at: 0, is: 'p' },
            { at: 6, is: 'f' },
          ],
          ask: ['Free and soft, rest and loud', 'Sem apoio, e com apoio', 'Tirando, luego apoyando'],
          copy: [
            'Here p is soft and f is loud, not a finger.',
            'Aqui p é suave e f é forte, não é um dedo.',
            'Aquí p es suave y f es fuerte, no un dedo.',
          ],
        },
        {
          won: [
            'Louder, and no faster?',
            'Mais forte, e não mais depressa?',
            '¿Más fuerte, y no más rápido?',
          ],
        },
      ),
    ],
  },
  minor: {
    piano: [
      ...twice(
        {
          notes: [-3, -1, 0, 2, 4, 5, 8, 9, 8, 5, 4, 2, 0, -1, -3],
          beats: [...quarters(14), 2],
          under: '123123454321321',
          ask: ['A minor, right hand', 'Lá menor, mão direita', 'La menor, mano derecha'],
          copy: [
            'A wide step before the top: 3 to 4.',
            'Um passo largo antes do cimo: 3 para 4.',
            'Un paso ancho antes de llegar arriba: 3 a 4.',
          ],
        },
        { won: ['Was the wide step even?', 'O passo largo saiu igual?', '¿El paso ancho ha salido igual?'] },
      ),
      {
        is: 'line',
        notes: [-3, -1, 0, 2, 4, 5, 8, 9, 8, 5, 4, 2, 0, -1, -3],
        beats: [...quarters(14), 2],
        under: '543213212312345',
        clef: 'bass',
        ask: ['A minor, left hand', 'Lá menor, mão esquerda', 'La menor, mano izquierda'],
        won: ['And with the left', 'E com a esquerda', 'Y con la izquierda'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [-3, 9, 12, 9, -3, 9, 12, 9, -8, 8, 11, 8, -3, 9, 12, 9],
          beats: quarters(16),
          under: 'pimipimipimipimi',
          on: '0313031301010313',
          ask: ['p i m i, in A minor', 'p i m i, em Lá menor', 'p i m i, en La menor'],
          copy: [
            'A minor, E, and home again.',
            'Lá menor, Mi, e outra vez Lá menor.',
            'La menor, Mi, y otra vez La menor.',
          ],
        },
        { won: ['The thumb leads', 'O polegar manda', 'El pulgar manda'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'pluck',
        points: [
          [
            'The bass was the fullest note',
            'O baixo foi a nota mais cheia',
            'El bajo ha sido la nota más llena',
          ],
          [
            'i and m stayed on their own strings',
            'i e m ficaram nas suas cordas',
            'i y m han seguido en sus cuerdas',
          ],
        ],
      },
    ],
  },
  // ---- Grade 4 ----
  arpeggio: {
    piano: [
      ...twice(
        {
          notes: [0, 4, 7, 12, 7, 4, 0, 5, 9, 12, 17, 12, 9, 5],
          beats: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2],
          under: '12353211235321',
          ask: ['A chord over an octave', 'Um acorde numa oitava', 'Un acorde en una octava'],
          copy: [
            'The hand opens; the arm carries it.',
            'A mão abre; o braço leva-a.',
            'La mano se abre; el brazo la lleva.',
          ],
        },
        { won: ['Open, and never tight?', 'Aberta, e nunca presa?', '¿Abierta, y nunca tensa?'] },
      ),
      {
        is: 'line',
        notes: [0, 4, 7, 12, 7, 4, 0],
        beats: [1, 1, 1, 1, 1, 1, 2],
        under: '5421245',
        clef: 'bass',
        ask: ['Left hand: 5 4 2 1', 'Mão esquerda: 5 4 2 1', 'Mano izquierda: 5 4 2 1'],
        won: ['And with the left', 'E com a esquerda', 'Y con la izquierda'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [0, 7, 12, 16, 12, 7, -3, 9, 12, 16, 12, 9, -5, 7, 11, 17, 11, 7, 0, 7, 12, 16, 12, 7],
          beats: eighths(24),
          bar: 3,
          slow: 1.3,
          under: 'pimamipimamipimamipimami',
          on: '301010031013300100301010',
          chords: [
            [0, 5],
            [6, 11],
            [12, 17],
            [18, 23],
          ],
          ask: [
            'p i m a m i, six to a bar',
            'p i m a m i, seis por compasso',
            'p i m a m i, seis por compás',
          ],
          copy: [
            'The hand rolls: no finger waits.',
            'A mão rola: nenhum dedo espera.',
            'La mano rueda: ningún dedo espera.',
          ],
        },
        { won: ['Does it roll by itself?', 'Já rola sozinha?', '¿Ya rueda sola?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'pluck',
        points: [
          [
            'Six notes, one movement of the hand',
            'Seis notas, um só gesto da mão',
            'Seis notas, un solo gesto',
          ],
          ['a was as loud as i', 'O a soou tanto como o i', 'El a ha sonado tanto como el i'],
        ],
      },
    ],
  },
  pedal: {
    piano: [
      {
        is: 'look',
        ask: ['The right pedal', 'O pedal direito', 'El pedal derecho'],
        picture: 'pedal',
        points: [
          ['The heel stays on the floor', 'O calcanhar fica no chão', 'El talón se queda en el suelo'],
          [
            'Up as the new chord sounds, then down',
            'Sobe quando soa o acorde novo, e desce',
            'Sube al sonar el acorde nuevo, y baja',
          ],
        ],
        aside: [
          'No pedal? Read them, and go on.',
          'Não tens pedal? Lê, e segue.',
          '¿No tienes pedal? Lee, y sigue.',
        ],
      },
      ...twice(
        {
          notes: [7, 9, 5, 7, 4],
          beats: [4, 4, 4, 4, 4],
          under: '↓↕↕↕↑',
          on: '45342',
          ask: ['↕ is up and down again', '↕ é subir e voltar a descer', '↕ es subir y volver a bajar'],
          copy: [
            'Up with the new note, down just after it.',
            'Sobe com a nota nova, desce logo a seguir.',
            'Sube con la nota nueva y baja justo después.',
          ],
        },
        { won: ['Joined, and never muddy?', 'Ligado, e sem mistura?', '¿Ligado, y sin mezcla?'] },
      ),
    ],
    guitar: [
      {
        is: 'look',
        ask: ['One finger, two strings', 'Um dedo, duas cordas', 'Un dedo, dos cuerdas'],
        picture: 'barre',
        points: [
          [
            'Finger 1 lies on its side, not its pad',
            'O dedo 1 deita-se de lado, não de polpa',
            'El dedo 1 se tumba de lado, no con la yema',
          ],
          [
            'Close to the fret, so it needs less force',
            'Junto ao traste, pede menos força',
            'Junto al traste, pide menos fuerza',
          ],
          [
            'It hurts? Stop, and shake your hand out',
            'Dói? Para, e sacode a mão',
            '¿Duele? Para, y sacude la mano',
          ],
        ],
      },
      ...twice(
        {
          notes: [5, 9, 12, 17, 12, 9, 0, 7, 12, 16, 12, 7],
          beats: quarters(12),
          bar: 3,
          under: 'pimamipimami',
          on: '321112301010',
          chords: [
            [0, 5],
            [6, 11],
          ],
          ask: ['F with a small barre', 'Fá com meia pestana', 'Fa con media cejilla'],
          copy: [
            'Finger 1 holds two strings at once.',
            'O dedo 1 segura duas cordas.',
            'El dedo 1 sujeta dos cuerdas.',
          ],
        },
        { won: ['Did both strings ring?', 'Soaram as duas cordas?', '¿Han sonado las dos cuerdas?'] },
      ),
    ],
  },
  chromatic: {
    piano: [
      ...twice(
        {
          notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
          beats: [...quarters(12), 4],
          under: '1313123131312',
          ask: ['Every key, one by one', 'Todas as teclas, uma a uma', 'Todas las teclas, una a una'],
          copy: [
            '3 on black keys; two whites together: 1 2.',
            'O 3 nas pretas; duas brancas seguidas: 1 2.',
            'El 3 en las negras; dos blancas juntas: 1 2.',
          ],
        },
        { won: ['Twelve keys, three fingers', 'Doze teclas, três dedos', 'Doce teclas, tres dedos'] },
      ),
      {
        is: 'line',
        notes: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
        beats: [...quarters(12), 4],
        under: '1231313123131',
        clef: 'bass',
        flats: [10, 8, 6, 3, 1],
        ask: ['Left hand, coming down', 'Mão esquerda, a descer', 'Mano izquierda, bajando'],
        won: ['And with the left', 'E com a esquerda', 'Y con la izquierda'],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
          beats: [...quarters(12), 4],
          under: 'imimimimimimi',
          on: '0123401234012',
          ask: ['Every fret: 0 1 2 3 4', 'Todos os trastes: 0 1 2 3 4', 'Todos los trastes: 0 1 2 3 4'],
          copy: [
            'Leave each finger down on the way up.',
            'A subir, deixa cada dedo pousado.',
            'Al subir, deja cada dedo puesto.',
          ],
        },
        { won: ['Twelve steps, four fingers', 'Doze passos, quatro dedos', 'Doce pasos, cuatro dedos'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'fret',
        points: [
          [
            'Each finger landed just before its fret',
            'Cada dedo caiu mesmo antes do traste',
            'Cada dedo ha caído justo antes del traste',
          ],
          [
            'Finger 4 was not weaker than the others',
            'O dedo 4 não foi mais fraco do que os outros',
            'El dedo 4 no ha sido más débil que los otros',
          ],
        ],
      },
    ],
  },
  alberti: {
    piano: [
      ...twice(
        {
          notes: [0, 7, 4, 7, 0, 7, 4, 7, -1, 7, 2, 7, 0, 7, 4, 7],
          beats: eighths(16),
          slow: 1.3,
          under: '5131513151315131',
          clef: 'bass',
          ask: ['Left hand: 5 1 3 1', 'Mão esquerda: 5 1 3 1', 'Mano izquierda: 5 1 3 1'],
          copy: [
            'The hand rocks from side to side.',
            'A mão balança de um lado ao outro.',
            'La mano se balancea de lado a lado.',
          ],
        },
        { won: ['Even, and quiet?', 'Igual, e discreta?', '¿Igual, y discreta?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and listen', 'Outra vez, e ouve', 'Otra vez, y escucha'],
        picture: 'piano-hand',
        points: [
          [
            'The thumb was no louder than the rest',
            'O polegar não soou mais do que os outros',
            'El pulgar no ha sonado más que los demás',
          ],
          [
            'A tune would be heard over it',
            'Uma melodia ouvia-se por cima',
            'Una melodía se oiría por encima',
          ],
        ],
      },
    ],
    guitar: [
      {
        is: 'look',
        ask: ['Two notes, one pluck', 'Duas notas, um só toque', 'Dos notas, un solo toque'],
        picture: 'hammer',
        points: [
          [
            'Up: the finger drops like a hammer',
            'A subir: o dedo cai como um martelo',
            'Al subir: el dedo cae como un martillo',
          ],
          [
            'Down: it pulls the string as it leaves',
            'A descer: puxa a corda ao sair',
            'Al bajar: tira de la cuerda al salir',
          ],
        ],
      },
      ...twice(
        {
          notes: [16, 17, 17, 16, 16, 19, 19, 16, 11, 12, 12, 11, 11, 14, 14, 11],
          beats: quarters(16),
          slurs: [
            [0, 1],
            [2, 3],
            [4, 5],
            [6, 7],
            [8, 9],
            [10, 11],
            [12, 13],
            [14, 15],
          ],
          under: 'i m i m i m i m ',
          on: '0110033001100330',
          ask: ['Pluck once for each curve', 'Um toque para cada curva', 'Un toque para cada curva'],
          copy: [
            'The neck hand plays the second.',
            'A mão do braço toca a segunda.',
            'La mano del mástil toca la segunda.',
          ],
        },
        { won: ['The second note sang too?', 'A segunda também cantou?', '¿La segunda también ha cantado?'] },
      ),
    ],
  },
  // ---- Grade 5 ----
  far: {
    piano: [
      ...twice(
        {
          notes: [-2, 0, 2, 3, 5, 7, 9, 10, 9, 7, 5, 3, 2, 0, -2],
          beats: [...quarters(14), 2],
          under: '212312343213212',
          signature: -2,
          ask: ['B♭ major begins with 2', 'Si♭ maior começa com o 2', 'Si♭ mayor empieza con el 2'],
          copy: [
            'The thumb looks for the white keys.',
            'O polegar procura as teclas brancas.',
            'El pulgar busca las teclas blancas.',
          ],
        },
        { won: ['From a black key', 'A partir de uma tecla preta', 'Desde una tecla negra'] },
      ),
      ...twice(
        {
          notes: [4, 6, 8, 9, 11, 13, 15, 16, 15, 13, 11, 9, 8, 6, 4],
          beats: [...quarters(14), 2],
          under: '123123454321321',
          signature: 4,
          ask: ['E major, right hand', 'Mi maior, mão direita', 'Mi mayor, mano derecha'],
          copy: [
            'The long fingers lie on the black keys.',
            'Os dedos longos ficam nas pretas.',
            'Los dedos largos quedan en las negras.',
          ],
        },
        { won: ['Four sharps, one hand', 'Quatro sustenidos, uma mão', 'Cuatro sostenidos, una mano'] },
      ),
    ],
    guitar: [
      ...twice(
        {
          notes: [12, 14, 16, 17, 19, 21, 23, 24, 23, 21, 19, 17, 16, 14, 12],
          beats: [...quarters(14), 2],
          under: 'imimimimimimimi',
          on: '131241343142131',
          stops: [
            [3, 5],
            [3, 7],
            [4, 5],
            [4, 6],
            [4, 8],
            [5, 5],
            [5, 7],
            [5, 8],
            [5, 7],
            [5, 5],
            [4, 8],
            [4, 6],
            [4, 5],
            [3, 7],
            [3, 5],
          ].map(([row, fret]) => ({ row, fret })),
          ask: ['C major, fifth position', 'Dó maior, quinta posição', 'Do mayor, quinta posición'],
          copy: [
            'Finger 1 is at fret 5; no open strings.',
            'O dedo 1 fica no traste 5; sem cordas soltas.',
            'El dedo 1 está en el traste 5; nada al aire.',
          ],
        },
        {
          copy: ['All of it at frets 5 to 8.', 'Tudo nos trastes 5 a 8.', 'Todo en los trastes 5 a 8.'],
          won: ['A shape that can move', 'Uma forma que se pode mover', 'Una forma que se puede mover'],
        },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'fifth',
        points: [
          [
            'The hand stayed at fret 5 all the way',
            'A mão ficou sempre no traste 5',
            'La mano ha seguido siempre en el traste 5',
          ],
          [
            'The thumb was still behind finger 2',
            'O polegar continuou atrás do dedo 2',
            'El pulgar ha seguido detrás del dedo 2',
          ],
        ],
      },
    ],
  },
  repeat: {
    piano: [
      ...twice(
        {
          notes: [7, 7, 7, 7, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 2, 2, 0],
          beats: [...eighths(16), 4],
          slow: 1.4,
          under: '43214321432143211',
          ask: ['One key, changing fingers', 'Uma tecla, dedos a mudar', 'Una tecla, cambiando dedos'],
          copy: [
            'Each finger slides off to let in the next.',
            'Retira o dedo para dar lugar ao seguinte.',
            'Retira el dedo para dejar sitio al siguiente.',
          ],
        },
        { won: ['Did every note speak?', 'Todas as notas falaram?', '¿Han hablado todas las notas?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'piano-hand',
        points: [
          [
            'The key came up between two notes',
            'A tecla subiu entre duas notas',
            'La tecla ha subido entre dos notas',
          ],
          ['The wrist stayed loose', 'O pulso ficou solto', 'La muñeca ha seguido suelta'],
        ],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [-3, 16, 16, 16, -3, 16, 16, 16, -8, 16, 16, 16, -3, 16, 16, 16, -3],
          beats: [...eighths(16), 4],
          slow: 1.4,
          under: 'pamipamipamipamip',
          on: '00000000000000000',
          ask: ['p a m i: the tremolo', 'p a m i: o trémulo', 'p a m i: el trémolo'],
          copy: [
            'Slow and even first; speed comes with time.',
            'Devagar e igual; a velocidade vem depois.',
            'Despacio e igual; la velocidad llega después.',
          ],
        },
        { won: ['Even, like rain?', 'Igual, como a chuva?', '¿Igual, como la lluvia?'] },
      ),
      {
        is: 'look',
        ask: ['Once more, and look', 'Outra vez, e repara', 'Otra vez, y fíjate'],
        picture: 'tremolo',
        points: [
          ['a, m and i were all as loud', 'a, m e i soaram todos igual', 'a, m e i han sonado todos igual'],
          [
            'The thumb came in time after i',
            'O polegar entrou a tempo depois do i',
            'El pulgar ha entrado a tiempo tras el i',
          ],
        ],
      },
    ],
  },
  leap: {
    piano: [
      ...twice(
        {
          notes: [-12, 0, 4, -12, 0, 4, -5, 2, 5, -12, 0, 4],
          beats: quarters(12),
          bar: 3,
          under: '531531521531',
          clef: 'bass',
          ask: ['Left hand: far and back', 'Mão esquerda: longe e volta', 'Izquierda: lejos y vuelta'],
          copy: [
            'Look where you land before you jump.',
            'Olha para onde vais antes de saltar.',
            'Mira adónde vas antes de saltar.',
          ],
        },
        { won: ['It landed without looking?', 'Já caiu certo sem olhares?', '¿Ya ha caído bien sin mirar?'] },
      ),
      {
        is: 'look',
        ask: ['Only the jump, five times', 'Só o salto, cinco vezes', 'Solo el salto, cinco veces'],
        picture: 'piano-hand',
        points: [
          ['The arm moved in a low curve', 'O braço fez uma curva baixa', 'El brazo ha hecho una curva baja'],
          [
            'The hand was there before the beat',
            'A mão chegou antes do tempo',
            'La mano ha llegado antes del pulso',
          ],
        ],
      },
    ],
    guitar: [
      ...twice(
        {
          notes: [19, 21, 21, 23, 24, 23, 21, 21, 19],
          beats: [1, 1, 1, 1, 1, 1, 1, 1, 4],
          under: 'imimimimi',
          on: '131343131',
          stops: [
            [5, 3],
            [5, 5],
            [5, 5],
            [5, 7],
            [5, 8],
            [5, 7],
            [5, 5],
            [5, 5],
            [5, 3],
          ].map(([row, fret]) => ({ row, fret })),
          ask: ['Move up on one string', 'Sobe por uma só corda', 'Sube por una sola cuerda'],
          copy: [
            'Finger 1 slides along; the thumb goes too.',
            'O dedo 1 desliza; o polegar vai com ele.',
            'El dedo 1 se desliza; el pulgar va con él.',
          ],
        },
        {
          copy: ['All of it on string 1.', 'Tudo na corda 1.', 'Todo en la cuerda 1.'],
          won: ['Could you hear the move?', 'Ouviu-se a mudança?', '¿Se ha oído el cambio?'],
        },
      ),
      {
        is: 'look',
        ask: ['Only the move, five times', 'Só a mudança, cinco vezes', 'Solo el cambio, cinco veces'],
        picture: 'move',
        points: [
          [
            'The finger stayed light on the string',
            'O dedo ficou leve na corda',
            'El dedo ha seguido ligero en la cuerda',
          ],
          [
            'The whole hand moved at once',
            'A mão toda mudou de uma vez',
            'La mano entera se ha movido a la vez',
          ],
        ],
      },
    ],
  },
  plan: {
    piano: [
      {
        is: 'look',
        later: true,
        ask: ['A piece in 10 minutes', 'Uma peça em 10 minutos', 'Una pieza en 10 minutos'],
        picture: 'slow',
        points: [
          [
            'Two bars, one hand, half the speed',
            'Dois compassos, uma mão, metade do andamento',
            'Dos compases, una mano, media velocidad',
          ],
          [
            'Three times right, then the other hand',
            'Três vezes certo, depois a outra mão',
            'Tres veces bien, luego la otra mano',
          ],
          ['Both hands, slower still', 'As duas mãos, ainda mais devagar', 'Las dos manos, aún más despacio'],
        ],
      },
      {
        is: 'look',
        later: true,
        ask: ['And tomorrow, this', 'E amanhã, isto', 'Y mañana, esto'],
        picture: 'slow',
        points: [
          [
            'Begin with the hardest bar',
            'Começa pelo compasso mais difícil',
            'Empieza por el compás más difícil',
          ],
          ['Join it to the bar before', 'Junta-lhe o compasso anterior', 'Júntale el compás anterior'],
          [
            'Play it whole once, for someone',
            'Toca-a inteira uma vez, para alguém',
            'Tócala entera una vez, para alguien',
          ],
        ],
      },
      {
        is: 'look',
        later: true,
        ask: ['When it goes wrong', 'Quando corre mal', 'Cuando sale mal'],
        picture: 'slow',
        points: [
          [
            'Find the two notes where it breaks',
            'Encontra as duas notas onde falha',
            'Busca las dos notas donde falla',
          ],
          [
            'Play only those, three times, slowly',
            'Toca só essas, três vezes, devagar',
            'Toca solo esas, tres veces, despacio',
          ],
          [
            'Now the whole bar, with those two in it',
            'Agora o compasso inteiro, com essas duas',
            'Ahora el compás entero, con esas dos',
          ],
        ],
      },
    ],
    guitar: [
      {
        is: 'look',
        later: true,
        ask: ['A piece in 10 minutes', 'Uma peça em 10 minutos', 'Una pieza en 10 minutos'],
        picture: 'slow',
        points: [
          [
            'Two bars, choosing every finger',
            'Dois compassos, a escolher cada dedo',
            'Dos compases, eligiendo cada dedo',
          ],
          [
            'Three times right, at half the speed',
            'Três vezes certo, a metade do andamento',
            'Tres veces bien, a media velocidad',
          ],
          [
            'The tune alone, then with the bass',
            'Só a melodia, depois com o baixo',
            'Solo la melodía, luego con el bajo',
          ],
        ],
      },
      {
        is: 'look',
        later: true,
        ask: ['And tomorrow, this', 'E amanhã, isto', 'Y mañana, esto'],
        picture: 'slow',
        points: [
          [
            'Begin with the hardest bar',
            'Começa pelo compasso mais difícil',
            'Empieza por el compás más difícil',
          ],
          ['Join it to the bar before', 'Junta-lhe o compasso anterior', 'Júntale el compás anterior'],
          [
            'Play it whole once, for someone',
            'Toca-a inteira uma vez, para alguém',
            'Tócala entera una vez, para alguien',
          ],
        ],
      },
      {
        is: 'look',
        later: true,
        ask: ['When it goes wrong', 'Quando corre mal', 'Cuando sale mal'],
        picture: 'slow',
        points: [
          [
            'Find the two notes where it breaks',
            'Encontra as duas notas onde falha',
            'Busca las dos notas donde falla',
          ],
          [
            'Play only those, three times, slowly',
            'Toca só essas, três vezes, devagar',
            'Toca solo esas, tres veces, despacio',
          ],
          [
            'Now the whole bar, with those two in it',
            'Agora o compasso inteiro, com essas duas',
            'Ahora el compás entero, con esas dos',
          ],
        ],
      },
    ],
  },
};
/** What a line needs in view, in half steps below and above the lesson's C. */
export const spanOf = (notes: readonly Sound[]) => {
  const all = notes.filter((n) => n !== null);
  return { under: Math.max(0, -Math.min(...all)), over: Math.max(12, ...all) };
};
