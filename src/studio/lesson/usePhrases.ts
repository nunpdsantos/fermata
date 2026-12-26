import { useWords } from '../words';

/** What the lessons say more than once. */
export function usePhrases() {
  const { w } = useWords();
  /** Under "Play it in time", or "Tap": what the numbers after "Get ready" are for. */
  const lead = (beats: number, tap?: boolean) =>
    w('Press Start, count to ', 'Carrega em Começar, conta até ', 'Pulsa Empezar, cuenta hasta ') +
    beats +
    (tap ? w(' and tap.', ' e bate.', ' y toca.') : w(' and play.', ' e toca.', ' y toca.'));
  return {
    watch: w('Watch and listen', 'Vê e ouve', 'Mira y escucha'),
    follow: w('Follow the notes', 'Segue as notas', 'Sigue las notas'),
    ears: w('Use your ears', 'De ouvido', 'De oído'),
    which: w('Which one was it?', 'Qual foi?', '¿Cuál era?'),
    read: w('Read and play', 'Lê e toca', 'Lee y toca'),
    fill: w('Fill the bar', 'Completa', 'Completa'),
    another: w('Another bar', 'Outro compasso', 'Otro compás'),
    line: w('Line ', 'Linha ', 'Línea '),
    meet: w('Meet them', 'Conhece-as', 'Conócelas'),
    name: w('Name it', 'Diz o nome', 'Di el nombre'),
    what: w('What is this note?', 'Que nota é esta?', '¿Qué nota es esta?'),
    find: w('Find it', 'Procura', 'Busca'),
    tapOn: w('Tap ', 'Carrega no ', 'Pulsa '),
    yes: w('Yes, ', 'Sim, ', 'Sí, '),
    no: w('No, this is ', 'Não, é ', 'No, es '),
    here: (name: string) => w('No, ', 'Não, ', 'No, ') + name + w(' is here', ' é aqui', ' está aquí'),
    look: w('Just look', 'Só com os olhos', 'Solo con la vista'),
    tune: w('A tune', 'Uma melodia', 'Una melodía'),
    hear: w('Hear them', 'Ouvir', 'Oírlas'),
    two: w('Two more', 'Outras duas', 'Otras dos'),
    other: w('Another note', 'Outra nota', 'Otra nota'),
    /** A line tapped on the drum as it goes by. */
    tap: {
      label: w('Tap it', 'Bate', 'Tócalo'),
      ask: w('Tap once for each note', 'Bate uma vez por nota', 'Da un toque por nota'),
      won: w('You tapped it in time', 'Bateste a tempo', 'Lo has tocado a tiempo'),
    },
    /** A line played as it goes by. */
    time: {
      label: w('With the beat', 'Com a pulsação', 'Con el pulso'),
      ask: w('Play it in time', 'Toca a tempo', 'Tócala a tiempo'),
      won: w('You read it in time', 'Leste a tempo', 'La has leído a tiempo'),
    },
    /** The same, to any number. */
    lead,
    four: lead(4),
    three: lead(3),
    /** A button to press, by what is written on it; "Now" once another has been. */
    press: (name: string, now?: boolean) =>
      (now ? w('Now tap “', 'Agora carrega em “', 'Ahora pulsa “') : w('Tap “', 'Carrega em “', 'Pulsa “')) +
      name +
      '”',
    /** Written notes by how many beats they last. */
    notes: {
      1: w('Quarter note, 1 beat', 'Semínima, 1 tempo', 'Negra, 1 tiempo'),
      2: w('Half note, 2 beats', 'Mínima, 2 tempos', 'Blanca, 2 tiempos'),
      3: w('Dotted half note, 3 beats', 'Mínima com ponto, 3 tempos', 'Blanca con puntillo, 3 tiempos'),
      4: w('Whole note, 4 beats', 'Semibreve, 4 tempos', 'Redonda, 4 tiempos'),
    } as Record<number, string>,
    rests: {
      1: w('Quarter rest, 1 beat', 'Pausa de semínima, 1 tempo', 'Silencio de negra, 1 tiempo'),
      2: w('Half rest, 2 beats', 'Pausa de mínima, 2 tempos', 'Silencio de blanca, 2 tiempos'),
      4: w('Whole rest, 4 beats', 'Pausa de semibreve, 4 tempos', 'Silencio de redonda, 4 tiempos'),
    } as Record<number, string>,
  };
}
