import { keyChords, panelKeyFor, relativeKey } from '../components/explore/progression/progressionModel';
import { getPitchClass as pc } from '../core/constants/notes';
import type { Chord, Note, PitchedNote, ScaleType } from '../core/types/music';
import type { MusicKey } from '../core/utils/progression';
import { classicalDescendingNotes, classicalDescendingType } from '../core/utils/classicalScale';
import { keySignatureForScale, scaleDegreeLabels } from '../core/utils/degreeSpelling';
import { BAND } from './front/band';
import { midi, mod, otherName, position } from './music';
import type { Subject } from './session';
import type { useWords } from './words';

type Words = ReturnType<typeof useWords>;
/** What "Explain this" says: first of what is on the instrument, then of all things like it. */
export interface Explained {
  now: string[];
  ever: string[];
}
/** A row of names; a dot never begins a line. */
const dots = (xs: readonly string[]) => xs.join('\u00a0· ');
const BAND_CHORDS = BAND.join('\u00a0');

function aNote({ w, noteName }: Words, note: PitchedNote, piano: boolean): string[] {
  const at = position(note);
  const hertz = Math.round(440 * 2 ** ((midi(note) - 69) / 12));
  const other = otherName(note);
  return [
    w(
      `${at} makes the air shake about ${hertz} times a second. The faster it shakes, the higher the note.`,
      `${at} faz o ar vibrar cerca de ${hertz} vezes por segundo. Quanto mais depressa vibra, mais aguda é a nota.`,
      `${at} hace vibrar el aire unas ${hertz} veces por segundo. Cuanto más rápido vibra, más aguda es la nota.`,
    ),
    piano
      ? w(
          'The number says how high it is: C4 is in the middle of the piano, and C5 is one octave higher.',
          'O número diz a altura: C4 fica a meio do piano, e C5 uma oitava acima.',
          'El número dice la altura: C4 está en el centro del piano, y C5 una octava más arriba.',
        )
      : w(
          'The number says how high it is: C4 is one octave higher than C3.',
          'O número diz a altura: C4 fica uma oitava acima de C3.',
          'El número dice la altura: C4 está una octava por encima de C3.',
        ),
    ...(other
      ? [
          w(
            `It has two names, ${noteName(note)} and ${noteName(other)}: one place, one sound.`,
            `Tem dois nomes, ${noteName(note)} e ${noteName(other)}: um só sítio, um só som.`,
            `Tiene dos nombres, ${noteName(note)} y ${noteName(other)}: un solo lugar, un solo sonido.`,
          ),
        ]
      : []),
  ];
}
function anInterval({ w, noteName, distance, halfSteps }: Words, [low, high]: readonly Note[], size: number) {
  const name = distance(size).toLocaleLowerCase();
  return [
    w(
      `From ${noteName(low)} up to ${noteName(high)}: ${halfSteps(size)}. That distance has a name: ${name}.`,
      `De ${noteName(low)} até ${noteName(high)}, a subir: ${halfSteps(size)}. Essa distância tem um nome: ${name}.`,
      `De ${noteName(low)} a ${noteName(high)}, hacia arriba: ${halfSteps(size)}. Esa distancia tiene un nombre: ${name}.`,
    ),
  ];
}
function aChord({ w, noteName, halfSteps }: Words, name: string, chord: Chord, bass: string) {
  const [root, ...rest] = chord.notes;
  const far = (n: Note) => mod(pc(n) - pc(root));
  const third = chord.notes[1] && noteName(chord.notes[1]);
  const [major, minor] = [chord.quality === 'major', chord.quality === 'minor'];
  return [
    w(
      `${name} has ${chord.notes.length} notes: ${dots(chord.notes.map(noteName))}.`,
      `${name} tem ${chord.notes.length} notas: ${dots(chord.notes.map(noteName))}.`,
      `${name} tiene ${chord.notes.length} notas: ${dots(chord.notes.map(noteName))}.`,
    ),
    // Past the seventh the distances are counted over the octave: they say more to the ear than to the eye.
    ...(rest.length && rest.length < 4
      ? [
          w('Up from ', 'De ', 'Desde ') +
            noteName(root) +
            w(': ', ' para cima: ', ' hacia arriba: ') +
            rest
              .map((n, i) => (i ? far(n) : halfSteps(far(n))) + w(' to ', ' até ', ' hasta ') + noteName(n))
              .join(', ') +
            '.',
        ]
      : []),
    ...(major
      ? [
          w(
            `${third} is what makes it major. One half step lower, and it would be minor.`,
            `É ${third} que o torna maior. Meio-tom mais abaixo, e seria menor.`,
            `Es ${third} lo que lo hace mayor. Un semitono más abajo, y sería menor.`,
          ),
        ]
      : minor
        ? [
            w(
              `${third} is what makes it minor. One half step higher, and it would be major.`,
              `É ${third} que o torna menor. Meio-tom mais acima, e seria maior.`,
              `Es ${third} lo que lo hace menor. Un semitono más arriba, y sería mayor.`,
            ),
          ]
        : []),
    bass,
  ];
}
function aScale({ w, noteName }: Words, root: Note, scale: ScaleType, line: readonly PitchedNote[]) {
  const steps = line.slice(1).map((n, i) => midi(n) - midi(line[i]));
  const size = (n: number) =>
    ({
      1: w('half', 'meio-tom', 'semitono'),
      2: w('whole', 'tom', 'tono'),
      3: w('one and a half', 'tom e meio', 'tono y medio'),
      4: w('two whole', 'dois tons', 'dos tonos'),
    })[n] ?? String(n / 2);
  const degrees = scaleDegreeLabels(root, line.slice(0, -1)).map((d) =>
    d.replace('R', '1').replaceAll('b', '♭').replaceAll('#', '♯'),
  );
  const down = classicalDescendingType(scale) === scale ? [] : classicalDescendingNotes(root, scale);
  return [
    w('From home to home: ', 'De casa a casa: ', 'De casa a casa: ') + dots(line.map(noteName)) + '.',
    w('The steps between them: ', 'Os passos entre elas: ', 'Los pasos entre ellas: ') +
      dots(steps.map(size)) +
      '.',
    ...(down.length
      ? [
          w(
            'On the way down two notes are a half step lower: ',
            'A descer, duas notas ficam meio-tom mais abaixo: ',
            'Al bajar, dos notas quedan un semitono más abajo: ',
          ) +
            noteName(down[6]) +
            w(' and ', ' e ', ' y ') +
            noteName(down[5]) +
            w(', as in the natural minor.', ', como na menor natural.', ', como en la menor natural.'),
        ]
      : []),
    w(
      'The steps make the scale: begin on another note, with the same steps, and it is the same scale, higher or lower.',
      'São os passos que fazem a escala: começa noutra nota, com os mesmos passos, e tens a mesma escala, mais acima ou mais abaixo.',
      'Los pasos hacen la escala: empieza en otra nota, con los mismos pasos, y tienes la misma escala, más arriba o más abajo.',
    ),
    ...(degrees.some((d) => /[♯♭]/.test(d))
      ? [
          w('Beside the major scale: ', 'Ao lado da escala maior: ', 'Al lado de la escala mayor: ') +
            degrees.join(' ') +
            w(
              '. ♭ is a half step lower, ♯ a half step higher.',
              '. ♭ é meio-tom abaixo, ♯ meio-tom acima.',
              '. ♭ es un semitono más abajo, ♯ un semitono más arriba.',
            ),
        ]
      : []),
  ];
}
const SHARPS = 'FCGDAEB';
function aKey({ w, noteName, noteLabel }: Words, root: Note, scale: ScaleType) {
  const signs = keySignatureForScale(root, scale);
  const { key } = panelKeyFor(root, scale);
  const other = relativeKey(key);
  const another =
    noteLabel(other.root) +
    (other.mode === 'major' ? w(' major', ' maior', ' mayor') : w(' minor', ' menor', ' menor'));
  const flats = signs?.type === 'b';
  const names = [...(flats ? [...SHARPS].reverse() : SHARPS)]
    .slice(0, signs?.count ?? 0)
    .map((n) => noteName({ natural: n as Note['natural'], accidental: flats ? 'b' : '#' }));
  const one = names.length === 1;
  const kind = flats
    ? one
      ? w('flat', 'bemol', 'bemol')
      : w('flats', 'bemóis', 'bemoles')
    : one
      ? w('sharp', 'sustenido', 'sostenido')
      : w('sharps', 'sustenidos', 'sostenidos');
  return [
    w(
      `Home is ${noteName(root)}: the music goes away from it and comes back.`,
      `A casa é ${noteName(root)}: a música afasta-se dela e regressa.`,
      `La casa es ${noteName(root)}: la música se aleja de ella y vuelve.`,
    ),
    names.length
      ? w(
          `It has ${names.length} ${kind}: ${dots(names)}. They are written at the start of each staff, and count until the key changes. A natural sign stops one of them, only until the bar ends.`,
          `Tem ${names.length} ${kind}: ${dots(names)}. Escrevem-se no início de cada pauta, e valem até o tom mudar. Um bequadro suspende um deles, só até ao fim do compasso.`,
          `Tiene ${names.length} ${kind}: ${dots(names)}. Se escriben al principio de cada pentagrama, y valen hasta que cambie el tono. Un becuadro anula uno de ellos, solo hasta el final del compás.`,
        )
      : w(
          'It has no sharps and no flats.',
          'Não tem sustenidos nem bemóis.',
          'No tiene sostenidos ni bemoles.',
        ),
    w(
      `${another} has the same notes, with another home.`,
      `${another} tem as mesmas notas, com outra casa.`,
      `${another} tiene las mismas notas, con otra casa.`,
    ),
  ];
}
/** "I · V · vi · IV", if every one is a chord of the key just as the key makes it. */
export function numerals(chords: readonly Chord[], key: MusicKey): string[] | null {
  const own = keyChords(key);
  const found = chords.map(
    (c) =>
      !c.bassNote &&
      own.find((o) => pc(o.chord.root) === pc(c.root) && o.chord.quality === c.quality)?.numeral,
  );
  return found.every((n): n is string => !!n) ? found : null;
}
function someChords({ w }: Words, chords: readonly Chord[], key: MusicKey, fit: string) {
  if (!chords.length)
    return [
      w(
        'There are no chords here yet. Press ＋ to choose the first one.',
        'Ainda não há acordes aqui. Carrega em ＋ para escolheres o primeiro.',
        'Todavía no hay acordes aquí. Pulsa ＋ para elegir el primero.',
      ),
    ];
  const row = numerals(chords, key);
  return [
    fit,
    ...(row
      ? [
          w(
            'Their numbers in the key: ',
            'Os seus números na tonalidade: ',
            'Sus números en la tonalidad: ',
          ) +
            dots(row) +
            '.',
        ]
      : []),
  ].filter(Boolean);
}

export interface Shown {
  topic: Subject;
  piano: boolean;
  /** A question is open: nothing said here may answer it. */
  asking: boolean;
  name: string;
  notes: readonly PitchedNote[];
  key: Note;
  scale: ScaleType;
  interval: number;
  chord: Chord;
  bass: string;
  chords: readonly Chord[];
  chordsKey: MusicKey;
  fit: string;
}
/** About what one of Explore's tools shows. */
export function explained(words: Words, s: Shown): Explained {
  const { w } = words;
  const now = {
    notes: () => aNote(words, s.notes[0], s.piano),
    intervals: () => anInterval(words, s.notes, s.interval),
    chords: () => aChord(words, s.name, s.chord, s.bass),
    scales: () => aScale(words, s.key, s.scale, s.notes),
    keys: () => aKey(words, s.key, s.scale),
    progressions: () => someChords(words, s.chords, s.chordsKey, s.fit),
  }[s.topic];
  const ever: Record<Subject, string[]> = {
    notes: [
      w(
        'From one C to the next there are only 12 notes. Then the same 12 names begin again, higher: that is why there is more than one C.',
        'De um Dó (C) ao seguinte há só 12 notas. Depois recomeçam os mesmos 12 nomes, mais agudos: por isso há mais do que um Dó.',
        'De un do (C) al siguiente solo hay 12 notas. Después vuelven a empezar los mismos 12 nombres, más agudos: por eso hay más de un do.',
      ),
    ],
    intervals: [
      w(
        'An interval is how far apart two notes are. It is counted in half steps: ',
        'Um intervalo é a distância entre duas notas. Conta-se em meios-tons: ',
        'Un intervalo es la distancia entre dos notas. Se cuenta en semitonos: ',
      ) +
        (s.piano
          ? w(
              'one is from a key to the very next, black or white.',
              'um vai de uma tecla à seguinte, branca ou preta.',
              'uno va de una tecla a la siguiente, blanca o negra.',
            )
          : w('one is one fret.', 'um é um traste.', 'uno es un traste.')),
      w(
        'The same distance sounds alike wherever it begins. That is how you know a tune, however high it is sung.',
        'A mesma distância soa parecida, comece onde começar. É por isso que reconheces uma melodia, seja cantada mais alto ou mais baixo.',
        'La misma distancia suena parecida, empiece donde empiece. Por eso reconoces una melodía, se cante más aguda o más grave.',
      ),
    ],
    chords: [
      w(
        'A chord is a few notes heard together, most often three or four. It takes its name from the note it is built on, the root.',
        'Um acorde são algumas notas ouvidas ao mesmo tempo, quase sempre três ou quatro. O nome vem da nota sobre a qual é construído, a fundamental.',
        'Un acorde son varias notas que suenan a la vez, casi siempre tres o cuatro. Su nombre viene de la nota sobre la que se construye, la fundamental.',
      ),
      w(
        'Any of its notes can be the lowest. The chord is the same, and sounds a little different.',
        'Qualquer das suas notas pode ser a mais grave. O acorde é o mesmo, e soa um pouco diferente.',
        'Cualquiera de sus notas puede ser la más grave. El acorde es el mismo, y suena un poco distinto.',
      ),
    ],
    scales: [
      w(
        'A scale is a set of notes in order, from a home note to the same note an octave higher. Tunes and solos are made from it.',
        'Uma escala é um conjunto de notas por ordem, de uma nota que é a casa até à mesma nota uma oitava acima. É com ela que se fazem melodias e solos.',
        'Una escala es un conjunto de notas en orden, desde una nota que es la casa hasta la misma nota una octava más arriba. Con ella se hacen melodías y solos.',
      ),
    ],
    keys: [
      w(
        'A key is the family of notes a piece is made from, with one of them as its home, the tonic.',
        'Uma tonalidade é a família de notas com que se faz uma peça, com uma delas como casa, a tónica.',
        'Una tonalidad es la familia de notas con la que se hace una pieza, con una de ellas como casa, la tónica.',
      ),
      w(
        'The chords with numbers use only notes of the key, so they go well together.',
        'Os acordes com números usam só notas da tonalidade, por isso combinam bem.',
        'Los acordes con números usan solo notas de la tonalidad, por eso combinan bien.',
      ),
      w(
        'On the circle, two neighbours share all their notes but one.',
        'No círculo, duas vizinhas têm todas as notas em comum, menos uma.',
        'En el círculo, dos vecinas comparten todas las notas menos una.',
      ),
    ],
    progressions: [
      w(
        'A progression is chords one after another. Most leave home, the chord I, and come back to it, at their end or as they begin again: that carries a song along.',
        'Uma progressão são acordes uns a seguir aos outros. Quase todas saem de casa, o acorde I, e voltam a ele, no fim ou ao recomeçar: é isso que leva uma canção para a frente.',
        'Una progresión son acordes uno tras otro. Casi todas salen de casa, el acorde I, y vuelven a él, al final o al empezar otra vez: eso lleva una canción hacia delante.',
      ),
      w(
        'A number says a chord’s place in the key: capitals are major, small letters minor, and ° is diminished. The same numbers in another key are the same chord progression, higher or lower.',
        'Um número diz o lugar do acorde na tonalidade: maiúsculas são maiores, minúsculas menores, e ° é diminuto. Os mesmos números noutra tonalidade são a mesma progressão, mais acima ou mais abaixo.',
        'Un número dice el lugar del acorde en la tonalidad: las mayúsculas son mayores, las minúsculas menores, y ° es disminuido. Los mismos números en otra tonalidad son la misma progresión, más arriba o más abajo.',
      ),
    ],
  };
  return { now: s.asking ? [] : now(), ever: ever[s.topic] };
}

/** About the band, and about the learner's own song (front/band.ts): both are in G major. */
export function explainedPlay({ w, noteName, keyName }: Words, free: 'along' | 'chords'): Explained {
  const names = (letters: string) =>
    [...letters].map((natural) => noteName({ natural: natural as Note['natural'], accidental: '' }));
  const fSharp = noteName({ natural: 'F', accidental: '#' });
  const [g, a, b, c, d, e] = names('GABCDE');
  const gMajor = keyName({ natural: 'G', accidental: '' }, 'major');
  return free === 'along'
    ? {
        now: [
          w(
            `The band goes round four chords, ${BAND_CHORDS}. All of them are made with the notes of one key, ${gMajor}.`,
            `A banda dá voltas a quatro acordes, ${BAND_CHORDS}. São todos feitos com as notas de uma só tonalidade, ${gMajor}.`,
            `La banda da vueltas a cuatro acordes, ${BAND_CHORDS}. Todos están hechos con las notas de una sola tonalidad, ${gMajor}.`,
          ),
          w(
            `The marked notes are five of that key: ${dots([g, a, b, d, e])}. They are the major pentatonic scale of ${g}.`,
            `As notas marcadas são cinco dessa tonalidade: ${dots([g, a, b, d, e])}. São a escala pentatónica maior de ${g}.`,
            `Las notas marcadas son cinco de esa tonalidad: ${dots([g, a, b, d, e])}. Son la escala pentatónica mayor de ${g}.`,
          ),
          w(
            `The two left out, ${c} and ${fSharp}, are the ones that clash most easily. The five are a good place to begin: the light ones are in the chord that is sounding, and rest there; the others want to move.`,
            `As duas que ficam de fora, ${c} e ${fSharp}, são as que chocam mais facilmente. As cinco são um bom começo: as claras estão no acorde que soa, e descansam nele; as outras pedem para seguir.`,
            `Las dos que quedan fuera, ${c} y ${fSharp}, son las que chocan más fácilmente. Las cinco son un buen comienzo: las claras están en el acorde que suena, y descansan en él; las otras piden seguir.`,
          ),
        ],
        ever: [
          w(
            'Making something up over a band is called improvising. Begin with one note, then two, and leave silences.',
            'Inventar por cima de uma banda chama-se improvisar. Começa com uma nota, depois duas, e deixa silêncios.',
            'Inventar sobre una banda se llama improvisar. Empieza con una nota, luego dos, y deja silencios.',
          ),
        ],
      }
    : {
        now: [
          w(
            `These five chords are made with the notes of one key, ${gMajor}. That is why they go together, in any order.`,
            `Estes cinco acordes são feitos com as notas de uma só tonalidade, ${gMajor}. É por isso que combinam, por qualquer ordem.`,
            `Estos cinco acordes están hechos con las notas de una sola tonalidad, ${gMajor}. Por eso combinan, en cualquier orden.`,
          ),
          w(
            'G, C and D are major. Em and Am are minor: the small m says so.',
            'G, C e D são maiores. Em e Am são menores: é o que diz o m pequeno.',
            'G, C y D son mayores. Em y Am son menores: lo dice la m pequeña.',
          ),
          w(
            'G is home. End your song on it, and it sounds finished.',
            'G é a casa. Acaba nele a tua canção, e ela soa terminada.',
            'G es la casa. Acaba en él tu canción, y sonará terminada.',
          ),
        ],
        ever: [
          w(
            'Many songs go round only three or four chords, again and again.',
            'Muitas canções dão voltas a três ou quatro acordes apenas.',
            'Muchas canciones dan vueltas a solo tres o cuatro acordes.',
          ),
        ],
      };
}
