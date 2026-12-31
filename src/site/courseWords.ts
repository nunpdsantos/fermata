/**
 * What the public pages say of each lesson of the course, one sentence each,
 * and of each skill. The names are the course's own (course.ts, skills.ts);
 * only these sentences are the pages'. Each says what is done in the lesson,
 * as its own file has it (src/studio/lesson/). Typed by the lesson's id: a new
 * lesson without its sentence does not compile.
 */
import type { Said } from '../studio/front/course';
import type { LessonId } from '../studio/lesson/place';
import type { SkillId } from '../studio/practice/skills';

export const LESSON_LINES: Record<'tune' | Exclude<LessonId, 'key'>, Said> = {
  // Grade 1 · Hear and play
  tune: [
    'Play the first line of “Ode to Joy” by following the green key, or the green dot on the guitar.',
    'Toca a primeira linha da «Ode à Alegria» seguindo a tecla verde, ou o ponto verde na guitarra.',
    'Toca la primera línea del «Himno de la alegría» siguiendo la tecla verde, o el punto verde en la guitarra.',
  ],
  high: ['Hear two notes and say which one is higher.', 'Ouve duas notas e diz qual é a mais aguda.', 'Oye dos notas y di cuál es la más aguda.'],
  beat: ['Tap a drum and keep the beat even.', 'Bate num tambor e mantém a pulsação certa.', 'Marca en un tambor y mantén el pulso igual.'],
  long: ['Hold a key for one, two or four beats.', 'Segura uma tecla durante um, dois ou quatro tempos.', 'Mantén una tecla durante uno, dos o cuatro tiempos.'],
  names: ['Learn the seven names and find them on the instrument.', 'Aprende os sete nomes e encontra-os no instrumento.', 'Aprende los siete nombres y encuéntralos en el instrumento.'],
  ear: ['Work out “Frère Jacques” from what you hear.', 'Descobre o «Frère Jacques» pelo que ouves.', 'Saca «Frère Jacques» por lo que oyes.'],
  // Grade 1 · First notes
  staff: ['See a tune written down as you play it.', 'Vê uma melodia a ser escrita enquanto a tocas.', 'Mira cómo se escribe una melodía mientras la tocas.'],
  guide: ['Learn two notes on the staff and count from them.', 'Aprende duas notas na pauta e conta a partir delas.', 'Aprende dos notas en el pentagrama y cuenta desde ellas.'],
  five: ['Read five notes, then a tune made of them.', 'Lê cinco notas e depois uma melodia feita com elas.', 'Lee cinco notas y luego una melodía hecha con ellas.'],
  skip: ['See whether the tune moves to the next note or jumps over one.', 'Vê se a melodia vai à nota seguinte ou salta uma.', 'Mira si la melodía va a la nota siguiente o salta una.'],
  time: ['Read quarter, half and whole notes and play them with the beat.', 'Lê semínimas, mínimas e semibreves e toca-as a tempo.', 'Lee negras, blancas y redondas y tócalas a tiempo.'],
  page: ['Read a tune of four lines from the first note to the last.', 'Lê uma melodia de quatro linhas, da primeira nota à última.', 'Lee una melodía de cuatro líneas, de la primera nota a la última.'],
  // Grade 1 · Keeping time
  eighth: ['Fit two notes into one beat.', 'Faz caber duas notas num tempo.', 'Haz que quepan dos notas en un tiempo.'],
  rest: ['Count the beats where nothing sounds.', 'Conta os tempos em que nada soa.', 'Cuenta los tiempos en los que no suena nada.'],
  three: ['Feel the difference between three beats and four.', 'Sente a diferença entre três e quatro tempos.', 'Siente la diferencia entre tres y cuatro tiempos.'],
  dot: ['Play the long note and the quick one after it, as in “Ode to Joy”.', 'Toca a nota longa e a rápida que vem a seguir, como na «Ode à Alegria».', 'Toca la nota larga y la rápida que la sigue, como en el «Himno de la alegría».'],
  copy: ['Hear a rhythm and tap it back.', 'Ouve um ritmo e repete-o no tambor.', 'Oye un ritmo y repítelo en el tambor.'],
  dance: ['Play a tune in three, with a small band behind you.', 'Toca uma melodia a três tempos, com uma pequena banda.', 'Toca una melodía a tres tiempos, con una pequeña banda.'],
  // Grade 1 · Scales and keys
  more: ['Read a whole octave and play “Twinkle, Twinkle”.', 'Lê uma oitava inteira e toca «Brilha, brilha, estrelinha».', 'Lee una octava entera y toca «Estrellita, ¿dónde estás?».'],
  half: ['Find the smallest distance between two notes, and twice that.', 'Encontra a menor distância entre duas notas, e o dobro dela.', 'Encuentra la menor distancia entre dos notas, y el doble.'],
  black: ['Learn both names of the notes in between.', 'Aprende os dois nomes das notas do meio.', 'Aprende los dos nombres de las notas intermedias.'],
  scale: ['Build it step by step, from two different notes.', 'Constrói-a passo a passo, a partir de duas notas diferentes.', 'Constrúyela paso a paso, desde dos notas distintas.'],
  minor: ['Change one note and hear the tune turn darker.', 'Muda uma nota e ouve a melodia ficar mais escura.', 'Cambia una nota y oye cómo se oscurece la melodía.'],
  sign: ['Read a key signature and play one tune in two keys.', 'Lê uma armação de clave e toca a mesma melodia em duas tonalidades.', 'Lee una armadura y toca la misma melodía en dos tonalidades.'],
  // Grade 2 · Intervals
  count: ['Count the distance from one note to another.', 'Conta a distância de uma nota a outra.', 'Cuenta la distancia de una nota a otra.'],
  third: ['Tell a major third from a minor one, by ear and by hand.', 'Distingue uma terceira maior de uma menor, de ouvido e a tocar.', 'Distingue una tercera mayor de una menor, de oído y tocando.'],
  fifth: ['Know them by the tunes that begin with them.', 'Reconhece-as pelas melodias que começam com elas.', 'Reconócelas por las melodías que empiezan con ellas.'],
  wide: ['Play and hear sixths, sevenths and octaves.', 'Toca e ouve sextas, sétimas e oitavas.', 'Toca y oye sextas, séptimas y octavas.'],
  guess: ['Name an interval without seeing it.', 'Diz o nome de um intervalo sem o ver.', 'Di el nombre de un intervalo sin verlo.'],
  work: ['Find “Happy Birthday” by ear, note by note.', 'Encontra o «Parabéns a você» de ouvido, nota a nota.', 'Encuentra «Cumpleaños feliz» de oído, nota a nota.'],
  // Grade 2 · Chords
  triad: ['Put three notes together and play them with one press.', 'Junta três notas e toca-as de uma só vez.', 'Junta tres notas y tócalas de una sola vez.'],
  mood: ['Move the middle note and turn major into minor.', 'Mexe a nota do meio e passa de maior a menor.', 'Mueve la nota del medio y pasa de mayor a menor.'],
  home: ['Hear which chord sounds like the end.', 'Ouve que acorde soa a fim.', 'Oye qué acorde suena a final.'],
  change: ['Go from one chord to the next without losing the beat.', 'Passa de um acorde ao seguinte sem perder a pulsação.', 'Pasa de un acorde al siguiente sin perder el pulso.'],
  under: ['Choose the chord that fits each part of a tune.', 'Escolhe o acorde que serve a cada parte da melodia.', 'Elige el acorde que va con cada parte de la melodía.'],
  song: ['Play the chords and the tune of “When the Saints”, with a band.', 'Toca os acordes e a melodia de «When the Saints», com uma banda.', 'Toca los acordes y la melodía de «When the Saints», con una banda.'],
  // Grade 2 · Melody and bass
  bass: ['Read the bass clef on the piano, or play the low strings with your thumb.', 'Lê a clave de Fá no piano, ou toca as cordas graves com o polegar.', 'Lee la clave de Fa en el piano, o toca las cuerdas graves con el pulgar.'],
  turns: ['One hand plays, then the other; on the guitar, fingers and thumb.', 'Toca uma mão e depois a outra; na guitarra, os dedos e o polegar.', 'Toca una mano y luego la otra; en la guitarra, los dedos y el pulgar.'],
  both: ['Play two notes at once, then a tune over one long bass note.', 'Toca duas notas ao mesmo tempo, e uma melodia sobre uma nota longa no baixo.', 'Toca dos notas a la vez, y una melodía sobre una nota larga en el bajo.'],
  walk: ['Keep the bass going under “Twinkle, Twinkle”.', 'Mantém o baixo a andar por baixo de «Brilha, brilha, estrelinha».', 'Mantén el bajo en marcha bajo «Estrellita, ¿dónde estás?».'],
  waltz: ['Play a low note and two chords: one, two, three.', 'Toca uma nota grave e dois acordes: um, dois, três.', 'Toca una nota grave y dos acordes: un, dos, tres.'],
  piece: ['Learn a hand at a time, then put them together.', 'Aprende uma mão de cada vez e depois junta-as.', 'Aprende una mano cada vez y luego júntalas.'],
  // Grade 3 · Minor keys
  lead: ['Raise one note so that the scale leads home.', 'Sobe uma nota para a escala levar a casa.', 'Sube una nota para que la escala lleve a casa.'],
  dim: ['Meet the diminished chord and hear where it wants to go.', 'Conhece o acorde diminuto e ouve para onde quer ir.', 'Conoce el acorde disminuido y oye adónde quiere ir.'],
  turn: ['Play the same three notes with another one at the bottom.', 'Toca as mesmas três notas com outra em baixo.', 'Toca las mismas tres notas con otra abajo.'],
  dusk: ['Use the three main chords of a minor key.', 'Usa os três acordes principais de uma tonalidade menor.', 'Usa los tres acordes principales de una tonalidad menor.'],
  swing: ['Count 6/8, 9/8 and 12/8.', 'Conta 6/8, 9/8 e 12/8.', 'Cuenta 6/8, 9/8 y 12/8.'],
  circle: ['See how each key adds one sharp or one flat to the last.', 'Vê como cada tonalidade junta um sustenido ou um bemol à anterior.', 'Mira cómo cada tonalidad añade un sostenido o un bemol a la anterior.'],
  // Grade 3 · Read and count
  grand: ['Read high notes on one staff and low notes on the other, in two clefs.', 'Lê notas agudas numa pauta e graves na outra, em duas claves.', 'Lee notas agudas en un pentagrama y graves en el otro, en dos claves.'],
  clefs: ['Read the clef that violas and cellos use.', 'Lê a clave que as violas de arco e os violoncelos usam.', 'Lee la clave que usan las violas y los violonchelos.'],
  sixth: ['Turn a third over and get a sixth.', 'Inverte uma terceira e obtém uma sexta.', 'Invierte una tercera y obtén una sexta.'],
  gallop: ['Read sixteenth notes and the rhythm that gallops.', 'Lê semicolcheias e o ritmo que galopa.', 'Lee semicorcheas y el ritmo que galopa.'],
  trio: ['Play triplets, as in the “Moonlight” Sonata.', 'Toca tercinas, como na Sonata «ao Luar».', 'Toca tresillos, como en la Sonata «Claro de luna».'],
  off: ['Play between the beats, as ragtime does.', 'Toca entre as pulsações, como no ragtime.', 'Toca entre los pulsos, como en el ragtime.'],
  // Grade 4 · New sounds
  melodic: ['Raise two notes going up and leave them plain coming down.', 'Sobe duas notas ao subir e deixa-as como eram ao descer.', 'Sube dos notas al subir y déjalas como eran al bajar.'],
  tones: ['Play the chromatic scale and the whole-tone scale.', 'Toca a escala cromática e a escala de tons inteiros.', 'Toca la escala cromática y la escala de tonos enteros.'],
  aug: ['Add the augmented chord, the one that floats.', 'Junta o acorde aumentado, o que fica a flutuar.', 'Añade el acorde aumentado, el que queda flotando.'],
  seventh: ['Hear and play sevenths, and the interval that halves the octave.', 'Ouve e toca sétimas, e o intervalo que divide a oitava ao meio.', 'Oye y toca séptimas, y el intervalo que parte la octava en dos.'],
  pulse: ['Read 2/2, 3/2 and 3/8, where the beat is another note.', 'Lê 2/2, 3/2 e 3/8, em que o tempo é outra figura.', 'Lee 2/2, 3/2 y 3/8, donde el tiempo es otra figura.'],
  ground: ['Follow the lowest notes, and play the bass of Pachelbel’s Canon.', 'Segue as notas mais graves e toca o baixo do Cânone de Pachelbel.', 'Sigue las notas más graves y toca el bajo del Canon de Pachelbel.'],
  // Grade 4 · Ways to play
  touch: ['Read the signs for loud, soft, short and joined.', 'Lê os sinais de forte, suave, curto e ligado.', 'Lee los signos de fuerte, suave, corto y ligado.'],
  shift: ['Play one tune from another note, with the right signs.', 'Toca uma melodia a partir de outra nota, com os sinais certos.', 'Toca una melodía desde otra nota, con los signos correctos.'],
  broken: ['Play a chord one note at a time, as Mozart’s left hand does.', 'Toca um acorde nota a nota, como a mão esquerda de Mozart.', 'Toca un acorde nota a nota, como la mano izquierda de Mozart.'],
  round: ['Play a round against a second voice.', 'Toca um cânone com uma segunda voz.', 'Toca un canon con una segunda voz.'],
  penta: ['Play five notes that fit almost anywhere.', 'Toca cinco notas que ficam bem quase em todo o lado.', 'Toca cinco notas que encajan casi en cualquier sitio.'],
  blues: ['Learn the scale, the three chords and a tune over them.', 'Aprende a escala, os três acordes e uma melodia por cima.', 'Aprende la escala, los tres acordes y una melodía encima.'],
  // Grade 5 · Real pieces
  dominant: ['Build the chord that pulls hardest towards home.', 'Constrói o acorde que mais puxa para casa.', 'Construye el acorde que más tira hacia casa.'],
  close: ['Hear how Mozart ends a phrase open, then closed.', 'Ouve como Mozart acaba uma frase em aberto e depois a fecha.', 'Oye cómo Mozart acaba una frase abierta y luego la cierra.'],
  modes: ['Play Dorian beside minor and Mixolydian beside major: one note changes.', 'Toca o dórico ao lado do menor e o mixolídio ao lado do maior: muda uma nota.', 'Toca el dórico al lado del menor y el mixolidio al lado del mayor: cambia una nota.'],
  travel: ['Play the Spanish-Arab scale and the Hungarian one.', 'Toca a escala hispano-árabe e a húngara.', 'Toca la escala hispanoárabe y la húngara.'],
  ornament: ['Tell a trill, a mordent, a turn and a grace note apart, then play the “Turkish March”.', 'Distingue o trilo, o mordente, o grupeto e a apogiatura, e depois toca a «Marcha Turca».', 'Distingue el trino, el mordente, el grupeto y la apoyatura, y luego toca la «Marcha turca».'],
  whole: ['Look it over first, read it in halves, then play it in time.', 'Observa-a primeiro, lê-a em duas metades e toca-a a tempo.', 'Obsérvala primero, léela en dos mitades y tócala a tiempo.'],
  // Grade 5 · New colours
  soft: ['Add a seventh to a major and a minor chord, then play a line of Satie.', 'Junta uma sétima a um acorde maior e a um menor, e toca uma linha de Satie.', 'Añade una séptima a un acorde mayor y a uno menor, y toca una línea de Satie.'],
  away: ['Find the note that says the music has moved to a new key.', 'Encontra a nota que diz que a música mudou de tonalidade.', 'Encuentra la nota que dice que la música ha cambiado de tonalidad.'],
  secondary: ['Use a chord that points at the dominant.', 'Usa um acorde que aponta para a dominante.', 'Usa un acorde que apunta a la dominante.'],
  odd: ['Count bars of five and of seven, and play Tchaikovsky’s waltz in five.', 'Conta compassos de cinco e de sete, e toca a valsa a cinco de Tchaikovsky.', 'Cuenta compases de cinco y de siete, y toca el vals a cinco de Chaikovski.'],
  colours: ['Play Lydian and Phrygian, brighter and darker than the usual scales.', 'Toca os modos lídio e frígio, mais claro e mais escuro do que as escalas habituais.', 'Toca los modos lidio y frigio, más claro y más oscuro que las escalas de siempre.'],
  form: ['Hear what comes back and what is new, and name the parts.', 'Ouve o que volta e o que é novo, e dá nome às partes.', 'Oye lo que vuelve y lo que es nuevo, y nombra las partes.'],
};

/** What is done in the exercises of a skill. */
export const SKILL_LINES: Partial<Record<string, Said>> & Record<SkillId, Said> = {
  read: ['New notes on the staff each time. You read them and play them.', 'Notas novas na pauta de cada vez. Tu lê-las e tocas.', 'Notas nuevas en el pentagrama cada vez. Tú las lees y las tocas.'],
  rhythm: ['A rhythm to read and tap with the beat.', 'Um ritmo para ler e bater a tempo.', 'Un ritmo para leer y marcar a tiempo.'],
  ear: ['Something to hear, name and play back.', 'Algo para ouvir, dizer o que é e repetir.', 'Algo para oír, decir qué es y repetir.'],
  sing: ['A line to sing. With the microphone on, you see your voice against the notes.', 'Uma linha para cantar. Com o microfone ligado, vês a tua voz ao lado das notas.', 'Una línea para cantar. Con el micrófono encendido, ves tu voz junto a las notas.'],
  build: ['A scale or a chord to make, note by note.', 'Uma escala ou um acorde para fazer, nota a nota.', 'Una escala o un acorde para hacer, nota a nota.'],
  hand: ['Which finger plays what: lines to play at your own pace, then with the beat.', 'Que dedo toca o quê: linhas para tocar ao teu ritmo e depois com a pulsação.', 'Qué dedo toca cada nota: líneas para tocar a tu ritmo y luego con el pulso.'],
};
