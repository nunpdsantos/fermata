import type { CurriculumLevelOverlay } from '../types';

const curriculumL6: CurriculumLevelOverlay = {
  // ─── Unidades ─────────────────────────────────────────────────────────────
  units: {
    u18: {
      title: 'Acordes cromáticos',
      description:
        'Acorde napolitano, acordes de sexta aumentada y modulación enarmónica mediante la sexta alemana',
      milestone: {
        skillsSummary: [
          'Construir y resolver el acorde napolitano (bII6) como predominante cromático',
          'Construir los acordes de sexta aumentada italiana, francesa y alemana y comprender el carácter distinto de cada uno',
          'Reconocer la equivalencia enarmónica Gr+6/V7 y usarla para modular entre tonalidades distantes',
        ],
        bridgeText:
          'Ya puedes emplear los acordes cromáticos más dramáticos de la música tonal y modular entre tonalidades distantes mediante el pivote de la sexta alemana. A continuación explorarás la reinterpretación de la séptima disminuida, el embellecimiento por nota común y el paisaje cromático más amplio que llevó la tonalidad a sus límites.',
        tryThisLabel: 'Toca el napolitano de C',
        tryThisPrompt:
          '¿Puedes deletrear el acorde napolitano en otras tres tonalidades menores antes de verificar?',
      },
    },
    u19: {
      title: 'Técnicas cromáticas avanzadas',
      description:
        'Modulación por la séptima disminuida, embellecimiento por nota común, mediantes cromáticas y disolución tardorromántica',
      milestone: {
        skillsSummary: [
          'Usar la reinterpretación enarmónica de la séptima disminuida para modular a cuatro tonalidades posibles',
          'Aplicar acordes de séptima disminuida con nota común (CTo7) como embellecimientos cromáticos',
          'Identificar relaciones de mediante cromática, dominantes alteradas y técnicas tardorrománticas no funcionales',
        ],
        bridgeText:
          'Has seguido el cromatismo desde los acordes individuales, pasando por la modulación enarmónica, hasta la disolución de la propia tonalidad funcional. Ahora desarrollarás las habilidades contrapuntísticas que sustentan toda la escritura a partes — del contrapunto de especies estricto a la lectura de partituras orquestales completas.',
        tryThisLabel: 'Explora la escala de tonos enteros',
        tryThisPrompt:
          'Tócala y observa: sin semitonos, sin sensibles, sin sentido de tonalidad. ¿Qué sensación te da en comparación con una escala mayor?',
      },
    },
    u20: {
      title: 'Contrapunto y escritura a partes',
      description:
        'Contrapunto de especies completo, contrapunto invertible, armonización SATB y lectura de partitura',
      milestone: {
        skillsSummary: [
          'Aplicar las cinco especies de contrapunto, del cantus firmus a la escritura florida',
          'Comprender las técnicas de contrapunto invertible y triple usadas en las fugas de Bach',
          'Armonizar melodías en SATB, realizar bajo cifrado y leer partituras orquestales',
        ],
        bridgeText:
          'Has recorrido todo el arco de la armonía cromática y la técnica contrapuntística. Estas habilidades — acordes cromáticos, modulación enarmónica, contrapunto de especies y escritura a partes — forman el conjunto de herramientas de la composición y el análisis tonales avanzados.',
        tryThisLabel: 'Observa C mayor — compón un cantus firmus',
        tryThisPrompt:
          'Prueba a escribir un cantus firmus de 8 notas en C mayor: empieza en C, termina en C, mayoritariamente por grado conjunto, un solo punto culminante. ¿Puedes seguir todas las reglas?',
      },
    },
  },

  // ─── Módulos ──────────────────────────────────────────────────────────────
  modules: {
    // ── U18 M1: The Neapolitan Chord (bII) ────────────────────────────────
    l6u18m1: {
      title: 'El acorde napolitano (bII)',
      subtitle: 'Un dramático predominante cromático construido sobre el segundo grado rebajado',
      objectives: [
        'Construir el acorde napolitano (tríada mayor sobre el 2.º grado rebajado) y usar bII6 como predominante cromático',
        'Aplicar la conducción de voces correcta, donde el b2 resuelve descendentemente y el bajo se mueve de 4 a 5',
        'Reconocer el efecto emocional sombrío y majestuoso del napolitano y su color frigio',
      ],
      concepts: [
        {
          title: '¿Qué es el napolitano?',
          explanation:
            'El napolitano es una tríada mayor construida sobre el segundo grado rebajado. En C mayor o C menor, ese acorde es Db mayor (Db-F-Ab). Bautizado con el nombre de la escuela napolitana de ópera, funciona como una sustitución cromática dramática del predominante típico (ii o IV). Se utiliza casi siempre en primera inversión (bII6), colocando el 4.º grado en el bajo para una conexión suave con la dominante.',
          tryThisLabel: 'Toca Db mayor — el napolitano en C menor',
        },
        {
          title: '¿Por qué la primera inversión (bII6)?',
          explanation:
            'En primera inversión, la nota del bajo es el 4.º grado (F en C menor), que se enlaza suavemente con la dominante mediante el movimiento del bajo 4 → 5 — el mismo movimiento de IV → V. El drama cromático reside en las voces superiores, donde el 2.º grado rebajado (Db) resuelve descendentemente hacia la sensible o la tónica. El napolitano en posición fundamental es más raro, pero aparece en la música romántica para un efecto más enfático y sorprendente.',
          tryThisLabel: 'Escucha Fm → Db/F → G: cambia una nota, luego el bajo sube un grado',
        },
        {
          title: 'Conducción de voces y efecto emocional',
          explanation:
            'El 2.º grado rebajado es una nota de tendencia fuerte que debe resolver descendentemente — hacia la sensible al moverse a V, o directamente hacia la tónica. Nunca se duplica. El b6 (quinta del bII) también resuelve descendentemente hacia el 5.º grado. El napolitano suena sombrío, majestuoso y solemne, importando un color de modo frigio a la armonía. Es un sonido característico de Beethoven, Schubert y de bandas sonoras modernas.',
          tryThisLabel: 'Escucha Cm → Db/F → G7 → Cm: el napolitano en acción',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "Db major chord" para escuchar el acorde napolitano de C menor. Observa cómo Db-F-Ab suena sombrío y dramático en comparación con un acorde de Dm o F en este contexto',
        },
        {
          instruction:
            'Pulsa "Db/F" para escuchar el napolitano en primera inversión. La nota del bajo F se enlaza suavemente con G (dominante). Esta es la disposición estándar bII6 usada en la música clásica',
        },
        {
          instruction:
            'Piensa en el napolitano en otras tonalidades menores: en A menor, bII es Bb mayor. En E menor, bII es F mayor. En D menor, bII es Eb mayor. En cada caso, es una tríada mayor medio tono por encima de la tónica',
        },
      ],
    },

    // ── U18 M2: Italian and French Augmented Sixth Chords ─────────────────
    l6u18m2: {
      title: 'Sexta italiana y sexta francesa',
      subtitle: 'El intervalo de sexta aumentada y sus dos variedades nacionales más simples',
      objectives: [
        'Comprender el intervalo de sexta aumentada (b6 a #4) y su resolución divergente hacia una octava sobre el 5.º grado',
        'Construir la sexta italiana (It+6): b6, 1, #4 y resolverla a V',
        'Construir la sexta francesa (Fr+6): b6, 1, 2, #4 y reconocer su color de tonos enteros',
      ],
      concepts: [
        {
          title: 'El intervalo de sexta aumentada',
          explanation:
            'Todos los acordes de sexta aumentada contienen un intervalo de sexta aumentada entre el 6.º grado rebajado en el bajo y el 4.º grado elevado en una voz superior. En C: Ab (b6) hasta F# (#4). Este intervalo resuelve divergentemente por movimiento contrario — Ab desciende a G, F# asciende a G — produciendo una octava sobre el 5.º grado, la fundamental de la dominante. Esta resolución divergente es el gesto definitorio de toda la familia de sextas aumentadas.',
          tryThisLabel: 'Escucha A♭ y F♯ abrirse hacia G, arriba y abajo',
        },
        {
          title: 'La sexta italiana (It+6)',
          explanation:
            'La sexta italiana tiene tres notas: b6, 1, #4. En C: Ab-C-F#. Es el acorde de sexta aumentada más simple — solo el intervalo de sexta aumentada más el 1.er grado para completar la sonoridad. A cuatro voces, el 1.er grado es la nota duplicada, y el acorde resuelve directamente a V. Al contener solo tres notas, es el miembro más ligero y transparente de la familia.',
          tryThisLabel: 'Escucha A♭, C y F♯ resolver en G',
        },
        {
          title: 'La sexta francesa (Fr+6)',
          explanation:
            'La sexta francesa tiene cuatro notas: b6, 1, 2, #4. En C: Ab-C-D-F#. Añade el 2.º grado a la sexta italiana. El resultado contiene dos tritonos (Ab-D y C-F#), confiriéndole una cualidad característica de tonos enteros — las cuatro notas pertenecen a la misma colección de tonos enteros (una escala de seis notas formada solo por tonos enteros, que se estudia más adelante en este nivel). Este color exótico y suspendido convierte a la sexta francesa en favorita de los compositores que buscan la máxima tensión predominante.',
          tryThisLabel: 'Escucha A♭, C, D y F♯ resolver en G',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra la sexta italiana en C: Ab-C-F#. Ahora cífrala en G: Eb-G-C#. El patrón es siempre b6, 1, #4 de la tonalidad objetivo. Practica la construcción de la It+6 en D, A y Eb',
        },
        {
          instruction:
            'Cifra la sexta francesa en C: Ab-C-D-F#. Observa los dos tritonos: Ab hasta D y C hasta F#. Las cuatro notas pertenecen a la escala de tonos enteros sobre C. Cifra la Fr+6 en G y en D',
        },
        {
          instruction:
            'Pulsa "Ab major chord" y escucha. Ahora imagina añadir F# en una voz superior. El intervalo Ab hasta F# es la sexta aumentada que define toda esta familia de acordes',
        },
      ],
    },

    // ── U18 M3: German Augmented Sixth and Its Dual Identity ──────────────
    l6u18m3: {
      title: 'Sexta alemana y su doble identidad',
      subtitle: 'El acorde Gr+6 y su equivalencia enarmónica con el acorde de séptima de dominante',
      objectives: [
        'Construir la sexta alemana (Gr+6): b6, 1, b3, #4 y reconocer su sonoridad rica y plena',
        'Reconocer que la Gr+6 es enarmónicamente idéntica a un acorde de séptima de dominante',
        'Resolver la Gr+6 a través de un 6/4 cadencial para evitar quintas paralelas',
      ],
      concepts: [
        {
          title: 'La sexta alemana (Gr+6)',
          explanation:
            'La sexta alemana tiene cuatro notas: b6, 1, b3, #4. En C: Ab-C-Eb-F#. Añade el 3.er grado rebajado (del modo menor) a la sexta italiana. A diferencia del color de tonos enteros de la sexta francesa, la sexta alemana suena rica y plena — una sonoridad completa de cuatro notas cuyas tres notas inferiores (Ab-C-Eb) forman una tríada mayor, y por eso suena exactamente como un acorde de séptima de dominante.',
          tryThisLabel: 'Escucha A♭, C, E♭ y F♯ resolver en C sobre G',
        },
        {
          title: 'Equivalencia enarmónica: Gr+6 = V7',
          explanation:
            'Reescribamos la sexta alemana en C: Ab-C-Eb-F# se convierte en Ab-C-Eb-Gb cuando F# se reescribe como Gb. Ab-C-Eb-Gb es Ab séptima de dominante (Ab7). El mismo sonido cumple dos funciones completamente diferentes — Gr+6 resolviendo a V en C, o V7 resolviendo a I en Db. Esta doble identidad es el fundamento de la modulación enarmónica entre tonalidades distantes.',
          tryThisLabel: 'Escucha el mismo sonido escrito como Ab7 → Db: ahora es un V7',
        },
        {
          title: 'El problema de las quintas paralelas',
          explanation:
            'Cuando la Gr+6 resuelve directamente a V, el movimiento de las voces b3 → 2 (Eb → D en C) y b6 → 5 (Ab → G) crea quintas paralelas — prohibidas en la escritura rigurosa a partes. La solución estándar es insertar un acorde de 6/4 cadencial: Gr+6 → I6/4 → V. El acorde 6/4 rompe el movimiento paralelo. Las sextas italiana y francesa no tienen este problema porque carecen del b3.',
          tryThisLabel: 'Escucha Cm sobre G entrar en medio, para que no haya 5.ªs paralelas',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra la sexta alemana en C: Ab-C-Eb-F#. Ahora reescribe F# como Gb: Ab-C-Eb-Gb = Ab7. Mismo sonido, función completamente diferente. Esta equivalencia enarmónica se explota en la modulación enarmónica',
        },
        {
          instruction:
            'Cifra la sexta alemana en D: Bb-D-F-G#. Reescribe G# como Ab: Bb-D-F-Ab = Bb7 = V7 de Eb. Cifra la Gr+6 en A y encuentra su gemelo de séptima de dominante',
        },
        {
          instruction:
            'Pulsa "Ab7" para escuchar el acorde. Este es simultáneamente V7 de Db y Gr+6 en C. La resolución que elijas determina la tonalidad que el oyente percibe',
        },
      ],
    },

    // ── U18 M4: Enharmonic Modulation: Gr+6 ↔ V7 ───────────────────────
    l6u18m4: {
      title: 'Modulación enarmónica: Gr+6 ↔ V7',
      subtitle: 'Pivotar entre tonalidades distantes reinterpretando la sexta alemana como una séptima de dominante',
      objectives: [
        'Modular entre tonalidades distantes usando la equivalencia enarmónica Gr+6/V7',
        'Mapear las relaciones de tonalidades accesibles a través de este pivote (tonalidades a medio tono de distancia)',
        'Aplicar la técnica en ambas direcciones: Gr+6 → V7 y V7 → Gr+6',
      ],
      concepts: [
        {
          title: 'El pivote Gr+6/V7 en acción',
          explanation:
            'Para modular de C a Db usando esta técnica: establece C como tonalidad, aborda el acorde Ab-C-Eb-F# como Gr+6 en C, y después resuélvelo como Ab7 (V7 de Db) hacia Db mayor. El oído del oyente acepta ambas interpretaciones porque el acorde es acústicamente idéntico. La resolución determina la tonalidad percibida. La misma nota (F♯/G♭) se mueve en direcciones opuestas según la interpretación: como ♯4 en la sexta aumentada, resuelve hacia arriba; como ♭7 del acorde de séptima de dominante, resuelve hacia abajo. Un solo acorde pivota entre tonalidades que distan medio tono — una de las relaciones más distantes en el círculo de quintas.',
          tryThisLabel: 'Escucha C → Ab7 → Db: la puerta a una tonalidad lejana',
        },
        {
          title: 'Funciona en ambas direcciones',
          explanation:
            'El pivote funciona a la inversa también. Para modular de Db a C: establece Db, aborda Ab7 como V7 de Db, y después resuélvelo como Gr+6 en C tratándolo como Ab-C-Eb-F# resolviendo a G (V de C). El mismo acorde que te lleva de C a Db puede también traerte de vuelta. Cualquier par de tonalidades a medio tono de distancia es accesible a través de esta técnica.',
          tryThisLabel: 'Escucha Db → Ab7 → C/G → G → C: el mismo acorde te trae de vuelta',
        },
        {
          title: 'Mapear todos los pivotes Gr+6/V7 posibles',
          explanation:
            'Puesto que cualquier acorde de séptima de dominante puede reinterpretarse como sexta alemana, cada tonalidad tiene acceso a un objetivo de modulación medio tono por encima o por debajo. Desde C, la Gr+6 alcanza Db. Desde D, la Gr+6 alcanza Eb. Desde F#, la Gr+6 alcanza G. La técnica abre caminos modulatorios directos entre tonalidades que de otro modo requerirían muchos pasos intermedios por el círculo de quintas.',
          tryThisLabel: 'Escucha la misma puerta desde G: G → Eb7 → Ab',
        },
      ],
      tasks: [
        {
          instruction:
            'Cifra la sexta alemana en D: Bb-D-F-G#. Reescribe G# como Ab: Bb-D-F-Ab = Bb7 = V7 de Eb. Puedes pivotar de D mayor a Eb mayor a través de un solo acorde',
        },
        {
          instruction:
            'Planifica una modulación de A mayor a Bb mayor usando Gr+6/V7. Primero: ¿cuál es la Gr+6 en A? (F-A-C-D#.) Reescribe D# como Eb: F-A-C-Eb = F7 = V7 de Bb. Resuelve a Bb',
        },
        {
          instruction:
            'Pulsa "Db major chord" y escucha la tonalidad de llegada. Una sola reinterpretación enarmónica nos trasladó de C a Db — cinco posiciones alrededor del círculo de quintas en un solo paso',
        },
      ],
    },

    // ── U19 M1: Enharmonic Modulation: Diminished Seventh ─────────────────
    l6u19m1: {
      title: 'Modulación enarmónica: séptima disminuida',
      subtitle: 'La flexibilidad enarmónica cuádruple del acorde de séptima disminuida',
      objectives: [
        'Comprender que un acorde de séptima disminuida divide la octava en cuatro terceras menores iguales',
        'Reinterpretar cualquier nota de un acorde dim7 como sensible para resolver en cuatro tónicas diferentes (cada una accesible en mayor o menor)',
        'Aplicar la modulación enarmónica por dim7 para alcanzar tonalidades a una tercera menor, un tritono o una sexta mayor de distancia',
      ],
      concepts: [
        {
          title: 'La simetría de la séptima disminuida',
          explanation:
            'Un acorde de séptima disminuida divide la octava en cuatro terceras menores iguales. B-D-F-Ab: cada par adyacente dista una tercera menor. Debido a esta simetría perfecta, el acorde suena igual independientemente de qué nota se considere la fundamental. Existen solo tres acordes de séptima disminuida distintos en el sistema de doce notas — cada acorde dim7 es una reescritura enarmónica de uno de estos tres.',
          tryThisLabel: 'Escucha Bdim7 — cuatro terceras menores iguales',
        },
        {
          title: 'Cuatro resoluciones posibles',
          explanation:
            'Como cualquiera de las cuatro notas puede servir de sensible, un solo acorde de séptima disminuida puede funcionar como vii°7 en cuatro tonalidades diferentes. B-D-F-Ab resuelve a C menor (B es sensible). Reescrito como D-F-Ab-Cb: resuelve a Eb menor (D es sensible). Reescrito como F-Ab-Cb-Ebb: resuelve a Gb menor. Reescrito como G#-B-D-F (G# como sensible): resuelve a A menor. Las cuatro tonalidades objetivo — C, Eb, Gb, A — distan una tercera menor entre sí.',
          tryThisLabel: 'Escucha un solo sonido llevar a cuatro tonalidades: Cm, Am, F#m y Ebm',
        },
        {
          title: 'Aplicar la modulación enarmónica por Dim7',
          explanation:
            'Para modular de C menor a A menor vía dim7: usa vii°7 de C menor (B-D-F-Ab), después reescribe Ab como G# para obtener vii°7 de A menor (G#-B-D-F), y resuelve a A menor. El acorde no cambia sonoramente — solo la grafía y la resolución cambian. Esta técnica alcanza tonalidades a una tercera menor, un tritono o una sexta mayor de distancia en un solo paso, convirtiéndola en el pivote enarmónico más versátil de la música tonal.',
          tryThisLabel: 'Escucha Cm → Bdim7 → G#dim7 → Am: el acorde del medio solo cambia de nombre',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "Bdim7" — este acorde puede resolver a C menor, Eb menor, Gb menor o A menor. Las cuatro resoluciones son igualmente válidas. La grafía enarmónica determina la tonalidad de destino',
        },
        {
          instruction:
            'Localiza las cuatro resoluciones de Bdim7 en el círculo de quintas: C, Eb, Gb, A. Distan una tercera menor entre sí — dividiendo la octava en cuatro partes iguales, tal como el propio acorde',
        },
        {
          instruction:
            'Parte de F#dim7 (F#-A-C-Eb). Encuentra las cuatro tonalidades objetivo: G menor (F# como sensible), Bb menor (A como sensible), Db menor (C como sensible), E menor (Eb reescrito como D# como sensible)',
        },
      ],
    },

    // ── U19 M2: Common-Tone Diminished Seventh ────────────────────────────
    l6u19m2: {
      title: 'Séptima disminuida con nota común',
      subtitle: 'El acorde CTo7 como embellecimiento cromático que comparte una nota con el acorde objetivo',
      objectives: [
        'Construir un acorde CTo7 que comparte la fundamental del acorde objetivo',
        'Resolver el CTo7 correctamente manteniendo la nota común y moviendo las otras tres voces por grado conjunto (dos por semitono, una por tono)',
        'Distinguir el CTo7 de un vii°7 funcional — el CTo7 embellece en lugar de modular',
      ],
      concepts: [
        {
          title: '¿Qué es el CTo7?',
          explanation:
            'Un acorde de séptima disminuida con nota común comparte una nota (la nota común) con el acorde que embellece. La nota común es generalmente la fundamental del acorde objetivo. Las otras tres notas del acorde dim7 resuelven cada una por grado conjunto (dos por semitono, una por tono) hacia las restantes notas del acorde. A diferencia de un vii°7 funcional, el CTo7 no cambia la tonalidad — crea una aproximación cromática dramática a un acorde que el oyente ya espera.',
          tryThisLabel: 'Escucha C → Cdim7 → C: C se queda mientras las otras notas se apartan y vuelven',
        },
        {
          title: 'Construir el CTo7',
          explanation:
            'Para construir el CTo7 de C mayor: mantén C como nota común, y después completa un acorde de séptima disminuida que incluya C. Una opción: C-D#-F#-A (= C con D#dim7 rodeándolo). D# sube un semitono a E, F# sube un semitono a G, A baja un tono a G. Dos voces se mueven por semitono y una por tono, mientras C se mantiene firme. El resultado es una aproximación cromática centelleante.',
          tryThisLabel: 'Escucha C, D♯, F♯ y A fundirse en C mayor',
        },
        {
          title: 'El CTo7 en contexto musical',
          explanation:
            'El CTo7 es habitual en la música romántica y en bandas sonoras. Embellece frecuentemente la tónica (CTo7 → I) o la dominante (CTo7 → V). Como no cambia la tonalidad, funciona más como un acorde vecino cromático que como una verdadera modulación. La notación CTo7 lo distingue de un análisis vii°7, que implicaría una tonicización. El CTo7 es puro color y embellecimiento.',
          tryThisLabel: 'Escucha cómo da color a la dominante: G → Gdim7 → G7 → C',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye el CTo7 de C mayor: mantén C, añade un acorde dim7 que contenga C. Un resultado: C-D#-F#-A. Verifica que D# y F# resuelven cada uno por semitono (a E y G), mientras A baja un tono a G',
        },
        {
          instruction:
            'Construye el CTo7 de G mayor: mantén G, añade un acorde dim7 que contenga G. Resultado: G-A#-C#-E. A# resuelve a B, C# resuelve a D, E resuelve a D (un tono abajo). El objetivo es G-B-D',
        },
        {
          instruction:
            'Pulsa "C major chord" y escucha el objetivo de la resolución. Ahora imagina el acorde CTo7 (C-D#-F#-A) aproximándose — tres voces se desplazan por grado conjunto (dos por semitono, una por tono) mientras C se sostiene. Esto es puro embellecimiento cromático, no modulación',
        },
      ],
    },

    // ── U19 M3: Chromatic Mediants and Altered Dominants ──────────────────
    l6u19m3: {
      title: 'Mediantes cromáticas y dominantes alteradas',
      subtitle: 'Acordes cromáticos por relación de tercera, dominantes alteradas y la progresión omnibus',
      objectives: [
        'Identificar relaciones de mediante cromática (fundamentales a una tercera de distancia con al menos una alteración cromática)',
        'Construir dominantes alteradas (V+, V7b5, V7#5) y comprender su resolución intensificada hacia I',
        'Reconocer la progresión omnibus como un patrón cromático de intercambio de voces a través de sonoridades de dominante',
      ],
      concepts: [
        {
          title: 'Mediantes cromáticas',
          explanation:
            'Una mediante cromática es un acorde cuya fundamental dista una tercera mayor o menor del acorde actual, con al menos una alteración cromática entre ellos. Desde C mayor, Ab mayor y E mayor son mediantes cromáticas — cada una comparte una nota común con C, pero altera cromáticamente las restantes. Mediantes doblemente cromáticas no comparten ninguna nota común. Estos cambios dramáticos son un sello distintivo de las bandas sonoras y de la música tardorromántica. Algunas mediantes cromáticas (como ♭VI) también pueden analizarse como mezcla modal — la distinción depende del contexto y de la función.',
          tryThisLabel: 'Escucha C → Ab y C → E: a una 3.ª de distancia y lejos de la tonalidad',
        },
        {
          title: 'Dominantes alteradas',
          explanation:
            'Las dominantes alteradas añaden tensión cromática al acorde de dominante. V+ (dominante aumentada) eleva la quinta, que resuelve ascendentemente hacia la 3.ª de I. V7b5 rebaja la quinta, habitual en el jazz. V7#5 combina la quinta aumentada con una séptima. Dominantes doblemente aplicadas (V/V/V) extienden la cadena un nivel más: en C, A7 → D7 → G7 → C crea un impulso en cascada a través de resoluciones de dominante secuenciales.',
          tryThisLabel: 'Escucha G7 → C y después G7#5 → C: la 5.ª elevada tira más',
        },
        {
          title: 'La progresión omnibus',
          explanation:
            'En un omnibus, una voz sube por semitonos mientras otra baja, y las demás se quedan quietas. El omnibus es un patrón cromático de intercambio de voces (en un intercambio de voces, dos voces se intercambian las notas): una voz asciende cromáticamente mientras otra desciende, con las restantes voces sostenidas. Esto crea un paisaje armónico lentamente evolutivo, moviéndose a través de sonoridades de séptima de dominante y de sexta aumentada. Habitual en la música del siglo XIX, produce una sensación de errancia armónica sin dirección funcional clara. Su función habitual es prolongar una única armonía de dominante: el patrón sale de la séptima de dominante y regresa a ella.',
          tryThisLabel: 'Escucha la línea de arriba subir de G a B mientras el bajo baja de B a G',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca "Ab major chord", después "C major chord", después "E major chord" — escucha cómo cada mediante cromática comparte una nota con C mayor pero altera cromáticamente las otras dos. El efecto es vívido y dramático',
        },
        {
          instruction:
            'Piensa en la cadena V/V/V en C: A7 resuelve a D7, D7 resuelve a G7, G7 resuelve a C. Cada eslabón es una resolución dominante-tónica creando un impulso en cascada',
        },
        {
          instruction:
            'Pulsa "C7#5" para escuchar una dominante alterada. La quinta elevada crea tensión cromática adicional que intensifica la resolución hacia la tónica. Compara con un C7 simple',
        },
      ],
    },

    // ── U19 M4: Late Romantic Harmonic Techniques ─────────────────────────
    l6u19m4: {
      title: 'Técnicas armónicas tardorrománticas',
      subtitle: 'Armonía no funcional, paralelismo estricto (cromático) y la disolución de la tonalidad',
      objectives: [
        'Reconocer la división igual de la octava (patrones de tonos enteros, disminuidos, aumentados) como fuentes de ambigüedad tonal',
        'Identificar sucesiones de acordes no funcionales y paralelismo estricto (cromático) como alternativas a la armonía funcional',
        'Comprender la tonalidad ampliada como el estiramiento y eventual disolución de los centros tonales',
      ],
      concepts: [
        {
          title: 'División igual de la octava',
          explanation:
            'Patrones simétricos que dividen los 12 semitonos de la octava en partes iguales crean ambigüedad tonal porque ninguna nota se siente como «casa». Pasos de 2 semitonos cortan la octava en 6 partes iguales: la escala de tonos enteros (6 notas, solo 2 transposiciones posibles). Pasos de 3 semitonos (terceras menores) la cortan en 4 partes iguales: el acorde de séptima disminuida (4 notas). Pasos de 4 semitonos (terceras mayores) la cortan en 3 partes iguales: la tríada aumentada (3 notas). Estas estructuras fueron exploradas por Debussy, Ravel, Liszt y Wagner para difuminar o disolver centros tonales.',
          tryThisLabel: 'Escucha la escala de tonos enteros — la octava en 6 tonos iguales',
        },
        {
          title: 'Sucesiones de acordes no funcionales',
          explanation:
            'En la música tardorromántica, las progresiones de acordes abandonan cada vez más la lógica funcional (T-PD-D-T). En su lugar, los acordes se enlazan por proximidad de conducción de voces (cada voz se mueve mínimamente), persistencia de nota común (una altura se sostiene a lo largo de los cambios de acorde) o lógica de pura sonoridad (acordes elegidos por el color, no por la función). Esto marca el inicio de la disolución de la tonalidad y el camino hacia la atonalidad.',
          tryThisLabel: 'Escucha C → Ab → E → C: pasos iguales, y ninguna tonalidad al mando',
        },
        {
          title: 'Paralelismo estricto (cromático) y tonalidad ampliada',
          explanation:
            'El paralelismo mueve una forma de acorde en movimiento paralelo, ignorando las restricciones de tonalidad. El paralelismo estricto (cromático) mantiene la cualidad exacta de cada acorde mientras se mueve, sea cual sea el intervalo, produciendo un baño de puro color sin dirección funcional. El paralelismo diatónico ajusta la cualidad de los intervalos para permanecer en la tonalidad. La tonalidad ampliada extiende los límites tonales: modulaciones remotas se vuelven frecuentes, la saturación cromática dificulta la identificación de la tonalidad y las cadencias tradicionales se evitan. Este es el crepúsculo de la tonalidad de la práctica común.',
          tryThisLabel: 'Escucha una sola forma de acorde deslizarse: C, D, E, D y C',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "whole tone scale" — cada intervalo adyacente es un tono. Sin semitonos, sin sensibles, sin atracción de dominante. Esto es pura ambigüedad tonal, el fundamento del lenguaje armónico de Debussy',
        },
        {
          instruction:
            'Pulsa "C diminished scale" — este patrón alternado tono-semitono crea una escala simétrica de ocho notas formada por dos acordes de séptima disminuida completos entrelazados, así que contiene ocho terceras menores y cuatro tritonos, y su patrón se repite cada tercera menor, dividiendo la octava en cuatro partes iguales',
        },
        {
          instruction:
            'Imagina mover una tríada de C mayor ascendiendo por semitono repetidamente: C-Db-D-Eb... Cada acorde es una transposición paralela. Ninguna voz conduce funcionalmente — cada nota se desplaza en la misma cantidad. Esto es paralelismo estricto (cromático) en su forma más pura',
        },
      ],
    },

    // ── U20 M1: Species Counterpoint: First through Third Species ─────────
    l6u20m1: {
      title: 'Contrapunto de especies: primera a tercera especie',
      subtitle: 'Cantus firmus, nota contra nota, 2:1 y 4:1',
      objectives: [
        'Escribir un cantus firmus siguiendo reglas establecidas (8-12 notas, mayoritariamente por grado conjunto, un solo clímax)',
        'Dominar la primera especie (1:1) con consonancias y la segunda especie (2:1) con tratamiento de disonancia en tiempo débil',
        'Dominar la tercera especie (4:1) con notas de paso, bordaduras, cambiata y bordaduras dobles',
      ],
      concepts: [
        {
          title: 'Cantus firmus y primera especie (1:1)',
          explanation:
            'El cantus firmus (CF) es una melodía simple de 8 a 12 redondas, que comienza y termina en la tónica, mayoritariamente por grado conjunto con un punto culminante. La primera especie coloca una nota contra cada nota del CF usando solo consonancias — comienza con unísono, 5.ª justa u octava, termina con unísono u octava abordada por grado conjunto, favorece consonancias imperfectas (terceras y sextas) y prohíbe intervalos perfectos paralelos. Sin cruce de voces, sin más de tres terceras o sextas consecutivas.',
          tryThisLabel: 'Escucha un cantus firmus abajo y una nota por encima de cada una de las suyas',
        },
        {
          title: 'Segunda especie (2:1)',
          explanation:
            'Dos notas contra cada nota del CF. Los tiempos fuertes deben ser consonantes con el CF. Los tiempos débiles también pueden ser consonantes — se permite un salto a un intervalo consonante. Los tiempos débiles solo pueden ser disonantes como notas de paso — abordadas y abandonadas por grado conjunto en la misma dirección (las bordaduras quedan para la tercera especie). Sin unísonos en tiempos fuertes, excepto al inicio y al final. La segunda especie introduce el principio fundamental del tratamiento de la disonancia: la disonancia solo se permite cuando está controlada por movimiento por grado conjunto.',
          tryThisLabel: 'Escucha dos notas por encima de cada nota del cantus firmus',
        },
        {
          title: 'Tercera especie (4:1)',
          explanation:
            'Cuatro notas contra cada nota del CF. La primera nota de cada grupo debe ser consonante; las tres restantes pueden ser disonantes como notas de paso, bordaduras o la figura de cambiata (grado conjunto hacia disonancia, salto de tercera, grado conjunto de vuelta). Bordaduras dobles (bordadura superior e inferior en secuencia) también están permitidas. La tercera especie produce el contrapunto más melódicamente activo y ornamentado antes de que la síncopa entre en la cuarta especie.',
          tryThisLabel: 'Escucha cuatro notas por encima de cada nota del cantus firmus',
        },
      ],
      tasks: [
        {
          instruction:
            'Reglas para un cantus firmus: comienza y termina en la tónica, mayoritariamente por grado conjunto, un clímax abordado y abandonado por grado conjunto, sin notas repetidas, ámbito dentro de una octava. Intenta componer mentalmente uno en C mayor usando solo C-D-E-F-G-A-B-C',
        },
        {
          instruction:
            'En la primera especie, comienza con un unísono perfecto, quinta u octava. Usa sobre todo consonancias imperfectas (terceras y sextas). Prohíbe quintas y octavas perfectas paralelas. Termina con un unísono u octava abordada por grado conjunto',
        },
        {
          instruction:
            'En la tercera especie, la cambiata es una figura ornamental específica: consonancia, grado conjunto hacia disonancia, salto de tercera en la misma dirección, después grado conjunto de vuelta. Permite que una nota disonante sea abandonada por salto — una de las pocas excepciones a la regla de que la disonancia debe resolver por grado conjunto (la bordadura doble, también permitida en la tercera especie, es otra)',
        },
      ],
    },

    // ── U20 M2: Species Counterpoint: Fourth and Fifth Species ────────────
    l6u20m2: {
      title: 'Contrapunto de especies: cuarta y quinta especie',
      subtitle: 'Contrapunto sincopado, retardos y contrapunto florido',
      objectives: [
        'Dominar la cuarta especie (sincopada): notas ligadas creando retardos que resuelven descendentemente por grado conjunto',
        'Identificar retardos disonantes estándar (7-6, 4-3, 9-8, 2-3) y encadenarlos en secuencias',
        'Dominar la quinta especie (florida): combinando todas las especies anteriores libremente en una sola línea',
      ],
      concepts: [
        {
          title: 'Cuarta especie: síncopa y retardos',
          explanation:
            'La cuarta especie introduce la síncopa — notas ligadas desde un tiempo débil a través de la barra de compás hasta el tiempo fuerte siguiente. Cuando la nota ligada es disonante contra el CF en el tiempo fuerte, crea un retardo. El retardo tiene tres fases: preparación (consonancia en el tiempo débil), disonancia (la nota ligada en el tiempo fuerte) y resolución (grado conjunto descendente hacia consonancia). Retardos disonantes estándar son 7-6, 4-3 y 9-8 por encima del CF, y 2-3 cuando el contrapunto está por debajo.',
          tryThisLabel: 'Escucha C prolongado sobre D y después bajando a B: un retardo 7–6',
        },
        {
          title: 'Cadenas de retardos',
          explanation:
            'Los retardos pueden encadenarse: cada resolución se convierte en la preparación del retardo siguiente. Una cadena de retardos 7-6 o 4-3 crea una línea descendente por grado conjunto de disonancias ligadas, produciendo una de las texturas más expresivas de la música tonal. Las cadenas de retardos son un sello distintivo de la música barroca y renacentista y siguen siendo fundamentales en toda la escritura a partes.',
          tryThisLabel: 'Escucha dos notas prolongadas bajar en cadena: D a C y después C a B',
        },
        {
          title: 'Quinta especie: contrapunto florido',
          explanation:
            'La quinta especie combina libremente todas las especies anteriores: redondas, blancas, negras y síncopa coexisten en una sola línea. Todas las reglas de las especies anteriores se aplican a sus respectivos valores de notas. El contrapunto florido es lo más cerca que los ejercicios de especies llegan de la composición musical real, demostrando cómo reglas estrictas producen resultados genuinamente musicales y formando el puente del contrapunto académico a la composición libre.',
          tryThisLabel: 'Escucha notas largas, cortas y prolongadas en una sola línea',
        },
      ],
      tasks: [
        {
          instruction:
            'Retardos de la cuarta especie: 7-6 y 4-3 son los retardos disonantes estándar. La disonancia ocurre en el tiempo fuerte (la nota ligada) y resuelve por grado conjunto descendente en el tiempo débil. Este patrón es el origen de todo el uso de retardos en la música tonal',
        },
        {
          instruction:
            'Una cadena de retardos 7-6: el 6 (resolución consonante) se liga inmediatamente para convertirse en el 7 (retardo disonante) contra la siguiente nota del CF. Cada resolución alimenta el retardo siguiente, creando tensión melódica y armónica continua',
        },
        {
          instruction:
            'La quinta especie combina todo: un compás puede comenzar con un retardo ligado (4.ª especie), resolver en negras (3.ª especie) y asentarse en una blanca (2.ª especie). El arte está en equilibrar variedad con una forma melódica coherente',
        },
      ],
    },

    // ── U20 M3: Three-Part Counterpoint and Invertible Counterpoint ───────
    l6u20m3: {
      title: 'Contrapunto a tres partes y contrapunto invertible',
      subtitle: 'Contrapunto a múltiples voces y técnicas invertibles a la octava, décima y duodécima',
      objectives: [
        'Extender el contrapunto de especies a tres y cuatro voces con intervalos válidos contra todas las partes existentes',
        'Comprender el contrapunto invertible a la octava, décima y duodécima y las restricciones de intervalos que cada uno impone',
        'Aplicar técnicas de contrapunto triple donde tres melodías funcionan en cualquiera de las seis disposiciones verticales',
      ],
      concepts: [
        {
          title: 'Añadir voces: escritura a tres y cuatro partes',
          explanation:
            'Cuando una tercera voz entra, debe formar intervalos válidos con ambas voces existentes simultáneamente, multiplicando las restricciones. La escritura a tres partes produce tríadas completas, añadiendo riqueza armónica. La escritura a cuatro partes restringe aún más el movimiento pero abre la textura completa SATB. Cada voz adicional aumenta rápidamente el número de pares de intervalos que deben verificarse en cuanto a quintas y octavas paralelas: 2 voces forman 1 par, 3 voces forman 3 y 4 voces forman 6.',
          tryThisLabel: 'Escucha tres voces pasar por C, F, G y C',
        },
        {
          title: 'Contrapunto invertible a la octava',
          explanation:
            'Contrapunto invertible a la octava significa que dos melodías funcionan correctamente con cualquiera de las voces por encima. Cuando se invierten, las terceras se convierten en sextas (aceptable), pero las quintas se convierten en cuartas (disonantes por encima del bajo en el estilo de la práctica común). Por lo tanto, el contrapunto invertible a la octava evita quintas. La inversión a la décima transforma terceras en octavas y sextas en quintas. La inversión a la duodécima transforma quintas en octavas — J.S. Bach la utilizó extensamente en sus fugas.',
          tryThisLabel: 'Escucha dos líneas y después las mismas con la de abajo arriba: las 3.ªs pasan a 6.ªs',
        },
        {
          title: 'Contrapunto triple',
          explanation:
            'El contrapunto triple exige tres melodías que funcionen en las seis permutaciones verticales (ABC, ACB, BAC, BCA, CAB, CBA) — extraordinariamente exigente de escribir. Las seis disposiciones deben producir contrapunto válido con tratamiento correcto de consonancias. Este es el punto culminante del arte contrapuntístico, demostrado más completamente en las fugas de Bach y en El Arte de la Fuga.',
          tryThisLabel: 'Escucha G con G, después B y después D en el bajo: cada voz queda abajo por turno',
        },
      ],
      tasks: [
        {
          instruction:
            'En la escritura a tres partes, verifica cada par de voces en cuanto a quintas y octavas paralelas. Con las voces A, B y C, debes verificar A-B, A-C y B-C — tres pares en lugar de uno',
        },
        {
          instruction:
            'Para contrapunto invertible a la octava: los intervalos se transforman así — unísono se convierte en octava, segunda se convierte en séptima, tercera se convierte en sexta, cuarta se convierte en quinta, quinta se convierte en cuarta. Como las cuartas son disonantes por encima del bajo, las quintas deben evitarse en el original',
        },
        {
          instruction:
            'El contrapunto triple tiene seis permutaciones. Si la melodía A está por encima de B y B por encima de C en el original, las otras cinco ordenaciones también deben producir contrapunto válido. Bach lograba esto rutinariamente en sus fugas',
        },
      ],
    },

    // ── U20 M4: Advanced Part Writing and Score Reading ───────────────────
    l6u20m4: {
      title: 'Escritura a partes avanzada y lectura de partitura',
      subtitle: 'Armonización SATB, realización de bajo cifrado y lectura de partitura orquestal',
      objectives: [
        'Armonizar melodías de soprano y bajo en textura a cuatro partes SATB siguiendo reglas de conducción de voces',
        'Realizar bajo cifrado completando las voces superiores a partir de las cifras y alteraciones del bajo',
        'Leer partituras orquestales completas transponiendo instrumentos a altura de concierto y reduciendo al contenido armónico',
      ],
      concepts: [
        {
          title: 'Armonización de soprano',
          explanation:
            'Dada una melodía de soprano, la tarea consiste en elegir acordes y completar contralto, tenor y bajo. El proceso: determinar la tonalidad y localizar puntos de cadencia, elegir una línea de bajo y progresión de acordes que soporte funcionalmente la melodía, completar las voces interiores siguiendo reglas de conducción de voces, y después verificar errores (quintas/octavas paralelas, violaciones de espaciado, errores de duplicación, cruce de voces).',
          tryThisLabel: 'Escucha una línea de soprano sola y después con tres voces por debajo',
        },
        {
          title: 'Realización de bajo cifrado',
          explanation:
            'La notación de bajo cifrado proporciona una línea de bajo con números que indican los intervalos por encima de cada nota. Sin cifras significa posición fundamental (5/3), 6 significa primera inversión, 6/4 significa segunda inversión, 7 significa acorde de séptima en posición fundamental. Las alteraciones modifican intervalos específicos. Realizar bajo cifrado — completar las tres voces superiores en tiempo real — era la competencia cotidiana de todo teclista barroco.',
          tryThisLabel: 'Escucha una línea de bajo con los acordes rellenos: C → G/B → C → F/A → G → C',
        },
        {
          title: 'Lectura de partitura orquestal',
          explanation:
            'Una partitura orquestal completa organiza los instrumentos de arriba abajo: maderas, metales, percusión, cuerdas. Los instrumentos transpositores (clarinete en Bb, trompa en F) están escritos a una altura diferente de la que suenan. Leer una partitura exige transponer mentalmente estas partes a la altura de concierto, leer claves de Do (clave de contralto para la viola, clave de tenor para el violonchelo) y reducir múltiples voces a su contenido armónico esencial.',
          tryThisLabel: 'Observa Bb mayor — lo que suena cuando un clarinete en Bb lee C mayor',
        },
      ],
      tasks: [
        {
          instruction:
            'Para armonizar una melodía de soprano: primero identifica puntos de cadencia (determinan los objetivos armónicos), después trabaja hacia atrás desde cada cadencia para completar la progresión de acordes. Las voces interiores siguen el camino más corto entre notas del acorde',
        },
        {
          instruction:
            'Abreviaturas de bajo cifrado: sin cifras = posición fundamental (5/3), 6 = primera inversión, 6/4 = segunda inversión, 7 = séptima en posición fundamental, 6/5 = séptima en primera inversión, 4/3 = séptima en segunda inversión, 4/2 = séptima en tercera inversión',
        },
        {
          instruction:
            'Instrumentos transpositores: un clarinete en Bb suena un tono por debajo de lo que está escrito (lee C, el público oye Bb). Una trompa en F suena una quinta justa por debajo de lo que está escrito. Los lectores de partitura deben transponer mentalmente para oír las alturas reales',
        },
      ],
    },
  },
};

export default curriculumL6;
