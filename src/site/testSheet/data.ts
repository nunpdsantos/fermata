/**
 * The tester's sheet (2026-11-14), ported from the owner's private page
 * (fermatina-test-sheet.v3.html, English and Portuguese) with Spanish added
 * (Spain's Spanish, tú; for the language review). Three sheets and a guide
 * for someone watching a tester.
 *
 * Rewritten on 23 December 2026 for Studio and its new way in (`/?try=start`,
 * which "Open Fermatina" opens): until then it sent testers to Classic's start
 * screen, tour, tracks and Drill. The answers' key changed with it (model.ts),
 * so an answer to an old task never shows under a new one.
 *
 * NO APP LABEL IS TYPED HERE. Wherever the sheet names something in the app
 * (a menu item, a tab, a button, a door of the start screen, a lesson), it
 * writes a placeholder that resolve.ts fills in at build time:
 *   {{app:<key>}}            the app's own locale files, by key (as the public
 *                            pages' `appText` does; a missing key fails the
 *                            build), e.g. {{app:report.menuItem}};
 *   {{app:<key>|name=value}} the same with its {{name}} places filled;
 *   {{studio:<id>}}          a label of Studio's, from studioLabels.ts (Studio
 *                            writes its words beside their button; a test finds
 *                            each of them in its source);
 *   {{lesson:<id>}}          a lesson's title, from the curriculum in that
 *                            language (with its overlay);
 *   {{sheet:<path>}}         the sheet's own words (its tabs, its buttons);
 *   {{site:<key>}}           a reviewed sentence of the public pages
 *                            (src/site/strings.ts).
 * So a label renamed in the app is renamed in every hint, and a key that
 * disappears fails the build. The tests (src/site/testSheet/__tests__/)
 * fail when a quoted span (“…” or «…») here is anything but one placeholder
 * or one of NOT_LABELS below, and when an app view or menu name is typed.
 */
import type { ClosingId, SheetId, SheetLang, SheetUi } from './model';

export type T3 = Record<SheetLang, string>;

export interface TaskTemplate {
  id: string;
  goal: T3;
  /** "find" sheets: the hint behind "Stuck? Show a hint" (null: no hint, said so). */
  hint?: T3 | null;
  /** "check" sheets: where to go, and what should happen. */
  where?: T3;
  expect?: T3;
}

export interface SheetTemplate {
  kind: 'find' | 'check';
  closing: ClosingId[];
  intro: T3;
  tasks: TaskTemplate[];
}

export interface GuideTemplate {
  title: T3;
  intro: T3;
  sections: { h: T3; items: T3[]; say?: T3 }[];
}

/**
 * The quoted span that is no word of the app: "⋯", the menu's three dots, a
 * drawing on its button. A test proves it is no string of the locale files.
 */
export const NOT_LABELS: Record<SheetLang, readonly string[]> = {
  en: ['⋯'],
  pt: ['⋯'],
  es: ['⋯'],
};

export const UI_TEMPLATES: Record<SheetLang, SheetUi> = {
  en: {
    title: 'Fermatina test sheet',
    lead: 'Allow about twenty minutes. Nothing you do here is wrong: when something is hard to find, that is the app’s fault, and it is exactly what we want to know.',
    open: '{{site:openApp}}',
    appnote: 'It opens in a new tab. Come back to this page to mark each task.',
    languageLabel: '{{app:nav.languageLabel}}',
    sheetsLabel: 'Sheets',
    tabs: { new: 'New to music', player: 'I play, no theory', instrument: 'Instrument and microphone', watching: 'Watching someone' },
    find: { ok: 'Did it', hard: 'Hard to find', no: 'Couldn’t' },
    check: { ok: 'Worked', hard: 'Partly', no: 'Didn’t work' },
    result: 'Result',
    hint: 'Stuck? Show a hint',
    nohint: 'No hint for this one. If you can’t find it, that is the finding.',
    where: 'Where',
    expect: 'What should happen',
    notes: 'What happened? (optional)',
    progress: '{n} of {t} answered',
    before: 'Before you go',
    q: {
      what: 'In your own words, what is this app for?',
      confusing: 'What was the most confusing moment?',
      again: 'Would you open it again? What for?',
      surprise: 'Did anything surprise you, good or bad?',
      device: 'Your device and browser (for example: iPhone 13, Safari)',
      lang: 'The language you used in the app',
    },
    send: 'Send your answers',
    sendtext: 'This page saves nothing online: your answers stay in this browser until you send them.',
    ua: 'Your browser’s own description is added at the end, so a problem can be reproduced.',
    sendButton: 'Send my answers',
    sendNote: 'A Google form opens with your answers already filled in. Press the button at the bottom of that page to send them.',
    tooLong: 'What you wrote is too long for this button. Shorten it, or use “{{sheet:copy}}” and send the copied text in a message to the person who gave you this page.',
    offline: '{{app:report.offline}}',
    empty: 'Nothing to send yet: mark at least one task, or write a note or an answer.',
    copy: 'Copy my answers',
    copied: 'Copied. Now paste it into a message.',
    copyfail: 'Copying did not work here. Select the text below and copy it by hand.',
    clear: 'Clear this sheet',
    clear2: 'Tap again to clear',
    none: 'not answered',
    hintused: 'hint used',
    browser: 'Browser',
    sheetword: 'Fermatina test',
    noscript: 'This sheet needs JavaScript to work.',
  },
  pt: {
    title: 'Folha de teste da Fermatina',
    lead: 'Conta com uns vinte minutos. Aqui não há respostas erradas: quando algo é difícil de encontrar, a falha é da app, e é isso mesmo que queremos saber.',
    open: '{{site:openApp}}',
    appnote: 'Abre num novo separador. Volta a esta página para marcar cada tarefa.',
    languageLabel: '{{app:nav.languageLabel}}',
    sheetsLabel: 'Folhas',
    tabs: { new: 'Estou a começar', player: 'Toco, sem teoria', instrument: 'Instrumento e microfone', watching: 'A observar alguém' },
    find: { ok: 'Consegui', hard: 'Foi difícil', no: 'Não consegui' },
    check: { ok: 'Funcionou', hard: 'Em parte', no: 'Não funcionou' },
    result: 'Resultado',
    hint: 'Sem saída? Ver uma dica',
    nohint: 'Esta não tem dica. Se não encontrares, é isso mesmo que interessa saber.',
    where: 'Onde',
    expect: 'O que deve acontecer',
    notes: 'O que aconteceu? (opcional)',
    progress: '{n} de {t} respondidas',
    before: 'Antes de terminares',
    q: {
      what: 'Por palavras tuas, para que serve esta app?',
      confusing: 'Qual foi o momento mais confuso?',
      again: 'Voltavas a abri-la? Para quê?',
      surprise: 'Alguma coisa te surpreendeu, pela positiva ou pela negativa?',
      device: 'O teu dispositivo e navegador (por exemplo: iPhone 13, Safari)',
      lang: 'A língua que usaste na app',
    },
    send: 'Envia as tuas respostas',
    sendtext: 'Esta página não guarda nada na internet: as tuas respostas ficam neste navegador até as enviares.',
    ua: 'A descrição que o teu navegador dá de si próprio é acrescentada no fim, para ser possível reproduzir um problema.',
    sendButton: 'Enviar as minhas respostas',
    sendNote: 'Abre-se um formulário Google com as tuas respostas já preenchidas. Carrega no botão no fim dessa página para as enviares.',
    tooLong: 'O que escreveste é demasiado longo para este botão. Encurta-o ou usa «{{sheet:copy}}» e envia o texto copiado numa mensagem a quem te deu esta página.',
    offline: '{{app:report.offline}}',
    empty: 'Ainda não há nada para enviar: marca pelo menos uma tarefa ou escreve uma nota ou uma resposta.',
    copy: 'Copiar as minhas respostas',
    copied: 'Copiado. Agora cola numa mensagem.',
    copyfail: 'Não foi possível copiar aqui. Seleciona o texto abaixo e copia-o à mão.',
    clear: 'Limpar esta folha',
    clear2: 'Toca outra vez para limpar',
    none: 'sem resposta',
    hintused: 'usou a dica',
    browser: 'Navegador',
    sheetword: 'Teste da Fermatina',
    noscript: 'Esta folha precisa de JavaScript para funcionar.',
  },
  es: {
    title: 'Hoja de prueba de Fermatina',
    lead: 'Calcula unos veinte minutos. Aquí nada de lo que hagas está mal: cuando algo es difícil de encontrar, la culpa es de la app, y es justo lo que queremos saber.',
    open: '{{site:openApp}}',
    appnote: 'Se abre en una pestaña nueva. Vuelve a esta página para marcar cada tarea.',
    languageLabel: '{{app:nav.languageLabel}}',
    sheetsLabel: 'Hojas',
    tabs: { new: 'Estoy empezando', player: 'Toco, sin teoría', instrument: 'Instrumento y micrófono', watching: 'Observar a alguien' },
    find: { ok: 'Lo conseguí', hard: 'Me costó', no: 'No lo conseguí' },
    check: { ok: 'Funcionó', hard: 'En parte', no: 'No funcionó' },
    result: 'Resultado',
    hint: '¿No lo encuentras? Ver una pista',
    nohint: 'Esta tarea no tiene pista. Si no lo encuentras, eso es justo lo que nos interesa saber.',
    where: 'Dónde',
    expect: 'Qué debería pasar',
    notes: '¿Qué ha pasado? (opcional)',
    progress: '{n} de {t} respondidas',
    before: 'Antes de terminar',
    q: {
      what: 'Con tus palabras, ¿para qué sirve esta app?',
      confusing: '¿Cuál ha sido el momento más confuso?',
      again: '¿Volverías a abrirla? ¿Para qué?',
      surprise: '¿Te ha sorprendido algo, para bien o para mal?',
      device: 'Tu dispositivo y navegador (por ejemplo: iPhone 13, Safari)',
      lang: 'El idioma que has usado en la app',
    },
    send: 'Envía tus respuestas',
    sendtext: 'Esta página no guarda nada en internet: tus respuestas se quedan en este navegador hasta que las envíes.',
    ua: 'Al final se añade la descripción que tu navegador da de sí mismo, para poder reproducir un problema.',
    sendButton: 'Enviar mis respuestas',
    sendNote: 'Se abre un formulario de Google con tus respuestas ya rellenadas. Pulsa el botón al final de esa página para enviarlas.',
    tooLong: 'Lo que has escrito es demasiado largo para este botón. Acórtalo o usa «{{sheet:copy}}» y envía el texto copiado en un mensaje a quien te dio esta página.',
    offline: '{{app:report.offline}}',
    empty: 'Todavía no hay nada que enviar: marca al menos una tarea o escribe una nota o una respuesta.',
    copy: 'Copiar mis respuestas',
    copied: 'Copiado. Ahora pégalo en un mensaje.',
    copyfail: 'Aquí no se ha podido copiar. Selecciona el texto de abajo y cópialo a mano.',
    clear: 'Borrar esta hoja',
    clear2: 'Pulsa otra vez para borrar',
    none: 'sin respuesta',
    hintused: 'pista usada',
    browser: 'Navegador',
    sheetword: 'Prueba de Fermatina',
    noscript: 'Esta hoja necesita JavaScript para funcionar.',
  },
};

// A shared task (the same goal and hint on both "find" sheets).
const TELL_GOAL: T3 = {
  en: 'Suppose something in the app looks wrong and you want to tell the people who make it. Find where you would do that. You don’t need to send anything.',
  pt: 'Imagina que algo na app parece errado e queres avisar quem a faz. Descobre onde o poderias fazer. Não precisas de enviar nada.',
  es: 'Imagina que algo de la app parece estar mal y quieres decírselo a quienes la hacen. Busca dónde podrías hacerlo. No hace falta que envíes nada.',
};
const TELL_HINT: T3 = {
  en: 'Open the “⋯” menu at the top and choose “{{app:report.menuItem}}”. A short form opens in a new tab; close it without sending.',
  pt: 'Abre o menu «⋯» no topo e escolhe «{{app:report.menuItem}}». Abre-se um formulário curto num novo separador; fecha-o sem enviar.',
  es: 'Abre el menú «⋯» de arriba y elige «{{app:report.menuItem}}». Se abre un formulario corto en una pestaña nueva; ciérralo sin enviarlo.',
};

export const SHEET_TEMPLATES: Record<SheetId, SheetTemplate> = {
  new: {
    kind: 'find',
    closing: ['what', 'confusing', 'again', 'device', 'lang'],
    intro: {
      en: 'For someone who has never studied music. Use your own phone or computer, with the sound on.',
      pt: 'Para quem nunca estudou música. Usa o teu telemóvel ou computador, com o som ligado.',
      es: 'Para quien nunca ha estudiado música. Usa tu propio móvil u ordenador, con el sonido activado.',
    },
    tasks: [
      {
        id: 'n1',
        goal: {
          en: 'Open Fermatina with the button above and do what the first screen asks, to the end.',
          pt: 'Abre a Fermatina com o botão acima e faz o que o primeiro ecrã pede, até ao fim.',
          es: 'Abre Fermatina con el botón de arriba y haz lo que pide la primera pantalla, hasta el final.',
        },
        hint: {
          en: 'Tap whatever is green on the piano or the guitar, one note at a time.',
          pt: 'Carrega no que está a verde, no piano ou na guitarra, uma nota de cada vez.',
          es: 'Pulsa lo que está en verde, en el piano o en la guitarra, nota a nota.',
        },
      },
      {
        id: 'n2',
        goal: {
          en: 'Go on to the next lesson and do it to the end.',
          pt: 'Avança para a lição seguinte e fá-la até ao fim.',
          es: 'Pasa a la lección siguiente y hazla hasta el final.',
        },
        hint: {
          en: '“{{studio:next}}” takes you on. Then press the big button, “{{studio:start}}”.',
          pt: '«{{studio:next}}» faz-te avançar. Depois carrega no botão grande, «{{studio:start}}».',
          es: '«{{studio:next}}» te lleva adelante. Después pulsa el botón grande, «{{studio:start}}».',
        },
      },
      {
        id: 'n3',
        goal: {
          en: 'Do two more lessons. In the box below, name any screen where it was not clear what to do.',
          pt: 'Faz mais duas lições. Na caixa em baixo, diz em que ecrãs não era claro o que havia a fazer.',
          es: 'Haz dos lecciones más. En el recuadro de abajo, di en qué pantallas no estaba claro qué había que hacer.',
        },
        hint: null,
      },
      {
        id: 'n4',
        goal: {
          en: 'Change from the piano to the guitar, or the other way round.',
          pt: 'Muda do piano para a guitarra, ou ao contrário.',
          es: 'Cambia del piano a la guitarra, o al revés.',
        },
        hint: {
          en: 'Tap the picture of an instrument at the top of the screen.',
          pt: 'Carrega no desenho de um instrumento, no topo do ecrã.',
          es: 'Pulsa el dibujo de un instrumento, en la parte de arriba de la pantalla.',
        },
      },
      {
        id: 'n5',
        goal: {
          en: 'Find where you would learn to read written notes. You don’t need to do it now.',
          pt: 'Descobre onde aprenderias a ler notas escritas. Não precisas de o fazer agora.',
          es: 'Busca dónde aprenderías a leer notas escritas. No hace falta que lo hagas ahora.',
        },
        hint: {
          en: 'On the first screen of {{app:nav.learn}} (tap {{app:nav.learn}} once more if a lesson is open), tap “{{studio:lessons}}”. Each line of music is a group of lessons: “{{studio:firstNotes}}” is the second one.',
          pt: 'No primeiro ecrã de {{app:nav.learn}} (carrega outra vez em {{app:nav.learn}} se houver uma lição aberta), carrega em «{{studio:lessons}}». Cada linha de música é um grupo de aulas: «{{studio:firstNotes}}» é o segundo.',
          es: 'En la primera pantalla de {{app:nav.learn}} (pulsa {{app:nav.learn}} otra vez si hay una lección abierta), pulsa «{{studio:lessons}}». Cada línea de música es un grupo de lecciones: «{{studio:firstNotes}}» es el segundo.',
        },
      },
      {
        id: 'n6',
        goal: {
          en: 'Leave the lessons and make something up of your own, with a band playing along.',
          pt: 'Sai das lições e inventa qualquer coisa tua, com uma banda a acompanhar-te.',
          es: 'Sal de las lecciones e invéntate algo tuyo, con una banda que te acompañe.',
        },
        hint: {
          en: 'Go to {{app:nav.explore}}. “{{studio:playAlong}}” is the first thing there.',
          pt: 'Vai a {{app:nav.explore}}. «{{studio:playAlong}}» é a primeira coisa que lá está.',
          es: 'Ve a {{app:nav.explore}}. «{{studio:playAlong}}» es lo primero que hay ahí.',
        },
      },
      { id: 'n8', goal: TELL_GOAL, hint: TELL_HINT },
      {
        id: 'n7',
        goal: {
          en: 'Close Fermatina completely. Open it again with the button above and carry on where you stopped.',
          pt: 'Fecha a Fermatina por completo. Abre-a outra vez com o botão acima e continua no ponto onde ficaste.',
          es: 'Cierra Fermatina del todo. Vuelve a abrirla con el botón de arriba y sigue donde lo dejaste.',
        },
        hint: {
          en: '{{app:nav.learn}} always shows your next lesson, with one big button.',
          pt: '{{app:nav.learn}} mostra sempre a tua próxima lição, com um só botão grande.',
          es: '{{app:nav.learn}} muestra siempre tu próxima lección, con un solo botón grande.',
        },
      },
    ],
  },
  player: {
    kind: 'find',
    closing: ['what', 'confusing', 'again', 'device', 'lang'],
    intro: {
      en: 'For someone who plays guitar or piano but never learned the theory behind it. Have a song in mind whose chords you know.',
      pt: 'Para quem toca guitarra ou piano mas nunca aprendeu a teoria. Pensa numa música de que saibas os acordes.',
      es: 'Para quien toca la guitarra o el piano pero nunca ha aprendido la teoría que hay detrás. Piensa en una canción cuyos acordes conozcas.',
    },
    tasks: [
      {
        id: 'p1',
        goal: {
          en: 'Open Fermatina with the button above. Find the way in for someone who already plays, and do the lesson it opens.',
          pt: 'Abre a Fermatina com o botão acima. Encontra a entrada para quem já toca e faz a lição que ela abre.',
          es: 'Abre Fermatina con el botón de arriba. Busca la entrada para quien ya toca y haz la lección que abre.',
        },
        hint: {
          en: '“{{studio:iPlay}}”, at the foot of the first screen.',
          pt: '«{{studio:iPlay}}», ao fundo do primeiro ecrã.',
          es: '«{{studio:iPlay}}», al pie de la primera pantalla.',
        },
      },
      {
        id: 'p2',
        goal: {
          en: 'Make up a song of four chords and have the app play it round and round.',
          pt: 'Inventa uma canção de quatro acordes e põe a app a tocá-la em ciclo.',
          es: 'Invéntate una canción de cuatro acordes y haz que la app la toque una y otra vez.',
        },
        hint: {
          en: 'In {{app:nav.explore}}, open “{{studio:chords}}” at the foot of the screen. Tap four chords, then “{{studio:playSong}}”.',
          pt: 'Em {{app:nav.explore}}, abre «{{studio:chords}}» ao fundo do ecrã. Carrega em quatro acordes e depois em «{{studio:playSong}}».',
          es: 'En {{app:nav.explore}}, abre «{{studio:chords}}» al pie de la pantalla. Pulsa cuatro acordes y después «{{studio:playSong}}».',
        },
      },
      {
        id: 'p3',
        goal: {
          en: 'Take the chords of a song you know (or use G, D, Em and C). Get the app to tell you which key they belong to.',
          pt: 'Pega nos acordes de uma música que conheças (ou usa Sol, Ré, Mi menor e Dó: G, D, Em e C). Faz com que a app te diga a que tonalidade pertencem.',
          es: 'Elige los acordes de una canción que conozcas (o usa Sol, Re, Mi menor y Do: G, D, Em y C). Haz que la app te diga a qué tonalidad pertenecen.',
        },
        hint: {
          en: 'In {{app:nav.explore}}, open “{{studio:tools}}”, then “{{studio:progressions}}”, then “{{studio:editChords}}”, and type your chords with a space between them.',
          pt: 'Em {{app:nav.explore}}, abre «{{studio:tools}}», depois «{{studio:progressions}}» e «{{studio:editChords}}», e escreve os teus acordes separados por espaços.',
          es: 'En {{app:nav.explore}}, abre «{{studio:tools}}», después «{{studio:progressions}}» y «{{studio:editChords}}», y escribe tus acordes separados por espacios.',
        },
      },
      {
        id: 'p4',
        goal: {
          en: 'Make the app play those chords round and round. Then slow it down.',
          pt: 'Põe a app a tocar esses acordes em ciclo. Depois torna-a mais lenta.',
          es: 'Haz que la app toque esos acordes una y otra vez. Luego haz que suene más despacio.',
        },
        hint: {
          en: '“{{studio:loop}}” starts it. The bpm beside it opens “{{app:progression.tempo}}”, with slower and faster.',
          pt: '«{{studio:loop}}» começa a tocar. O número de bpm ao lado abre «{{app:progression.tempo}}», com mais lento e mais rápido.',
          es: '«{{studio:loop}}» lo pone en marcha. El número de bpm de al lado abre «{{app:progression.tempo}}», con más lento y más rápido.',
        },
      },
      {
        id: 'p5',
        goal: {
          en: 'Guitarists: a song goes B♭, F, Gm, E♭, which is awkward on the guitar. Find out from the app where a capo makes it easier, and which shapes to play.',
          pt: 'Para guitarristas: uma música tem os acordes Si♭, Fá, Sol menor e Mi♭ (B♭, F, Gm, E♭), pouco práticos na guitarra. Descobre na app em que traste um capo a torna mais fácil, e que formas deves tocar.',
          es: 'Para guitarristas: una canción tiene los acordes Si♭, Fa, Sol menor y Mi♭ (B♭, F, Gm, E♭), incómodos en la guitarra. Averigua en la app en qué traste la hace más fácil un capo y qué formas tienes que tocar.',
        },
        hint: {
          en: 'Choose the guitar first. Put these chords in as you did before, then open “{{studio:editChords}}” again: “{{app:progression.capoIdeas}}” is near the end.',
          pt: 'Escolhe primeiro a guitarra. Escreve estes acordes como fizeste antes e abre «{{studio:editChords}}» outra vez: «{{app:progression.capoIdeas}}» está perto do fim.',
          es: 'Elige primero la guitarra. Escribe estos acordes como antes y abre «{{studio:editChords}}» otra vez: «{{app:progression.capoIdeas}}» está cerca del final.',
        },
      },
      {
        id: 'p6',
        goal: {
          en: 'Guitarists: suppose the neck on screen is drawn the opposite way round to how you picture a guitar. Turn it round, then leave it the way you prefer.',
          pt: 'Para guitarristas: imagina que o braço, no ecrã, está desenhado ao contrário de como costumas ver uma guitarra. Inverte-o e, depois, deixa-o como preferires.',
          es: 'Para guitarristas: imagina que el mástil de la pantalla está dibujado al revés de como te imaginas una guitarra. Dale la vuelta y, después, déjalo como prefieras.',
        },
        hint: {
          en: 'Tap the picture of the guitar at the top of the screen: “{{studio:neckFacing}}” and “{{studio:neckBooks}}”.',
          pt: 'Carrega no desenho da guitarra, no topo do ecrã: «{{studio:neckFacing}}» e «{{studio:neckBooks}}».',
          es: 'Pulsa el dibujo de la guitarra, en la parte de arriba de la pantalla: «{{studio:neckFacing}}» y «{{studio:neckBooks}}».',
        },
      },
      {
        id: 'p7',
        goal: {
          en: 'Skip ahead: open “{{studio:threeAtOnce}}”, the first lesson of “{{studio:chords}}” in grade 2.',
          pt: 'Salta em frente: abre «{{studio:threeAtOnce}}», a primeira aula de «{{studio:chords}}», no grau 2.',
          es: 'Salta hacia adelante: abre «{{studio:threeAtOnce}}», la primera lección de «{{studio:chords}}», en el grado 2.',
        },
        hint: {
          en: 'On the first screen of {{app:nav.learn}} (tap {{app:nav.learn}} once more if a lesson is open), tap “{{studio:lessons}}”, then the 2 at the top. Each line of music is a group of lessons and each note is a lesson. Tap the first note of “{{studio:chords}}”. You can do any lesson.',
          pt: 'No primeiro ecrã de {{app:nav.learn}} (carrega outra vez em {{app:nav.learn}} se houver uma lição aberta), carrega em «{{studio:lessons}}» e depois no 2, em cima. Cada linha de música é um grupo de aulas e cada nota é uma aula. Carrega na primeira nota de «{{studio:chords}}». Podes fazer qualquer aula.',
          es: 'En la primera pantalla de {{app:nav.learn}} (pulsa {{app:nav.learn}} otra vez si hay una lección abierta), pulsa «{{studio:lessons}}» y después el 2, arriba. Cada línea de música es un grupo de lecciones y cada nota es una lección. Pulsa la primera nota de «{{studio:chords}}». Puedes hacer cualquier lección.',
        },
      },
      { id: 'p8', goal: TELL_GOAL, hint: TELL_HINT },
    ],
  },
  instrument: {
    kind: 'check',
    closing: ['surprise', 'device', 'lang'],
    intro: {
      en: 'For anyone with a real instrument to hand, somewhere fairly quiet. These parts were only ever tested with computer-made sound, so a real guitar, piano or voice in a real room is the test. A phone is the most useful device to try.',
      pt: 'Para quem tem um instrumento à mão, num sítio sossegado. Estas partes só foram testadas com som gerado por computador; por isso o teste é uma guitarra, um piano ou uma voz a sério, numa sala a sério. O telemóvel é o dispositivo mais útil para experimentar.',
      es: 'Para quien tenga un instrumento a mano, en un sitio bastante tranquilo. Estas partes solo se han probado con sonido generado por ordenador, así que hay que probarlas con una guitarra, un piano o una voz de verdad, en una sala de verdad. El móvil es el dispositivo más útil para la prueba.',
    },
    tasks: [
      {
        id: 'i1',
        goal: {
          en: 'Tune one string, or hold one steady note, with the tuner.',
          pt: 'Afina uma corda, ou segura uma nota firme, com o afinador.',
          es: 'Afina una cuerda, o mantén una nota firme, con el afinador.',
        },
        where: {
          en: '“⋯” menu → {{app:tunerEntry.menuItem}}, then tap the {{app:micSwitchEntry.label}} switch.',
          pt: 'Menu «⋯» → {{app:tunerEntry.menuItem}}; depois toca no interruptor {{app:micSwitchEntry.label}}.',
          es: 'Menú «⋯» → {{app:tunerEntry.menuItem}}; después pulsa el interruptor {{app:micSwitchEntry.label}}.',
        },
        expect: {
          en: 'Fermatina says in one sentence why it wants the microphone, then your browser asks permission. After that the note’s name appears and the needle shows how far off you are.',
          pt: 'A Fermatina diz numa frase porque quer o microfone e, depois, o navegador pede autorização. A seguir aparece o nome da nota e a agulha mostra quão desafinado estás.',
          es: 'Fermatina explica en una frase por qué quiere el micrófono y, después, el navegador pide permiso. A continuación aparece el nombre de la nota y la aguja muestra cuánto te desvías.',
        },
      },
      {
        id: 'i2',
        goal: {
          en: 'Turn the microphone off. Is it obvious at a glance that it is off?',
          pt: 'Desliga o microfone. Percebe-se logo, à primeira vista, que está desligado?',
          es: 'Desactiva el micrófono. ¿Se ve a simple vista que está desactivado?',
        },
        where: {
          en: 'The same {{app:micSwitchEntry.label}} switch.',
          pt: 'O mesmo interruptor {{app:micSwitchEntry.label}}.',
          es: 'El mismo interruptor {{app:micSwitchEntry.label}}.',
        },
        expect: {
          en: 'The switch says “{{app:micSwitchEntry.off}}” and its microphone icon is crossed out.',
          pt: 'O interruptor diz «{{app:micSwitchEntry.off}}» e o ícone do microfone fica riscado.',
          es: 'El interruptor dice «{{app:micSwitchEntry.off}}» y su icono de micrófono aparece tachado.',
        },
      },
      {
        id: 'i3',
        goal: {
          en: 'In {{app:nav.explore}}, turn the microphone on and play single notes, slowly.',
          pt: 'Em {{app:nav.explore}}, liga o microfone e toca notas soltas, devagar.',
          es: 'En {{app:nav.explore}}, activa el micrófono y toca notas sueltas, despacio.',
        },
        where: {
          en: 'Turn it on in the tuner, close the tuner and go to {{app:nav.explore}}. From then on the {{app:micSwitchEntry.label}} switch is at the top of the screen.',
          pt: 'Liga-o no afinador, fecha o afinador e vai a {{app:nav.explore}}. A partir daí, o interruptor {{app:micSwitchEntry.label}} está no topo do ecrã.',
          es: 'Actívalo en el afinador, cierra el afinador y ve a {{app:nav.explore}}. Desde ese momento, el interruptor {{app:micSwitchEntry.label}} está en la parte de arriba de la pantalla.',
        },
        expect: {
          en: 'Each note you play lights up on the instrument on screen. Only single notes are recognised, not chords.',
          pt: 'Cada nota que tocas acende-se no instrumento do ecrã. Só são reconhecidas notas soltas, não acordes.',
          es: 'Cada nota que tocas se ilumina en el instrumento de la pantalla. Solo se reconocen notas sueltas, no acordes.',
        },
      },
      {
        id: 'i4',
        goal: {
          en: 'On a piano or a guitar: play the tune of the first lesson on your own instrument, with the microphone on.',
          pt: 'Num piano ou numa guitarra: toca a melodia da primeira lição no teu instrumento, com o microfone ligado.',
          es: 'En un piano o una guitarra: toca la melodía de la primera lección en tu instrumento, con el micrófono activado.',
        },
        where: {
          en: '{{app:nav.learn}} → “{{studio:firstTune}}”, the first note of level 1. At the top of the screen, choose the instrument you are holding.',
          pt: '{{app:nav.learn}} → «{{studio:firstTune}}», a primeira nota do nível 1. No topo do ecrã, escolhe o instrumento que vais tocar.',
          es: '{{app:nav.learn}} → «{{studio:firstTune}}», la primera nota del nivel 1. En la parte de arriba de la pantalla, elige el instrumento que vas a tocar.',
        },
        expect: {
          en: 'Each right note moves the tune on, even when the same note comes twice. A wrong note is marked, and you try again.',
          pt: 'Cada nota certa faz a melodia avançar, mesmo quando a mesma nota se repete. Uma nota errada fica assinalada, e tentas outra vez.',
          es: 'Cada nota correcta hace avanzar la melodía, incluso cuando la misma nota se repite. Una nota equivocada queda marcada, y lo intentas otra vez.',
        },
      },
      {
        id: 'i6',
        goal: {
          en: 'With the microphone on, lock the phone or switch to another app. Then come back.',
          pt: 'Com o microfone ligado, bloqueia o telemóvel ou muda para outra app. Depois volta.',
          es: 'Con el micrófono activado, bloquea el móvil o cambia a otra app. Después vuelve.',
        },
        expect: {
          en: 'The microphone is off when you return.',
          pt: 'O microfone está desligado quando voltas.',
          es: 'Cuando vuelves, el micrófono está desactivado.',
        },
      },
      {
        id: 'i7',
        goal: {
          en: 'Leave the microphone on and play nothing for three minutes.',
          pt: 'Deixa o microfone ligado e não toques nada durante três minutos.',
          es: 'Deja el micrófono activado y no toques nada durante tres minutos.',
        },
        expect: {
          en: 'It turns itself off and says why in one line.',
          pt: 'Desliga-se sozinho e diz porquê numa linha.',
          es: 'Se desactiva solo y explica por qué en una línea.',
        },
      },
      {
        id: 'i8',
        goal: {
          en: 'Start the metronome and set its speed by tapping.',
          pt: 'Põe o metrónomo a funcionar e marca o andamento com toques.',
          es: 'Pon en marcha el metrónomo y marca el tempo con toques.',
        },
        where: {
          en: '“⋯” menu → {{app:metronomeToolEntry.menuItem}}.',
          pt: 'Menu «⋯» → {{app:metronomeToolEntry.menuItem}}.',
          es: 'Menú «⋯» → {{app:metronomeToolEntry.menuItem}}.',
        },
        expect: {
          en: 'A steady click that follows the speed you tap. Is the sound pleasant enough to practise with?',
          pt: 'Um clique regular que segue o andamento que marcas. O som é agradável o suficiente para estudar com ele?',
          es: 'Un clic regular que sigue el tempo que marcas. ¿El sonido es lo bastante agradable para practicar con él?',
        },
      },
      {
        id: 'i9',
        goal: {
          en: 'With the metronome clicking, start a loop of chords.',
          pt: 'Com o metrónomo a tocar, põe os acordes a repetir.',
          es: 'Con el metrónomo sonando, haz que se repitan los acordes.',
        },
        where: {
          en: '{{app:nav.explore}} → “{{studio:tools}}” → “{{studio:progressions}}” → “{{studio:loop}}”.',
          pt: '{{app:nav.explore}} → «{{studio:tools}}» → «{{studio:progressions}}» → «{{studio:loop}}».',
          es: '{{app:nav.explore}} → «{{studio:tools}}» → «{{studio:progressions}}» → «{{studio:loop}}».',
        },
        expect: {
          en: 'The metronome stops, because the loop keeps its own time, and says so in one line.',
          pt: 'O metrónomo para, porque o ciclo marca o seu próprio tempo, e di-lo numa linha.',
          es: 'El metrónomo se detiene, porque el bucle marca su propio tempo, y lo dice en una línea.',
        },
      },
      {
        id: 'i10',
        goal: {
          en: 'If you have a MIDI keyboard: connect it and play.',
          pt: 'Se tiveres um teclado MIDI: liga-o e toca.',
          es: 'Si tienes un teclado MIDI: conéctalo y toca.',
        },
        where: {
          en: '{{app:settings.title}} → {{app:midiInput.title}} → “{{app:midiInput.toggle}}”.',
          pt: '{{app:settings.title}} → {{app:midiInput.title}} → «{{app:midiInput.toggle}}».',
          es: '{{app:settings.title}} → {{app:midiInput.title}} → «{{app:midiInput.toggle}}».',
        },
        expect: {
          en: 'The keys you press sound in the app, light up on screen, and count as your answers in a lesson. If your browser cannot do MIDI, the app says so plainly.',
          pt: 'As teclas que tocas soam na app, acendem-se no ecrã e contam como respostas numa lição. Se o teu navegador não suportar MIDI, a app di-lo claramente.',
          es: 'Las teclas que pulsas suenan en la app, se iluminan en la pantalla y cuentan como respuestas en una lección. Si tu navegador no admite MIDI, la app lo dice claramente.',
        },
      },
    ],
  },
};

export const GUIDE_TEMPLATE: GuideTemplate = {
  title: {
    en: 'If you are watching someone try it',
    pt: 'Se estiveres a observar alguém a experimentar',
    es: 'Si estás observando a alguien mientras prueba la app',
  },
  intro: {
    en: 'You learn most by staying quiet. Three to five people are usually enough: by then the same problems start to repeat.',
    pt: 'Aprende-se mais ficando calado. Três a cinco pessoas costumam bastar: a partir daí, os mesmos problemas começam a repetir-se.',
    es: 'Se aprende más estando en silencio. De tres a cinco personas suelen bastar: a partir de ahí, los mismos problemas empiezan a repetirse.',
  },
  sections: [
    {
      h: { en: 'Before', pt: 'Antes', es: 'Antes' },
      items: [
        {
          en: 'They use their own phone or computer, with the sound on, somewhere they can hear it.',
          pt: 'A pessoa usa o seu próprio telemóvel ou computador, com o som ligado, num sítio onde o consiga ouvir.',
          es: 'La persona usa su propio móvil u ordenador, con el sonido activado, en un sitio donde pueda oírlo.',
        },
        {
          en: 'Pick the sheet that fits them: “{{sheet:tabs.new}}” or “{{sheet:tabs.player}}”.',
          pt: 'Escolhe a folha que se adequa: «{{sheet:tabs.new}}» ou «{{sheet:tabs.player}}».',
          es: 'Elige la hoja que le encaje: «{{sheet:tabs.new}}» o «{{sheet:tabs.player}}».',
        },
        {
          en: 'Ask them to say out loud what they are looking for as they go.',
          pt: 'Pede-lhe que vá dizendo em voz alta o que procura.',
          es: 'Pídele que vaya diciendo en voz alta lo que está buscando.',
        },
      ],
      say: {
        en: 'I’m testing the app, not you. Nothing you do is wrong.',
        pt: 'Estou a testar a app, não a ti. Nada do que fizeres está errado.',
        es: 'Estoy probando la app, no a ti. Nada de lo que hagas está mal.',
      },
    },
    {
      h: { en: 'During', pt: 'Durante', es: 'Durante' },
      items: [
        {
          en: 'Give one task at a time, in the sheet’s own words. Don’t point and don’t explain.',
          pt: 'Dá uma tarefa de cada vez, com as palavras da folha. Não apontes nem expliques.',
          es: 'Da una tarea cada vez, con las palabras de la hoja. No señales ni expliques.',
        },
        {
          en: 'When they get stuck, count to ten before doing anything. If they are still stuck, open the hint on the sheet and mark the task “{{sheet:find.hard}}”.',
          pt: 'Quando a pessoa ficar sem saída, conta até dez antes de fazer seja o que for. Se continuar sem saída, abre a dica da folha e marca a tarefa como «{{sheet:find.hard}}».',
          es: 'Cuando se quede sin saber qué hacer, cuenta hasta diez antes de hacer nada. Si sigue sin saberlo, abre la pista de la hoja y marca la tarea como «{{sheet:find.hard}}».',
        },
        {
          en: 'Write down their own words for things. What they call a part of the screen tells you what its label should be.',
          pt: 'Escreve as palavras que a pessoa usa para as coisas. O nome que dá a uma parte do ecrã diz-te como essa parte se devia chamar.',
          es: 'Apunta las palabras que usa para las cosas. El nombre que le da a una parte de la pantalla te dice cómo debería llamarse.',
        },
        {
          en: 'Note every tap that does nothing, and every time they scroll around looking for something.',
          pt: 'Aponta cada toque que não faz nada e cada vez que a pessoa anda para cima e para baixo à procura de algo.',
          es: 'Anota cada toque que no hace nada y cada vez que sube y baja por la pantalla buscando algo.',
        },
        {
          en: 'No sound on an iPhone? Check the silent switch and the volume first, and note which it was.',
          pt: 'Sem som num iPhone? Vê primeiro o botão de silêncio e o volume, e aponta qual dos dois era.',
          es: '¿No hay sonido en un iPhone? Mira primero el interruptor de silencio y el volumen, y anota cuál de los dos era.',
        },
      ],
    },
    {
      h: { en: 'After', pt: 'Depois', es: 'Después' },
      items: [
        {
          en: 'Ask the closing questions before you explain anything about the app.',
          pt: 'Faz as perguntas finais antes de explicares seja o que for sobre a app.',
          es: 'Haz las preguntas finales antes de explicar nada sobre la app.',
        },
        {
          en: 'Use “{{sheet:sendButton}}” on the same day, while you still remember what you saw.',
          pt: 'Usa «{{sheet:sendButton}}» no próprio dia, enquanto ainda te lembras do que viste.',
          es: 'Usa «{{sheet:sendButton}}» el mismo día, mientras aún recuerdas lo que viste.',
        },
      ],
    },
    {
      h: { en: 'What to look for: someone new to music', pt: 'O que observar: quem está a começar', es: 'Qué observar: alguien que empieza' },
      items: [
        {
          en: 'Whether they know what to do on the first screen, and how long it takes them to play a note.',
          pt: 'Se percebe o que fazer no primeiro ecrã, e quanto tempo demora a tocar uma nota.',
          es: 'Si entiende qué hacer en la primera pantalla y cuánto tarda en tocar una nota.',
        },
        {
          en: 'Whether they notice they can choose piano or guitar.',
          pt: 'Se repara que pode escolher piano ou guitarra.',
          es: 'Si se da cuenta de que puede elegir piano o guitarra.',
        },
        {
          en: 'Whether the very first tap makes a sound.',
          pt: 'Se o primeiro toque de todos produz som.',
          es: 'Si el primer toque de todos produce sonido.',
        },
        {
          en: 'Which musical words stop them.',
          pt: 'Que palavras musicais a fazem parar.',
          es: 'Qué palabras musicales le hacen pararse.',
        },
        {
          en: 'Whether they can find their lesson again after leaving it.',
          pt: 'Se consegue voltar a encontrar a lição depois de sair dela.',
          es: 'Si consigue volver a encontrar la lección después de salir de ella.',
        },
        {
          en: 'Whether they find where to report a problem, and what they call that place.',
          pt: 'Se encontra onde comunicar um problema e como lhe chama.',
          es: 'Si encuentra dónde avisar de un problema y cómo llama a ese sitio.',
        },
      ],
    },
    {
      h: { en: 'What to look for: someone who plays', pt: 'O que observar: quem já toca', es: 'Qué observar: alguien que ya toca' },
      items: [
        {
          en: 'Whether they find “{{studio:progressions}}” without help.',
          pt: 'Se encontra «{{studio:progressions}}» sem ajuda.',
          es: 'Si encuentra «{{studio:progressions}}» sin ayuda.',
        },
        {
          en: 'Whether the key the app names is the one they expected.',
          pt: 'Se a tonalidade que a app indica é a que esperava.',
          es: 'Si la tonalidad que indica la app es la que esperaba.',
        },
        {
          en: 'Whether the number under each chord means anything to them.',
          pt: 'Se o número por baixo de cada acorde lhe diz alguma coisa.',
          es: 'Si el número debajo de cada acorde le dice algo.',
        },
        {
          en: 'Whether the capo ideas make sense to them (for example “{{app:progression.capoIdea|fret=3|shapes=G, D, Em, C}}”).',
          pt: 'Se percebe as ideias de capo (por exemplo, «{{app:progression.capoIdea|fret=3|shapes=G, D, Em, C}}»).',
          es: 'Si entiende las ideas de capo (por ejemplo, «{{app:progression.capoIdea|fret=3|shapes=G, D, Em, C}}»).',
        },
        {
          en: 'Whether they find how to turn the neck round, and which way they leave it.',
          pt: 'Se descobre como inverter o braço e em que posição o deixa.',
          es: 'Si descubre cómo darle la vuelta al mástil y en qué posición lo deja.',
        },
      ],
    },
    {
      h: { en: 'What to look for: instrument and microphone', pt: 'O que observar: instrumento e microfone', es: 'Qué observar: instrumento y micrófono' },
      items: [
        {
          en: 'Whether the permission question worries them.',
          pt: 'Se o pedido de autorização a deixa desconfiada.',
          es: 'Si la petición de permiso le inquieta.',
        },
        {
          en: 'Whether they can tell, at any moment, if the microphone is on.',
          pt: 'Se percebe, em qualquer momento, se o microfone está ligado.',
          es: 'Si sabe, en todo momento, si el micrófono está activado.',
        },
        {
          en: 'How far the phone is from the instrument, and how noisy the room is, when a note is not recognised.',
          pt: 'A que distância está o telemóvel do instrumento, e quanto ruído há na sala, quando uma nota não é reconhecida.',
          es: 'A qué distancia está el móvil del instrumento, y cuánto ruido hay en la sala, cuando una nota no se reconoce.',
        },
      ],
    },
  ],
};
