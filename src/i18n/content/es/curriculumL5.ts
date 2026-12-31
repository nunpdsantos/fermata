import type { CurriculumLevelOverlay } from '../types';

const curriculumL5: CurriculumLevelOverlay = {
  // ─── Unidades ─────────────────────────────────────────────────────────────
  units: {
    u15: {
      title: 'Dominantes secundarias y tonicización',
      description:
        'Dominantes aplicadas, acordes de sensible secundaria, tonicización y cadenas de dominantes',
      milestone: {
        skillsSummary: [
          'Construir dominantes secundarias (V/X) para cada objetivo diatónico, incluido V7/V',
          'Construir acordes de sensible secundaria (vii°/X) como sustitutos de la dominante',
          'Distinguir la tonicización de la modulación y trazar cadenas de dominantes que descienden por quintas',
        ],
        bridgeText:
          'Ya puedes inyectar tensión cromática en cualquier progresión diatónica y encadenar dominantes para ganar impulso. A continuación aprenderás a salir por completo de la tonalidad — mediante la modulación — y a tomar prestados acordes de la tonalidad homónima para obtener color expresivo.',
        tryThisLabel: 'Toca D7 (V7/V en C mayor)',
        tryThisPrompt: '¿Qué nota de D7 es cromática en C mayor? ¿Hacia dónde quiere resolver?',
      },
    },
    u16: {
      title: 'Modulación y mezcla modal',
      description:
        'Modulación por acorde pivote, tonalidades cercanas, otros tipos de modulación y mezcla modal',
      milestone: {
        skillsSummary: [
          'Realizar modulaciones por acorde pivote a tonalidades cercanas (V, IV, vi)',
          'Reconocer los tipos de modulación directa, por nota común, cromática y secuencial',
          'Tomar prestados acordes de la tonalidad homónima en ambos sentidos (mezcla modal en mayor y en menor, tercera de Picardía)',
        ],
        bridgeText:
          'Ya puedes salir de una tonalidad y regresar, tomar prestados acordes entre modos y recorrer la armonía cromática con confianza. La unidad final explora la forma musical, la textura y la conducción de voces por notas guía — las herramientas para comprender cómo se estructuran piezas enteras.',
        tryThisLabel: 'Toca Ab (bVI, acorde prestado en C mayor)',
        tryThisPrompt:
          '¿Qué notas de Ab mayor son cromáticas en C mayor? ¿De qué tonalidad homónima vienen?',
      },
    },
    u17: {
      title: 'Forma, textura y conducción de voces',
      description:
        'Formas musicales, tipos de textura y conducción de voces por notas guía',
      milestone: {
        skillsSummary: [
          'Analizar formas binarias, ternarias y de canción con etiquetas de letras',
          'Identificar las estructuras de forma sonata, rondó y tema con variaciones',
          'Trazar líneas de notas guía (3.ªs y 7.ªs) a lo largo de progresiones de acordes para una conducción de voces suave',
        ],
        bridgeText: '',
        tryThisLabel: 'Empieza a trazar las notas guía de un ii–V–I',
        tryThisPrompt:
          'Encuentra la 3.ª y la 7.ª de Dm7. ¿Puedes predecir adónde se mueve cada una en G7?',
      },
    },
  },

  // ─── Módulos ──────────────────────────────────────────────────────────────
  modules: {
    // ── U15 M1: Dominantes Secundarias V/V ────────────────────────────────
    l5u15m1: {
      title: 'Dominantes secundarias: V/V y V7/V',
      subtitle: 'La dominante de la dominante — tu primer acorde aplicado',
      objectives: [
        'Comprender qué significa «V de algo» (tonicizar temporalmente un acorde diatónico)',
        'Construir y resolver V/V y V7/V en tonalidades mayores',
        'Identificar la nota cromática (4.º grado elevado) que crea la sensible de V',
      ],
      concepts: [
        {
          title: 'La idea central: V de V',
          explanation:
            'Cualquier acorde diatónico (excepto el disminuido) puede ser tratado temporalmente como «tónica» y recibir su propia dominante. V/V significa «la dominante de la dominante». En C mayor, V = G mayor. La dominante de G es D mayor. D mayor contiene F# — una nota cromática que funciona como sensible de G. Esta es la forma más sencilla de cromatismo: tomar prestada una nota ajena a la tonalidad para reforzar el movimiento hacia un acorde diatónico.',
          tryThisLabel: 'Escucha C → D → G: el D mayor tira hacia el G',
        },
        {
          title: 'V7/V — añadir la séptima',
          explanation:
            'La versión con séptima, V7/V, es aún más frecuente que la tríada. V7/V en C mayor = D7 (D–F#–A–C). El tritono F#–C (una 5.ª disminuida) se contrae hacia dentro, hasta la 3.ª mayor G–B. La séptima aporta la fuerza de atracción que hace tan eficaces a las dominantes secundarias. En D7 resolviendo a G: F# asciende a G (resolución de la sensible), C desciende a B (la séptima resuelve por grado descendente). Son las mismas reglas de conducción de voces de V7 a I, aplicadas a V como objetivo temporal.',
          tryThisLabel: 'Escucha C → D7 → G: con la séptima, tira más',
        },
        {
          title: 'Resolución y conducción de voces',
          explanation:
            'Las dominantes secundarias siguen las mismas reglas de resolución que V7 a I. La «sensible» cromática resuelve medio tono arriba hacia la fundamental del objetivo. La séptima (si está presente) resuelve por grado descendente. En D7 resolviendo a G: F# sube a G, C baja a B. El tritono F#–C (una 5.ª disminuida) se contrae hacia dentro, hasta la 3.ª mayor G–B. Las notas cromáticas casi siempre resuelven en la dirección en que fueron alteradas — los sostenidos suben, los bemoles bajan.',
          tryThisLabel: 'Escucha D7 → G7 → C: cada acorde tira hacia el siguiente',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "D major chord" — este es V/V en C mayor. El F# es la única nota cromática. Funciona como sensible de G.',
        },
        {
          instruction:
            'Pulsa "D7" y después "G major chord" — escucha cómo D7 crea una fuerte atracción hacia G. El tritono F#–C dentro de D7 (una 5.ª disminuida) se contrae hacia dentro, hasta la 3.ª mayor G–B.',
        },
        {
          instruction:
            'Compara "D major chord" (tríada V/V) con "D7" (V7/V). La versión con séptima tiene más tensión por el tritono. Ambos apuntan a G, pero D7 exige resolución con más urgencia.',
        },
      ],
    },

    // ── U15 M2: Dominantes Secundarias de ii, iii, IV, vi ─────────────────
    l5u15m2: {
      title: 'Dominantes secundarias de ii, iii, IV, vi',
      subtitle: 'Dominantes aplicadas para cada objetivo diatónico',
      objectives: [
        'Construir y resolver V/ii, V/iii, V/IV y V/vi en tonalidades mayores',
        'Identificar la nota cromática en cada dominante secundaria',
        'Reconocer que V/IV usa las mismas notas que I (el contexto determina la función)',
      ],
      concepts: [
        {
          title: 'Dominantes secundarias para cada objetivo',
          explanation:
            'Cada acorde diatónico (excepto vii°) tiene su propia dominante secundaria. V/ii = A(7) apuntando a Dm, con C# cromático. V/iii = B(7) apuntando a Em, con D# y F# cromáticos. V/IV = C(7) apuntando a F — mismas notas que I, distinguido solo por el contexto. V/vi = E(7) apuntando a Am, con G# cromático. La versión con séptima (V7/X) es más habitual porque el tritono que contiene crea una atracción más fuerte hacia el objetivo.',
          tryThisLabel: 'Escucha C → A7 → Dm → G7 → C: A7 lleva a Dm',
        },
        {
          title: 'El caso especial: V/IV',
          explanation:
            'V/IV en C mayor es C–E–G — notas idénticas a la tríada de la tónica. La distinción es puramente contextual: si C mayor va seguido de F mayor, funciona como V/IV en lugar de I. Añadir la séptima aclara la función: V7/IV = C7 (C–E–G–Bb). El Bb es cromático en C mayor y forma un tritono con E que tira hacia F. Por ello, V7/IV es mucho más frecuente que la tríada — la séptima elimina la ambigüedad.',
          tryThisLabel: 'Escucha C → C7 → F: una nota añadida, B♭, lo lleva a F',
        },
        {
          title: 'Notas cromáticas y sus objetivos',
          explanation:
            'La nota de fuera de la tonalidad te dice adónde va el acorde. V7/ii trae C# (sensible de D). V7/iii trae D# (sensible de E). V7/IV trae Bb (séptima por encima de C, que tira hacia A en F mayor). V7/vi trae G# (sensible de A). Estas notas cromáticas suelen resolver en la dirección en que fueron alteradas: los sostenidos suben, los bemoles bajan. La excepción es una cadena de dominantes: cuando A7 pasa a D7, el C# baja a C, la séptima del nuevo acorde. Aprender a oír estas inflexiones cromáticas es la clave para identificar las dominantes secundarias.',
          tryThisLabel: 'Escucha C → E7 → Am: el G♯ de E7 sube a A',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "A7" — este es V7/ii en C mayor. El C# funciona como sensible de D. Ahora pulsa "Dm" para escuchar la resolución.',
        },
        {
          instruction:
            'Pulsa "E7" — este es V7/vi en C mayor. El G# tira hacia A. Compara con "Em" (iii diatónico) — E7 tiene mucha más tensión por el G# cromático.',
        },
        {
          instruction:
            'Pulsa "C7" — este es V7/IV en C mayor. El Bb es la pista de que no está funcionando como acorde de tónica. Ahora pulsa "F major chord" para escuchar la resolución.',
        },
      ],
    },

    // ── U15 M3: Acordes de Sensible Secundaria ───────────────────────────
    l5u15m3: {
      title: 'Acordes de sensible secundaria',
      subtitle: 'Construir y resolver acordes vii°/X',
      objectives: [
        'Construir vii°/X y vii°7/X para cada acorde diatónico objetivo',
        'Comprender la elección entre acordes de sensible secundaria semidisminuidos y totalmente disminuidos',
        'Resolver correctamente los acordes de sensible secundaria',
      ],
      concepts: [
        {
          title: '¿Qué son los acordes de sensible secundaria?',
          explanation:
            'Igual que V puede «aplicarse» a cualquier acorde diatónico, lo mismo ocurre con vii°. Se construye una tríada disminuida (o acorde de séptima) sobre la nota un semitono por debajo de la fundamental del objetivo. vii°/V en C mayor = F#dim (F#–A–C), apuntando a G. vii°/ii = C#dim (C#–E–G), apuntando a Dm. El acorde de sensible es un sustituto de la dominante — comparte el mismo tritono que el V7 correspondiente, pero carece de la fundamental.',
          tryThisLabel: 'Escucha C → F#dim → G: el F♯ sube a G',
        },
        {
          title: 'Totalmente disminuido vs. semidisminuido',
          explanation:
            'Decide el acorde al que vas: totalmente disminuido antes de menor, cualquiera de los dos antes de mayor. vii°7/X (totalmente disminuido) es el más intenso de los dos, y la elección entre ellos depende del acorde que se toniciza y no del modo de la tonalidad de partida: los objetivos menores reciben el vii°7/X totalmente disminuido, mientras que los objetivos mayores pueden abordarse tanto con vii°7/X como con el más suave viiø7/X — los acordes secundarios totalmente disminuidos también son habituales en tonalidades mayores. vii°7 se construye con terceras menores, una encima de otra, y de su nota más aguda a la fundamental siguiente suena una más. Eso hace al acorde simétrico — cualquier nota puede funcionar como fundamental. Esa simetría permite la reinterpretación enarmónica, lo que se vuelve importante para las modulaciones a tonalidades lejanas en el Nivel 6.',
          tryThisLabel: 'Escucha C#dim7 → Dm y después el más suave F#m7b5 → G',
        },
        {
          title: 'Resolución y comparación con V/X',
          explanation:
            'La fundamental del acorde de sensible secundaria resuelve un semitono arriba hacia la fundamental del objetivo, igual que la sensible diatónica resuelve hacia la tónica. Todas las demás voces resuelven por grado o por nota común, siguiendo los patrones estándar de resolución de acordes disminuidos. Al comparar V7/X con vii°7/X apuntando al mismo acorde, se revela un tritono compartido pero un movimiento diferente en el bajo: V7/X mueve el bajo una quinta descendente (fuerte), mientras que vii°7/X mueve el bajo un semitono ascendente (suave y cromático). La elección depende del contexto — V/X es más enfático, vii°/X es más sutil.',
          tryThisLabel: 'Escucha C#dim → Dm y después A7 → Dm: dos caminos al mismo acorde',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "F#dim" y después "G major chord" — el F# tira un semitono arriba hacia G. Compara con "D7" resolviendo a "G" — ambos apuntan a G pero con diferente movimiento en el bajo.',
        },
        {
          instruction:
            'Pulsa "G#dim7" — este es vii°7/vi en C mayor. El G# es la sensible de A. Ahora pulsa "Am" para escuchar la resolución.',
        },
        {
          instruction:
            'Compara "E7" (V7/vi) con "G#dim7" (vii°7/vi) — ambos apuntan a Am, pero el acorde disminuido tiene un enfoque más suave y cromático.',
        },
      ],
    },

    // ── U15 M4: Tonicización vs. Modulación ────────────────────────────
    l5u15m4: {
      title: 'Tonicización vs. modulación',
      subtitle: 'Distinguir una tonicización breve de un cambio permanente de tonalidad',
      objectives: [
        'Distinguir la tonicización de la modulación (cambio breve vs. permanente de tonalidad)',
        'Reconocer la tonicización como una dominante secundaria que resuelve en su objetivo',
        'Identificar la tonicización prolongada (ii/V a V7/V a V)',
      ],
      concepts: [
        {
          title: 'Tonicización vs. modulación',
          explanation:
            'La tonicización es un énfasis breve y momentáneo sobre un acorde no tónica. Uno o dos acordes «apuntan» al objetivo y después la música regresa a la tonalidad original. Sin cambio de armadura de clave, sin cadencia en la nueva tonalidad. La modulación es un cambio efectivo de tonalidad que persiste — confirmado por una cadencia en la nueva tonalidad. La regla práctica: si hay una cadencia en la nueva tonalidad, es modulación. Si es solo V/X resolviendo a X, es tonicización.',
          tryThisLabel: 'Escucha C → D7 → G → F → G7 → C: una visita a G, y C sigue siendo la casa',
        },
        {
          title: 'Tonicización breve vs. prolongada',
          explanation:
            'Un único V7/X resolviendo a X es una tonicización breve. Pero varios acordes pueden funcionar en la «tonalidad temporal». ii/V a V7/V a V crea un mini ii–V–I en la tonalidad de V. La tonalidad temporal tiene su propia predominante y dominante, pero la música regresa a la tónica original. La tonicización prolongada difumina la frontera con la modulación — la distinción depende de si la música cadencia y permanece en la nueva tonalidad.',
          tryThisLabel: 'Escucha una visita más larga a G antes de que G7 vuelva a C',
        },
        {
          title: 'Analizar tonicizaciones en música real',
          explanation:
            'Al analizar un pasaje con dominantes secundarias, se marca la región tonicizada entre corchetes y se indica tanto la función local como la función en la tonalidad de origen. En C mayor, el pasaje C–D7–G–C se analiza como I–[V7/V–V]–I, donde los corchetes muestran la zona tonicizada. La cadencia V7–I al final confirma C como la verdadera tónica. Si el pasaje hubiera continuado en G con una cadencia (D7–G como V7–I en G), el análisis pasaría a ser modulación. La prueba de la cadencia es la línea divisoria fiable entre tonicización y modulación en el análisis real.',
          tryThisLabel: 'Escucha C → A7 → Dm → D7 → G → C: se visitan dos acordes, Dm y G',
        },
      ],
      tasks: [
        {
          instruction:
            'Abre "key of C" y piensa: si escuchas D7 seguido de G7 seguido de C, el D7 toniciza brevemente G, pero la música regresa a C. Eso es tonicización, no modulación.',
        },
        {
          instruction:
            'Piensa en una tonicización prolongada: Am7 (ii/V) para D7 (V7/V) para G (V). Tres acordes funcionan en la tonalidad de G, pero la música regresa a C. Sigue siendo tonicización porque no hay cadencia en G.',
        },
        {
          instruction:
            'Ahora imagina: D7 a G, después Am a D7 a G con una CAP en G mayor. La cadencia en G confirma que es una modulación, no una tonicización. La cadencia es la línea divisoria.',
        },
      ],
    },

    // ── U15 M5: Cadenas de Dominantes ─────────────────────────────────────
    l5u15m5: {
      title: 'Cadenas de dominantes y tonicización secuencial',
      subtitle: 'Cadenas de dominantes aplicadas descendentes por quintas',
      objectives: [
        'Construir cadenas de dominantes secundarias (cada dominante resuelve en la siguiente)',
        'Comprender la tonicización secuencial como un patrón de quintas descendentes con dominantes aplicadas',
        'Trazar cadenas de dominantes en el Círculo de Quintas',
      ],
      concepts: [
        {
          title: 'Cadenas de dominantes secundarias',
          explanation:
            'Una cadena de dominantes en la que cada una resuelve en la siguiente: V7/vi a V7/ii a V7/V a V7 a I. Cada acorde es la dominante del siguiente, creando un intenso impulso cromático descendente por quintas. En C mayor: E7 apunta a Am, A7 apunta a Dm, D7 apunta a G, G7 apunta a C. La cadena sigue el Círculo de Quintas en sentido antihorario. Esta técnica genera un poderoso movimiento hacia adelante a través de tensión cromática acumulada.',
          tryThisLabel: 'Escucha B7 → E7 → A7 → D7 → G: una cadena que termina en G',
        },
        {
          title: 'Tonicización secuencial',
          explanation:
            'Una secuencia armónica en la que cada paso toniciza el siguiente acorde diatónico. Quintas descendentes con dominantes secundarias: V7/IV a IV, V7/iii a iii, V7/ii a ii, V7 a I. Cada par es un V–I en miniatura en una tonalidad temporal. El patrón secuencial crea un ritmo armónico predecible mientras las notas cromáticas aportan color. Esta técnica es habitual en secuencias barrocas y turnarounds de jazz.',
          tryThisLabel: 'Escucha cada paso preparado por su dominante: A7 → Dm, B7 → Em, C7 → F',
        },
        {
          title: 'Cadenas de dominantes en la práctica',
          explanation:
            'La cadena más habitual en el jazz y la música popular es la progresión «ragtime»: III7–VI7–II7–V7–I (en C: E7–A7–D7–G7–C). Cada acorde de séptima de dominante resuelve una quinta descendente hacia el siguiente. Esta es la columna vertebral de los puentes de rhythm changes, turnarounds de jazz e innumerables progresiones pop. La cadena funciona porque cada resolución es un V7–I satisfactorio, y el movimiento global conduce de forma implacable hacia la tónica.',
          tryThisLabel: 'Escucha E7 → A7 → D7 → G7 → C: la cadena del ragtime',
        },
      ],
      tasks: [
        {
          instruction:
            'Abre el Círculo de Quintas y traza una cadena de dominantes: E7 apunta a Am, A7 apunta a Dm, D7 apunta a G, G7 apunta a C. Cada paso es una quinta — la cadena sigue el círculo en sentido antihorario.',
        },
        {
          instruction:
            'Pulsa "D7", después "G7", después "Cmaj7" — esta es una cadena de dominantes. D7 toniciza G, G7 toniciza C. La resolución final a Cmaj7 confirma C como la verdadera tónica.',
        },
        {
          instruction:
            'Piensa en la cadena completa: E7 a A7 a D7 a G7 a C. Cinco acordes, cuatro resoluciones de dominante, cada una descendente por quinta. Sigue la nota alterada de cada acorde: baja un semitono hasta la séptima del siguiente (G# a G, C# a C, F# a F).',
        },
      ],
    },

    // ── U16 M1: Modulación por Acorde Pivote ──────────────────────────────
    l5u16m1: {
      title: 'Modulación por acorde pivote',
      subtitle: 'Encontrar acordes compartidos entre tonalidades para modular con suavidad',
      objectives: [
        'Comprender el concepto de acorde pivote (un acorde con función válida en ambas tonalidades)',
        'Encontrar acordes pivote entre dos tonalidades cercanas cualesquiera',
        'Analizar el proceso modulatorio: establecer la tonalidad 1, pivote, confirmar la tonalidad 2',
      ],
      concepts: [
        {
          title: 'El acorde pivote',
          explanation:
            'Un acorde pivote tiene un análisis válido en cifrado romano tanto en la tonalidad antigua como en la nueva. Es la «bisagra» — el oyente lo reinterpreta. En una modulación de C mayor a G mayor, el acorde Am es vi en C y ii en G. Si la música pivota a través de Am, el oído pasa de escuchar vi en C a escuchar ii en G. El acorde pivote es el último acorde que tiene sentido en la tonalidad antigua Y el primero que tiene sentido en la nueva.',
          tryThisLabel: 'Escucha C → Am → D7 → G: Am es vi en C y ii en G',
        },
        {
          title: 'El proceso modulatorio',
          explanation:
            'Asiéntate en la primera tonalidad, llega a un acorde común a las dos y haz la cadencia en la nueva. Cinco pasos: (1) Establecer la tonalidad 1 con una progresión clara. (2) Acercarse a un acorde que existe en ambas tonalidades. (3) El acorde pivote — reinterpretado por ambas tonalidades. (4) Seguir el pivote con función de dominante en la nueva tonalidad (V o V7). (5) Cadenciar en la tonalidad 2 para confirmar la modulación. El acorde pivote hace suave el cambio de tonalidad porque el oyente no advierte el cambio hasta que aparece la nueva dominante.',
          tryThisLabel: 'Escucha C asentarse, Am doblar la esquina y después D7 → G: una nueva casa',
        },
        {
          title: 'Notación analítica para acordes pivote',
          explanation:
            'En el acorde pivote se escribe cifrado romano para ambas tonalidades. C: I – IV – vi / ii – V7 – I :G. La barra marca el pivote — Am es vi en C y ii en G. Todo lo que precede a la barra se analiza en C, todo lo que sigue en G. Esta notación hace explícita la doble función y muestra exactamente dónde se produce el cambio de tonalidad.',
          tryThisLabel: 'Escucha C → Em → D7 → G: Em es iii en C y vi en G',
        },
      ],
      tasks: [
        {
          instruction:
            'Abre "key of C" y después "key of G" — haz una lista de todos los acordes que aparecen en ambas tonalidades. Esas son tus opciones de acorde pivote (Am, C, Em, G aparecen en ambas).',
        },
        {
          instruction:
            'Piensa en una modulación de C a G: toca C, Am (pivote — vi en C, ii en G), D7 (V7 en G), G (nueva tónica). El acorde pivote es donde el oído cambia.',
        },
        {
          instruction:
            'Abre el Círculo de Quintas — elige cualquier tonalidad e identifica sus vecinas inmediatas. Esas vecinas comparten más acordes, lo que facilita la modulación por acorde pivote entre tonalidades adyacentes.',
        },
      ],
    },

    // ── U16 M2: Modulación a Tonalidades Cercanas ─────────────────────────
    l5u16m2: {
      title: 'Modulación a tonalidades cercanas',
      subtitle: 'Modulaciones prácticas a V, IV, vi y relativa mayor/menor',
      objectives: [
        'Identificar tonalidades cercanas (difieren en 0 o 1 alteración)',
        'Realizar modulaciones por acorde pivote a la dominante (V), subdominante (IV) y relativa menor (vi)',
        'Reconocer los objetivos de modulación más habituales en tonalidades mayores y menores',
      ],
      concepts: [
        {
          title: 'Tonalidades cercanas',
          explanation:
            'Las tonalidades cercanas comparten la mayoría de sus notas, difiriendo en cero o una alteración. Para C mayor, las tonalidades cercanas son: G mayor (dominante, un sostenido), F mayor (subdominante, un bemol), A menor (relativa menor), D menor (ii convertido en tónica) y E menor (iii convertido en tónica). Estas son las modulaciones más fáciles porque muchos acordes son compartidos entre las tonalidades. El Círculo de Quintas las muestra: cualquier tonalidad y sus vecinas inmediatas son tonalidades cercanas.',
          tryThisLabel: 'Escucha los acordes de casa de C y de tres tonalidades cercanas: C, G, F y Am',
        },
        {
          title: 'Modulación a la dominante (I a V)',
          explanation:
            'La modulación más natural y habitual en tonalidades mayores. De C mayor a G mayor, los acordes compartidos incluyen Am (vi/ii), C (I/IV), Em (iii/vi), G (V/I). La modulación se hace evidente cuando aparece F# — pertenece a G mayor pero no a C mayor. Un camino típico: C – Am – D7 – G. El Am sirve como pivote (vi en C, ii en G), D7 es V7 en G y G cadencia la nueva tonalidad.',
          tryThisLabel: 'Escucha C → G/B → Am → D7 → G: el F♯ de D7 abre la nueva tonalidad',
        },
        {
          title: 'Modulación a IV y vi',
          explanation:
            'Modulación a la subdominante (IV): de C mayor a F mayor, la aparición de Bb señala la nueva tonalidad. Acordes compartidos incluyen F (IV/I), Am (vi/iii), Dm (ii/vi), C (I/V). Modulación a la relativa menor (vi): de C mayor a A menor, la aparición de G# (sensible en A menor) confirma el cambio. En tonalidades menores, la modulación más habitual es a la relativa mayor (III) — de A menor a C mayor.',
          tryThisLabel: 'Escucha C → C7 → F → Bb → C7 → F: llega B♭ y F pasa a ser la casa',
        },
      ],
      tasks: [
        {
          instruction:
            'Abre "key of C" y "key of F" — identifica los acordes compartidos. F mayor (IV en C, I en F), Dm (ii en C, vi en F), Am (vi en C, iii en F) son todos posibles acordes pivote para modular a IV.',
        },
        {
          instruction:
            'Abre el Círculo de Quintas y elige C mayor. Cuenta las tonalidades cercanas: G (una en el sentido horario), F (una en el sentido antihorario), Am (relativa menor), Dm (ii), Em (iii). Cinco tonalidades cercanas en total.',
        },
        {
          instruction:
            'Piensa en una modulación de C a Am: C – F – Dm (pivote: ii en C, iv en Am) – E7 (V7 en Am) – Am. El E7 con su G# confirma que hemos abandonado C mayor.',
        },
      ],
    },

    // ── U16 M3: Modulación Directa, por Nota Común y Cromática ───────────
    l5u16m3: {
      title: 'Modulación directa, por nota común y cromática',
      subtitle: 'Modulación sin acordes pivote diatónicos',
      objectives: [
        'Realizar una modulación directa (de frase)',
        'Comprender la modulación por nota común',
        'Reconocer la modulación cromática (pivote cromático)',
      ],
      concepts: [
        {
          title: 'Modulación directa (de frase)',
          explanation:
            'La música salta directamente a una nueva tonalidad, sin acorde pivote que la prepare. Una frase termina en la tonalidad 1 y la frase siguiente comienza en la tonalidad 2. El cambio de tonalidad ocurre entre frases, a menudo con un silencio o una pausa. Esta es la modulación del «camionero» habitual en la música pop — el último estribillo sube medio tono o un tono para ganar energía. Es el tipo de modulación más abrupto, que apuesta por la sorpresa en lugar de la lógica armónica.',
          tryThisLabel: 'Escucha C → G → C y después lo mismo un semitono más arriba',
        },
        {
          title: 'Modulación por nota común y modulación cromática',
          explanation:
            'En la modulación por nota común, una nota se mantiene o se repite mientras la armonía cambia hacia una nueva tonalidad. La nota sostenida enlaza las dos regiones tonales como un hilo. Un G mantenido enlaza C mayor con Eb mayor (G es la 5.ª de C y la 3.ª de Eb). En la modulación cromática, un acorde se altera cromáticamente para señalar el cambio — el acorde alterado no tiene función diatónica en la tonalidad original. Ambas son más dramáticas que la modulación por acorde pivote.',
          tryThisLabel: 'Escucha G quedarse mientras el acorde de debajo cambia de C a E♭',
        },
        {
          title: 'Modulación secuencial y enarmónica',
          explanation:
            'Una secuencia armónica transporta la música a una nueva tonalidad. La lógica interna del patrón se superpone a la necesidad de un pivote. Una secuencia de quintas descendentes puede desplazar gradualmente el centro tonal sin que ningún acorde individual funcione como pivote. El oyente sigue el patrón en lugar de la tonalidad. La modulación enarmónica (usar el mismo sonido escrito de forma diferente para pivotar entre tonalidades lejanas) se introduce aquí y se trata en detalle en el Nivel 6.',
          tryThisLabel: 'Escucha C → F, D → G y E → A: el mismo movimiento, un tono más arriba cada vez',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "C major scale" y después "Db major scale" — imagina una canción que termina una frase en C y comienza la siguiente en Db. Eso es una modulación directa — medio tono arriba, sin pivote necesario.',
        },
        {
          instruction:
            'Compara "key of C" y "key of Eb" — G es el 5.º grado en C y el 3.er grado en Eb. Un G mantenido podría enlazar estas dos tonalidades lejanas mediante modulación por nota común.',
        },
        {
          instruction:
            'Abre el Círculo de Quintas y traza: una secuencia que pasa por C, F, Bb, Eb modula gradualmente de C mayor a Eb mayor. El patrón se superpone a la necesidad de un pivote formal.',
        },
      ],
    },

    // ── U16 M4: Mezcla Modal — Acordes Prestados ─────────────────────────
    l5u16m4: {
      title: 'Mezcla modal — acordes prestados',
      subtitle: 'Tomar prestados acordes del modo menor homónimo para obtener color expresivo',
      objectives: [
        'Tomar prestados acordes del modo menor homónimo en un contexto de tonalidad mayor',
        'Identificar los acordes prestados más habituales: bVI, bIII, bVII, iv, ii°',
        'Comprender cómo los grados rebajados crean conducción cromática de voces',
      ],
      concepts: [
        {
          title: '¿Qué es la mezcla modal?',
          explanation:
            'La mezcla modal significa tomar prestados acordes de la tonalidad homónima. En C mayor, la tonalidad homónima es C menor. El préstamo trae acordes de la familia de C menor a un contexto de C mayor. El resultado: oscuridad inesperada, nostalgia o profundidad emocional que la armonía puramente mayor no puede alcanzar. Los acordes prestados más habituales son iv (Fm), bVI (Ab), bVII (Bb), bIII (Eb) e ii° (Ddim). Cada uno aporta un color distinto.',
          tryThisLabel: 'Escucha C → Ab → Bb → C: dos acordes prestados de C menor',
        },
        {
          title: 'Los acordes prestados más habituales',
          explanation:
            'Cuatro acordes prestados aparecen más a menudo en una tonalidad mayor: iv, bVI, bVII y bIII. iv (F menor en C) sustituye a IV con una subdominante oscura. bVI (Ab mayor en C) es dramático y cinematográfico — el acorde de Hollywood. bVII (Bb mayor en C) crea una cadencia rock o sensación modal. bIII (Eb mayor en C) suena sorprendentemente brillante a pesar de contener un bemol. Estos acordes comparten grados rebajados (b3, b6, b7) del modo menor homónimo. La conducción cromática de voces entre acordes diatónicos y prestados es parte de lo que hace tan eficaz a la mezcla modal.',
          tryThisLabel: 'Escucha C → F → Fm → C: el Fm prestado baja la luz',
        },
        {
          title: 'Conducción de voces con acordes prestados',
          explanation:
            'Las notas cromáticas de los acordes prestados siguen sus tendencias naturales: las notas rebajadas (b3, b6, b7) resuelven descendentemente. Cuando iv (Fm) pasa a I (C), el Ab de Fm desciende a G en C mayor — conducción cromática suave. Cuando bVI (Ab) pasa a V (G), el Ab desciende a G por semitono. Estas conexiones cromáticas son parte de lo que hace la mezcla modal tan expresiva. El color proviene no solo del acorde, sino del movimiento de entrada y salida del mismo.',
          tryThisLabel: 'Escucha A bajar a A♭ y después a G: F, Fm y C',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "Ab major chord" en el contexto de C mayor — Ab contiene Ab, C, Eb. El Ab y el Eb están prestados de C menor. Este es bVI, el acorde prestado más cinematográfico.',
        },
        {
          instruction:
            'Compara "F major chord" (IV diatónico) con "Fm" (iv prestado). La única diferencia es una nota: el A pasa a Ab. Esa única alteración cromática transforma el carácter emocional.',
        },
        {
          instruction:
            'Pulsa "Bb major chord" — este es bVII en C mayor, prestado de C menor. Aparece por todas partes en el rock y el pop. Ahora pulsa "C major chord" para escuchar la resolución bVII a I.',
        },
      ],
    },

    // ── U16 M5: Tercera de Picardía y Mezcla Modal en el Modo Menor ─────
    l5u16m5: {
      title: 'Tercera de Picardía y mezcla modal en el modo menor',
      subtitle: 'Tomar prestado del modo mayor homónimo en un contexto de tonalidad menor',
      objectives: [
        'Comprender la tercera de Picardía (I mayor al final de una pieza en tonalidad menor)',
        'Identificar la mezcla modal en tonalidades menores (préstamo del modo mayor homónimo)',
        'Reconocer el efecto expresivo de acordes mayores en un contexto menor',
      ],
      concepts: [
        {
          title: 'La tercera de Picardía',
          explanation:
            'La tercera de Picardía es la mezcla modal en dirección opuesta: tomar prestado del modo mayor homónimo hacia una tonalidad menor. Una pieza en tonalidad menor termina su cadencia final con una tónica mayor (I en lugar de i). En C menor, el acorde final se convierte en C mayor — la tercera elevada (E natural en vez de Eb) crea un brillo inesperado, un rayo de luz al final. Habitual en la música barroca y renacentista, donde las piezas en tonalidad menor terminan a menudo con tercera de Picardía, sobre todo en las cadencias del final del Renacimiento y del comienzo del Barroco.',
          tryThisLabel: 'Escucha Cm → Fm → G → C: el último acorde pasa a mayor',
        },
        {
          title: 'Mezcla modal en tonalidades menores',
          explanation:
            'Tomar prestado del modo mayor homónimo hacia el menor es menos habitual pero eficaz. Usar IV (mayor) en lugar de iv (menor), o usar I (mayor) en lugar de i (menor) en cadencias internas. En C menor: F mayor (IV prestado de C mayor) sustituye al Fm esperado. La nota elevada (A natural en vez de Ab) aporta brillo sin abandonar la tonalidad menor. Esta técnica crea momentos de calidez dentro de un paisaje armónico predominantemente oscuro.',
          tryThisLabel: 'Escucha Cm → F → Cm: el F viene de C mayor',
        },
        {
          title: 'El alcance expresivo de la mezcla modal',
          explanation:
            'La mezcla modal en ambas direcciones otorga a los compositores una paleta expresiva enorme. Las tonalidades mayores pueden oscurecerse tomando prestado del menor (bVI, iv, bVII). Las tonalidades menores pueden iluminarse tomando prestado del mayor (tercera de Picardía, IV mayor). La capacidad de moverse libremente entre versiones mayores y menores de acordes construidos sobre las mismas fundamentales es una de las características definitorias de la armonía del periodo Romántico. Difumina por completo la frontera entre mayor y menor.',
          tryThisLabel: 'Escucha C tomar prestado Fm del menor y después Cm tomar F del mayor',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "C minor scale" para establecer el contexto menor. Ahora pulsa "C major chord" — la tercera elevada (E natural en vez de Eb) es la tercera de Picardía. Un final brillante para una tonalidad oscura.',
        },
        {
          instruction:
            'Compara "Fm" (iv diatónico en C menor) con "F major chord" (IV prestado de C mayor). El A natural en vez de Ab aporta una calidez sorprendente al contexto de tonalidad menor.',
        },
        {
          instruction:
            'Piensa en un final de tonalidad menor con tercera de Picardía: Dm7b5 (iiø7 en C menor), G7 (V7), después C mayor (I de Picardía en vez de Cm). El final mayor transforma por completo el carácter emocional de la cadencia.',
        },
      ],
    },

    // ── U17 M1: Forma Binaria y Ternaria ──────────────────────────────────
    l5u17m1: {
      title: 'Forma binaria y ternaria',
      subtitle: 'Estructuras musicales en dos y tres partes',
      objectives: [
        'Analizar la forma binaria (simple, con retorno, equilibrada)',
        'Analizar la forma ternaria (ABA, compuesta)',
        'Distinguir formas seccionales de formas continuas',
      ],
      concepts: [
        {
          title: 'Forma binaria',
          explanation:
            'La forma binaria tiene dos secciones, cada una generalmente repetida. Binaria simple (AB): la primera sección se aleja de la tónica (modula o termina en V), la segunda regresa. Binaria con retorno (ABA\'): el material de A reaparece al final de la sección B, proporcionando cierre. Es extremadamente habitual y es la base de la forma sonata. Binaria equilibrada: ambas secciones terminan con el mismo material, aunque comiencen de forma diferente. La mayoría de las danzas barrocas usan forma binaria.',
          tryThisLabel: 'Escucha un plan binario en acordes: C viaja hasta G y después G vuelve a C',
        },
        {
          title: 'Forma ternaria',
          explanation:
            'La forma ternaria (ABA) tiene tres secciones: exposición, contraste, retorno. Cada sección es autosuficiente con sus propias cadencias. La sección B proporciona contraste — tonalidad diferente, carácter diferente, material temático diferente. La ternaria compuesta encaja formas dentro de formas — el Minueto y Trío es una ternaria compuesta donde cada parte es a su vez binaria. El regreso de A tras el material contrastante B crea una de las estructuras más satisfactorias de la música.',
          tryThisLabel: 'Escucha A, B y A en acordes: C mayor, A menor, C mayor otra vez',
        },
        {
          title: 'Seccional vs. continua',
          explanation:
            'Lo que las separa es cómo termina la primera sección. En una forma seccional cierra con una cadencia completa en la tonalidad principal, por lo que podría existir por sí sola. En una forma continua termina de otra manera — en una semicadencia o en otra tonalidad — y la música tiene que seguir. El mismo esquema de letras (AB, ABA) puede ser seccional o continuo. La forma seccional se asemeja a habitaciones separadas; la continua se asemeja a un espacio fluido dividido por cortinas.',
          tryThisLabel: 'Escucha dos finales: cerrado, en C; después abierto, en G',
        },
      ],
      tasks: [
        {
          instruction:
            'Piensa en una pieza musical que conozcas bien. ¿Puedes identificar las secciones? Etiquétalas con letras: A para la primera idea, B para el material contrastante, A\' si la primera idea regresa con alteraciones.',
        },
        {
          instruction:
            'Abre "key of C" y después "key of G" — en la forma binaria, la primera sección frecuentemente modula de C a G (tónica a dominante). La segunda sección regresa a C. Este plan tonal crea la estructura en dos partes.',
        },
        {
          instruction:
            'Considera la forma ternaria: sección A en C mayor, sección B modula a G mayor como contraste, después A regresa en C mayor. El esquema tonal refuerza la estructura en tres partes.',
        },
      ],
    },

    // ── U17 M2: Formas de Canción e Introducción a las Grandes Formas ────
    l5u17m2: {
      title: 'Formas de canción e introducción a las grandes formas',
      subtitle: 'Estrofa-estribillo, AABA, forma sonata, rondó y tema con variaciones',
      objectives: [
        'Reconocer formas de canción (estrofa-estribillo, AABA, estrófica)',
        'Comprender la forma sonata (exposición, desarrollo, reexposición)',
        'Conocer la forma rondó y la estructura de tema con variaciones',
      ],
      concepts: [
        {
          title: 'Formas de canción',
          explanation:
            'La forma estrófica usa la misma música para cada estrofa — sencilla y repetitiva (himnos, música folk). Estrofa-estribillo alterna estrofas cambiantes con un estribillo fijo — la forma pop más habitual. AABA (forma de 32 compases) tiene cuatro secciones de ocho compases: A (tema), A (repetición), B (puente/contraste), A (retorno) — estándar en los standards de jazz. La composición continua no tiene secciones repetidas, usada para canciones narrativas donde la música sigue al texto.',
          tryThisLabel: 'Escucha un ciclo de estrofa, Am → F → C → G, y después uno de estribillo, C → G → F → G',
        },
        {
          title: 'Forma sonata',
          explanation:
            'La forma sonata enfrenta dos tonalidades y después lo trae todo a casa, en una sola. Tres grandes secciones: (1) Exposición — dos grupos temáticos en tonalidades contrastantes (primer tema en la tónica, segundo en la dominante o relativa mayor), generalmente repetida. (2) Desarrollo — los temas se fragmentan, recombinan y modulan por muchas tonalidades. La sección armónicamente más aventurera. (3) Reexposición — la exposición regresa, pero ahora ambos temas están en la tónica. El conflicto tonal queda resuelto. Introducción lenta y coda opcionales.',
          tryThisLabel: 'Escucha C asentarse como primera tonalidad y después D7 abrir la segunda, G',
        },
        {
          title: 'Rondó y tema con variaciones',
          explanation:
            'En la forma rondó, un tema principal (A) alterna con episodios contrastantes. Rondó en cinco partes: A–B–A–C–A. Rondó en siete partes: A–B–A–C–A–B–A. El A recurrente proporciona familiaridad; los episodios proporcionan variedad. Habitual en finales clásicos. Tema con variaciones presenta un tema y después lo repite con cambios: variación melódica, armónica, rítmica, modal (intercambio mayor/menor) o de carácter. La chacona y la passacaglia mantienen la línea de bajo constante mientras las voces superiores varían.',
          tryThisLabel: 'Escucha C volver entre los episodios: C, G, C, Am, C, F, C',
        },
      ],
      tasks: [
        {
          instruction:
            'Considera la forma estrofa-estribillo: la estrofa cambia la letra cada vez (A, A\', A\'\') mientras el estribillo se mantiene igual (B). ¿Cómo se compara con la forma AABA donde A se repite antes del puente?',
        },
        {
          instruction:
            'Práctica de forma sonata: abre "key of C" (tónica) y "key of G" (dominante). En la exposición, el tema 1 está en C, el tema 2 en G. En la reexposición, ambos temas regresan en C.',
        },
        {
          instruction:
            'Pulsa "C major scale" y después "C minor scale" — cambiar de mayor a menor es una de las técnicas de variación más habituales (variación modal). Misma tónica, carácter completamente diferente.',
        },
      ],
    },

    // ── U17 M3: Textura ──────────────────────────────────────────────────
    l5u17m3: {
      title: 'Textura',
      subtitle: 'Monofónica, homofónica, polifónica y otros tipos de textura',
      objectives: [
        'Identificar los cinco tipos de textura de oído',
        'Comprender cómo la elección de textura afecta al carácter musical',
        'Reconocer cambios de textura dentro de una pieza',
      ],
      concepts: [
        {
          title: 'Monofonía y homofonía',
          explanation:
            'La monofonía es una única línea melódica sin acompañamiento — todos interpretan la misma melodía, posiblemente en octavas. El canto gregoriano y las melodías de solista sin acompañamiento son monofónicos. Pura, enfocada, expuesta. La homofonía es una melodía con acompañamiento de acordes — la melodía domina mientras las demás voces la apoyan. Esta es la textura más habitual en la música occidental: canciones pop, himnos, escritura para piano clásico, melodía orquestal con acompañamiento.',
          tryThisLabel: 'Escucha una línea sola y después la misma línea sobre acordes',
        },
        {
          title: 'Polifonía y contrapunto',
          explanation:
            'La polifonía significa dos o más melodías independientes sonando simultáneamente, cada una con su propio interés rítmico y melódico. Las fugas, invenciones y motetes renacentistas son polifónicos. La homorritmia es una textura específica en la que todas las voces se mueven al mismo ritmo pero con alturas diferentes — escritura al estilo coral. La heterofonía se produce cuando varios intérpretes tocan la misma melodía simultáneamente con variaciones individuales, habitual en tradiciones folclóricas.',
          tryThisLabel: 'Escucha dos líneas, cada una con su ritmo',
        },
        {
          title: 'Cambios de textura dentro de una pieza',
          explanation:
            'La mayoría de las piezas emplea múltiples texturas. Un movimiento sinfónico puede comenzar con un tema monofónico, desarrollarlo homofónicamente con acompañamiento orquestal, construir hasta un clímax polifónico y regresar a la homofonía. Los cambios de textura son una herramienta primordial para crear contraste y estructura. Un cambio de homofonía a polifonía aumenta la complejidad y la intensidad; un cambio de vuelta proporciona alivio y claridad.',
          tryThisLabel: 'Escucha tres texturas: una línea, dos líneas y después un acorde',
        },
      ],
      tasks: [
        {
          instruction:
            'Toca una escala — eso es textura monofónica. Ahora toca un acorde bajo una nota melódica — eso es textura homofónica. La distinción es si el acompañamiento tiene interés melódico independiente.',
        },
        {
          instruction:
            'Piensa en cinco canciones que conozcas. Clasifica cada una por su textura principal: monofónica (solo sin acompañamiento), homofónica (melodía + acordes) o polifónica (múltiples melodías independientes).',
        },
        {
          instruction:
            'Considera un himno: todas las voces se mueven al mismo ritmo con alturas diferentes. Eso es homorritmia, un tipo específico de homofonía. Compara con una fuga donde cada voz entra por separado con la misma melodía.',
        },
      ],
    },

    // ── U17 M4: Líneas de Notas Guía ──────────────────────────────────────
    l5u17m4: {
      title: 'Líneas de notas guía',
      subtitle: 'Trazar 3.ªs y 7.ªs a lo largo de progresiones',
      objectives: [
        'Definir las notas guía como las 3.ªs y 7.ªs de los acordes',
        'Trazar líneas de notas guía a lo largo de progresiones',
        'Usar la conducción de voces por notas guía como herramienta de composición',
      ],
      concepts: [
        {
          title: '¿Qué son las notas guía?',
          explanation:
            'La 3.ª y la 7.ª de cada acorde son las notas que más contribuyen a definir su cualidad. La fundamental indica el nombre del acorde; la 3.ª indica si es mayor o menor; la 7.ª, leída junto con la 3.ª, indica el tipo de acorde de séptima (por ejemplo, 3.ª mayor + 7.ª mayor = séptima mayor; 3.ª mayor + 7.ª menor = séptima de dominante; 3.ª menor + 7.ª menor = séptima menor). Por eso los músicos de jazz llaman a la 3.ª y la 7.ª la identidad del acorde — con una salvedad: Cm7 y Cm7b5 comparten la misma 3.ª y la misma 7.ª (Eb y Bb), así que en los acordes semidisminuidos la 5.ª también cuenta. Un bajista cubriendo la fundamental más un pianista tocando solo la 3.ª y la 7.ª proporciona un marco armónico claro. Casi todo lo demás es color.',
          tryThisLabel: 'Escucha Dm7 y después solo su 3.ª y su 7.ª: F y C',
        },
        {
          title: 'Trazar líneas de notas guía a través de ii–V–I',
          explanation:
            'Cuando se trazan las 3.ªs y 7.ªs a lo largo de una progresión ii–V–I en C mayor, forman líneas de conducción de voces suaves. Dm7: 3.ª = F, 7.ª = C. G7: 3.ª = B, 7.ª = F. Cmaj7: 3.ª = E, 7.ª = B. La 7.ª de cada acorde se convierte en la 3.ª del siguiente (C, 7.ª de Dm7, desciende a B, 3.ª de G7; F, 7.ª de G7, desciende a E, 3.ª de Cmaj7). Para improvisadores, apuntar a las notas guía garantiza acertar en las notas esenciales del acorde. Para arreglistas, las líneas de notas guía son el esqueleto de las partes de voces internas.',
          tryThisLabel: 'Escucha F–C, F–B y E–B sobre D, G y C: se mueve una nota cada vez',
        },
        {
          title: 'Notas guía como herramienta de composición e improvisación',
          explanation:
            'La conducción de voces por notas guía es el enfoque Berklee para la escritura suave de voces internas. Para componer un arreglo, se parte de las notas del bajo (fundamentales o inversiones) y las notas guía (3.ªs y 7.ªs), y después se rellenan con notas de color (5.ªs, extensiones, alteraciones) alrededor de ese esqueleto. Para la improvisación, tocar solo las notas guía de una progresión de acordes delinea la armonía con máxima eficiencia — un bajista cubriendo fundamentales más un pianista tocando 3.ªs y 7.ªs proporciona el marco armónico completo. La consciencia de las notas guía transforma elecciones de notas aleatorias en líneas direccionadas y armónicamente conectadas.',
          tryThisLabel: 'Escucha Dm7 → G7 → Cmaj7 y busca el C que baja a B por dentro',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa "Dm7" y encuentra la 3.ª (F) y la 7.ª (C). Ahora pulsa "G7" — la 3.ª es B y la 7.ª es F. Observa: la 7.ª de Dm7 (C) descendió a B (3.ª de G7), y la 3.ª de Dm7 (F) se mantuvo como 7.ª de G7.',
        },
        {
          instruction:
            'Pulsa "G7" y después "Cmaj7" — traza las notas guía: la 3.ª de G7 (B) se convierte en la 7.ª de Cmaj7 (B, nota común). La 7.ª de G7 (F) desciende a la 3.ª de Cmaj7 (E). Cada conexión es por grado o estática.',
        },
        {
          instruction:
            'Toca el ii–V–I completo: "Dm7", "G7", "Cmaj7". Las líneas de notas guía son F–F–E (descenso por grado) y C–B–B (descenso por grado y después mantenimiento). Esta es la conducción de voces más suave de la música tonal.',
        },
      ],
    },
  },
};

export default curriculumL5;
