/**
 * The words of the landing pages and of the course's own pages (the course,
 * each grade, the songs), in the three languages. Every claim here is one the
 * app keeps: what MIDI and the microphone do is in services/midi and
 * services/microphone, "offline" is the service worker's. No numbers of
 * users, no quotes from anyone, no other product. Counts are filled in from
 * the course ({{lessons}}, {{exercises}}, {{pieces}}).
 */
import type { SiteLang } from './strings';

/** A heading with a sentence or two under it. */
export interface Point {
  title: string;
  text: string;
}
export interface PublicWords {
  // The bar at the top.
  course: string;
  songs: string;
  theory: string;
  // The landing page.
  landingTitle: string;
  h1: string;
  sub: string;
  start: string;
  facts: string;
  heroAlt: string;
  teaches: string;
  /** With the pictures `one`, `answer` and `beat`. */
  steps: readonly [Point & { alt: string }, Point & { alt: string }, Point & { alt: string }];
  grades: string;
  gradesLine: string;
  grade: string;
  seeGrade: string;
  instruments: string;
  instrumentsLine: string;
  piano: string;
  pianoAlt: string;
  guitar: string;
  guitarAlt: string;
  own: string;
  ownLines: readonly Point[];
  begin: string;
  never: Point;
  byEar: Point & { link: string };
  back: Point & { link: string };
  teacher: Point & { link: string };
  limits: string;
  limitLines: readonly string[];
  questions: string;
  faq: readonly Point[];
  last: string;
  more: string;
  // The course and its grades.
  courseTitle: string;
  /** The course by name, for search engines. */
  courseName: string;
  courseLead: string;
  songsLink: string;
  gradeTitle: string;
  gradeLead: string;
  startGrade: string;
  atEnd: string;
  exercises: string;
  pieces: string;
  hearSee: string;
  // The songs.
  songsTitle: string;
  songsH1: string;
  songsLead: string;
  played: Record<'melody' | 'piano' | 'guitar', string>;
  bars: string;
  free: string;
  freeLines: readonly string[];
  typeset: string;
  // The theory library.
  library: string;
  libraryLead: string;
  toCourse: string;
}

export const PUBLIC_WORDS: Record<SiteLang, PublicWords> = {
  en: {
    course: 'Course',
    songs: 'Songs',
    theory: 'Theory',
    landingTitle: 'Fermatina: learn to read and play music on piano or guitar',
    h1: 'Learn to read and play music',
    sub: 'On the piano or the classical guitar, from the first note to grade 5.',
    start: 'Play your first tune',
    facts: 'Free. No account, no ads. The app works offline.',
    heroAlt: 'Fermatina with a piece for both hands: the notes already played are green on the staff, and a green dot marks the next key.',
    teaches: 'How it teaches',
    steps: [
      {
        title: 'One thing on each screen',
        text: 'The title says what to do. You do it, and move on to the next.',
        alt: 'A screen of a lesson: “Step or skip?”, two notes on the staff, and two buttons.',
      },
      {
        title: 'You play, and it answers',
        text: 'A right note turns green. A wrong one turns red and says its name, and you try again.',
        alt: 'A line of music being read: the notes played are green, the next one is in a box, and a wrong key is red with its name.',
      },
      {
        title: 'Then you play in time',
        text: 'First at your own pace, then with the beat. You see what came early or late.',
        alt: 'Eight beats to tap: four taps are green, and one that came late is red.',
      },
    ],
    grades: 'Five grades',
    gradesLine: '{{lessons}} lessons, {{exercises}} exercises, and {{pieces}} songs and pieces. Start with the first note, or at the grade that suits you.',
    grade: 'Grade {{n}}',
    seeGrade: 'What is in grade {{n}}',
    instruments: 'Piano or guitar',
    instrumentsLine: 'The whole course works on both, and you can change at any time. This is the same minuet, from about 1725, on each.',
    piano: 'Piano: two staves, one for each hand.',
    pianoAlt: 'The Minuet in G on the piano: two staves, and a keyboard for each hand.',
    guitar: 'Guitar: one staff, for the fingers and the thumb.',
    guitarAlt: 'The Minuet in G on the guitar: one staff with two voices, and the neck with the place to press.',
    own: 'With your own instrument',
    ownLines: [
      { title: 'A keyboard or a digital piano', text: 'Connect it by MIDI and play the lessons on it. This works in Chrome, Edge or Opera on a computer, and in Chrome on Android.' },
      { title: 'A guitar, or any other piano', text: 'The microphone hears one note at a time. It is off until you turn it on, nothing is recorded, and what you play never leaves your device.' },
    ],
    begin: 'Where to begin',
    never: { title: 'You have never played', text: 'Follow the green key or dot. You play a tune before you read a note.' },
    byEar: { title: 'You play by ear', text: 'Start with the staff, and see a tune written down as you play it.', link: 'Open “The staff”' },
    back: { title: 'You are coming back after years', text: 'The app gives you a few lines to read and opens the grade that fits.', link: 'Find my level' },
    teacher: { title: 'You teach, or you help a child', text: 'Every song is listed by grade and opens with a link. Nobody needs an account.', link: 'See the songs' },
    limits: 'What it cannot do',
    limitLines: [
      'No screen can see your hands. For how to sit, and how to hold and move your hands, a teacher is still the best help.',
      'Keys on a screen have no weight. To make your fingers strong, play the pieces on a real instrument too.',
      'The grades are about the level of the official ones. This is not an exam, and it gives no certificate.',
    ],
    questions: 'Questions',
    faq: [
      { title: 'Is it really free?', text: 'Yes, all of it. There is nothing to buy, no account and no ads.' },
      { title: 'Do I need a piano or a guitar?', text: 'No. You can play on the screen. If you have an instrument, you can use it for the lessons.' },
      { title: 'Do I need to read music first?', text: 'No. The first six lessons have no staff: you listen, and you follow the keys. The staff comes after them.' },
      { title: 'Does it work without the internet?', text: 'Yes. Open the app once while you are online, and from then on it works offline. These pages need a connection.' },
      { title: 'What does it run on?', text: 'A phone, a tablet or a computer with an up-to-date browser. There is nothing to install, but you can add it to your home screen.' },
      { title: 'What happens to my progress?', text: 'It stays in your browser. You can save it to a file and open that file on another device. The site counts visits, and it never asks who you are.' },
      { title: 'Which grade am I at?', text: 'The app can tell you: “Find my level” gives you a few lines to read and opens the grade that fits.' },
    ],
    last: 'Your first tune is the opening of the “Ode to Joy”.',
    more: 'More to read and use',
    courseTitle: 'The course: piano and guitar in five grades · Fermatina',
    courseName: 'Piano and guitar in five grades',
    courseLead: '{{lessons}} lessons, {{exercises}} exercises, and {{pieces}} songs and pieces, for piano and for guitar.',
    songsLink: 'All the songs and pieces, by grade',
    gradeTitle: 'Grade {{n}} piano and guitar: {{lessons}} lessons · Fermatina',
    gradeLead: '{{lessons}} lessons, {{exercises}} exercises, and {{pieces}} songs and pieces, for piano and for guitar.',
    startGrade: 'Start grade {{n}}',
    atEnd: 'At the end:',
    exercises: 'Exercises',
    pieces: 'Songs and pieces',
    hearSee: 'See the first bars of each one',
    songsTitle: 'Songs and pieces for piano and guitar, by grade · Fermatina',
    songsH1: 'Songs and pieces',
    songsLead: '{{pieces}} of them, from nursery rhymes to Bach, Mozart and Chopin. Choose one to open it in the app.',
    played: { melody: 'Melodies, for piano or guitar', piano: 'Piano, both hands', guitar: 'Guitar, melody and bass' },
    bars: 'The first bars of {{name}}',
    free: 'Why this music is free to use',
    freeLines: [
      'It is in the public domain. Its composers died more than 70 years ago, or nobody knows who wrote it.',
      'The simple versions are our own. The others follow published scores.',
    ],
    typeset: '{{of}}: from the Mutopia Project, typeset by {{by}} ({{licence}}), with small changes.',
    library: 'Theory library',
    libraryLead: '{{count}} lessons to read, in nine levels, from reading music to jazz harmony.',
    toCourse: 'To learn to play, start with the course in five grades',
  },
  pt: {
    course: 'Curso',
    songs: 'Canções',
    theory: 'Teoria',
    landingTitle: 'Fermatina: aprende a ler e a tocar música, piano ou guitarra',
    h1: 'Aprende a ler e a tocar música',
    sub: 'No piano ou na guitarra clássica, da primeira nota ao grau 5.',
    start: 'Toca a tua primeira melodia',
    facts: 'Grátis. Sem conta nem anúncios. A app funciona offline.',
    heroAlt: 'A Fermatina com uma peça para as duas mãos: as notas já tocadas estão a verde na pauta e um ponto verde marca a tecla seguinte.',
    teaches: 'Como ensina',
    steps: [
      {
        title: 'Uma coisa em cada ecrã',
        text: 'O título diz o que fazer. Fazes isso e passas à seguinte.',
        alt: 'Um ecrã de uma aula: «Passo ou salto?», duas notas na pauta e dois botões.',
      },
      {
        title: 'Tu tocas e a app responde',
        text: 'Uma nota certa fica verde. Uma errada fica vermelha e diz o seu nome, e tentas outra vez.',
        alt: 'Uma linha de música a ser lida: as notas tocadas estão a verde, a seguinte está numa moldura e uma tecla errada está a vermelho, com o seu nome.',
      },
      {
        title: 'Depois tocas a tempo',
        text: 'Primeiro ao teu ritmo, depois com a pulsação. Vês o que veio cedo ou tarde.',
        alt: 'Oito pulsações para marcar: quatro toques estão a verde e um que veio tarde está a vermelho.',
      },
    ],
    grades: 'Cinco graus',
    gradesLine: '{{lessons}} aulas, {{exercises}} exercícios e {{pieces}} canções e peças. Começa pela primeira nota, ou pelo grau que te serve.',
    grade: 'Grau {{n}}',
    seeGrade: 'O que há no grau {{n}}',
    instruments: 'Piano ou guitarra',
    instrumentsLine: 'O curso inteiro serve para os dois, e podes mudar quando quiseres. Este é o mesmo minueto, de cerca de 1725, em cada um.',
    piano: 'Piano: duas pautas, uma para cada mão.',
    pianoAlt: 'O Minueto em Sol no piano: duas pautas e um teclado para cada mão.',
    guitar: 'Guitarra: uma pauta, para os dedos e o polegar.',
    guitarAlt: 'O Minueto em Sol na guitarra: uma pauta com duas vozes e o braço com o sítio onde carregar.',
    own: 'Com o teu instrumento',
    ownLines: [
      { title: 'Um teclado ou um piano digital', text: 'Liga-o por MIDI e faz as aulas nele. Funciona no Chrome, no Edge ou no Opera num computador, e no Chrome em Android.' },
      { title: 'Uma guitarra, ou qualquer outro piano', text: 'O microfone ouve uma nota de cada vez. Está desligado até o ligares, nada é gravado, e o que tocas nunca sai do teu dispositivo.' },
    ],
    begin: 'Por onde começar',
    never: { title: 'Nunca tocaste', text: 'Segue a tecla ou o ponto verde. Tocas uma melodia antes de leres uma nota.' },
    byEar: { title: 'Tocas de ouvido', text: 'Começa pela pauta e vê uma melodia a ser escrita enquanto a tocas.', link: 'Abrir «A pauta»' },
    back: { title: 'Estás a voltar, anos depois', text: 'A app dá-te umas linhas para leres e abre o grau certo para ti.', link: 'Encontrar o meu nível' },
    teacher: { title: 'Ensinas, ou ajudas uma criança', text: 'Todas as canções estão numa lista por grau e abrem com um link. Ninguém precisa de conta.', link: 'Ver as canções' },
    limits: 'O que não consegue fazer',
    limitLines: [
      'Nenhum ecrã vê as tuas mãos. Para saberes como te sentar, e como pôr e mexer as mãos, um professor continua a ser a melhor ajuda.',
      'As teclas de um ecrã não têm peso. Para ganhares força nos dedos, toca as peças também num instrumento a sério.',
      'Os graus têm mais ou menos o nível dos oficiais. Isto não é um exame e não dá certificado.',
    ],
    questions: 'Perguntas',
    faq: [
      { title: 'É mesmo grátis?', text: 'Sim, tudo. Não há nada para comprar, nem conta, nem anúncios.' },
      { title: 'Preciso de um piano ou de uma guitarra?', text: 'Não. Podes tocar no ecrã. Se tiveres um instrumento, podes usá-lo nas aulas.' },
      { title: 'Preciso de saber ler música?', text: 'Não. As primeiras seis aulas não têm pauta: ouves e segues as teclas. A pauta vem depois.' },
      { title: 'Funciona sem internet?', text: 'Sim. Abre a app uma vez com ligação e, a partir daí, funciona offline. Estas páginas precisam de ligação.' },
      { title: 'Onde funciona?', text: 'Num telemóvel, num tablet ou num computador com um navegador atualizado. Não há nada para instalar, mas podes pô-la no ecrã principal.' },
      { title: 'O que acontece ao meu progresso?', text: 'Fica no teu navegador. Podes guardá-lo num ficheiro e abrir esse ficheiro noutro dispositivo. O site conta as visitas e nunca pergunta quem és.' },
      { title: 'Em que grau estou?', text: 'A app diz-te: «Encontrar o meu nível» dá-te umas linhas para leres e abre o grau certo para ti.' },
    ],
    last: 'A tua primeira melodia é o início da «Ode à Alegria».',
    more: 'Mais para ler e usar',
    courseTitle: 'O curso: piano e guitarra em cinco graus · Fermatina',
    courseName: 'Piano e guitarra em cinco graus',
    courseLead: '{{lessons}} aulas, {{exercises}} exercícios e {{pieces}} canções e peças, para piano e para guitarra.',
    songsLink: 'Todas as canções e peças, por grau',
    gradeTitle: 'Grau {{n}}, piano e guitarra: {{lessons}} aulas · Fermatina',
    gradeLead: '{{lessons}} aulas, {{exercises}} exercícios e {{pieces}} canções e peças, para piano e para guitarra.',
    startGrade: 'Começar o grau {{n}}',
    atEnd: 'No fim:',
    exercises: 'Exercícios',
    pieces: 'Canções e peças',
    hearSee: 'Ver os primeiros compassos de cada uma',
    songsTitle: 'Canções e peças para piano e guitarra, por grau · Fermatina',
    songsH1: 'Canções e peças',
    songsLead: 'São {{pieces}}, das canções infantis a Bach, Mozart e Chopin. Escolhe uma para a abrir na app.',
    played: { melody: 'Melodias, para piano ou guitarra', piano: 'Piano, as duas mãos', guitar: 'Guitarra, melodia e baixo' },
    bars: 'Os primeiros compassos de {{name}}',
    free: 'Porque é que esta música é de uso livre',
    freeLines: [
      'Está no domínio público. Os seus compositores morreram há mais de 70 anos, ou ninguém sabe quem a escreveu.',
      'As versões simples são nossas. As outras seguem partituras publicadas.',
    ],
    typeset: '{{of}}: do Projeto Mutopia, edição digital de {{by}} ({{licence}}), com pequenas alterações.',
    library: 'Biblioteca de teoria',
    libraryLead: '{{count}} lições para ler, em nove níveis, da leitura de música à harmonia de jazz.',
    toCourse: 'Para aprenderes a tocar, começa pelo curso em cinco graus',
  },
  es: {
    course: 'Curso',
    songs: 'Canciones',
    theory: 'Teoría',
    landingTitle: 'Fermatina: aprende a leer y tocar música, piano o guitarra',
    h1: 'Aprende a leer y tocar música',
    sub: 'En el piano o la guitarra clásica, de la primera nota al grado 5.',
    start: 'Toca tu primera melodía',
    facts: 'Gratis. Sin cuenta ni anuncios. La app funciona sin conexión.',
    heroAlt: 'Fermatina con una pieza para las dos manos: las notas ya tocadas están en verde en el pentagrama y un punto verde marca la tecla siguiente.',
    teaches: 'Cómo enseña',
    steps: [
      {
        title: 'Una cosa en cada pantalla',
        text: 'El título dice qué hacer. Lo haces y pasas a la siguiente.',
        alt: 'Una pantalla de una lección: «¿Paso o salto?», dos notas en el pentagrama y dos botones.',
      },
      {
        title: 'Tú tocas y la app responde',
        text: 'Una nota correcta se pone verde. Una equivocada se pone roja y dice su nombre, y lo intentas otra vez.',
        alt: 'Una línea de música que se está leyendo: las notas tocadas están en verde, la siguiente está en un recuadro y una tecla equivocada está en rojo, con su nombre.',
      },
      {
        title: 'Después tocas a tiempo',
        text: 'Primero a tu ritmo, luego con el pulso. Ves lo que llegó pronto o tarde.',
        alt: 'Ocho pulsos para marcar: cuatro toques están en verde y uno que llegó tarde está en rojo.',
      },
    ],
    grades: 'Cinco grados',
    gradesLine: '{{lessons}} lecciones, {{exercises}} ejercicios y {{pieces}} canciones y piezas. Empieza por la primera nota, o por el grado que te vaya bien.',
    grade: 'Grado {{n}}',
    seeGrade: 'Qué hay en el grado {{n}}',
    instruments: 'Piano o guitarra',
    instrumentsLine: 'El curso entero sirve para los dos, y puedes cambiar cuando quieras. Este es el mismo minueto, de hacia 1725, en cada uno.',
    piano: 'Piano: dos pentagramas, uno para cada mano.',
    pianoAlt: 'El Minueto en sol en el piano: dos pentagramas y un teclado para cada mano.',
    guitar: 'Guitarra: un pentagrama, para los dedos y el pulgar.',
    guitarAlt: 'El Minueto en sol en la guitarra: un pentagrama con dos voces y el mástil con el sitio donde pisar.',
    own: 'Con tu propio instrumento',
    ownLines: [
      { title: 'Un teclado o un piano digital', text: 'Conéctalo por MIDI y haz las lecciones en él. Funciona en Chrome, Edge u Opera en un ordenador, y en Chrome en Android.' },
      { title: 'Una guitarra, o cualquier otro piano', text: 'El micrófono oye una nota cada vez. Está apagado hasta que lo enciendes, no se graba nada y lo que tocas nunca sale de tu dispositivo.' },
    ],
    begin: 'Por dónde empezar',
    never: { title: 'Nunca has tocado', text: 'Sigue la tecla o el punto verde. Tocas una melodía antes de leer una nota.' },
    byEar: { title: 'Tocas de oído', text: 'Empieza por el pentagrama y mira cómo se escribe una melodía mientras la tocas.', link: 'Abrir «El pentagrama»' },
    back: { title: 'Vuelves después de años', text: 'La app te da unas líneas para leer y abre el grado que te va.', link: 'Encontrar mi nivel' },
    teacher: { title: 'Enseñas, o ayudas a un niño', text: 'Todas las canciones están en una lista por grado y se abren con un enlace. Nadie necesita cuenta.', link: 'Ver las canciones' },
    limits: 'Lo que no puede hacer',
    limitLines: [
      'Ninguna pantalla ve tus manos. Para saber cómo sentarte, y cómo poner y mover las manos, un profesor sigue siendo la mejor ayuda.',
      'Las teclas de una pantalla no pesan. Para tener fuerza en los dedos, toca las piezas también en un instrumento de verdad.',
      'Los grados tienen más o menos el nivel de los oficiales. Esto no es un examen y no da certificado.',
    ],
    questions: 'Preguntas',
    faq: [
      { title: '¿De verdad es gratis?', text: 'Sí, todo. No hay nada que comprar, ni cuenta, ni anuncios.' },
      { title: '¿Necesito un piano o una guitarra?', text: 'No. Puedes tocar en la pantalla. Si tienes un instrumento, puedes usarlo en las lecciones.' },
      { title: '¿Tengo que saber leer música?', text: 'No. Las seis primeras lecciones no tienen pentagrama: escuchas y sigues las teclas. El pentagrama viene después.' },
      { title: '¿Funciona sin internet?', text: 'Sí. Abre la app una vez con conexión y, a partir de entonces, funciona sin ella. Estas páginas necesitan conexión.' },
      { title: '¿Dónde funciona?', text: 'En un móvil, una tableta o un ordenador con un navegador actualizado. No hay nada que instalar, pero puedes añadirla a la pantalla de inicio.' },
      { title: '¿Qué pasa con mi progreso?', text: 'Se queda en tu navegador. Puedes guardarlo en un archivo y abrir ese archivo en otro dispositivo. El sitio cuenta las visitas y nunca pregunta quién eres.' },
      { title: '¿En qué grado estoy?', text: 'La app te lo dice: «Encontrar mi nivel» te da unas líneas para leer y abre el grado que te va.' },
    ],
    last: 'Tu primera melodía es el comienzo del «Himno de la alegría».',
    more: 'Más para leer y usar',
    courseTitle: 'El curso: piano y guitarra en cinco grados · Fermatina',
    courseName: 'Piano y guitarra en cinco grados',
    courseLead: '{{lessons}} lecciones, {{exercises}} ejercicios y {{pieces}} canciones y piezas, para piano y para guitarra.',
    songsLink: 'Todas las canciones y piezas, por grado',
    gradeTitle: 'Grado {{n}}, piano y guitarra: {{lessons}} lecciones · Fermatina',
    gradeLead: '{{lessons}} lecciones, {{exercises}} ejercicios y {{pieces}} canciones y piezas, para piano y para guitarra.',
    startGrade: 'Empezar el grado {{n}}',
    atEnd: 'Al final:',
    exercises: 'Ejercicios',
    pieces: 'Canciones y piezas',
    hearSee: 'Ver los primeros compases de cada una',
    songsTitle: 'Canciones y piezas para piano y guitarra, por grado · Fermatina',
    songsH1: 'Canciones y piezas',
    songsLead: 'Son {{pieces}}, de las canciones infantiles a Bach, Mozart y Chopin. Elige una para abrirla en la app.',
    played: { melody: 'Melodías, para piano o guitarra', piano: 'Piano, las dos manos', guitar: 'Guitarra, melodía y bajo' },
    bars: 'Los primeros compases de {{name}}',
    free: 'Por qué esta música es de uso libre',
    freeLines: [
      'Es de dominio público. Sus compositores murieron hace más de 70 años, o nadie sabe quién la escribió.',
      'Las versiones sencillas son nuestras. Las demás siguen partituras publicadas.',
    ],
    typeset: '{{of}}: del Proyecto Mutopia, edición digital de {{by}} ({{licence}}), con pequeños cambios.',
    library: 'Biblioteca de teoría',
    libraryLead: '{{count}} lecciones para leer, en nueve niveles, de la lectura musical a la armonía de jazz.',
    toCourse: 'Para aprender a tocar, empieza por el curso en cinco grados',
  },
};

/** A text with its `{{name}}` places filled; a place without its value fails the build. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`site: "${text}" needs {{${name}}}`);
    return String(vars[name]);
  });
