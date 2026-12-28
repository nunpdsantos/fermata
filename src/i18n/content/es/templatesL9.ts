import type { TemplateLevelOverlay } from '../types';

// ---------------------------------------------------------------------------
// Castilian Spanish overlay for Level 9 exercise templates
// 14 modules with templates (l9u32m5 relies on hand-authored exercises).
// All "listen" templates are real ear_training exercises (F-03).
// ---------------------------------------------------------------------------

const overlay: TemplateLevelOverlay = {
  // =========================================================================
  // Unidad 30: Entrenamiento de Altura e Intervalos
  // =========================================================================

  // ---- l9u30m1: Correspondencia de Altura/Dirección ----
  l9u30m1: [
    {
      // ear_training (note)
      promptTemplate:
        'Escucha la altura e identifícala.',
      hintTemplate:
        'Utiliza alturas de referencia conocidas (A4 = 440 Hz, C central = C4) para orientarte.',
    },
    {
      // ear_training (note, con alteración)
      promptTemplate:
        'Escucha esta altura e identifícala. Incluye una alteración.',
      hintTemplate:
        'Esta nota tiene un sostenido o un bemol. Escucha si suena más aguda o más grave que la nota natural más cercana.',
    },
  ],

  // ---- l9u30m2: Reconocimiento Mayor vs Menor ----
  l9u30m2: [
    {
      // ear_training (interval)
      promptTemplate:
        'Escucha este intervalo e identifícalo. Siempre es una tercera — decide si es mayor o menor.',
      hintTemplate:
        '3.ª mayor = 4 semitonos (brillante, alegre). 3.ª menor = 3 semitonos (sombría, triste). La diferencia es solo un semitono, pero el carácter cambia drásticamente.',
      nudgeTemplate: 'Escucha el color de las dos notas: ¿una tercera brillante y abierta, o una más oscura y sombría? Para comprobarlo, canta desde la nota grave de semitono en semitono y cuenta cuántos hacen falta hasta la aguda; la tercera más oscura es un semitono más estrecha.',
    },
    {
      // ear_training (chord)
      promptTemplate:
        'Escucha este acorde e identifica su cualidad.',
      hintTemplate:
        'El mayor suena brillante y abierto. El menor suena sombrío y pensativo. Céntrate en la 3.ª: 3.ª mayor = 4 semitonos, 3.ª menor = 3 semitonos.',
      nudgeTemplate: 'Céntrate en la 3.ª sobre la fundamental: a 4 semitonos suena brillante y abierta, a 3 semitonos suena sombría y pensativa. ¿Cuál oyes?',
    },
  ],

  // ---- l9u30m3: Reconocimiento de Intervalos P1-P5 ----
  l9u30m3: [
    {
      // ear_training (interval)
      promptTemplate:
        'Escucha este intervalo, tocado en movimiento {direction}, e identifícalo. Céntrate en intervalos hasta la 5.ª justa.',
      hintTemplate:
        'Entrenamiento auditivo de intervalos: 2m=1 (tenso), 2M=2 (paso), 3m=3 (triste), 3M=4 (brillante), 4J=5 (abierto), tritono=6 (inestable), 5J=7 (fuerte). Cuenta los semitonos que oyes.',
      nudgeTemplate: 'Cuenta los semitonos entre las dos notas (cantar los pasos intermedios ayuda) y después recuerda qué intervalo tiene ese tamaño.',
    },
  ],

  // ---- l9u30m4: Reconocimiento de Intervalos 6.ª m-P8 ----
  l9u30m4: [
    {
      // ear_training (interval)
      promptTemplate:
        'Escucha este intervalo más amplio, tocado en movimiento {direction}, e identifícalo.',
      hintTemplate:
        'Intervalos amplios: 6m=8 (agridulce), 6M=9 (cálido), 7m=10 (jazz), 7M=11 (anhelante), 8J=12 (octava).',
      nudgeTemplate: 'Primero escucha si las dos notas se funden como una sola nota a dos alturas. Si no, canta de nuevo la nota grave, pero desplazada inmediatamente por encima de la aguda, identifica el pequeño intervalo que se forma e inviértelo: los números suman 9, y la cualidad pasa a la opuesta.',
    },
  ],

  // ---- l9u30m5: Intervalos Armónicos ----
  l9u30m5: [
    {
      // ear_training (interval, armónico)
      promptTemplate:
        'Escucha estas dos notas tocadas simultáneamente e identifica el intervalo armónico.',
      hintTemplate:
        'Los intervalos armónicos hacen sonar ambas notas a la vez. Las consonancias (3, 4, 5, 7, 8, 9, 12 semitonos) se funden suavemente. Las disonancias (1, 2, 6, 10, 11) crean tensión.',
    },
    {
      // ear_training (interval, armónico, compuesto)
      promptTemplate:
        'Escucha estas dos notas tocadas simultáneamente e identifica el intervalo compuesto (más amplio que una octava).',
      hintTemplate:
        'Un intervalo compuesto es un intervalo simple más una octava: una 9.ª = octava + 2.ª (9m = 13, 9M = 14 semitonos), una 10.ª = octava + 3.ª (10M = 16), una 11.ª = octava + 4.ª (11J = 17). Escucha el intervalo simple por encima de la octava.',
      nudgeTemplate: 'Un intervalo compuesto es un intervalo simple más una octava. Escucha el intervalo simple por encima de la octava, ponle nombre y súmale 7 a su número; la cualidad se mantiene.',
    },
  ],

  // =========================================================================
  // Unidad 31: Reconocimiento de Acordes y Escalas
  // =========================================================================

  // ---- l9u31m1: Reconocimiento de Escalas Mayor/Menor ----
  l9u31m1: [
    {
      // ear_training (scale)
      promptTemplate:
        'Escucha esta escala e identifica su tipo.',
      hintTemplate:
        'Escala mayor: T-T-S-T-T-T-S (brillante, resuelta). Menor natural: T-S-T-T-S-T-T (sombría, abierta). Menor armónica: eleva el 7.º, creando un salto distintivo de tono y medio. Menor melódica (ascendente): eleva el 6.º y el 7.º — menor abajo, mayor arriba.',
      nudgeTemplate: 'Primero la 3.ª: ¿está a 4 o a 3 semitonos de la tónica? Si está a 3, sigue las últimas notas hasta la tónica: ¿el 7.º grado queda a un tono o a un semitono de ella, y hay un salto de tono y medio justo antes del 7.º?',
    },
  ],

  // ---- l9u31m2: Reconocimiento de Escalas Modales ----
  l9u31m2: [
    {
      // ear_training (scale)
      promptTemplate:
        'Escucha esta escala e identifica el modo. Presta atención a la nota característica.',
      hintTemplate:
        'Identificadores de los modos: dórico = 6 natural en contexto menor, frigio = b2, lidio = #4, mixolidio = b7 en contexto mayor, locrio = b2 y b5 (el más oscuro).',
      nudgeTemplate: 'Primero la 3.ª: ¿está a 4 o a 3 semitonos de la tónica? Después compárala con la escala mayor (si son 4) o con la menor natural (si son 3) y busca qué cambia: ¿un 2.º descendido (solo, o también con el 5.º descendido), un 4.º elevado, un 6.º elevado o un 7.º descendido?',
    },
  ],

  // ---- l9u31m3: Reconocimiento de Escalas Pentatónicas, Blues y Simétricas ----
  l9u31m3: [
    {
      // ear_training (scale)
      promptTemplate:
        'Escucha esta escala e identifica su tipo.',
      hintTemplate:
        'Las escalas pentatónicas tienen cinco notas y ninguna tensión de semitono. La escala de blues añade la «blue note» (b5). La escala de tonos enteros es toda de tonos — onírica y sin centro. La escala disminuida (semitono/tono) alterna semitonos y tonos — ocho notas, simétrica y tensa.',
      nudgeTemplate: 'Cuenta las notas y los semitonos: ¿son cinco notas sin semitonos, seis notas todas a un tono de distancia, seis con una nota cromática entre el 4.º y el 5.º grados, u ocho que alternan semitono y tono? Si son cinco, comprueba si la 3.ª está a 4 o a 3 semitonos de la tónica.',
    },
  ],

  // ---- l9u31m4: Reconocimiento de Cualidad de Tríadas ----
  l9u31m4: [
    {
      // ear_training (chord)
      promptTemplate:
        'Escucha esta tríada e identifica su cualidad.',
      hintTemplate:
        'Mayor = brillante/estable. Menor = sombría/estable. Disminuida = tensa/inestable. Aumentada = brillante/sin resolución.',
      nudgeTemplate: 'Escucha la tríada como dos 3.as apiladas, de abajo arriba: ¿4 + 3, 3 + 4, 3 + 3 o 4 + 4 semitonos? Comprueba también la 5.ª exterior: ¿es justa, o un semitono más estrecha o más amplia?',
    },
  ],

  // ---- l9u31m5: Reconocimiento de Cualidad de Acordes de Séptima ----
  l9u31m5: [
    {
      // ear_training (chord)
      promptTemplate:
        'Escucha este acorde de séptima e identifica su cualidad.',
      hintTemplate:
        'Primero la tríada, después la distancia de la 7.ª a la octava, hacia abajo. Tríada mayor: 1 semitono en el mayor con 7.ª mayor, 2 en la 7.ª de dominante. Tríada menor: 2 en el menor con 7.ª, 1 en el menor con 7.ª mayor. Tríada disminuida: 2 en el semidisminuido, 3 en el disminuido con 7.ª.',
      nudgeTemplate: 'Escucha el acorde en dos capas. La tríada: ¿la 3.ª está a 4 o a 3 semitonos de la fundamental, y la 5.ª es justa o un semitono más baja? La 7.ª: ¿queda a 1, 2 o 3 semitonos por debajo de la octava?',
    },
  ],

  // =========================================================================
  // Unidad 32: Dictado Melódico y Lectura a Primera Vista
  // =========================================================================

  // ---- l9u32m1: Dictado Melódico Diatónico ----
  l9u32m1: [
    {
      // ear_training (note)
      promptTemplate:
        'Escucha esta nota e identifícala.',
      hintTemplate:
        'Parte del C que oyes primero y canta la escala de C mayor hacia arriba, un grado cada vez, hasta llegar a esta nota.',
    },
    {
      // ear_training (interval)
      promptTemplate:
        'Escucha este intervalo melódico, tocado en movimiento {direction}, e identifícalo.',
      hintTemplate:
        'Las melodías diatónicas mezclan pasos (1-2 semitonos) y saltos (3M=4, 4J=5, 5J=7, 8J=12). Canta lo que has oído antes de responder.',
    },
  ],

  // ---- l9u32m2: Dictado Melódico Cromático ----
  l9u32m2: [
    {
      // ear_training (note)
      promptTemplate:
        'Escucha esta nota e identifícala. La mayoría de las notas de este conjunto son sostenidos.',
      hintTemplate:
        'Sostenidos como C#, F# y G# están fuera de C mayor; en una melodía en C mayor serían notas cromáticas, atraídas hacia una nota vecina de la escala.',
      nudgeTemplate: 'Parte de la nota de referencia que oyes primero y canta hacia arriba, semitono a semitono, contando, hasta llegar a la nota. Después sitúala en el teclado: una tecla negra toma el nombre de la tecla blanca justo por debajo, con un sostenido.',
    },
    {
      // ear_training (interval)
      promptTemplate:
        'Escucha este intervalo, tocado en movimiento {direction}, e identifícalo.',
      hintTemplate:
        'Cuenta los semitonos: 2.ª menor = 1, 3.ª menor = 3, tritono = 6, 6.ª menor = 8, 7.ª menor = 10, 7.ª mayor = 11. Medidos desde la tónica de una tonalidad mayor, los cinco primeros son exactamente las notas fuera de la escala (b2, b3, #4, b6, b7).',
      nudgeTemplate: 'Canta desde la nota grave hasta la aguda y cuenta los semitonos. En un salto amplio, mide mejor cuánto le falta para la octava y deduce de ahí el tamaño.',
    },
  ],

  // ---- l9u32m3: Dictado Armónico — Cadencias y Progresiones ----
  l9u32m3: [
    {
      // ear_training (progression, cadencias)
      promptTemplate:
        'Escucha esta cadencia en C mayor e identifícala.',
      hintTemplate:
        'Auténtica (V-I) = llegada conclusiva. Plagal (IV-I) = la cadencia del «Amén». Rota (V-vi) = llegada esperada desviada. Semicadencia (I-V) = pausa en la tensión.',
      nudgeTemplate: 'Escucha dónde termina: ¿en la tónica, en un acorde menor donde se esperaba la tónica o en un acorde abierto que lo deja todo en suspenso? Si llega a la tónica, ¿llega con la atracción fuerte de la dominante o con el sonido más suave del «Amén»?',
    },
    {
      // ear_training (progression)
      promptTemplate:
        'Escucha esta progresión de acordes en C mayor e identifica el patrón de números romanos.',
      hintTemplate:
        'Céntrate en el movimiento del bajo y en la cualidad de cada acorde. Progresiones comunes: I-IV-V-I (básica), I-V-vi-IV (pop), ii-V-I (jazz), I-vi-IV-V (años 50).',
      nudgeTemplate: 'Cuenta los acordes (¿tres o cuatro?) y busca acordes menores: ¿no hay ninguno, o hay uno en primer, segundo o tercer lugar? Después sigue el bajo para distinguir los acordes mayores.',
    },
  ],

  // ---- l9u32m4: Lectura a Primera Vista — Diatónica ----
  l9u32m4: [
    {
      // scale_degree_id
      promptTemplate:
        'En la escala de {root} {scaleType}, ¿qué grado es {note}? Canta desde la tónica para encontrarlo.',
      hintTemplate:
        'La lectura a primera vista usa solfeo (do-re-mi-fa-sol-la-si) o números de grados. En {root} {scaleType}, cuenta desde {root} para encontrar el grado {degree}.',
    },
    {
      // scale_build
      promptTemplate:
        'Canta y luego construye la escala de {root} {scaleType}. Selecciona las 7 notas.',
      hintTemplate:
        'Canta mentalmente la escala desde {root} usando solfeo o números antes de seleccionar las notas. Escucha el patrón de tonos y semitonos que da a la escala {scaleType} su sonido.',
    },
  ],
};

export default overlay;
