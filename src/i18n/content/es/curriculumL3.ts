import type { CurriculumLevelOverlay } from '../types';

const curriculumL3: CurriculumLevelOverlay = {
  // ─── Unidades ─────────────────────────────────────────────────────────────
  units: {
    u9: {
      title: 'Acordes de séptima y armonía diatónica',
      description:
        'Las cinco cualidades de acordes de séptima, inversiones, acordes de séptima diatónicos en mayor y menor, y la séptima de dominante como motor armónico',
      milestone: {
        skillsSummary: [
          'Construir e identificar las cinco cualidades de acordes de séptima por su sonido y su estructura',
          'Disponer acordes de séptima en estado fundamental y en las tres inversiones usando la notación de bajo cifrado',
          'Mapear los acordes de séptima diatónicos en cualquier tonalidad mayor o menor armónica usando números romanos',
          'Escuchar el tritono dentro del V7 y comprender su resolución como el motor de la música tonal',
        ],
        bridgeText:
          'Ya puedes construir, invertir y analizar todos los acordes de séptima estándar y ubicarlos en tonalidades mayores y menores. A continuación, aprenderás a enlazar estos acordes con fluidez mediante la conducción de voces — el arte de hacer que cada voz cante su propia línea melódica.',
        tryThisLabel: 'Construye el viiø7 semidisminuido en C mayor',
        tryThisPrompt:
          'Este es el acorde viiø7 en C mayor. ¿Puedes nombrar sus cuatro notas y explicar por qué funciona como sustituto de la dominante?',
      },
    },
    u10: {
      title: 'Conducción de voces y escritura a cuatro partes',
      description:
        'Disposición SATB, reglas de espaciado, quintas y octavas paralelas prohibidas, enlace de acordes con movimiento suave de voces, y el papel de las inversiones',
      milestone: {
        skillsSummary: [
          'Aplicar correctamente las reglas SATB de espaciado, duplicación y cruzamiento de voces',
          'Identificar los cuatro tipos de movimiento de voces y evitar las paralelas prohibidas',
          'Enlazar tríadas en estado fundamental usando estrategias de nota común y de movimiento contrario',
          'Usar tríadas en primera y segunda inversión para crear líneas de bajo suaves y patrones cadenciales',
        ],
        bridgeText:
          'Ya puedes escribir y enlazar acordes siguiendo las reglas de la conducción de voces. La unidad final aplica estas habilidades a las cadencias, la estructura de la frase, la ornamentación y la transposición — completando tus fundamentos de armonía.',
        tryThisLabel: 'Escucha C mayor en primera inversión',
        tryThisPrompt:
          'La primera inversión coloca E en el bajo. ¿Cómo crea esto una línea de bajo más suave al pasar de un acorde de D a un acorde de C?',
      },
    },
    u11: {
      title: 'Cadencias, frases y ornamentación',
      description:
        'Los seis tipos de cadencia, estructura de frase y período, ritmo armónico, notas extrañas al acorde y transposición a cualquier tonalidad',
      milestone: {
        skillsSummary: [
          'Identificar los seis tipos de cadencia y su fuerza relativa como puntuación armónica',
          'Analizar estructuras de frase como períodos (antecedente-consecuente) o frases (Satz)',
          'Escuchar cómo el ritmo armónico y las notas extrañas al acorde moldean la superficie de la música tonal',
          'Transponer cualquier pasaje a una nueva tonalidad usando los métodos de intervalo o de armadura de clave',
        ],
        bridgeText: '',
        tryThisLabel: 'Transpón C mayor una sexta menor hacia arriba, a Ab',
        tryThisPrompt:
          'Cada nota de C mayor desplazada una sexta menor hacia arriba produce Ab mayor. ¿Puedes nombrar todas las notas antes de mirar?',
      },
    },
  },

  // ─── Módulos ──────────────────────────────────────────────────────────────
  modules: {
    // ── U9 M1: Seventh Chords — Five Qualities ─────────────────────────────
    l3u9m1: {
      title: 'Acordes de séptima: las cinco cualidades',
      subtitle:
        'Construye e identifica los cinco tipos estándar de acordes de séptima y escucha sus caracteres distintos',
      objectives: [
        'Construir e identificar las cinco cualidades estándar de acordes de séptima por su estructura y por su sonido',
        'Comprender los acordes de séptima como tríadas con una séptima añadida por encima de la fundamental',
        'Escuchar el carácter distinto de cada cualidad — del cálido al desesperadamente tenso',
      ],
      concepts: [
        {
          title: '¿Qué es un acorde de séptima?',
          explanation:
            'Un acorde de séptima añade una cuarta nota — una séptima por encima de la fundamental — a una tríada. Cuatro notas en lugar de tres. Esta nota extra introduce un color más rico y una tensión armónica mayor de la que cualquier tríada puede producir. Los acordes de séptima son la columna vertebral armónica del jazz, del pop y de la música clásica del Romanticismo, y comprenderlos abre una dimensión completamente nueva del vocabulario de acordes.',
          tryThisLabel: 'Escucha Cmaj7 — cálido, exuberante, jazzy',
        },
        {
          title: 'Las cinco cualidades estándar',
          explanation:
            'Cinco tipos de acorde de séptima hacen casi todo el trabajo, y cada uno tiene su color. Séptima mayor (Cmaj7): 3M+3m+3M — cálido y exuberante. Séptima de dominante (C7): 3M+3m+3m — tenso y exigiendo resolución. Séptima menor (Cm7): 3m+3M+3m — suave y aterciopelado. Semidisminuido (Cm7b5): 3m+3m+3M — sombrío y anhelante. Totalmente disminuido (Cdim7): 3m+3m+3m — extremadamente tenso, con estructura simétrica en la que cada nota dista una 3.ª menor de la siguiente. Una sexta cualidad, la séptima menor-mayor (CmMaj7: 3m+3M+3M), combina una tríada menor con una séptima mayor — rara pero inquietantemente perturbadora, utilizada en el cine y en el jazz.',
          tryThisLabel: 'Escucha los cinco tipos en C: Cmaj7 → C7 → Cm7 → Cm7b5 → Cdim7',
        },
        {
          title: 'Comparar los colores de los acordes de séptima',
          explanation:
            'La diferencia entre Cmaj7 y C7 es un solo semitono: B natural frente a Bb. Esa única nota transforma una sonoridad exuberante y estable en un acorde rebosante de tensión. Del mismo modo, Cm7 y Cm7b5 difieren solo en la quinta (G frente a Gb), pero la cualidad semidisminuida es mucho más sombría e inquieta. Entrenar el oído para estas distinciones sutiles es el cimiento de la escucha armónica avanzada.',
          tryThisLabel: 'Escucha Cmaj7 → C7 → Cm7: cada vez, una nota baja un semitono',
        },
      ],
      tasks: [
        {
          instruction:
            "Construye los cinco acordes de séptima sobre C en secuencia: 'Cmaj7', 'C7', 'Cm7', 'Cm7b5', 'Cdim7'. Escucha atentamente cómo cada cualidad altera el carácter emocional del acorde",
        },
        {
          instruction:
            "Compara 'Cmaj7' y 'C7' uno junto al otro — la única diferencia es B frente a Bb. Escucha cómo un semitono transforma calidez en tensión",
        },
        {
          instruction:
            "Toca 'Cdim7' — las cuatro notas están exactamente a 3 semitonos de distancia entre sí. Esta simetría significa que solo existen tres acordes de séptima disminuida distintos en toda la escala cromática. ¿Puedes descubrir cuáles son?",
        },
      ],
    },

    // ── U9 M2: Seventh Chord Inversions ─────────────────────────────────────
    l3u9m2: {
      title: 'Inversiones de acordes de séptima',
      subtitle:
        'Cuatro posiciones para cada acorde de séptima — del estado fundamental a la tercera inversión',
      objectives: [
        'Identificar y construir el estado fundamental y las tres inversiones de cualquier acorde de séptima',
        'Usar las cifras de bajo cifrado (7, 6/5, 4/3, 4/2) para nombrar las inversiones',
        'Escuchar cómo cada inversión altera la nota del bajo y el peso del acorde',
      ],
      concepts: [
        {
          title: 'Cuatro posiciones',
          explanation:
            'Como un acorde de séptima tiene cuatro notas, tiene cuatro notas posibles en el bajo: el estado fundamental y tres inversiones. El estado fundamental (bajo cifrado: 7) coloca la fundamental en el bajo — la disposición más estable y más común. La primera inversión (6/5) coloca la tercera en el bajo, creando una sonoridad más ligera. La segunda inversión (4/3) coloca la quinta en el bajo. La tercera inversión (4/2 o simplemente 2) coloca la séptima en el bajo — la posición más inestable, que exige con fuerza la resolución descendente de la nota del bajo.',
          tryThisLabel: 'Escucha las cuatro posiciones: C y después E, G y B en el bajo',
        },
        {
          title: 'Bajo cifrado para acordes de séptima',
          explanation:
            'Las cifras de bajo cifrado describen los intervalos por encima de la nota del bajo. Estado fundamental 7: intervalos de 7.ª, 5.ª y 3.ª sobre el bajo. Primera inversión 6/5: intervalos de 6.ª, 5.ª y 3.ª sobre el bajo. Segunda inversión 4/3: intervalos de 6.ª, 4.ª y 3.ª sobre el bajo. Tercera inversión 4/2: intervalos de 6.ª, 4.ª y 2.ª sobre el bajo. Estas cifras abreviadas indican al intérprete, de un vistazo, qué nota del acorde está en el bajo (la inversión); el espaciado de las voces superiores queda a criterio de quien toca.',
          tryThisLabel: 'Escucha Cmaj7 en primera inversión (6/5) — E en el bajo',
        },
        {
          title: 'Tercera inversión y resolución del bajo',
          explanation:
            'La tercera inversión (4/2) es la posición más inestable del acorde de séptima porque la séptima del acorde está en el bajo. La séptima es una disonancia que debe resolver por grado descendente. En la práctica, un V4/2 resuelve a I6 — el bajo desciende un semitono (F a E en C mayor) mientras el resto del acorde resuelve normalmente. Este bajo con resolución descendente confiere a la tercera inversión su urgencia e impulso característicos.',
          tryThisLabel:
            'Escucha G7/F → C/E: la 7.ª en el bajo baja un semitono hasta E',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'Cmaj7' en estado fundamental, después 'Cmaj7/E' (primera inversión), 'Cmaj7/G' (segunda inversión) y 'Cmaj7/B' (tercera inversión). Las mismas cuatro notas — escucha cómo la nota del bajo altera por completo el carácter del acorde",
        },
        {
          instruction:
            "Compara 'G7' (estado fundamental, V7 en C) con 'G7/F' (tercera inversión, V4/2). En la tercera inversión, la séptima (F) está en el bajo y exige resolver descendiendo a E — haciendo que V4/2 resuelva naturalmente a I6",
        },
        {
          instruction:
            "Construye 'Dm7/C' — Dm7 en tercera inversión. La séptima del acorde (C) está en el bajo. En la tonalidad de C mayor, este es el ii4/2; resuelve con el bajo descendiendo C → B. En los corales de Bach, la resolución más frecuente es ii4/2 → V6; ii4/2 → V6/5 también aparece",
        },
      ],
    },

    // ── U9 M3: Diatonic Seventh Chords in Major ────────────────────────────
    l3u9m3: {
      title: 'Acordes de séptima diatónicos en mayor',
      subtitle:
        'Acordes de séptima en cada grado de la escala mayor y la séptima de dominante como motor armónico',
      objectives: [
        'Construir acordes de séptima en cada grado de la escala mayor e identificar cada cualidad',
        'Comprender la séptima de dominante (V7) y su tritono como motor de la resolución tonal',
        'Reconocer la progresión ii-V-I como un movimiento armónico fundamental en toda la música occidental',
      ],
      concepts: [
        {
          title: 'Acordes de séptima diatónicos en mayor',
          explanation:
            'Apila una séptima en cada grado de la escala mayor usando solo notas de esa tonalidad. El patrón de cualidades es siempre el mismo: Imaj7, ii7, iii7, IVmaj7, V7, vi7, viiø7. En C mayor: Cmaj7, Dm7, Em7, Fmaj7, G7, Am7, Bm7b5. La séptima de dominante (V7) es el único acorde de séptima con cualidad de dominante que aparece de forma natural, y el semidisminuido viiø7 funciona como sustituto de la dominante.',
          tryThisLabel: 'Escucha los siete acordes de séptima de C mayor, de I a vii',
        },
        {
          title: 'La séptima de dominante y su tritono',
          explanation:
            'El V7 es el acorde de séptima estructuralmente más importante en la música tonal. En C mayor, G7 contiene las notas G-B-D-F. El tritono entre B y F es la fuente de su tensión: B (la sensible) tira hacia arriba, hacia C, mientras F (la séptima del acorde) tira hacia abajo, hacia E. Esta doble resolución en movimiento contrario — la 5.ª disminuida de B hasta F (ascendente) contrayéndose hacia dentro, hasta la 3.ª mayor C–E (con F por debajo de B — la 4.ª aumentada de F hasta B — se expande hacia fuera, hasta la 6.ª menor E–C) — es el motor fundamental que impulsa la armonía tonal hacia la tónica.',
          tryThisLabel:
            'Escucha G7 → C: B y F encuentran reposo en C y E',
        },
        {
          title: 'La progresión ii-V-I',
          explanation:
            'La progresión de acordes más importante del jazz — y un movimiento armónico fundamental en toda la música occidental — encadena el ii7 predominante con el V7 dominante y el Imaj7 tónica. En C mayor: Dm7-G7-Cmaj7. Cada acorde comparte notas comunes con el siguiente, produciendo una conducción de voces suave. El ii7 establece tensión subdominante, el V7 la intensifica con el tritono, y el Imaj7 resuelve todo. Este esqueleto de tres acordes sostiene todo, desde corales de Bach hasta estándares de jazz.',
          tryThisLabel: 'Escucha Dm7 → G7 → Cmaj7: ii–V–I en C mayor',
        },
      ],
      tasks: [
        {
          instruction:
            "Abre 'key of C' e identifica la cualidad del acorde de séptima en cada grado: I es séptima mayor, ii es séptima menor, V es séptima de dominante. Verifica que el patrón completo corresponde a Imaj7-ii7-iii7-IVmaj7-V7-vi7-viiø7",
        },
        {
          instruction:
            "Toca 'G7' y después 'Cmaj7' — escucha cómo la séptima de dominante resuelve a la tónica. El tritono B-F (una 5.ª disminuida) se cierra hacia dentro, hasta la 3.ª mayor C-E. Esta es la resolución V-I que define la armonía occidental",
        },
        {
          instruction:
            "Toca 'Dm7' y después 'G7' — la progresión ii-V es el movimiento de dos acordes más común en toda la música occidental. Combina función predominante (ii) con función dominante (V) para crear el máximo impulso hacia la tónica",
        },
      ],
    },

    // ── U9 M4: Diatonic Seventh Chords in Minor ────────────────────────────
    l3u9m4: {
      title: 'Acordes de séptima diatónicos en menor',
      subtitle:
        'El panorama de acordes de séptima de la menor armónica — del inquietante i(mΔ7) al explosivo vii°7',
      objectives: [
        'Construir acordes de séptima en cada grado de la escala menor armónica',
        'Identificar las cualidades distintas creadas por el séptimo grado elevado',
        'Comprender el papel de V7, vii°7 y iiø7 como acordes de función dominante en menor',
      ],
      concepts: [
        {
          title: 'La escala menor armónica lo cambia todo',
          explanation:
            'La escala menor armónica eleva el séptimo grado, creando cualidades de acordes de séptima dramáticamente diferentes en comparación con el modo mayor. En el 1.er grado, la tríada menor gana una séptima mayor, produciendo el raro acorde menor con séptima mayor: i(mΔ7). En el 3.er grado, el séptimo grado elevado transforma la tríada mayor en una tríada aumentada con séptima mayor: III+maj7. Estas cualidades exóticas confieren a las tonalidades menores su tensión y oscuridad características. (El semidisminuido se escribe m7b5 o con el símbolo ⌀ — así que iiø7 y Bm7b5 nombran el mismo acorde.)',
          tryThisLabel:
            'Observa A menor armónica — la escala fuente de los acordes de séptima en menor',
        },
        {
          title: 'El patrón completo de acordes de séptima diatónicos en menor',
          explanation:
            'La escala menor armónica da un acorde de séptima en cada grado, y su V7 es tan fuerte como en mayor. En A menor armónica, los acordes de séptima en cada grado son: i(mΔ7) en A (A-C-E-G#), iiø7 en B (B-D-F-A), III+maj7 en C (C-E-G#-B), iv7 en D (D-F-A-C), V7 en E (E-G#-B-D), VImaj7 en F (F-A-C-E), vii°7 en G# (G#-B-D-F). Los acordes críticos son V7 (función dominante, igual que en mayor), vii°7 (totalmente disminuido, dominante intensificada) y iiø7 (la sonoridad predominante característica en menor).',
          tryThisLabel: 'Escucha los siete acordes de séptima de A menor, de i a vii°7',
        },
        {
          title: 'La progresión iiø7-V7-i en menor',
          explanation:
            'La contrapartida en menor del ii-V-I mayor: iiø7-V7-i. En A menor: Bm7b5-E7-Am. El iiø7 semidisminuido tiene una cualidad más sombría e inquieta que el ii7 de séptima menor de las tonalidades mayores. Combinado con V7 (que contiene la sensible elevada G#), esta progresión se impulsa hacia la tónica menor con una intensidad que la versión en mayor no puede igualar. El vii°7 puede sustituir al V7, añadiendo aún más tensión.',
          tryThisLabel:
            'Escucha Bm7b5 → E7 → Am: ii–V–i en A menor',
        },
      ],
      tasks: [
        {
          instruction:
            "Abre 'A harmonic minor scale' y construye un acorde de séptima en cada grado. Compara el patrón con A menor natural — observa cómo el G# elevado altera la cualidad de los acordes en los grados i, III, V y vii",
        },
        {
          instruction:
            "Toca 'Bm7b5' y después 'E7' y después 'Am' — esta es la progresión iiø7-V7-i en A menor. La cualidad semidisminuida del iiø7 confiere a esta progresión un carácter más sombrío y urgente que el ii-V-I en mayor",
        },
        {
          instruction:
            "Toca 'G#dim7' — el vii°7 en A menor armónica. Al igual que Cdim7, es totalmente disminuido con intervalos de 3.ª menor entre todas las notas. Funciona como una dominante intensificada que puede sustituir al V7 en tonalidades menores",
        },
      ],
    },

    // ── U10 M1: Voice Leading — SATB Basics ────────────────────────────────
    l3u10m1: {
      title: 'Conducción de voces — nociones básicas de SATB',
      subtitle: 'Disposición SATB, tesituras, reglas de espaciado y convenciones de duplicación',
      objectives: [
        'Comprender la disposición SATB con tesituras, espaciados y duplicaciones correctos',
        'Aplicar reglas de duplicación según la posición y función del acorde',
        'Reconocer errores de cruzamiento y solapamiento de voces',
      ],
      concepts: [
        {
          title: 'SATB — las cuatro voces',
          explanation:
            'La armonía tradicional distribuye las notas entre cuatro voces con tesituras definidas: Soprano (C4-G5), Contralto (F3-C5), Tenor (C3-G4), Bajo (E2-C4). La soprano lleva la melodía y el bajo define el cimiento armónico. Las voces superiores adyacentes deben mantenerse a menos de una octava entre sí, aunque el intervalo entre tenor y bajo puede exceder una octava. Las voces nunca deben cruzarse — la soprano queda por encima del contralto, el contralto por encima del tenor.',
          tryThisLabel: 'Escucha C mayor a cuatro voces: C y G abajo, E y C arriba',
        },
        {
          title: 'Reglas de duplicación y espaciado',
          explanation:
            'Cuando cuatro voces tocan una tríada de tres notas, una nota debe duplicarse. En estado fundamental, duplica la fundamental — es la elección más fuerte y estable. En primera inversión, duplica la nota de la soprano — salvo que la soprano sea una nota de tendencia (la sensible o una nota alterada cromáticamente). Nunca dupliques la sensible: esta tiene una resolución obligatoria hacia la tónica, y duplicarla crea octavas paralelas inevitables. En tríadas disminuidas, duplica la tercera (la nota más estable en un acorde inestable).',
          tryThisLabel: 'Escucha Bdim a cuatro voces, con la 3.ª, D, duplicada',
        },
        {
          title: 'Solapamiento de voces',
          explanation:
            'El solapamiento de voces es un error más sutil que el cruzamiento: se produce cuando una voz sobrepasa la posición donde la voz adyacente estaba en el tiempo anterior. Por ejemplo, si el contralto estaba en D4 en el tiempo 1, la soprano no puede descender por debajo de D4 en el tiempo 2, aunque el contralto también haya descendido. El solapamiento oscurece la identidad de las voces del mismo modo que el cruzamiento, haciendo las líneas más difíciles de seguir como melodías independientes.',
          tryThisLabel: 'Escucha la voz de abajo saltar a F, por encima del E que la voz de arriba acaba de cantar',
        },
      ],
      tasks: [
        {
          instruction:
            'En papel, escribe una tríada de C mayor en SATB: Bajo C3, Tenor G3, Contralto E4, Soprano C5. Comprueba que cada nota cabe en su tesitura (las cuatro caben) y luego verifica las reglas de espaciado: intervalo soprano-contralto (6.ª menor — inferior a una octava), contralto-tenor (6.ª mayor — inferior a una octava), tenor-bajo (5.ª justa — el único par que puede exceder la octava). Todo válido.',
        },
        {
          instruction:
            'Explica por qué duplicar la sensible (B en C mayor) está prohibido: ambas notas B deben resolver hacia C, produciendo octavas paralelas — uno de los errores más graves de conducción de voces',
        },
        {
          instruction:
            'Escribe una tríada de F mayor en SATB con duplicación correcta: duplica la fundamental F. Después escribe una tríada de vii° (Bdim) — aquí duplica la tercera (D), no la fundamental, porque B es la sensible y la fundamental de un acorde disminuido es inestable',
        },
      ],
    },

    // ── U10 M2: Forbidden Parallels and Voice Motion ────────────────────────
    l3u10m2: {
      title: 'Quintas y octavas paralelas prohibidas y movimiento de voces (en el estilo de la práctica común)',
      subtitle:
        'Los cuatro tipos de movimiento y las reglas de quintas/octavas paralelas que gobiernan la escritura a partes',
      objectives: [
        'Identificar los cuatro tipos de movimiento de voces: contrario, oblicuo, directo, paralelo',
        'Reconocer y evitar quintas y octavas paralelas prohibidas',
        'Comprender quintas y octavas directas (ocultas) y cuándo son aceptables',
      ],
      concepts: [
        {
          title: 'Cuatro tipos de movimiento de voces',
          explanation:
            'Entre dos voces cualesquiera que se mueven de un acorde al siguiente: el movimiento contrario (direcciones opuestas) produce la mayor independencia y es siempre la elección más segura. El movimiento oblicuo (una se mantiene, la otra se mueve) es suave y discreto. El movimiento directo (misma dirección, intervalos diferentes) es aceptable pero requiere vigilancia. El movimiento paralelo (misma dirección, mismo intervalo) es el más restringido — ciertos intervalos paralelos están prohibidos porque destruyen la independencia de las voces.',
          tryThisLabel: 'Escucha cuatro pares: movimiento contrario, oblicuo, similar y paralelo',
        },
        {
          title: 'Quintas y octavas paralelas',
          explanation:
            'Las quintas paralelas se producen cuando dos voces a una quinta justa de distancia se mueven ambas por el mismo intervalo hacia otra quinta justa. Las octavas paralelas son lo mismo a la octava. Ambas están prohibidas en la armonía de práctica común porque las voces se funden acústicamente — dejan de sonar como líneas melódicas independientes y colapsan en una única línea reforzada. Las terceras y sextas paralelas, en cambio, se fomentan porque las consonancias imperfectas mantienen la independencia de las voces.',
          tryThisLabel: 'Escucha 5.ªs seguidas, C–G, D–A y E–B: dos voces suenan como una',
        },
        {
          title: 'Quintas y octavas directas (ocultas)',
          explanation:
            'Las quintas y octavas directas se producen cuando dos voces se mueven en dirección semejante (misma dirección pero intervalos diferentes) hacia una quinta justa u octava. Son menos graves que las paralelas pero igualmente restringidas, especialmente entre las voces extremas (soprano y bajo). La excepción estándar: las quintas u octavas directas son aceptables si la soprano se mueve por grado conjunto, porque el movimiento por grado de la soprano enmascara el efecto. En las voces interiores, los intervalos directos se toleran generalmente.',
          tryThisLabel: 'Escucha dos voces subir juntas de C–E a una 5.ª, D–A',
        },
      ],
      tasks: [
        {
          instruction:
            'Dados dos acordes, C mayor (C-E-G) moviéndose a F mayor (F-A-C), identifica el tipo de movimiento entre cada par de voces. Si el bajo desciende de C a F mientras la soprano sube de G a A, eso es movimiento contrario — el tipo más fuerte y deseable',
        },
        {
          instruction:
            'Identifica las quintas paralelas en esta progresión: soprano G-A, bajo C-D. En el primer acorde, el intervalo es una quinta justa (C a G). En el segundo acorde, el intervalo sigue siendo una quinta justa (D a A). Ambas voces subieron por grado — quintas paralelas. Prohibido.',
        },
        {
          instruction:
            'Escribe C mayor a G mayor en SATB donde el bajo sube de C a G (una quinta) y la soprano desciende de E a D (un grado). Clasifica el tipo de movimiento de cada par de voces. Verifica que no existan quintas ni octavas paralelas',
        },
      ],
    },

    // ── U10 M3: Root Position Part Writing ──────────────────────────────────
    l3u10m3: {
      title: 'Escritura a partes en estado fundamental',
      subtitle:
        'Enlazar tríadas en estado fundamental con conducción de voces suave según el tipo de movimiento de la fundamental',
      objectives: [
        'Enlazar tríadas en estado fundamental siguiendo las reglas de conducción de voces',
        'Aplicar estrategias diferentes según las fundamentales se muevan por quinta, tercera o segunda',
        'Escribir voces interiores suaves manteniendo la duplicación correcta y evitando paralelas',
      ],
      concepts: [
        {
          title: 'El objetivo de la escritura a partes',
          explanation:
            'La escritura a partes produce cuatro líneas melódicas independientes que, en conjunto, crean armonía correcta. Cada voz debe ser individualmente cantable. El bajo define el acorde. La soprano conduce la melodía. Contralto y tenor rellenan la armonía. El desafío es mover las cuatro voces suavemente de acorde en acorde, obedeciendo simultáneamente las reglas de espaciado, duplicación y movimiento de voces.',
          tryThisLabel: 'Escucha C → F → G → C a cuatro voces: cada una se mueve lo menos posible',
        },
        {
          title: 'Movimiento de la fundamental por quinta — mantén la nota común',
          explanation:
            'Cuando las fundamentales de los acordes distan una quinta (I-V, I-IV, ii-V), existe una nota común entre los dos acordes. Mantén esa nota común en la misma voz y mueve las otras dos voces superiores hacia las notas del acorde más cercanas. Este es el movimiento de fundamental más común en la música tonal y produce consistentemente la conducción de voces más suave y económica.',
          tryThisLabel: 'Escucha C → G: el G se queda, dos voces bajan un grado, el bajo salta',
        },
        {
          title: 'Movimiento de la fundamental por tercera y por segunda',
          explanation:
            'Fundamentales a una tercera de distancia (I-vi, I-iii, IV-ii) comparten dos notas comunes — mantén ambas en las mismas voces y mueve solo la voz restante. Fundamentales a una segunda de distancia (IV-V, V-vi, I-ii) no comparten ninguna nota común — las tres voces superiores deben moverse. Para movimiento del bajo por grado, mueve todas las voces superiores en movimiento contrario al bajo para prevenir las quintas y octavas paralelas que fácilmente surgen.',
          tryThisLabel: 'Escucha C → Am: E y C se quedan, G sube a A',
        },
      ],
      tasks: [
        {
          instruction:
            'Escribe I-V-I en C mayor en SATB en papel. Entre I y V, la nota común es G — mantenla en la misma voz. Entre V e I, mantén G de nuevo. Mueve las voces restantes hacia las notas del acorde más cercanas',
        },
        {
          instruction:
            'Escribe IV-V en C mayor. Las fundamentales F y G están a una segunda de distancia — cero notas comunes. Mueve todas las voces superiores en movimiento contrario al bajo (el bajo sube de F a G, las voces superiores descienden). Verifica cada par de voces en busca de quintas y octavas paralelas',
        },
        {
          instruction:
            'Escribe I-vi en C mayor. Las fundamentales C y A están a una tercera de distancia — dos notas comunes (C y E). Mantén ambas en las mismas voces y mueve solo la voz restante de G a A. Esto produce la conducción de voces más suave posible con movimiento mínimo',
        },
      ],
    },

    // ── U10 M4: Triads in Inversion ─────────────────────────────────────────
    l3u10m4: {
      title: 'Tríadas en inversión',
      subtitle:
        'Cuándo y por qué usar tríadas invertidas — incluida la restringida segunda inversión',
      objectives: [
        'Comprender cuándo y por qué usar tríadas en primera inversión (6/3) para líneas de bajo más suaves',
        'Conocer los cuatro usos sancionados de tríadas en segunda inversión (6/4)',
        'Aplicar reglas de duplicación adecuadas para tríadas invertidas',
      ],
      concepts: [
        {
          title: 'Primera inversión — versátil y suave',
          explanation:
            'La primera inversión coloca la tercera en el bajo, creando una versión más ligera y menos enfática del acorde. Su propósito principal es crear una línea de bajo suave, por grado — la razón más común por la que los compositores invierten tríadas. Cualquier tríada en estado fundamental puede colocarse en primera inversión para aportar variedad. Duplica la nota de la soprano; evita duplicar el bajo si es la sensible o una nota con tendencia de resolución.',
          tryThisLabel: 'Escucha C → C/E → F: el bajo sube C–E–F',
        },
        {
          title: 'Segunda inversión — uso restringido',
          explanation:
            'La segunda inversión coloca la quinta en el bajo, creando un intervalo de cuarta justa por encima del bajo — históricamente tratada como disonancia. En la armonía de práctica común, las tríadas en segunda inversión no se usan libremente. Existen cuatro patrones sancionados: el 6/4 cadencial (I6/4 decorando el V en una cadencia), el 6/4 de paso (bajo por grado entre inversiones), el 6/4 de pedal (voces superiores se mueven sobre un bajo sostenido), y el 6/4 arpegiado en figuras de acompañamiento.',
          tryThisLabel: 'Escucha C/G → C: el primero es inestable, el segundo reposa',
        },
        {
          title: 'El 6/4 cadencial',
          explanation:
            'El patrón más importante de segunda inversión: I6/4 resolviendo a V en una cadencia. La 6.ª y la 4.ª por encima del bajo funcionan como dobles apoyaturas que resuelven por grado descendente hacia la 5.ª y la 3.ª del V. Muchos teóricos analizan este acorde no como un acorde de tónica sino como una dominante decorada — V con retardos. Esta distinción importa: el 6/4 cadencial funciona como dominante, no como tónica, a pesar de su escritura.',
          tryThisLabel:
            'Escucha Dm/F → C/G → G7 → C: el bajo se queda en G dos acordes y después baja a casa',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'C/E' y después 'C/G' — las mismas tres notas, nota de bajo diferente. La primera inversión suena más ligera y suave; la segunda inversión suena inestable y quiere resolver hacia abajo",
        },
        {
          instruction:
            "Toca 'C/G' y después 'G7' — esto demuestra el patrón del 6/4 cadencial. El C/G funciona como una decoración de la dominante, no como un verdadero acorde de tónica. Escucha cómo fluye naturalmente hacia G7",
        },
        {
          instruction:
            "Toca 'F/A' — F mayor en primera inversión. La nota de bajo A crea un enlace suave por grado desde G (un acorde dominante) pasando por A hasta Bb, posibilitando una línea de bajo por grado que acordes en estado fundamental no pueden lograr",
        },
      ],
    },

    // ── U11 M1: Cadences ────────────────────────────────────────────────────
    l3u11m1: {
      title: 'Cadencias: el conjunto completo',
      subtitle:
        'Los seis tipos de cadencia estándar — la puntuación armónica que da forma a las frases musicales',
      objectives: [
        'Identificar y escuchar los seis tipos de cadencia estándar',
        'Comprender las cadencias como puntuación armónica que define los límites de las frases',
        'Distinguir cadencias fuertes (perfecta) de débiles (semicadencia, imperfecta) y la cadencia rota',
      ],
      concepts: [
        {
          title: 'Cadencias auténticas — perfecta e imperfecta',
          explanation:
            'La cadencia auténtica perfecta (CAP) es V(7) a I, ambos en estado fundamental, con la soprano terminando en el 1.er grado de la escala. Es la llegada armónica más fuerte — un punto final. La cadencia auténtica imperfecta (CAI) también hace V a I pero debilita el cierre: uno de los acordes puede estar invertido, o la soprano termina en la 3.ª o 5.ª del I en lugar de la fundamental, o el vii°6 sustituye a V (CAI de sensible). Una CAI funciona como una coma en vez de un punto final.',
          tryThisLabel:
            'Escucha G7 a C dos veces: un final perfecto, con C arriba, y uno imperfecto, con E arriba',
        },
        {
          title: 'Semicadencia, cadencia plagal y cadencia rota',
          explanation:
            'La semicadencia termina en V, sea cual sea el acorde anterior. Suena como una pregunta sin respuesta, creando suspense en los límites de las frases. La cadencia plagal (IV a I) es la suave cadencia del «Amén», más ligera que la auténtica. La cadencia rota (V a vi), también llamada interrumpida, subvierte la resolución esperada: vi comparte dos notas con I (en C mayor, Am comparte C y E con el acorde de C), y por eso casi suena a final, lo que sorprende al oyente y prolonga la frase. En las tonalidades menores, la cadencia rota es V a VI — un acorde mayor (p. ej., E7 a F en A menor). El VI sigue compartiendo dos notas con el i (F-A-C y A-C-E comparten A y C), pero ahora el bajo sube solo un semitono (de E a F, del 5.º grado al ♭6.º) y el acorde de llegada es mayor, lo que da a la cadencia rota en menor una sorpresa más cálida y dramática que su equivalente en mayor.',
          tryThisLabel:
            'Escucha tres finales en C mayor: semicadencia (C a G), plagal (F a C) y rota (G7 a Am)',
        },
        {
          title: 'La semicadencia frigia',
          explanation:
            'Característica de las tonalidades menores: iv6 resolviendo a V, con el bajo descendiendo por semitono del b6.º grado al 5.º. Este descenso de semitono en el bajo da a la cadencia su nombre — se asemeja al semitono descendente característico del modo frigio. Común en la música barroca, la semicadencia frigia tiene una cualidad sombría y arcaica que ninguna otra cadencia replica.',
          tryThisLabel:
            'Escucha iv6–V en A menor: Dm/F a E, con el bajo bajando un semitono de F a E',
        },
      ],
      tasks: [
        {
          instruction:
            "Toca 'G7' y después 'C major chord', con G y después C en el bajo, y C como nota más aguda al final — esta es una cadencia auténtica perfecta (V7-I) en C mayor. Con E o G arriba sería imperfecta",
        },
        {
          instruction:
            "Toca 'G7' y después 'Am' — esta es una cadencia rota (V7-vi). Esperabas C mayor pero obtuviste A menor. Observa cómo prolonga la frase en vez de concluirla",
        },
        {
          instruction:
            "Toca 'F major chord' y después 'C major chord' — esta es una cadencia plagal (IV-I). Más suave y devocional que la cadencia auténtica. Frecuentemente escuchada como un «Amén» final después de la verdadera cadencia",
        },
      ],
    },

    // ── U11 M2: Phrases and Periods ─────────────────────────────────────────
    l3u11m2: {
      title: 'Frases y períodos',
      subtitle:
        'Frases musicales, pares antecedente-consecuente y la estructura de frase (Satz)',
      objectives: [
        'Escuchar una frase como una unidad musical con inicio, desarrollo y cadencia',
        'Comprender el período como antecedente (pregunta) emparejado con consecuente (respuesta)',
        'Distinguir períodos paralelos, períodos contrastantes y la estructura de frase (Satz)',
      ],
      concepts: [
        {
          title: 'La frase musical',
          explanation:
            'La frase es la unidad fundamental de la forma musical — típicamente de 4 u 8 compases. Tiene un inicio que establece la tonalidad, un desarrollo que genera movimiento armónico y un final marcado por una cadencia. Cada cadencia señala un límite de frase. Piensa en una frase como un pensamiento musical completo, comparable a una oración en el lenguaje hablado — hace una afirmación autocontenida.',
          tryThisLabel: 'Escucha una frase en esbozo: sale de C y vuelve',
        },
        {
          title: 'Períodos: antecedente y consecuente',
          explanation:
            'Un período empareja dos frases en una estructura de pregunta-y-respuesta. El antecedente (primera frase) termina con una cadencia débil — normalmente semicadencia o imperfecta — planteando una pregunta musical. El consecuente (segunda frase) termina con una cadencia fuerte — normalmente perfecta — proporcionando la respuesta. En un período paralelo, ambas frases comparten material de apertura similar. En un período contrastante, las aperturas difieren. Un período doble agrupa cuatro frases en dos pares antecedente-consecuente mayores.',
          tryThisLabel: 'Escucha una pregunta que se detiene en G y después una respuesta que termina en C',
        },
        {
          title: 'La frase (Satz)',
          explanation:
            'Esta frase dice una idea corta, la repite y después se apresura hasta la cadencia. Una estructura alternativa de 8 compases común en la música clásica: una idea básica de 2 compases se presenta, después se repite (frecuentemente variada) en los compases 3-4, seguida de una continuación de 2 compases que fragmenta la idea y gana impulso, concluyendo con un gesto cadencial de 2 compases. La frase crea impulso hacia adelante mediante repetición, fragmentación y aceleración rítmica — una arquitectura fundamentalmente diferente del período equilibrado.',
          tryThisLabel: 'Escucha ocho compases: dos compases por acorde y después los acordes se apresuran hacia el final',
        },
      ],
      tasks: [
        {
          instruction:
            'Escucha cualquier melodía conocida e identifica dónde termina cada frase — cada punto de reposo o momento de llegada marca una cadencia y un límite de frase. Cuenta los compases entre cadencias',
        },
        {
          instruction:
            'Piensa en un período paralelo como una pregunta y respuesta que comienzan de la misma forma pero terminan de manera diferente. El antecedente pregunta (terminando con semicadencia) y el consecuente responde (terminando con una CAP)',
        },
        {
          instruction:
            'Identifica la estructura de frase en una melodía clásica: encuentra la idea básica de 2 compases, su repetición, la fragmentación que sigue y la cadencia final. Mozart y Beethoven emplean esta forma constantemente',
        },
      ],
    },

    // ── U11 M3: Harmonic Rhythm ─────────────────────────────────────────────
    l3u11m3: {
      title: 'Ritmo armónico',
      subtitle:
        'Cómo la velocidad de cambio de acordes moldea el impulso musical y la estructura de frase',
      objectives: [
        'Definir ritmo armónico como la velocidad de cambio de acordes, independiente del ritmo melódico',
        'Escuchar cómo el ritmo armónico interactúa con el metro — tiempos fuertes frente a tiempos débiles',
        'Reconocer el patrón universal de aceleración del ritmo armónico hacia las cadencias',
      ],
      concepts: [
        {
          title: '¿Qué es el ritmo armónico?',
          explanation:
            'El ritmo armónico es el patrón de cambios de acordes a lo largo del tiempo. Un acorde por compás (o durante más tiempo) es ritmo armónico lento. Dos acordes por compás es moderado. Un acorde nuevo en cada tiempo es rápido. Crucialmente, el ritmo armónico es independiente del ritmo melódico — la melodía puede correr sobre cambios lentos de acordes o sostener notas largas sobre una armonía en rápida mutación. Es una de las herramientas primarias que los compositores usan para controlar tensión y ritmo.',
          tryThisLabel: 'Escucha C durar dos compases y después F, G y C un compás cada uno',
        },
        {
          title: 'Ritmo armónico, metro y aceleración cadencial',
          explanation:
            'Los cambios de acorde son más fuertes en los tiempos fuertes. En 4/4, cambiar de acorde en los tiempos 1 y 3 suena estable y natural; cambiar en los tiempos 2 y 4 crea un ritmo armónico sincopado que suena inestable. Un patrón universal en todos los estilos: el ritmo armónico se acelera hacia las cadencias. Una frase puede mantener un acorde durante dos compases, después cambiar cada compás, después cada tiempo en la cadencia — construyendo impulso en el momento de llegada.',
          tryThisLabel: 'Escucha un acorde por compás y después dos en el compás anterior al final',
        },
        {
          title: 'El ritmo armónico como herramienta expresiva',
          explanation:
            'Diferentes ritmos armónicos crean caracteres fundamentalmente distintos. Un himno con un acorde por tiempo suena medido y solemne. Un estándar de jazz con dos o más acordes por compás suena armónicamente denso y cinético. Una banda sonora que mantiene un solo acorde durante ocho compases crea un espacio vasto y abierto. Los compositores eligen el ritmo armónico tan deliberadamente como eligen los acordes — este moldea la experiencia del oyente al nivel estructural más profundo.',
          tryThisLabel: 'Escucha C, Am, F y G un compás cada uno y después un tiempo cada uno',
        },
      ],
      tasks: [
        {
          instruction:
            'Escucha cualquier pieza y marca cada vez que el acorde cambia. ¿El ritmo armónico es lento (un acorde por compás), moderado (dos por compás) o rápido (cada tiempo)? La mayoría de las frases se aceleran hacia las cadencias',
        },
        {
          instruction:
            'Compara un himno (a menudo un acorde nuevo en cada tiempo — ritmo armónico rápido, incluso a un tempo tranquilo) con un estándar de jazz bebop (a menudo dos acordes por compás, a un tempo vivo). El ritmo armónico se mide respecto al pulso, no al reloj — y, junto con el tempo, moldea el carácter y la energía de la música',
        },
        {
          instruction:
            'Elige una canción que conozcas y traza el ritmo armónico a lo largo del verso y del estribillo. ¿El estribillo cambia de acorde más rápido o más lento que el verso? ¿Cómo afecta eso al impacto emocional?',
        },
      ],
    },

    // ── U11 M4: Non-Chord Tones Part 1 ──────────────────────────────────────
    l3u11m4: {
      title: 'Notas extrañas al acorde (parte 1)',
      subtitle:
        'Notas de paso, bordaduras y anticipaciones — el condimento de la melodía',
      objectives: [
        'Identificar notas de paso, bordaduras y anticipaciones en una línea melódica',
        'Distinguir notas extrañas acentuadas de no acentuadas',
        'Comprender las notas extrañas como ornamentos por grado que animan notas del acorde estáticas',
      ],
      concepts: [
        {
          title: '¿Qué son las notas extrañas al acorde?',
          explanation:
            'Las notas extrañas al acorde son notas de la melodía que no pertenecen al acorde subyacente. Crean interés melódico, tensión y movimiento por grado entre notas del acorde. Sin ellas, las melodías consistirían solo en notas del acorde arpegiadas — mecánicas y sin vida. Las notas extrañas se clasifican por la forma en que se abordan y resuelven: por grado, por salto o por nota común. Son el condimento melódico que da vida a la armonía.',
          tryThisLabel: 'Escucha C, D, E, F y G sobre un acorde de C: D y F no le pertenecen',
        },
        {
          title: 'Notas de paso y bordaduras',
          explanation:
            'Una nota de paso rellena el hueco entre dos notas del acorde diferentes, abordada y resuelta por grado en la misma dirección (C-D-E sobre un acorde de C, donde D es una nota de paso entre C y E). Una bordadura decora una sola nota del acorde — se aleja por grado y regresa a la nota de partida (C-D-C, donde D es una bordadura superior). Ambos tipos existen en versiones acentuadas (en el tiempo fuerte, más dramáticas) y no acentuadas (en el tiempo débil, más comunes).',
          tryThisLabel: 'Escucha D pasar entre C y E y después F apartarse de E y volver, sobre un acorde de C',
        },
        {
          title: 'Anticipaciones y bordaduras incompletas',
          explanation:
            'Una anticipación llega antes de tiempo — una nota perteneciente al acorde siguiente suena al final del acorde actual, manteniéndose después mientras la armonía la alcanza. Crea impulso hacia adelante al adelantarse al cambio armónico. Una bordadura incompleta se aborda por grado pero se resuelve por salto (o viceversa), teniendo solo una conexión por grado. Las bordaduras incompletas son más dramáticas y angulares que sus contrapartidas completas y simétricas.',
          tryThisLabel: 'Escucha C llegar pronto, sobre G, antes de que su acorde lo alcance',
        },
      ],
      tasks: [
        {
          instruction:
            'Canta o toca C-D-E sobre un acorde de C mayor. D no pertenece a C-E-G — es una nota de paso que enlaza la fundamental con la tercera por grado en una dirección',
        },
        {
          instruction:
            'Canta o toca E-F-E sobre un acorde de C mayor. F es una bordadura superior — se aleja de E por grado y regresa a E, decorando la nota del acorde sin cambiar la armonía',
        },
        {
          instruction:
            'Identifica notas extrañas en una melodía sencilla que conozcas: toca cada nota contra el acorde subyacente y pregúntate si pertenece. Las notas que no pertenecen son notas extrañas al acorde. Clasifica cada una como nota de paso, bordadura o anticipación según su abordaje y resolución',
        },
      ],
    },

    // ── U11 M5: Transposition ───────────────────────────────────────────────
    l3u11m5: {
      title: 'Transposición',
      subtitle:
        'Mover música a cualquier tonalidad preservando todas las relaciones interválicas',
      objectives: [
        'Transponer una melodía o pasaje a una tonalidad diferente usando los métodos de intervalo o de armadura de clave',
        'Comprender la altura de concierto frente a la altura escrita para instrumentos transpositores',
        'Usar la aplicación para verificar transposiciones comparando escalas en tonalidades diferentes',
      ],
      concepts: [
        {
          title: '¿Qué es la transposición?',
          explanation:
            'La transposición mueve un pasaje entero a una tonalidad diferente preservando todas las relaciones interválicas. Cada nota se desplaza por el mismo intervalo. La melodía suena idéntica — solo más aguda o más grave. La transposición sirve para propósitos prácticos (adaptar a la extensión vocal de un cantante, adecuar a las tonalidades de los instrumentos) y teóricos (comprender que la misma lógica armónica opera en todas las tonalidades).',
          tryThisLabel: 'Escucha cuatro notas desde C y después los mismos pasos desde G',
        },
        {
          title: 'Dos métodos de transposición',
          explanation:
            'El método del intervalo: determina el intervalo entre la tonalidad original y la tonalidad de destino, después desplaza cada nota por ese mismo intervalo. De C mayor a Eb mayor es una 3.ª menor ascendente, por lo tanto cada nota sube una 3.ª menor. El método de la armadura de clave: escribe la armadura de clave de la tonalidad de destino y después coloca cada nota en el mismo grado de la escala en la nueva tonalidad (el 1.er grado en el nuevo 1.º, el 2.º en el nuevo 2.º, y así sucesivamente). C–D–E en C mayor, grados 1–2–3, se convierte en G–A–B en G mayor. Una nota con alteración se desplaza de la misma forma y conserva su cambio: F# en C mayor, un 4.º grado elevado, se convierte en C# en G mayor. Ambos producen el mismo resultado; el método del intervalo es más fiable para pasajes cortos.',
          tryThisLabel: 'Observa Eb mayor — C mayor transpuesto una 3.ª menor arriba',
        },
        {
          title: 'Instrumentos transpositores y altura de concierto',
          explanation:
            'Algunos instrumentos suenan a una altura diferente de la que leen. La trompeta en Bb y el clarinete en Bb suenan una 2.ª mayor por debajo de lo escrito — para sonar C de concierto, leen D. El saxofón tenor, también en Bb, suena una octava y una 2.ª mayor por debajo. Los instrumentos en Eb, como el saxofón alto, suenan una 6.ª mayor por debajo (el mismo nombre de nota que una 3.ª menor por encima, pero el sonido queda por debajo de la nota escrita). Los instrumentos en F (trompa) suenan una 5.ª justa por debajo. La altura de concierto es la altura real que suena; todos los instrumentos se alinean con ella cuando la orquesta afina con el A440.',
          tryThisLabel:
            'Observa Bb mayor — lo que una trompeta en Bb suena cuando lee C mayor',
        },
      ],
      tasks: [
        {
          instruction:
            "Compara 'C major scale' y 'G major scale' — cada nota subió una quinta justa. El patrón de intervalos T-T-S-T-T-T-S se preserva exactamente; solo los nombres de las notas cambian",
        },
        {
          instruction:
            "Abre 'C major scale' y después 'Eb major scale' — has transpuesto una tercera menor arriba. Verifica: C se convierte en Eb, D se convierte en F, E se convierte en G, y así sucesivamente. Todos los intervalos se mantienen",
        },
        {
          instruction:
            "Una trompeta en Bb lee 'C major scale' pero produce el sonido de 'Bb major scale'. Abre ambas y verifica: cada nota que suena es una 2.ª mayor por debajo de la nota escrita. Por eso las partes de trompeta se escriben un tono por encima de la altura de concierto",
        },
      ],
    },
  },
};

export default curriculumL3;
