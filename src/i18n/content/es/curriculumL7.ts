import type { CurriculumLevelOverlay } from '../types';

const curriculumL7: CurriculumLevelOverlay = {
  // ─── Unidades ─────────────────────────────────────────────────────────────
  units: {
    u21: {
      title: 'Armonía jazz',
      description:
        'Cifrado jazz, extensiones, voicings de shell, progresiones ii-V-I, sustitución tritonal, formas de blues, rhythm changes y turnarounds',
      milestone: {
        skillsSummary: [
          'Leer y construir cualquier cifrado jazz, incluidas extensiones, alteraciones y voicings de shell',
          'Construir progresiones ii-V-I en mayor y en menor, aplicar la sustitución tritonal y dominantes de la puerta de atrás',
          'Recorrer formas de blues (12 compases, jazz blues, blues menor) y rhythm changes con turnarounds',
        ],
        bridgeText:
          'Dominas todo el vocabulario armónico del jazz — cifrados, progresiones, formas de blues y turnarounds. Ahora profundiza con la teoría acorde-escala, la rearmonización y el pensamiento modal.',
        tryThisLabel: 'Construye Dm9 — empieza un ii-V-I',
        tryThisPrompt:
          '¿Puedes tocar un ii-V-I completo con extensiones? Prueba Dm9 — G13 — Cmaj9.',
      },
    },
    u22: {
      title: 'Jazz avanzado, modal y pop',
      description:
        'Teoría acorde-escala, estructuras superiores, rearmonización, cambios de Coltrane, progresiones modales, voicings cuartales y pedales',
      milestone: {
        skillsSummary: [
          'Asociar cualquier acorde con sus escalas compatibles usando la teoría acorde-escala',
          'Disponer acordes complejos usando tríadas de estructura superior y aplicar técnicas de rearmonización',
          'Construir progresiones modales que preserven el color característico de cada modo usando pedales y voicings cuartales',
        ],
        bridgeText:
          'Ya puedes pensar en términos jazzísticos, modales y tonales y comprender las técnicas avanzadas que los conectan. El paso final: dominar el catálogo completo de escalas, acordes y armonía pop que ofrece el motor.',
        tryThisLabel: 'Explora el modo E frigio',
        tryThisPrompt:
          'Construye un vamp frigio: alterna entre Em y F mayor. Escucha cómo la 2.ª rebajada define el modo.',
      },
    },
    u23: {
      title: 'Armonía pop y taxonomía completa',
      description:
        'Progresiones pop, números de Nashville, mezcla modal, mediantes cromáticas, las familias de escalas del motor (modos de menor melódica, modos de menor armónica, simétricas, del mundo) y su conjunto completo de tipos de acordes',
      milestone: {
        skillsSummary: [
          'Analizar bucles de acordes pop, aplicar mezcla modal y mediantes cromáticas en contextos contemporáneos',
          'Recorrer todas las familias de escalas del motor: modos de menor melódica, modos de menor armónica, simétricas, pentatónicas, bebop y del mundo',
          'Construir cualquier tipo de acorde del motor a partir de cualquier fundamental y asociar cualquier acorde con sus escalas compatibles',
        ],
        bridgeText:
          'Has explorado todo el alcance del motor — cada escala, cada acorde, cada relación armónica en contextos de jazz, modales y pop. Este es el conjunto completo de herramientas para el análisis, la composición y la improvisación en cualquier género.',
        tryThisLabel: 'Revisita la escala alterada',
        tryThisPrompt:
          'Toca C7alt junto a la escala alterada de C. Todas las notas del acorde están dentro de la escala — alineación acorde-escala total.',
      },
    },
  },

  // ─── Módulos ──────────────────────────────────────────────────────────────
  modules: {
    // ══════════════════════════════════════════════════════════════════════════
    // Unidad 21: Armonía Jazz
    // ══════════════════════════════════════════════════════════════════════════

    // ── U21 M1: Jazz Chord Symbols and Extensions ─────────────────────────
    l7u21m1: {
      title: 'Cifrado jazz y extensiones',
      subtitle:
        'El lenguaje de acordes basado en letras del jazz — cualidades, extensiones y alteraciones',
      objectives: [
        'Leer y escribir cifrado jazz con fluidez, incluyendo indicadores de cualidad (maj7, m7, 7, ø7, o7)',
        'Construir acordes con extensiones (novena, oncena, trecena) y comprender el principio de apilamiento',
        'Distinguir entre extensiones (implican la séptima) y notas añadidas (sin séptima)',
        'Comprender cómo las alteraciones (b9, #9, #11, b13) modifican cromáticamente las extensiones',
      ],
      concepts: [
        {
          title: 'El sistema de cifrado jazz',
          explanation:
            'El jazz utiliza un sistema basado en letras en lugar de números romanos. Una letra de fundamental (C, D, E...) va seguida de un indicador de cualidad: maj7 (o triángulo) para brillante y estable, m7 (o guion) para cálido y oscuro, 7 para tensión dominante, ø7 para semidisminuido inestable, y o7 para simetría disminuida. Este sistema es universal en lead sheets y fake books de jazz. Todo músico de jazz debe leer cifrado a primera vista — el cifrado ES el acorde.',
          tryThisLabel: 'Construye Cmaj7 — el acorde de séptima mayor brillante y estable',
        },
        {
          title: 'Extensiones: novena, oncena, trecena',
          explanation:
            'Las extensiones son notas del acorde más allá de la séptima, construidas continuando el apilamiento de terceras por encima de la octava. La novena es una octava más una segunda, la oncena es una octava más una cuarta, y la trecena es una octava más una sexta. Un cifrado con 13 implica que la séptima, la novena y la trecena están presentes — la oncena generalmente se omite en acordes mayores y dominantes porque la oncena natural choca con la tercera mayor. Extensiones vs. notas añadidas: Cmaj9 implica séptima; Cadd9 no. Cada extensión añade riqueza armónica y especificidad al voicing.',
          tryThisLabel: 'Escucha G7 → G9 → G13: una capa más cada vez',
        },
        {
          title: 'Alteraciones: b9, #9, #11, b13',
          explanation:
            'Las alteraciones modifican cromáticamente las extensiones en acordes dominantes. La b9 oscurece el sonido, común en V7 que resuelve a menor. La #9 es el «acorde de Hendrix» con su timbre blues — en realidad una tercera menor sobre la fundamental, notada como novena aumentada. La #11 sustituye la oncena natural por un color más brillante, evitando el choque tercera/oncena. La b13 crea un sonido dominante alterado y tenso, enarmónico con #5. Estas alteraciones dan a los músicos de jazz un control preciso sobre color y tensión en cualquier acorde dominante.',
          tryThisLabel: 'Escucha C7b9 → Fm: el D♭ baja a C',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa «Cmaj9», «Dm11» y «G13» uno tras otro. Para cada acorde, identifica la fundamental, la cualidad y qué extensiones están presentes. Observa cómo maj9 implica maj7, m11 implica m7+9+11 y 13 implica 7+9+13.',
        },
        {
          instruction:
            'Compara «Cmaj9» con «Cadd9». El primero implica séptima (C-E-G-B-D); el segundo no (C-E-G-D). Esta distinción — extensión vs. nota añadida — es fundamental para leer cifrado jazz correctamente.',
        },
        {
          instruction:
            'Construye una escalera de alteraciones dominantes: pulsa «C7», luego «C7b9», luego «C7#9», luego «C7#11». Cada alteración modifica cromáticamente una extensión manteniendo el shell dominante (C-E-Bb) intacto.',
        },
      ],
    },

    // ── U21 M2: Shell Voicings and Altered Chords ─────────────────────────
    l7u21m2: {
      title: 'Voicings de shell y acordes alterados',
      subtitle:
        'Shells de fundamental-tercera-séptima, el acorde alt y dominantes suspendidas',
      objectives: [
        'Construir voicings de shell (fundamental, tercera, séptima) para cada cualidad de acorde',
        'Comprender por qué el shell define el acorde — las extensiones son color, el shell es identidad',
        'Construir el acorde «alt» (7alt) y comprender su papel de tensión máxima',
        'Usar acordes sus4 y 7sus4 como voicings dominantes previos a la resolución',
      ],
      concepts: [
        {
          title: 'Voicings de shell: fundamental, tercera, séptima',
          explanation:
            'Los voicings de shell reducen el acorde a lo esencial: fundamental, tercera y séptima. Estas tres notas definen la cualidad — tercera mayor + séptima mayor = maj7, tercera menor + séptima menor = m7, tercera mayor + séptima menor = séptima de dominante. En los acordes maj7, m7 y de séptima de dominante la quinta es justa, así que no aporta información de cualidad y se omite. En los acordes m7b5 y dim7 la quinta disminuida es la nota que los define y se queda en el voicing: Cm7 y Cm7b5 comparten la misma fundamental, tercera y séptima (C, Eb, Bb). Las extensiones se superponen al shell. Los voicings de shell son el punto de partida para el acompañamiento de piano jazz y el chord-melody en guitarra: aprende los shells, luego vístelos con extensiones.',
          tryThisLabel: 'Escucha el shell de Dm7, D, F y C, y después el Dm7 completo, con la 5.ª (A)',
        },
        {
          title: 'El acorde alt: tensión cromática máxima',
          explanation:
            'C7alt es un acorde de séptima de dominante (C, E, Bb) con la quinta alterada, la novena alterada, o ambas. Hay cuatro alteraciones disponibles: b9, #9, #11 (enarmónico de b5) y b13 (enarmónico de #5). Un voicing necesita una o más de ellas sobre el shell: C, E y Bb con D# (#9) y Ab (b13) ya es un C7alt. El C7alt de la aplicación toca las cuatro a la vez, la tensión cromática máxima posible antes de la resolución — cada nota fuera del shell está cromáticamente desplazada. El acorde alt se empareja con la escala alterada, que contiene las cuatro: es el modo 7 de la menor melódica un semitono por encima de la fundamental (C alterada = Db menor melódica). Este es el sonido dominante de referencia para resolver a acordes menores en el jazz.',
          tryThisLabel: 'Escucha C7alt → Fm: toda esa tensión se suelta',
        },
        {
          title: 'Dominantes suspendidas: 7sus4',
          explanation:
            'El acorde 7sus4 sustituye la tercera por una cuarta en un acorde de séptima de dominante, creando un sonido abierto y no resuelto. C7sus4 contiene C-F-G-Bb — sin E, por lo tanto sin identidad mayor/menor. En el jazz, el 7sus4 funciona como voicing previo a la resolución: la cuarta suspendida resuelve a la tercera, y luego el acorde entero resuelve al I. El 7sus4 también sirve como acorde abierto, de sonoridad modal: un acorde 9sus construido una cuarta justa por encima (una quinta por debajo) de la fundamental del acorde ii — es decir, sobre el V — funde ii y V en un solo sonido: G9sus4 (G-C-D-F-A) es Dm7 sobre un bajo de G (Dm7/G), a menudo escrito F/G, y puede sustituir a Dm7-G7. El sus2 funciona de forma similar, sustituyendo la tercera por una segunda para una cualidad brillante y abierta.',
          tryThisLabel: 'Escucha G7sus4 → G7 → C: la 4.ª baja a la 3.ª y después a casa',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye shells en varias cualidades: pulsa «Cmaj7», «Cm7», «C7», «Cm7b5». En cada uno, identifica la fundamental, tercera y séptima. La tercera y la séptima distinguen Cmaj7, Cm7 y C7, pero Cm7 y Cm7b5 comparten la misma tercera y séptima (Eb y Bb) — solo la quinta disminuida (Gb) los separa, así que mantenla en el shell del m7b5.',
        },
        {
          instruction:
            'Pulsa «C7alt» — la aplicación toca un acorde de séptima de dominante con las cuatro alteraciones disponibles (b9, #9, #11/b5, b13/#5); un voicing de C7alt solo necesita una o más de ellas. Cuenta las notas cromáticas en comparación con un C7 simple. Con las cuatro, este acorde es tensión máxima antes de la resolución.',
        },
        {
          instruction:
            'Compara «G7» con «G7sus4» — el sus4 sustituye el B (tercera mayor) por C (cuarta justa). La función dominante se mantiene (la b7 sigue tirando hacia abajo), pero el sonido es abierto y no resuelto.',
        },
      ],
    },

    // ── U21 M3: The ii-V-I Progression ────────────────────────────────────
    l7u21m3: {
      title: 'La progresión ii-V-I',
      subtitle:
        'La unidad fundamental de la armonía jazz — en tonalidades mayores y menores',
      objectives: [
        'Dominar la progresión ii-V-I en tonalidades mayores (Dm7-G7-Cmaj7)',
        'Dominar la progresión ii-V-i en tonalidades menores (Dm7b5-G7b9-Cm7)',
        'Comprender pares ii-V relacionados — todo V7 puede estar precedido por su ii',
        'Analizar estándares de jazz como cadenas de unidades ii-V-I, algunas completas, otras parciales',
      ],
      concepts: [
        {
          title: 'ii-V-I mayor',
          explanation:
            'La ii-V-I es la unidad fundamental de la armonía jazz. En C mayor: Dm7-G7-Cmaj7. El ii (Dm7) funciona como predominante, preparando el V7 (G7) cuyo tritono (B-F) crea tensión máxima, resolviendo a Cmaj7. La conducción de voces es notablemente suave: la tercera del ii (F) se convierte en la séptima del V, la séptima del ii (C) desciende a la tercera del V (B), y el tritono del V resuelve hacia dentro, hacia la fundamental y la tercera del I. Esta unidad de tres acordes impulsa virtualmente todos los estándares de jazz.',
          tryThisLabel: 'Escucha Dm7 → G7 → Cmaj7: ii-V-I en C mayor',
        },
        {
          title: 'ii-V-i menor',
          explanation:
            'La ii-V-i menor utiliza el ii semidisminuido y un V dominante alterado. En C menor: Dm7b5-G7b9-Cm7. El Dm7b5 (semidisminuido) tiene un color predominante más oscuro que el m7 del modo mayor. El G7b9 añade la b9 (Ab) — la alteración oscura y tensa que tira hacia una resolución menor. La b9 es la b6 de la tonalidad menor de destino, razón por la cual suena «correcta» al resolver a menor. Muchos músicos de jazz utilizan G7alt en lugar de G7b9 para una tensión cromática aún mayor.',
          tryThisLabel: 'Escucha Dm7b5 → G7b9 → Cm7: ii-V-i en C menor',
        },
        {
          title: 'Pares ii-V relacionados',
          explanation:
            'Todo acorde de séptima de dominante puede estar precedido por su ii relacionado — el m7 construido una cuarta justa por debajo de la fundamental del dominante (o una quinta por encima). Esto «prepara» el dominante y crea una conducción de voces más suave. Si una pieza tiene E7 que resuelve a algún lugar, puedes insertar Bm7 antes: Bm7-E7 es un par ii-V. Los músicos de jazz encadenan estos pares en centros tonales diferentes: Bm7-E7-Am7-D7-Gmaj7 es una cadena de pares ii-V en cascada por el ciclo de quintas, donde cada par apunta a la tonalidad siguiente.',
          tryThisLabel: 'Escucha Bm7 → E7 → Am7 → D7 → Gmaj7: cada par lleva al siguiente',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye una ii-V-I mayor en C: pulsa «Dm7», luego «G7», luego «Cmaj7». Escucha la tensión acumularse del ii al V y resolver en el I. El tritono en G7 (B y F) resuelve hacia dentro, hacia C y E.',
        },
        {
          instruction:
            'Ahora construye una ii-V-i menor en C menor: pulsa «Dm7b5», luego «G7b9», luego «Cm7». Compara la atmósfera — el ii semidisminuido y la alteración b9 oscurecen todo en comparación con la versión mayor.',
        },
        {
          instruction:
            'Encadena pares ii-V: pulsa «Em7», «A7», «Dm7», «G7», «Cmaj7». Esta es una ii-V-I en cascada donde cada par apunta al siguiente — Em7-A7 apunta a Dm7, luego Dm7-G7 apunta a Cmaj7. El ciclo de quintas en acción.',
        },
      ],
    },

    // ── U21 M4: Tritone Substitution ──────────────────────────────────────
    l7u21m4: {
      title: 'Sustitución tritonal',
      subtitle:
        'Sustituir dominantes a un tritono de distancia para movimiento cromático del bajo',
      objectives: [
        'Aplicar sustitución tritonal a cualquier acorde de séptima de dominante',
        'Comprender por qué las sustituciones tritonales funcionan — tritono compartido entre los dos dominantes',
        'Añadir el ii relacionado del dominante sustituto para una línea cromática aún más rica',
        'Reconocer el dominante de la «puerta de atrás» (bVII7-I) como una técnica de rearmonización relacionada',
      ],
      concepts: [
        {
          title: 'La sustitución tritonal',
          explanation:
            'Se sustituye cualquier acorde de séptima de dominante por el acorde de séptima de dominante a un tritono de distancia. G7 que resuelve a C se convierte en Db7 que resuelve a C. Funciona porque G7 y Db7 comparten el mismo intervalo de tritono (B-F enarmónico de Cb-F) — la tercera de G7 (B) se convierte en la séptima de Db7, y viceversa. Este intercambio de notas guía mantiene intacto el par de notas que impulsa la resolución. La fundamental y la quinta cambian, pero el motor del tritono permanece intacto. El movimiento cromático del bajo resultante (Db descendiendo a C) es más suave que el movimiento por ciclo de quintas (G a C), creando un descenso sofisticado por semitono.',
          tryThisLabel: 'Escucha Dm7 → Db7 → Cmaj7: el bajo se desliza por semitonos',
        },
        {
          title: 'Sustitución tritonal con ii relacionado',
          explanation:
            'Añadir el ii relacionado del dominante sustituto crea una línea cromática aún más rica. El ii de Db7 es Abm7, por lo que la ii-V-I completa con sustitución tritonal es: Abm7-Db7-Cmaj7. El bajo se mueve Ab-Db-C: de Abm7 a Db7 mantiene el movimiento de fundamental del ii-V (sube una cuarta), y solo el último paso, de Db a C, es un semitono cromático. Compara con la original: Dm7-G7-Cmaj7 (bajo: D-G-C). Para un bajo enteramente cromático, mantén el ii original y sustituye solo el V: Dm7-Db7-Cmaj7 (bajo: D-Db-C). Los arreglistas de jazz mezclan frecuentemente ambos enfoques en la misma pieza.',
          tryThisLabel: 'Escucha Abm7 → Db7 → Cmaj7: un ii–V de otra tonalidad aterriza en C',
        },
        {
          title: 'El dominante de la puerta de atrás',
          explanation:
            'El dominante de la puerta de atrás (bVII7-I) aborda la tónica desde un tono por debajo en lugar de una quinta por encima. En C: Bb7-Cmaj7. La tercera de Bb7 (D) resuelve hacia arriba a la tercera de Cmaj7 (E), y la séptima de Bb7 (Ab) resuelve hacia abajo a la quinta de Cmaj7 (G). Esto crea una resolución sorprendente y cálida que evita la cadencia V7-I esperada. Habitual en estándares de jazz y bossa nova, el dominante de la puerta de atrás se entiende mejor como un préstamo del menor homónimo — es el dominante de bIII (Eb) que llega, en cambio, al I. Sus notas guía (D y Ab) también existen en el dominante alterado de la tonalidad (G7b9), y por eso Bb7 tira tan convincentemente hacia C: D sube un tono a E, y Ab baja un semitono a G, como sensible superior.',
          tryThisLabel: 'Escucha Fm7 → Bb7 → Cmaj7: entrar por la puerta trasera',
        },
      ],
      tasks: [
        {
          instruction:
            'Aplica sustitución tritonal: toca «Dm7», luego «Db7», luego «Cmaj7». El Db7 sustituye a G7 — mismo tritono (F y B/Cb), pero con descenso cromático del bajo (D-Db-C) en lugar del ciclo de quintas (D-G-C).',
        },
        {
          instruction:
            'Construye la ii-V completa con sustitución tritonal: toca «Abm7», luego «Db7», luego «Cmaj7». El bajo se mueve Ab-Db-C — movimiento de fundamental de ii-V, y luego un semitono cromático hasta C. Compara con la original Dm7-G7-Cmaj7, y con Dm7-Db7-Cmaj7, cuyo bajo (D-Db-C) es enteramente cromático.',
        },
        {
          instruction:
            'Prueba el dominante de la puerta de atrás: toca «Bb7» y luego «Cmaj7». El Bb7 resuelve HACIA ARRIBA un tono hasta C en lugar de HACIA ABAJO una quinta. Suena cálido e inesperado — un final sorpresa favorito en baladas de jazz.',
        },
      ],
    },

    // ── U21 M5: Blues Forms ────────────────────────────────────────────────
    l7u21m5: {
      title: 'Formas de blues',
      subtitle: 'El blues de 12 compases, jazz blues y blues menor',
      objectives: [
        'Tocar la forma básica del blues de 12 compases usando acordes de séptima de dominante',
        'Comprender el enriquecimiento del jazz blues: inserciones ii-V, sustituciones tritonales, acordes disminuidos de paso',
        'Construir una forma de blues menor con acordes m7 y bVI7',
        'Reconocer por qué todos los acordes del blues básico son dominantes — la tensión omnipresente ES el sonido del blues',
      ],
      concepts: [
        {
          title: 'El blues de 12 compases',
          explanation:
            'El blues de 12 compases es la forma más tocada en el jazz y la música popular. Se construye sobre tres acordes de séptima de dominante: I7 durante cuatro compases, IV7 durante dos, I7 durante dos, luego V7-IV7-I7-V7 en los últimos cuatro. En C: C7-C7-C7-C7 / F7-F7-C7-C7 / G7-F7-C7-G7. En la teoría clásica, solo el V debería ser dominante, pero en el blues TODOS los acordes son dominantes. Esa tensión dominante omnipresente — tritonos por todas partes, nada totalmente resuelto — ES el sonido del blues. Sobre estos acordes se improvisa con la escala pentatónica menor (1 ♭3 4 5 ♭7: C Eb F G Bb en C) y con la escala blues, que añade la blue note ♭5 entre la 4.ª y la 5.ª (C Eb F Gb G Bb). Todo músico de jazz debe dominar esta forma en las 12 tonalidades.',
          tryThisLabel: 'Escucha los doce compases en C, un acorde por compás',
        },
        {
          title: 'Jazz blues',
          explanation:
            'El jazz blues enriquece la forma básica de 12 compases con inserciones ii-V, sustituciones tritonales y acordes disminuidos de paso. Un jazz blues habitual en C: C7 / F7 / C7 / C7 / F7 / F#dim7 / C7 / A7 / Dm7 / G7 / C7-A7 / Dm7-G7. El #IVdim7 (F#dim7) funciona como acorde de paso cromático entre IV7 e I7. El A7 (V7/ii) tira hacia Dm7, aportando la lógica ii-V de los compases 8–9 y del turnaround. Los últimos cuatro compases se convierten en un turnaround con un ii-V (Dm7-G7) que recicla al inicio. El bird blues (Charlie Parker) añade aún más sustituciones y cadenas ii-V.',
          tryThisLabel: 'Escucha F7 → F#dim7 → C7/G: el bajo sube F–F#–G',
        },
        {
          title: 'Blues menor',
          explanation:
            'El blues menor sustituye los acordes dominantes del I y IV por acordes m7, creando una atmósfera más oscura y melancólica. Un blues menor estándar en C: Cm7-Cm7-Cm7-Cm7 / Fm7-Fm7-Cm7-Cm7 / Ab7-G7-Cm7-G7. El bVI7 (Ab7) sustituye al V7 en el compás 9, creando un acercamiento cromático al V7 (G7) en el compás 10. El blues menor es la base del hard bop y del soul jazz. La atmósfera general es más pesada e introspectiva que la del blues mayor.',
          tryThisLabel: 'Escucha los doce compases de un blues menor en C, un acorde por compás',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye los cambios básicos del blues: toca «C7», «F7», «G7». Todos son acordes de séptima de dominante — en la teoría clásica solo el V debería ser dominante, pero en el blues todos lo son. Esa tensión omnipresente ES el sonido del blues.',
        },
        {
          instruction:
            'Añade el acorde de paso del jazz blues: pulsa «F7», «F#dim7» y «C7/G» (C7 con su quinta, G, en el bajo) para ver cada acorde; después, en Jazz blues (arriba), pulsa Escuchar para oír los tres seguidos: el acorde disminuido enlaza el IV7 con el I7 mediante una subida cromática del bajo (F-F#-G). Este es el movimiento emblemático del jazz blues.',
        },
        {
          instruction:
            'Construye la cadencia del blues menor: toca «Ab7», luego «G7», luego «Cm7». El bVI7 (Ab7) desciende cromáticamente al V7 (G7), que resuelve a la tónica menor (Cm7). Esta cadencia bVI7-V7-i define el sonido del blues menor.',
        },
      ],
    },

    // ── U21 M6: Rhythm Changes and Turnarounds ───────────────────────────
    l7u21m6: {
      title: 'Rhythm changes y turnarounds',
      subtitle:
        'La forma AABA, patrones de turnaround y el ciclo de dominantes',
      objectives: [
        'Comprender los rhythm changes como una forma AABA de 32 compases',
        'Construir patrones de turnaround: I-vi-ii-V, cromático, acercamiento disminuido',
        'Analizar el puente de los rhythm changes como un ciclo de dominantes (III7-VI7-II7-V7)',
        'Aplicar turnarounds al final de cualquier sección para crear ciclos armónicos suaves',
      ],
      concepts: [
        {
          title: 'Rhythm Changes',
          explanation:
            'Los rhythm changes, derivados de Gershwin, son una de las dos formas más habituales en el jazz (la otra es el blues). Se trata de una estructura AABA de 32 compases. Las secciones A usan una progresión basada en turnaround: I-vi-ii-V en Bb mayor se convierte en Bbmaj7-Gm7-Cm7-F7. El puente (sección B) recorre dominantes en ciclo de cuartas: D7-G7-C7-F7 (III7-VI7-II7-V7). Este puente es uno de los grandes retos de la improvisación — cuatro centros tonales diferentes en ocho compases. Cientos de composiciones de jazz usan rhythm changes como base armónica.',
          tryThisLabel: 'Escucha los acordes que abren los rhythm changes: Bbmaj7 → Gm7 → Cm7 → F7',
        },
        {
          title: 'Patrones de turnaround',
          explanation:
            'Un turnaround es una progresión corta (generalmente dos compases) al final de una sección que recicla al inicio. El turnaround básico es I-vi-ii-V: en C, Cmaj7-Am7-Dm7-G7. Las variantes incluyen el turnaround cromático (I-bIII7-bVI7-bII7: Cmaj7-Eb7-Ab7-Db7) donde cada acorde es una sustitución tritonal, y el acercamiento disminuido (I-#I°7-ii-V: Cmaj7-C#dim7-Dm7-G7) donde el acorde disminuido proporciona un enlace cromático en el bajo. Cada turnaround crea una sensación satisfactoria de circularidad armónica.',
          tryThisLabel: 'Escucha Cmaj7 → Am7 → Dm7 → G7 y de vuelta al principio',
        },
        {
          title: 'El ciclo de dominantes',
          explanation:
            'El puente de los rhythm changes usa un ciclo de acordes de séptima de dominante que se mueven en cuartas: D7-G7-C7-F7 en Bb. Cada dominante resuelve al siguiente como si fuera un V-I, pero el «I» es a su vez un acorde dominante, por lo que la resolución se aplaza perpetuamente. Esto crea impulso hacia adelante sin aterrizar nunca en una tónica estable. El ciclo de dominantes aparece por todo el jazz — en puentes, introducciones y pasajes de transición. Cada acorde dominante sugiere brevemente su propio centro tonal, convirtiéndolo en un terreno rico para la improvisación.',
          tryThisLabel: 'Escucha el puente: D7 → G7 → C7 → F7, que aterriza en Bb',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye un turnaround en C: toca «Cmaj7», «Am7», «Dm7», «G7». Este bucle I-vi-ii-V es la sección A de los rhythm changes (transpuesta de Bb). Observa cómo el G7 al final te arrastra de vuelta a Cmaj7.',
        },
        {
          instruction:
            'Construye el ciclo del puente de los rhythm changes: toca «D7», «G7», «C7», «F7». Cada dominante resuelve al siguiente por una cuarta — movimiento perpetuo. Sigue las notas guía por el camino: la tercera y la séptima de cada acorde bajan un semitono al siguiente (el F# y el C de D7 se convierten en el F y el B de G7).',
        },
        {
          instruction:
            'Aplica el turnaround cromático: toca «Cmaj7», «Eb7», «Ab7», «Db7». Cada acorde tras el I es una sustitución tritonal — Eb7 sustituye a A7, Ab7 sustituye a D7, Db7 sustituye a G7. Las fundamentales C-Eb-Ab-Db suben una tercera menor y luego dos cuartas justas — y el Db7 final resuelve medio tono abajo hacia C, la recompensa cromática de las sustituciones.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // Unidad 22: Jazz Avanzado, Modal y Pop
    // ══════════════════════════════════════════════════════════════════════════

    // ── U22 M1: Chord-Scale Theory ────────────────────────────────────────
    l7u22m1: {
      title: 'Teoría acorde-escala',
      subtitle:
        'Emparejar escalas con cifrado — un enfoque fundamental de la improvisación jazz',
      objectives: [
        'Asignar a cada cualidad estándar de acorde sus escalas primarias y alternativas',
        'Comprender por qué ciertas escalas «funcionan» sobre ciertos acordes — notas comunes del acorde como base',
        'Aplicar la teoría acorde-escala para analizar e improvisar sobre progresiones ii-V-I',
        'Usar la escala alterada para acordes 7alt y la lidia dominante para acordes 7#11',
      ],
      concepts: [
        {
          title: 'Los siete modos de la escala mayor',
          explanation:
            'Cada uno de estos siete modos tiene las notas de una escala mayor, con otra de ellas como tónica. Conserva las notas de una escala mayor, la escala madre, y empieza en cada uno de sus siete grados: C jónico, D dórico, E frigio, F lidio, G mixolidio, A eólico, B locrio — siete modos, todos con C mayor como escala madre. Las notas son las mismas, pero cada modo tiene su propia tónica, así que el patrón de tonos y semitonos cambia. Compara cada uno con la escala a la que más se parece: el jónico es la propia escala mayor; el lidio es la escala mayor con ♯4; el mixolidio es la escala mayor con ♭7; el eólico es la menor natural; el dórico es la menor natural con ♮6; el frigio es la menor natural con ♭2; el locrio es la menor natural con ♭2 y ♭5. Esa nota alterada es la nota característica que da su color a cada modo. Para encontrar la escala madre de un modo, cuenta hacia atrás hasta el grado 1: D dórico empieza en el 2.º grado de su escala madre, que por tanto es C mayor.',
          tryThisLabel: 'Mira D dórico — las notas de C mayor, empezando en D',
        },
        {
          title: 'El mapa acorde-escala',
          explanation:
            'Cada acorde implica una o más escalas compatibles que proporcionan la paleta de notas para melodía e improvisación. Maj7 se empareja con jónico o lidio, m7 con dórico (más habitual), eólico o frigio. Séptima de dominante se empareja con mixolidio, lidia dominante, alterada, tonos enteros o disminuida semitono/tono según el contexto armónico. Semidisminuido (m7b5) con locrio o locrio natural 2. Disminuido completo usa la escala disminuida tono/semitono. El m(maj7) con menor melódica o menor armónica. Este sistema es el núcleo de la pedagogía de improvisación jazz.',
          tryThisLabel: 'Observa la escala alterada — la escala para C7alt',
        },
        {
          title: 'Opciones acorde-escala para dominantes',
          explanation:
            'El acorde de séptima de dominante tiene el conjunto más rico de opciones de escala, determinado por el contexto armónico. Dominante no alterado (que resuelve normalmente) usa mixolidio. Dominante con #11 usa lidia dominante (modo 4 de la menor melódica). Dominante que resuelve a menor usa alterada o frigio dominante. Dominante con b9 en contexto disminuido usa disminuida semitono/tono. Dominante con sonoridad de tonos enteros usa la escala de tonos enteros. La elección no es arbitraria — depende de hacia dónde resuelve el acorde y qué extensiones especifica el cifrado.',
          tryThisLabel: 'Escucha lidia dominante — el sonido dominante con #11',
        },
        {
          title: 'Alineación acorde-escala en ii-V-I',
          explanation:
            'En una ii-V-I mayor en C, la alineación acorde-escala es: Dm7 = D dórico, G7 = G mixolidio, Cmaj7 = C jónico. Las tres escalas comparten las mismas notas — son modos de C mayor. (El C lidio es un color muy usado sobre Cmaj7, pero su F# se sale de ese conjunto común.) Esto significa que el improvisador puede pensar en una sola tonalidad a lo largo de toda la progresión. En modo menor, la alineación cambia: Dm7b5 = D locrio nat.2, G7alt = G alterada (Ab menor melódica), Cm(maj7) = C menor melódica. Ahora tres conjuntos de notas diferentes están en juego, exigiendo un pensamiento más rápido.',
          tryThisLabel: 'Observa D dórico — la escala de acorde para Dm7 en C mayor',
        },
      ],
      tasks: [
        {
          instruction:
            'Empareja acorde con escala: pulsa «Dm7» (dórico), luego «D dorian» para ver la escala. Ahora prueba «G7» (mixolidio) y «G mixolydian». Las notas del acorde están dentro de la escala — esto es la alineación acorde-escala.',
        },
        {
          instruction:
            'Explora la dominante alterada: pulsa «C altered scale», luego «C7alt». Cada nota del acorde está contenida en la escala. Para encontrar rápidamente cualquier escala alterada: toca menor melódica un semitono por encima de la fundamental (C alterada = Db menor melódica).',
        },
        {
          instruction:
            'Compara dos escalas dominantes: pulsa «G mixolydian» (dominante no alterada) y luego «G altered scale» (alteración máxima). Mixolidio es brillante y estable; alterada es oscura y cromática. El contexto determina cuál usar.',
        },
      ],
    },

    // ── U22 M2: Upper Structures and Reharmonization ──────────────────────
    l7u22m2: {
      title: 'Estructuras superiores y rearmonización',
      subtitle:
        'Voicings de acordes complejos con tríadas simples, y enriquecimiento de progresiones',
      objectives: [
        'Construir tríadas de estructura superior sobre notas de bajo dominantes para voicings de extensiones',
        'Comprender cómo la tríada superior crea extensiones específicas sin deletrear cada nota',
        'Aplicar rearmonización básica: sustituir acordes dentro de la misma función',
        'Usar sustituciones tritonales, dominantes secundarios y acordes de paso para enriquecer progresiones simples',
      ],
      concepts: [
        {
          title: 'Tríadas de estructura superior',
          explanation:
            'El voicing de estructura superior coloca una tríada simple en el registro agudo sobre una nota de bajo y guide tones en el registro grave. La tríada crea extensiones específicas sin deletrear cada nota individualmente. Una tríada de D mayor sobre un bajo de C7 resulta en C13#11 — las notas D, F# y A se convierten en la novena, la #11 y la trecena. Una tríada de Eb mayor sobre C7 produce C7(#9). Una tríada de Ab mayor sobre C7 produce C7(#9,b13). Una tríada de Gb (F#) mayor sobre C7 produce C7(b9,#11) — el sonido de la sustitución tritonal, ya que Gb7 es el sustituto tritonal de C7. La tríada superior se elige por las extensiones que genera, no por su propia identidad. Esta técnica permite a pianistas y arreglistas de jazz voicings complejos con formas simples. (Véase Mark Levine, The Jazz Piano Book, 1989, cap. 14, «Upper Structures».)',
          tryThisLabel: 'Escucha C, E y B♭ y después un acorde de D mayor encima',
        },
        {
          title: 'Principios de rearmonización',
          explanation:
            'La rearmonización sustituye los acordes originales de una melodía por acordes diferentes que continúan soportando las notas melódicas. Las notas de la melodía se convierten en extensiones diferentes de los nuevos acordes. Técnicas básicas: sustituir acordes dentro de la misma función (iii por I, vi por IV), añadir dominantes secundarios antes de acordes objetivo, insertar sustituciones tritonales, usar acordes disminuidos de paso entre acordes diatónicos y aplicar movimiento cromático en el bajo. Toda rearmonización debe preservar la melodía — la nota melódica debe ser una nota del acorde o una extensión aceptable del nuevo acorde.',
          tryThisLabel: 'Escucha C → F → G → C y después Em7 y Am7 en el lugar de C y F',
        },
        {
          title: 'Líneas cromáticas de bajo y acordes de paso',
          explanation:
            'Una de las herramientas de rearmonización más poderosas es crear una línea cromática de bajo insertando acordes de paso. Entre C y Dm, se inserta C#dim7 — el bajo camina C-C#-D. Entre F y C/G, se inserta F#dim7 — el bajo camina F-F#-G. Los acordes de séptima disminuida son los acordes de paso más versátiles porque cada acorde disminuido es enarmónicamente equivalente a otros tres (debido a la construcción simétrica), enlazándose con múltiples destinos. Combinado con sustituciones tritonales y dominantes secundarios, el movimiento cromático del bajo transforma progresiones diatónicas simples en armonía jazz rica.',
          tryThisLabel: 'Escucha C → C#dim7 → Dm7 → G7: el bajo sube C–C♯–D',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora estructuras superiores: pulsa «C13#11» — este es el sonido de una tríada de D mayor (D-F#-A = 9-#11-13) sobre un shell de C7 (C-E-Bb). El cifrado complejo se realiza con una tríada simple por encima.',
        },
        {
          instruction:
            'Prueba una sustitución de función: toca «Cmaj7» y luego «Em7». Ambos son acordes con función de tónica en C mayor — Em7 comparte tres notas con Cmaj7 (E-G-B) pero aporta un color diferente. Esta es la rearmonización más sencilla.',
        },
        {
          instruction:
            'Construye una línea de acordes de paso cromática: toca «Cmaj7», luego «C#dim7», luego «Dm7». El acorde disminuido crea una subida cromática del bajo (C-C#-D). De Cmaj7 a C#dim7 cada voz se mueve por semitono o se mantiene igual; hacia Dm7, C# y E suben un semitono (a D y F) mientras G y Bb suben un tono (a A y C).',
        },
      ],
    },

    // ── U22 M3: Coltrane Changes and Advanced Jazz Harmony ────────────────
    l7u22m3: {
      title: 'Cambios de Coltrane y armonía jazz avanzada',
      subtitle:
        'La matriz de Giant Steps, estructura constante y arquitectura de tres centros tonales',
      objectives: [
        'Analizar la matriz de Coltrane (Giant Steps) — tres centros tonales mayores a una tercera mayor de distancia',
        'Comprender por qué cada centro tonal es abordado por su acorde dominante V7',
        'Reconocer la estructura constante como técnica relacionada — movimiento paralelo de acordes independientemente de la tonalidad',
        'Apreciar el reto improvisatorio de navegar tres centros tonales a tempo rápido',
      ],
      concepts: [
        {
          title: 'La matriz de Giant Steps',
          explanation:
            'John Coltrane concibió progresiones que recorren tres centros tonales mayores separados por terceras mayores, dividiendo la octava en tres partes iguales. La progresión de Giant Steps: Bmaj7-D7-Gmaj7-Bb7-Ebmaj7-F#7-Bmaj7, tocando en las tonalidades de B, G y Eb (versión abreviada — el tema completo intercala acordes ii7 como Am7-D7). Cada centro tonal es abordado por su acorde V7. El resultado es un ritmo armónico extremadamente rápido que exige pensar en tres tonalidades simultáneamente — uno de los grandes retos de la improvisación jazz y la cima del dominio acorde-escala.',
          tryThisLabel: 'Escucha Bmaj7 → D7 → Gmaj7 → Bb7 → Ebmaj7: tres casas, a una 3.ª mayor de distancia',
        },
        {
          title: 'Estructura constante',
          explanation:
            'La estructura constante mueve la misma cualidad de acorde cromáticamente o mediante algún patrón de intervalos independientemente de la tonalidad. Cmaj7-Dbmaj7-Dmaj7-Ebmaj7 (séptimas mayores ascendentes) crea conducción de voces paralela (paralelismo) con un color jazz moderno. Esta técnica abandona la armonía funcional por completo — no hay tonalidad, solo movimiento. Wayne Shorter y Herbie Hancock usaron estructura constante de manera extensiva. Está relacionada con los cambios de Coltrane en el sentido de que ambas tratan el movimiento de acordes como patrones geométricos en lugar de progresiones funcionales.',
          tryThisLabel: 'Escucha una sola forma de acorde subir por semitonos: Cmaj7 → Dbmaj7 → Dmaj7 → Ebmaj7',
        },
        {
          title: 'Improvisación en tres centros tonales',
          explanation:
            'Improvisar sobre cambios de Coltrane requiere pensar en tres tonalidades simultáneamente a tempo rápido. El enfoque estándar: tocar la escala mayor (o pentatónica) de cada centro tonal durante la duración de ese acorde, cambiando instantáneamente cuando la armonía se mueve. Enfoques más avanzados utilizan envolvimientos, patrones digitales (1235, 1357) y pentatónicas superpuestas. La dificultad reside en la velocidad del ritmo armónico — cada centro tonal puede durar solo dos tiempos. Este es el Everest de la improvisación jazz, que exige dominio total de las 12 tonalidades.',
          tryThisLabel: 'Escucha solo los tres acordes de casa, y otra vuelta: Bmaj7 → Gmaj7 → Ebmaj7 → Bmaj7',
        },
      ],
      tasks: [
        {
          instruction:
            'Sigue el ciclo de Coltrane: toca «Bmaj7», «D7», «Gmaj7», «Bb7», «Ebmaj7», «F#7». Los tres centros tonales (B, G, Eb) distan una tercera mayor — dividen la octava en tres partes iguales.',
        },
        {
          instruction:
            'Verifica la geometría de los tres centros: toca «B major chord», «G major chord», «Eb major chord». Estas tres fundamentales (B, G, Eb) forman una tríada aumentada — la división más simétrica de la octava en tres partes.',
        },
        {
          instruction:
            'Explora estructura constante: toca «Cmaj7», «Dbmaj7», «Dmaj7», «Ebmaj7». La misma cualidad de acorde se mueve cromáticamente — movimiento paralelo que abandona la armonía funcional por completo. Escucha el cambio de color a medida que la fundamental sube.',
        },
      ],
    },

    // ── U22 M4: Modal Harmony Fundamentals ────────────────────────────────
    l7u22m4: {
      title: 'Fundamentos de armonía modal',
      subtitle:
        'Componer fuera de la gravedad tonal — modos como sistemas armónicos',
      objectives: [
        'Distinguir armonía modal de armonía tonal y comprender por qué se evita generalmente el V-I',
        'Identificar la nota característica de cada modo y usarla para seleccionar acordes',
        'Construir progresiones de acordes modales que preserven el color modal',
        'Usar pedales, notas tenidas y patrones de ostinato para anclar la tónica modal',
      ],
      concepts: [
        {
          title: 'Pensamiento modal vs. tonal',
          explanation:
            'En la música tonal, la relación V-I define la tonalidad y crea la atracción gravitacional que organiza toda la armonía. En la música modal, el V-I se evita generalmente porque tiende a colapsar el color modal de vuelta a la tonalidad mayor o menor. La armonía modal establece la tónica mediante repetición, pedales, notas tenidas y relaciones de acordes no dominantes. Miles Davis, McCoy Tyner y Herbie Hancock construyeron composiciones enteras sobre este principio — «So What» pasa 16 compases en D dórico, 8 en Eb dórico y otros 8 en D dórico: dos centros modales para un tema entero. El modo en sí ES la armonía.',
          tryThisLabel: 'Observa D dórico — el pilar modal del jazz',
        },
        {
          title: 'Notas características',
          explanation:
            'Cada modo tiene una nota que lo distingue del mayor simple o del menor natural — la nota característica. El dórico tiene una sexta elevada en comparación con el menor natural (la nota que lo hace más brillante). El frigio tiene una segunda rebajada (oscuro, sabor español). El lidio tiene una cuarta elevada (brillante, flotante, onírico). El mixolidio tiene una séptima rebajada (blues, rock). Oídas frente al mayor o al menor simple suenan como alteraciones, pero en la escritura modal son las notas esenciales que deben enfatizarse tanto en la melodía como en las elecciones de acordes para establecer el modo.',
          tryThisLabel: 'Escucha F lidio — la cuarta elevada lo define',
        },
        {
          title: 'Progresiones de acordes modales',
          explanation:
            'Cada modo soporta movimientos de acordes específicos que refuerzan su color. El acorde de color característico del dórico es el IV mayor sobre la tónica i — la sexta elevada vive en él (Dm-G-Dm); ii y bVII funcionan como colores secundarios. El frigio se centra en i y bII — el bII está un semitono por encima de la tónica, la firma sonora del frigio (Em-F-Em). El acorde de color característico del lidio es el II mayor sobre la tónica I — la cuarta elevada vive en él (C-D-C); vii comparte esa cuarta elevada como color secundario. El mixolidio se apoya en I y bVII — la séptima rebajada está en el acorde bVII (G-F-Dm-G). Evita cualquier acorde que implique resolución dominante-tónica.',
          tryThisLabel: 'Escucha el Dórico, Dm → G → Dm, y después el Frigio, Em → F → Em',
        },
      ],
      tasks: [
        {
          instruction:
            'Pulsa «D dorian» e identifica la nota característica (B natural — la sexta elevada). Ahora pulsa «D natural minor scale» y compara — solo una nota difiere. Esa única nota define el sonido dórico.',
        },
        {
          instruction:
            'Pulsa «E phrygian» — la nota característica es F (la segunda rebajada). Construye un vamp frigio: toca «Em» y luego «F major chord» y vuelve a «Em». El movimiento de la fundamental por semitono es la firma del frigio.',
        },
        {
          instruction:
            'Compara «F lydian» con «F major scale» — la única diferencia es la cuarta elevada (B natural en lugar de Bb). Esa única nota transforma todo el carácter armónico de mayor estable a lidio flotante.',
        },
      ],
    },

    // ── U22 M5: Quartal/Quintal Voicings and Drones ──────────────────────
    l7u22m5: {
      title: 'Voicings cuartales/quintales y pedales',
      subtitle:
        'Apilar cuartas y quintas para sonidos modales ambiguos y abiertos',
      objectives: [
        'Construir voicings cuartales (cuartas justas apiladas) y comprender su ambigüedad armónica',
        'Comprender voicings quintales como cuartas invertidas — quintas justas apiladas para un sonido abierto y espacioso',
        'Usar pedales y notas tenidas para anclar composiciones modales sin función dominante',
        'Reconocer los voicings cuartales como la técnica de firma de McCoy Tyner en el jazz modal',
      ],
      concepts: [
        {
          title: 'Voicings cuartales',
          explanation:
            'Los acordes cuartales se construyen apilando cuartas justas en lugar de terceras. Un voicing cuartal sobre D: D-G-C-F. Puede implicar Dm7, Dm11 o simplemente una sonoridad cuartal flotante sin identidad mayor/menor clara. La ambigüedad es intencional y perfecta para la música modal — los voicings cuartales no tiran hacia la resolución como las tríadas. McCoy Tyner construyó toda su sonoridad de firma sobre apilamientos cuartales, moviéndolos frecuentemente en paralelo sobre un pedal de bajo. Mover una misma forma de acorde en paralelo, hacia arriba o hacia abajo, se llama planing: el planing cromático mantiene los intervalos exactos, el diatónico ajusta cada nota a la tonalidad. En la mano izquierda: cuartas, sobre la tónica modal tocada en el grave como pedal. En la mano derecha: la melodía.',
          tryThisLabel: 'Escucha D–G–C–F — cuartas justas apiladas sobre D, una a una y después juntas',
        },
        {
          title: 'Voicings quintales y espaciado abierto',
          explanation:
            'Los voicings quintales apilan quintas justas: D-A-E-B. Invertida, una cuarta se convierte en una quinta, así que los voicings quintales son voicings cuartales puestos del revés: las cuartas de D-G-C-F se convierten en las quintas de F-C-G-D. El sonido es espacioso, abierto y orquestal. Los voicings quintales aparecen en la música clásica del siglo XX (Bartók, Hindemith) y en el jazz modal. Los intervalos amplios crean transparencia — cada nota tiene espacio para resonar. Combinados con un pedal de bajo, los voicings quintales sugieren modalidad sin comprometerse con ninguna cualidad de acorde específica.',
          tryThisLabel: 'Escucha D, A, E y B a la vez: tres 5.ªs apiladas',
        },
        {
          title: 'Pedales y notas tenidas',
          explanation:
            'Un pedal es una nota de bajo sostenida o repetida sobre la cual las armonías superiores cambian libremente. Una nota tenida (drone) es un sonido continuo que ancla el centro tonal. En la música modal, pedales y drones sustituyen la función dominante — la tónica se establece por pura persistencia en lugar de gravedad armónica. La música clásica india está enteramente construida sobre un drone (la tanpura). Miles Davis usó pedales en el jazz modal para liberar la armonía de cambios de acordes funcionales, permitiendo al solista explorar el modo libremente.',
          tryThisLabel: 'Escucha D menor natural sobre un pedal de D — un D grave suena bajo cada nota de la escala',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye un sonido cuartal: pulsa «Dm11» — contiene las notas D-G-C-F cuando se dispone en cuartas. Compara con «Dm7» — la extensión de oncena añade el apilamiento cuartal que crea la cualidad abierta y ambigua.',
        },
        {
          instruction:
            'Explora el power chord como apilamiento mínimo de quintas: pulsa «C5», luego «D5», luego «E5». Los power chords no son mayores ni menores — quintas puras sin tercera. Este es el pensamiento quintal en su forma más básica.',
        },
        {
          instruction:
            'Compara «D dorian» con «D natural minor scale». Sobre un pedal en D, la sexta elevada del dórico (B natural) crea un color modal más brillante. El pedal ancla D como tónica mientras la escala define el modo.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // Unidad 23: Armonía Pop y Taxonomía Completa
    // ══════════════════════════════════════════════════════════════════════════

    // ── U23 M1: Pop Progressions and Nashville Numbers ────────────────────
    l7u23m1: {
      title: 'Progresiones pop y números de Nashville',
      subtitle:
        'Bucles de acordes pop, el sistema de números de Nashville y armonía basada en bucles',
      objectives: [
        'Analizar las progresiones pop más habituales y sus firmas emocionales',
        'Comprender el sistema de números de Nashville y usarlo para transposición instantánea',
        'Reconocer la armonía basada en bucles como enfoque distinto — el bucle ES la armonía',
        'Identificar el Axis (I-V-vi-IV), Sensitive (vi-IV-I-V) y otros bucles pop estándar',
      ],
      concepts: [
        {
          title: 'Progresiones pop habituales',
          explanation:
            'La música pop se apoya en un pequeño conjunto de bucles de acordes con firmas emocionales distintas. La progresión I-V-vi-IV «Axis» suena edificante e hímnica. Su rotación vi-IV-I-V («Sensitive») suena emocional y moderna. I-bVII-IV produce una sensación mixolidia, blues rock. La cadencia «Andaluza» i-bVII-bVI-V — un bajo descendente por grados conjuntos desde la tónica hasta la dominante, directamente del flamenco — suena oscura y cinematográfica. I-vi-IV-V es la progresión clásica de los años 50, nostálgica y cálida. Estos bucles se repiten a lo largo de secciones enteras — la variación armónica proviene de la melodía, la producción y el arreglo en lugar de cambios de acordes.',
          tryThisLabel: 'Escucha C → G → Am → F: I–V–vi–IV',
        },
        {
          title: 'Números de Nashville y armonía de bucle',
          explanation:
            'El sistema de números de Nashville simplifica los números romanos para músicos de sesión: números simples para acordes mayores (1, 4, 5), un guion para menor (2-, 6-), 7 en superíndice para acordes de séptima. La tonalidad se indica una vez en la parte superior del cifrado y todo lo demás es relativo — «1 5 6- 4» en la tonalidad de G significa G-D-Em-C. Esto permite transposición instantánea: cambia la declaración de tonalidad y toca los mismos números. El pop moderno se basa en bucles de 2-4 acordes que se repiten a lo largo de una sección entera. El bucle proporciona estabilidad armónica; toda la variación ocurre en las capas superiores.',
          tryThisLabel: 'Escucha 1 5 6- 4 en la tonalidad de G: G → D → Em → C',
        },
        {
          title: 'Rotaciones de bucle y cambios emocionales',
          explanation:
            'Los mismos cuatro acordes producen efectos emocionales diferentes según cuál acorde inicia el bucle. I-V-vi-IV empezando en el I suena triunfante y resuelto. vi-IV-I-V empezando en el vi suena vulnerable y anhelante. IV-I-V-vi (empezando en el IV) crea una sensación de aspiración. El acorde inicial define dónde se sitúa el «hogar» emocional dentro del bucle. En la producción pop, el acorde inicial se alinea frecuentemente con el gancho de la melodía vocal, reforzando la forma emocional de la letra.',
          tryThisLabel: 'Escucha los mismos cuatro acordes empezar en C y después en Am',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye la progresión Axis en C: toca «C major chord», «G major chord», «Am», «F major chord». Este bucle de cuatro acordes sustenta cientos de éxitos pop — la estructura I-V-vi-IV.',
        },
        {
          instruction:
            'Ahora rota a la versión Sensitive: toca «Am», «F major chord», «C major chord», «G major chord». Los mismos cuatro acordes (vi-IV-I-V), pero empezar en el acorde menor crea un paisaje emocional completamente diferente.',
        },
        {
          instruction:
            'Prueba el bucle rock mixolidio: toca «C major chord», «Bb major chord», «F major chord». Este patrón I-bVII-IV usa un bVII prestado del homónimo menor, dándole una sensación blues de rock clásico.',
        },
      ],
    },

    // ── U23 M2: Modal Mixture and Chromatic Mediants in Pop ───────────────
    l7u23m2: {
      title: 'Mezcla modal y mediantes cromáticas en el pop',
      subtitle:
        'Acordes prestados en el pop y rock, mediantes cromáticas en bandas sonoras',
      objectives: [
        'Aplicar mezcla modal (acordes prestados del homónimo menor) en contextos pop y rock',
        'Reconocer el iv menor, bVI y bVII como los acordes prestados más habituales en el pop',
        'Comprender mediantes cromáticas (acordes relacionados por tercera mayor) y sus cambios dramáticos de color',
        'Identificar la «cadencia Mario» (bVI-bVII-I) y modulaciones directas en la composición contemporánea',
      ],
      concepts: [
        {
          title: 'Mezcla modal en el pop',
          explanation:
            'Los acordes prestados del homónimo menor aparecen constantemente en el pop y el rock. El iv menor sustituyendo al IV mayor crea el sonido de «corazón roto» — Fm en una canción en C mayor cambia instantáneamente la atmósfera a agridulce. La b6 de la escala (Ab en C) hace el trabajo emocional, tirando del sonido mayor brillante hacia la oscuridad menor sin comprometerse del todo. bVI y bVII son pilares del rock y del cine: la progresión bVI-bVII-I (Ab-Bb-C en C) es la «cadencia Mario», una marca del rock de los años 80 con su bajo ascendente triunfante.',
          tryThisLabel: 'Escucha Ab → Bb → C: bVI–bVII–I, un final de rock',
        },
        {
          title: 'Mediantes cromáticas en el cine y en el pop',
          explanation:
            'Las mediantes cromáticas son acordes cuyas fundamentales distan una tercera mayor o menor y que comparten cero o una nota en común. C mayor a Ab mayor (descenso de tercera mayor) crea un oscurecimiento súbito — usado en bandas sonoras para misterio o presentimiento. C mayor a E mayor (ascenso de tercera mayor) ilumina dramáticamente — el sonido de «maravilla» en bandas sonoras de fantasía. Estos cambios funcionan porque el oído espera relaciones diatónicas; la mediante cromática es suficientemente cercana para estar relacionada pero suficientemente lejana para sorprender. El pop las usa como cambios de acorde sorpresa entre secciones.',
          tryThisLabel: 'Escucha C → Ab y C → Eb: a una 3.ª de distancia cada vez',
        },
        {
          title: 'Modulación directa y cambios de tonalidad abruptos',
          explanation:
            'La modulación directa cambia la tonalidad abruptamente — sin acorde pivote, sin preparación. La forma más habitual es la «modulación del camionero»: el último estribillo salta un semitono (o un tono) para un impulso de energía. Funciona por la pura novedad — el brillo repentino de una tonalidad más aguda se registra como escalada emocional. Modulaciones directas más sofisticadas usan mediantes cromáticas: un verso en C mayor que salta al puente en Ab mayor crea un cambio dramático de atmósfera sin ningún acorde de transición.',
          tryThisLabel: 'Escucha el ciclo en C y después todo él un semitono más arriba',
        },
      ],
      tasks: [
        {
          instruction:
            'Aplica mezcla modal: sustituye F mayor (IV) por «Fm» (iv, prestado de C menor). Escucha cómo la atmósfera cambia de brillante a agridulce — el Ab en Fm es la b6 prestada haciendo el trabajo emocional.',
        },
        {
          instruction:
            'Construye la cadencia Mario en C: toca «Ab major chord» (bVI), «Bb major chord» (bVII), «C major chord» (I). Tanto Ab como Bb son prestados de C menor. El bajo ascendente (Ab-Bb-C) crea una llegada triunfante.',
        },
        {
          instruction:
            'Prueba un cambio de mediante cromática: toca «C major chord» y luego «E major chord». La fundamental sube una tercera mayor, compartiendo solo una nota en común (E). Este es el cambio de «maravilla» — usado en bandas sonoras para momentos mágicos o inspiradores.',
        },
      ],
    },

    // ── U23 M3: Scales: Melodic Minor Modes ──────────────────────────────
    l7u23m3: {
      title: 'Escalas: modos de la menor melódica',
      subtitle:
        'Siete modos de la menor melódica y sus aplicaciones en el jazz',
      objectives: [
        'Recorrer los siete modos de la escala menor melódica ascendente',
        'Emparejar cada modo con su aplicación primaria acorde-escala en el jazz',
        'Usar la lidia dominante (modo 4) para acordes dominantes 7#11',
        'Usar la escala alterada (modo 7) para acordes 7alt — el sonido dominante más cromático',
      ],
      concepts: [
        {
          title: 'La escala madre menor melódica',
          explanation:
            'Sube la 6.ª y la 7.ª de la menor natural y tienes la menor melódica; el jazz las mantiene elevadas también al bajar. En Explorar, la práctica al subir y al bajar se identifica como menor melódica clásica, cuyo descenso usa la menor natural. La escala menor melódica ascendente eleva tanto la sexta como la séptima del menor natural, creando una escala con tercera menor pero sexta y séptima mayores. Su patrón de intervalos (T-S-T-T-T-T-S) genera siete modos, cada uno con un carácter distinto y aplicación en el jazz. El modo 1 (la propia menor jazz) se empareja con acordes menor-mayor 7 — el sonido m(maj7). Como los modos de la escala mayor, los siete modos de una escala menor melódica comparten todas sus notas; aun así, cada uno tiene su propio sabor cromático, lo que los hace esenciales para navegar la armonía jazz alterada.',
          tryThisLabel: 'Observa C menor melódica — la escala madre de 7 modos',
        },
        {
          title: 'Lidia dominante y mixolidio b6',
          explanation:
            'El modo 4 de la menor melódica es la lidia dominante (#4 y b7) — la escala de referencia para acordes dominantes 7#11. Combina la cuarta elevada del lidio con la séptima rebajada del mixolidio, creando un sonido dominante brillante sin choque tercera/oncena. El modo 5 es el mixolidio b6 (también llamado hindú o eólico dominante) — funciona sobre dominantes que resuelven a menor, proporcionando una b6 que anticipa la tonalidad menor de destino. Ambos modos están en el corazón de la improvisación jazz sobre dominantes con extensiones específicas.',
          tryThisLabel: 'Escucha lidia dominante — modo 4 de la menor melódica',
        },
        {
          title: 'La escala alterada (superlocria)',
          explanation:
            'El modo 7 de la menor melódica es la escala alterada, también llamada superlocria. Su fórmula desde la fundamental: S-T-S-T-T-T-T. Contiene todas las alteraciones posibles de un acorde dominante: b9, #9, b5 (#11) y #5 (b13). La escala alterada se empareja con acordes 7alt — contiene las cuatro alteraciones que pueden llevar — y ES el sonido esencial para dominantes que resuelven a menor con tensión máxima. El atajo: la escala alterada en cualquier fundamental equivale a la escala menor melódica comenzando un semitono más arriba (C alterada = Db menor melódica). El locrio natural 2 (modo 6) es la escala estándar para acordes semidisminuidos.',
          tryThisLabel: 'Observa la escala alterada — modo 7 de la menor melódica',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora la familia de la menor melódica: pulsa «C melodic minor», luego «F lydian dominant», luego «B altered scale». Son los modos 1, 4 y 7 de una sola escala madre, C menor melódica: las mismas siete notas (C D Eb F G A B), empezando en C, en F y en B. Cada uno tiene un carácter completamente distinto.',
        },
        {
          instruction:
            'Verifica el atajo de la escala alterada: pulsa «C altered scale», luego «Db melodic minor». Contienen las mismas notas — la escala alterada en cualquier fundamental es la menor melódica un semitono más arriba. Esta es la forma más rápida de encontrar cualquier escala alterada.',
        },
        {
          instruction:
            'Empareja modo con acorde: pulsa «C lydian dominant» junto a «C7#11». Todas las notas del acorde están dentro de la escala. Ahora prueba «C altered scale» junto a «C7alt». La escala contiene todas las extensiones alteradas — alineación perfecta.',
        },
      ],
    },

    // ── U23 M4: Scales: Harmonic Minor Modes, Symmetric, and World ───────
    l7u23m4: {
      title: 'Escalas: modos de la menor armónica, simétricas y del mundo',
      subtitle:
        'Modos de la menor armónica, tonos enteros, disminuida y escalas del mundo',
      objectives: [
        'Reconocer los siete modos de la menor armónica por su firma de segunda aumentada, y tocar los dos que incluye la aplicación: la propia menor armónica y el frigio dominante (modo 5)',
        'Comprender escalas simétricas (tonos enteros, disminuida) y sus transposiciones limitadas',
        'Explorar escalas del mundo y étnicas: doble armónica mayor, húngara menor, persa y más',
        'Usar el frigio dominante (modo 5 de la menor armónica) para sonidos de flamenco, klezmer y Oriente Medio',
      ],
      concepts: [
        {
          title: 'Modos de la menor armónica',
          explanation:
            'La escala menor armónica genera siete modos, cada uno marcado por un intervalo distintivo de segunda aumentada que les da un color exótico. El 5.º modo, frigio dominante, se usa ampliamente en el flamenco, klezmer y música de Oriente Medio — tiene una tercera mayor sobre una base frigia, creando un sonido simultáneamente brillante y oscuro. El 4.º modo, dórico #4 (dórico ucraniano), aparece en las tradiciones folclóricas de Europa del Este. El 6.º modo, lidio #2, comienza con una segunda aumentada que suena inmediatamente distintiva. Cada modo tiene un emparejamiento acorde-escala definido y un contexto cultural característico. (La aplicación muestra y toca la menor armónica y el frigio dominante; los otros cinco modos se describen aquí como referencia.)',
          tryThisLabel: 'Escucha frigio dominante — flamenco y klezmer',
        },
        {
          title: 'Escalas simétricas: tonos enteros y disminuida',
          explanation:
            'Las escalas simétricas tienen patrones de intervalos repetitivos que limitan sus transposiciones. La escala de tonos enteros (T-T-T-T-T-T) tiene solo 2 formas únicas y produce un sonido onírico, no resuelto, tipo Debussy — 6 notas, sin semitonos, sin atracción fuerte en ninguna dirección. La escala disminuida viene en dos variedades: semitono/tono (S-T-S-T-S-T-S-T) y tono/semitono (T-S-T-S-T-S-T-S), con solo 3 formas únicas cada una. La versión semitono/tono se empareja con acordes dominantes b9; la versión tono/semitono con acordes de séptima disminuida. Ambas tienen 8 notas y dividen la octava en cuatro partes iguales.',
          tryThisLabel: 'Escucha la escala de tonos enteros — 6 notas, 2 formas únicas',
        },
        {
          title: 'Escalas del mundo y étnicas',
          explanation:
            'Más allá de las escalas funcionales occidentales, el motor incluye escalas de diversas tradiciones musicales. La doble armónica mayor (1-b2-3-4-5-b6-7) se usa en la música de Oriente Medio, romaní e india — dos segundas aumentadas crean un sabor intensamente exótico. La húngara menor (1-2-b3-#4-5-b6-7) presenta la cuarta elevada combinada con cualidad menor. La persa (1-b2-3-4-b5-b6-7) tiene un color oscuro distintivo. Las napolitana menor y mayor proporcionan la segunda rebajada de la armonía napolitana. Cada escala transporta su origen cultural en sus intervalos.',
          tryThisLabel: 'Escucha húngara menor — cuarta elevada en una escala menor',
        },
      ],
      tasks: [
        {
          instruction:
            'Explora el frigio dominante: pulsa «C phrygian dominant». Tiene una b2 (Db) y una tercera mayor (E) — la segunda aumentada entre ellas es el intervalo firma. Este es el sonido de flamenco/klezmer. Compara con «C phrygian» para escuchar la diferencia que hace la tercera mayor.',
        },
        {
          instruction:
            'Pulsa «C whole tone scale» — observa que tiene solo 6 notas y ningún semitono. Ahora pulsa «Db whole tone scale». Estas son las únicas dos escalas de tonos enteros únicas; cualquier otra fundamental duplica una de ellas. Simetría total significa ambigüedad total.',
        },
        {
          instruction:
            'Compara escalas del mundo: pulsa «C double harmonic major», luego «C hungarian minor». Ambas presentan segundas aumentadas pero en posiciones diferentes, creando caracteres melódicos muy distintos. El motor tiene muchas más escalas — explora libremente.',
        },
      ],
    },

    // ── U23 M5: Complete Chord Taxonomy ───────────────────────────────────
    l7u23m5: {
      title: 'Taxonomía completa de acordes',
      subtitle:
        'Todos los tipos de acordes del motor — extensiones, suspensiones, notas añadidas y estructuras especiales',
      objectives: [
        'Construir cualquier acorde con extensiones (novena, oncena, trecena) en cualquier cualidad a partir de una fundamental',
        'Comprender acordes suspendidos y de nota añadida y cómo difieren de las extensiones',
        'Explorar estructuras especiales: acordes cuartales, power chords y poliacordes',
        'Usar el motor de acordes para identificar y construir cualquier acorde a partir de su cifrado',
      ],
      concepts: [
        {
          title: 'Acordes con extensiones: novenas hasta trecenas',
          explanation:
            'Los acordes con extensiones continúan el proceso de apilamiento de terceras más allá de la séptima. Las cualidades mayor, menor y dominante producen familias de extensiones distintas. Cmaj9 añade una novena mayor a Cmaj7. Cm11 añade una oncena justa a Cm9. G13 añade una trecena mayor a G9 (con la oncena generalmente omitida, tanto en los acordes dominantes como en los de 13.ª mayor, porque choca con la tercera mayor). Las extensiones alteradas (b9, #9, #11, b13) crean la tensión cromática esencial para la conducción de voces jazz. El motor soporta todas las extensiones estándar en todas las cualidades.',
          tryThisLabel: 'Escucha el apilamiento completo de terceras, C, E, G, B, D, F y A, y después Cmaj13 como suele tocarse: sin la 11.ª (F), que choca con la 3.ª (E)',
        },
        {
          title: 'Acordes suspendidos y de nota añadida',
          explanation:
            'Los acordes suspendidos sustituyen la tercera por una segunda (sus2) o cuarta (sus4), eliminando la identidad mayor/menor y creando un sonido abierto y no resuelto. El 7sus4 es un acorde de séptima de dominante con cuarta suspendida — habitual en el jazz como voicing previo a la resolución. Los acordes de nota añadida mantienen la tercera y añaden una nota sin implicar séptima: Cadd9 tiene fundamental, tercera, quinta y novena pero sin séptima. El acorde 6/9 (C6/9) añade tanto la sexta como la novena a una tríada — un voicing jazz rico y estable que funciona como alternativa de tónica al maj7.',
          tryThisLabel: 'Escucha Csus2 → C y después Csus4 → C: vuelve la 3.ª',
        },
        {
          title: 'Estructuras especiales: cuartales, power chords y más',
          explanation:
            'No todos los acordes se construyen a partir de terceras apiladas. Los acordes cuartales apilan cuartas justas (D-G-C-F), produciendo una cualidad ambigua y abierta central al jazz modal — McCoy Tyner construyó su sonoridad de firma sobre estos voicings. Los power chords (solo fundamental y quinta, sin tercera) son la columna vertebral de la guitarra rock, ni mayores ni menores. Los poliacordes apilan dos tríadas independientes para crear sonoridades complejas usadas en la escritura orquestal y jazz. Una tríada menor con una 7.ª mayor encima es el acorde menor con séptima mayor: C-Eb-G-B, oscuro e inquieto, el acorde de la tónica en la menor armónica y la menor melódica. El motor cubre decenas de tipos de acordes abarcando tríadas, séptimas, extensiones, alteraciones, suspensiones, notas añadidas y power chords.',
          tryThisLabel: 'Escucha C6/9 — un voicing jazz clásico sin séptima',
        },
      ],
      tasks: [
        {
          instruction:
            'Construye la escalera de extensiones en C: pulsa «Cmaj7», «Cmaj9», «Cmaj13» en secuencia. Escucha cómo cada extensión añade riqueza mientras el shell (C, E, B) se mantiene igual.',
        },
        {
          instruction:
            'Compara acordes suspendidos y de nota añadida: pulsa «Csus4», luego «Cadd9», luego «C6/9». Observa que sus4 no tiene tercera, add9 no tiene séptima, y 6/9 no tiene ni séptima ni la tensión de resolución de un acorde suspendido.',
        },
        {
          instruction:
            'Explora variaciones dominantes: pulsa «C7», «C9», «C7sus4», «C7b9», «C7#9», «C13». Todos son acordes de la familia dominante, pero cada uno tiene un color distinto — de cálido (C9) a oscuro (C7b9) a áspero (C7#9) a amplio (C13).',
        },
      ],
    },
  },
};

export default curriculumL7;
