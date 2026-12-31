import { useWords } from '../words';

/** What the lessons say more than once. */
export function usePhrases() {
  const { w } = useWords();
  /** What is said of a line to play or tap with the beat: people read only the title, so the count is in it. */
  const count = (beats: number, tap?: boolean) =>
    tap
      ? w('Count to ', 'Conta até ', 'Cuenta ') +
        beats +
        w(', tap each note', ', bate cada nota', ' y toca cada nota')
      : w('Count to ', 'Conta até ', 'Cuenta hasta ') + beats + w(', then play', ' e toca', ' y toca');
  /** The same where the line begins between two counts, or in the second bar of them: every count, and the one it comes in on. `bar`: the counts of a bar. */
  const between = (counts: number, bar: number, tap?: boolean) => {
    const all = Array.from({ length: Math.ceil(counts) }, (_, i) => (i % bar) + 1).join(' ');
    const on = counts % 1 ? w('&', 'e', 'y') : (counts % bar) + 1;
    return (
      // Many counts say by themselves that they are to be counted, and the line has to fit a phone.
      (all.length > 7 ? '' : w('Count ', 'Conta ', 'Cuenta ')) +
      all +
      (tap ? w(', tap on “', ', bate no “', ', toca en “') : w(', play on “', ', toca no “', ', toca en “')) +
      on +
      '”'
    );
  };
  return {
    /** After a wrong key the one to press is called by its name: its colour alone says nothing to some eyes. */
    green: (name: string) =>
      w('Tap the green ', 'Carrega no ', 'Pulsa el ') + name + w('', ' verde', ' verde'),
    watch: w('Watch and listen', 'Vê e ouve', 'Mira y escucha'),
    follow: w('Follow the notes', 'Segue as notas', 'Sigue las notas'),
    ears: w('Use your ears', 'De ouvido', 'De oído'),
    which: w('Which one was it?', 'Qual foi?', '¿Cuál era?'),
    read: w('Read and play', 'Lê e toca', 'Lee y toca'),
    fill: w('What is missing?', 'O que falta?', '¿Qué falta?'),
    another: w('Another bar', 'Outro compasso', 'Otro compás'),
    line: w('Line ', 'Linha ', 'Línea '),
    /** Good enough to go on, and not yet all of it. */
    some: (right: number, all: number) =>
      right + w(' of ', ' de ', ' de ') + all + w(' notes right.', ' notas certas.', ' notas bien.'),
    /** The right notes, with the beat, and so many of them not on the string that is being learnt. */
    strays: (many: number) => ({
      title: w(
        'Right notes. Now the string',
        'Notas certas. Agora a corda',
        'Notas correctas. Ahora la cuerda',
      ),
      why:
        many +
        (many > 1
          ? w(' were on another string.', ' estavam noutra corda.', ' estaban en otra cuerda.')
          : w(' was on another string.', ' estava noutra corda.', ' estaba en otra cuerda.')),
    }),
    /** All of them, and some that are not written. */
    extra: (many: number) =>
      w(`All of them, and ${many} more.`, `Todas, e mais ${many}.`, `Todas, y ${many} de más.`),
    /** The right ones, and when: what is said where only the beat went wrong. */
    timed: (right: number, all: number) =>
      right + w(' of ', ' de ', ' de ') + all + w(' came in time.', ' a tempo.', ' a tiempo.'),
    meet: w('Meet them', 'Conhece-as', 'Conócelas'),
    name: w('Name it', 'Diz o nome', 'Di el nombre'),
    what: w('What is this note?', 'Que nota é esta?', '¿Qué nota es esta?'),
    find: w('Find it', 'Procura', 'Busca'),
    tapOn: w('Tap ', 'Carrega no ', 'Pulsa '),
    yes: w('Yes, ', 'Sim, ', 'Sí, '),
    no: w('No, this is ', 'Não, é ', 'No, es '),
    here: (name: string) => w('No, ', 'Não, ', 'No, ') + name + w(' is here', ' é aqui', ' está aquí'),
    look: w('Just look', 'Só com os olhos', 'Solo mira'),
    tune: w('A tune', 'Uma melodia', 'Una melodía'),
    hear: w('Hear them', 'Ouvir', 'Oírlas'),
    two: w('Two more', 'Outras duas', 'Otras dos'),
    other: w('Another note', 'Outra nota', 'Otra nota'),
    /** Of a question that was missed. */
    back: w('It comes back at the end.', 'Volta a aparecer no fim.', 'Vuelve a salir al final.'),
    /** Where the title is not the count, because something else has to be known. */
    each: w('Tap once for each note', 'Bate uma vez por nota', 'Da un toque por nota'),
    /** A line tapped on the drum as it goes by. */
    tap: {
      label: w('Tap it', 'Bate', 'Tócalo'),
      won: w('You tapped it in time', 'Bateste a tempo', 'Lo has tocado a tiempo'),
    },
    /** A line played as it goes by. */
    time: {
      label: w('With the beat', 'Com a pulsação', 'Con el pulso'),
      won: w('You read it in time', 'Leste a tempo', 'La has leído a tiempo'),
    },
    count,
    between,
    /** The same, where one bar alone would leave next to nothing to count. */
    bars: w('Count two bars, then play', 'Conta dois compassos e toca', 'Cuenta dos compases y toca'),
    /** With the microphone on: the app stops counting, to hear a real instrument. */
    quiet: w(
      'Then the count goes quiet, and it listens.',
      'Depois a contagem cala-se, para te ouvir.',
      'Luego la cuenta calla, para oírte.',
    ),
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
