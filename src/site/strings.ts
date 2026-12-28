/**
 * The search pages' words. Wherever the app already has a sentence that
 * fits, the pages quote it from the app's own locale files (`appText` in
 * content.ts, by key). The few sentences the pages need and the app does not
 * have are here, in the three languages — every one of them listed for the
 * language review in the programme's notes (2026-11-14-search-pages/
 * new-strings.md). European Portuguese with "tu" and "a Fermatina"; Spain's
 * Spanish with "tú" and no article.
 */
/**
 * The site's three languages, spelled here rather than imported from
 * content.ts (whose SiteLang is the same three) so that a browser test can
 * import these words without the app's content (2026-11-18). Every caller
 * passes a SiteLang: a fourth language there fails to compile here.
 */
type SiteLang = 'en' | 'pt' | 'es';

export interface NewStrings {
  /** The button on every lesson page, at its top and its foot. */
  openLesson: string;
  /** The button on the landing page and the lesson index. */
  openApp: string;
  /** Beside a concept the app lets you hear and play (its Try This, rhythm or staff). */
  tryInApp: string;
  /** The heading over a lesson's tasks (the app says "On your piano" / "On your guitar"). */
  onInstrument: string;
  /** On the landing page, after the start screen's footer line. */
  languages: string;
  /** The landing page's heading over what the app holds. */
  inside: string;
  /** What is inside, under the names the app has on its screens (studio/front/Home.tsx, its three places). */
  course: string;
  courseLine: string;
  theory: string;
  /** {{count}} lessons. */
  theoryLine: string;
  quiz: string;
  quizLine: string;
  /** Above the three ways in: where the course is, and that the first two are pages to read. */
  doorsNote: string;
  /** The landing page's line on the metronome ({{min}}, {{max}}, {{bars}} from the app's own limits; the metronome's own words). Shown as its bold label and the rest. */
  metronome: string;
  /** The link to the lesson index ({{count}} lessons). */
  allLessons: string;
  /** The lesson index's meta description ({{count}} lessons). */
  indexDescription: string;
  /** The glossary's heading (h1, title) and its link text. */
  wordsTitle: string;
  /** The glossary's lead line ({{count}} words); its meta description is `glossaryWord: lead`. */
  wordsLead: string;
  /** The word people search for, opening the glossary's meta description ("Glossary: 108 music words, …"). */
  glossaryWord: string;
  /** The landing page's <title>. */
  landingTitle: string;
  /**
   * Every page's foot, the landing page's line and the start of its
   * description (2026-11-18, audit A17). The app's start-screen footer
   * (`start.footer`) with its offline sentence replaced: a visit to a reading
   * page installs nothing, and the app's worker leaves these pages to the
   * server by design, so the sentence says what to open while online and that
   * the app, not these pages, then works offline. The other sentences are the
   * app's own (render.test.ts keeps them equal).
   */
  footer: string;
  /**
   * The words of `footer` that open the app (2026-11-19, review): every
   * page's foot makes them an ordinary link to the app's home in the page's
   * language, so a page that tells the reader to open Fermatina also offers
   * the way — the glossaries had no other. They must occur in `footer`
   * exactly once (render.ts fails the build otherwise).
   */
  footerOpen: string;
  /**
   * The home page's line while the app is late (index.html `#boot-links`,
   * 2026-11-19, review of audit A18): with scripts on, after the delay, above
   * this language's two links; true whether the start is slow or the app's
   * script failed. Not shown with scripts off (nothing is loading). index.html
   * is static: check.ts `homeFallbackProblems` holds its words to these.
   */
  bootSlow: string;
  /** The not-found page (/404.html, 2026-11-18, audits A21 / Q12): its heading in this language. */
  notFoundTitle: string;
  /** The not-found page: its one sentence in this language. */
  notFoundLine: string;
}

export const NEW_STRINGS: Record<SiteLang, NewStrings> = {
  en: {
    openLesson: 'Open this lesson in Fermatina',
    openApp: 'Open Fermatina',
    tryInApp: 'In Fermatina you can hear this and play it on a piano or guitar.',
    onInstrument: 'On your instrument',
    languages: 'In English, Portuguese and Spanish.',
    inside: 'What is inside',
    course: 'Lessons',
    courseLine: 'A course in five grades, on piano or guitar. You play from the first minute, one short step at a time.',
    theory: 'Theory',
    theoryLine: 'Short lessons to read, each with a quick check. There are {{count}}.',
    quiz: 'Quiz',
    quizLine: 'A few quick questions a day keep it in memory.',
    doorsNote: 'The course in five grades starts in the app. Of the three ways in below, the first two open a theory page to read here.',
    metronome: 'Metronome: steady clicks from {{min}} to {{max}} beats a minute, with {{bars}} beats in a bar.',
    allLessons: 'All {{count}} lessons',
    indexDescription: '{{count}} lessons in nine levels, from reading music to jazz harmony and ear training, and two short ways in: by ear, or from the chords you play.',
    wordsTitle: 'Music words, in plain language',
    wordsLead: '{{count}} music words, each explained in a sentence or two.',
    glossaryWord: 'Glossary',
    landingTitle: 'Fermatina: learn music theory on a piano or guitar in your browser',
    footer: 'Free. No account. Open Fermatina once while you are online, and from then on the app works offline; these reading pages need a connection. Your progress stays in this browser.',
    footerOpen: 'Open Fermatina',
    bootSlow: 'Fermatina is taking a while to start. Meanwhile, you can read the lessons:',
    notFoundTitle: 'Page not found',
    notFoundLine: 'There is no page at this address.',
  },
  pt: {
    openLesson: 'Abrir esta lição na Fermatina',
    openApp: 'Abrir a Fermatina',
    tryInApp: 'Na Fermatina podes ouvir isto e tocá-lo num piano ou numa guitarra.',
    onInstrument: 'No teu instrumento',
    languages: 'Em inglês, português e espanhol.',
    inside: 'O que há lá dentro',
    course: 'Aulas',
    courseLine: 'Um curso em cinco graus, no piano ou na guitarra. Tocas desde o primeiro minuto, um passo curto de cada vez.',
    theory: 'Teoria',
    theoryLine: 'Lições curtas para ler, cada uma com uma verificação rápida. São {{count}}.',
    quiz: 'Quiz',
    quizLine: 'Algumas perguntas rápidas por dia ajudam a não esquecer.',
    doorsNote: 'O curso em cinco graus começa na app. Das três entradas abaixo, as duas primeiras abrem uma página de teoria para ler aqui.',
    metronome: 'Metrónomo: cliques regulares de {{min}} a {{max}} pulsações por minuto, com {{bars}} pulsações por compasso.',
    allLessons: 'Todas as {{count}} lições',
    indexDescription: '{{count}} lições em nove níveis, da leitura de música à harmonia de jazz e ao treino auditivo, e duas formas curtas de começar: de ouvido ou pelos acordes que tocas.',
    wordsTitle: 'Palavras da teoria musical, em linguagem simples',
    wordsLead: '{{count}} palavras da teoria musical, cada uma explicada numa ou duas frases.',
    glossaryWord: 'Glossário',
    landingTitle: 'Fermatina: aprende teoria musical num piano ou numa guitarra',
    footer: 'Grátis. Sem conta. Abre a Fermatina uma vez com ligação à internet e, a partir daí, a app funciona offline; estas páginas de leitura precisam de ligação. O teu progresso fica neste navegador.',
    footerOpen: 'Abre a Fermatina',
    bootSlow: 'A Fermatina está a demorar a arrancar. Entretanto, podes ler as lições:',
    notFoundTitle: 'Página não encontrada',
    notFoundLine: 'Não há nenhuma página neste endereço.',
  },
  es: {
    openLesson: 'Abrir esta lección en Fermatina',
    openApp: 'Abrir Fermatina',
    tryInApp: 'En Fermatina puedes oírlo y tocarlo en un piano o una guitarra.',
    onInstrument: 'En tu instrumento',
    languages: 'En inglés, portugués y español.',
    inside: 'Lo que hay dentro',
    course: 'Lecciones',
    courseLine: 'Un curso en cinco grados, en el piano o la guitarra. Tocas desde el primer minuto, un paso corto cada vez.',
    theory: 'Teoría',
    theoryLine: 'Lecciones cortas para leer, cada una con una comprobación rápida. Son {{count}}.',
    quiz: 'Quiz',
    quizLine: 'Unas pocas preguntas rápidas al día ayudan a no olvidar.',
    doorsNote: 'El curso en cinco grados empieza en la app. De las tres entradas de abajo, las dos primeras abren una página de teoría para leer aquí.',
    metronome: 'Metrónomo: clics regulares de {{min}} a {{max}} pulsos por minuto, con {{bars}} pulsos por compás.',
    allLessons: 'Las {{count}} lecciones',
    indexDescription: '{{count}} lecciones en nueve niveles, de la lectura musical a la armonía de jazz y el entrenamiento auditivo, y dos formas de empezar: de oído o desde tus acordes.',
    wordsTitle: 'Palabras de la música, en lenguaje sencillo',
    wordsLead: '{{count}} palabras de la música, cada una explicada en una o dos frases.',
    glossaryWord: 'Glosario',
    landingTitle: 'Fermatina: aprende teoría musical en un piano o una guitarra',
    footer: 'Gratis. Sin cuenta. Abre Fermatina una vez con conexión a internet y, a partir de entonces, la app funciona sin conexión; estas páginas de lectura necesitan conexión. Tu progreso se queda en este navegador.',
    footerOpen: 'Abre Fermatina',
    bootSlow: 'Fermatina está tardando en arrancar. Mientras tanto, puedes leer las lecciones:',
    notFoundTitle: 'Página no encontrada',
    notFoundLine: 'No hay ninguna página en esta dirección.',
  },
};

/** The language names as Settings' language picker writes them (i18n/index.ts SUPPORTED_LANGUAGES; a test keeps them equal). */
export const LANGUAGE_NAMES: Record<SiteLang, string> = { en: 'English', pt: 'Português', es: 'Español' };

/** A new string with its `{{name}}` places filled. */
export function newText(lang: SiteLang, key: keyof NewStrings, vars: Record<string, string | number> = {}): string {
  return NEW_STRINGS[lang][key].replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`site: new string "${key}" (${lang}) needs {{${name}}}`);
    return String(vars[name]);
  });
}
