import { useState, type ReactNode } from 'react';
import type { Card } from '../lesson/cards';
import { pile, strummed, type Place } from '../lesson/chords';
import { kindOptions } from '../lesson/kindOptions';
import { PadLine } from '../lesson/PadLine';
import { PadTime } from '../lesson/PadTime';
import type { StepProps } from '../lesson/parts';
import { GAP } from '../lesson/pulse';
import { Reach } from '../lesson/Reach';
import { InTime, Quiz } from '../lesson/reading';
import { along, KIND, type Kind } from '../lesson/sounds';
import { signed, spell, write } from '../lesson/spelling';
import { Stack } from '../lesson/Stack';
import { useCadences } from '../lesson/useCadences';
import { useChords } from '../lesson/useChords';
import { useIntervals } from '../lesson/useIntervals';
import { useKeyNames } from '../lesson/useKeyNames';
import { useInside, useModes } from '../lesson/useModes';
import { useOctave } from '../lesson/useOctave';
import { usePhrases } from '../lesson/usePhrases';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import { flatsOf, pc, seeded, WHITE } from './make';
import {
  BUILT,
  FOURS,
  majorHome,
  minorHome,
  scaleOn,
  THREES,
  type Chord,
  type ChordKind,
  type Exercise,
  type Scale,
  type ScaleKind,
} from './makeBuilt';
import type { Screens } from './Practice';
import type { BuildStep } from './skills';
import { seedOf } from './seeds';

const PACES = [60 / 60, 60 / 50, 60 / 42];
/** As the chords of a major key are numbered: small letters for the minor ones, and a ring for the diminished one. */
const ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const SEVENTHS: Partial<Record<ChordKind, string>> = { major7: 'maj7', minor7: 'm7', dominant: '7' };
const lower = (text: string) => text.replace(/^\p{L}/u, (c) => c.toLowerCase());
/** The white key on the same line or space. */
const plain = (n: number, flats: readonly number[]) =>
  WHITE.includes(pc(n)) ? n : flats.includes(pc(n)) ? n + 1 : n - 1;

/** A step of "Chords and scales": what to build on the instrument, and what to tell by eye. */
export function useBuilding(step: BuildStep, player: Player): Screens {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const { piano, major, minor, dim, name: chordName, shape, hear: ring } = useChords(player);
  const gaps = useIntervals(player);
  const keyName = useKeyNames();
  const modes = useModes();
  const inside = useInside();
  const cadence = useCadences();
  const octave = useOctave(player);
  const [made] = useState(() => BUILT[step](seeded(seedOf('build.' + step))));

  const at = (n: number, flats: readonly number[] = []) => noteName(spell(n, flats));
  const no = w('No, ', 'Não, ', 'No, ');
  /** Said of a note that was pressed where the one that does not belong was asked for. */
  const belongs = (note: string) => w(`${note} belongs here.`, `O ${note} está certo.`, `${note} está bien.`);
  const another = w('Another one', 'Outra', 'Otra');
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  const from = w(' from ', ' desde o ', ' desde ');
  /** Notes with their names under them. */
  const lettered = (notes: readonly number[], flats: readonly number[], signature?: number) =>
    write({ notes, flats, signature }).map((x) => ({ ...x, name: at(x.n!, flats) }));
  const line = (card: Card, finished?: () => void) => {
    const all = (card.shown ?? card.notes).map((x) => octave.tone(x.n));
    player.line('card', all, { gap: all.length > 5 ? 0.36 : 0.55, ring: 0.5 }, finished);
  };

  // ---- Scales, by name. ----
  const called: Record<ScaleKind, string> = {
    ...modes,
    minor: w('Natural minor', 'Menor natural', 'Menor natural'),
    penta: w('Pentatonic', 'Pentatónica', 'Pentatónica'),
    pentaMinor: w('Minor pentatonic', 'Pentatónica menor', 'Pentatónica menor'),
    blues: 'Blues',
    fiveMajor: modes.major,
    fiveMinor: modes.minor,
  };
  /** "G major", "D Dorian", "A minor pentatonic". */
  const scaleName = ({ root, kind, flats }: Pick<Scale, 'root' | 'kind' | 'flats'>) => {
    const home = at(root, flats);
    const word = kind === 'minor' ? modes.minor : called[kind];
    if (kind === 'penta' || kind === 'pentaMinor')
      return w(`${home} ${lower(word)}`, `${word} de ${home}`, `${word} de ${home}`);
    if (kind === 'blues')
      return w(`${home} blues scale`, `Escala de blues de ${home}`, `Escala de blues de ${home}`);
    // In English a mode keeps its capital: it is the name of a people.
    const proper = kind === 'dorian' || kind === 'phrygian' || kind === 'lydian' || kind === 'mixolydian';
    return `${home} ${proper ? w(word, lower(word), lower(word)) : lower(word)}`;
  };
  const why: Record<ScaleKind, string> = {
    major: w('Half steps: 3 to 4, and 7 to 8.', 'Meios-tons: do 3 ao 4 e do 7 ao 8.', 'Semitonos: del 3 al 4 y del 7 al 8.'),
    minor: w('Half steps: 2 to 3, and 5 to 6.', 'Meios-tons: do 2 ao 3 e do 5 ao 6.', 'Semitonos: del 2 al 3 y del 5 al 6.'),
    harmonic: w('Minor, with the 7th note raised.', 'Menor, com a 7.ª nota mais alta.', 'Menor, con la 7.ª nota más alta.'),
    melodic: w('Minor, with the 6th and 7th raised.', 'Menor, com a 6.ª e a 7.ª mais altas.', 'Menor, con la 6.ª y la 7.ª más altas.'),
    penta: w('Major, without its 4th and 7th.', 'Maior, sem a 4.ª nem a 7.ª.', 'Mayor, sin la 4.ª ni la 7.ª.'),
    pentaMinor: w('Minor, without its 2nd and 6th.', 'Menor, sem a 2.ª nem a 6.ª.', 'Menor, sin la 2.ª ni la 6.ª.'),
    blues: w('Five notes, and a blue one.', 'Cinco notas, e uma “blue”.', 'Cinco notas, y una “blue”.'),
    fiveMajor: w('From 1 to 3, four half steps.', 'Do 1 ao 3, quatro meios-tons.', 'Del 1 al 3, cuatro semitonos.'),
    fiveMinor: w('From 1 to 3, three half steps.', 'Do 1 ao 3, três meios-tons.', 'Del 1 al 3, tres semitonos.'),
    dorian: w('Minor, with the 6th note raised.', 'Menor, com a 6.ª nota mais alta.', 'Menor, con la 6.ª nota más alta.'),
    phrygian: w('Minor, with the 2nd note lowered.', 'Menor, com a 2.ª nota mais baixa.', 'Menor, con la 2.ª nota más baja.'),
    lydian: w('Major, with the 4th note raised.', 'Maior, com a 4.ª nota mais alta.', 'Mayor, con la 4.ª nota más alta.'),
    mixolydian: w('Major, with the 7th note lowered.', 'Maior, com a 7.ª nota mais baixa.', 'Mayor, con la 7.ª nota más baja.'),
  }; // prettier-ignore
  const play = (s: Scale) => {
    const it = scaleName(s);
    if (s.notes[0] > s.root) return w('Come down in ', 'Desce em ', 'Baja en ') + it;
    if (s.kind === 'major' || s.kind === 'minor')
      return w(`Play the ${it} scale`, `Toca a escala de ${it}`, `Toca la escala de ${it}`);
    if (s.kind === 'fiveMajor' || s.kind === 'fiveMinor')
      return w('Play the first 5 of ', 'Toca as 5 primeiras de ', 'Toca las 5 primeras de ') + it;
    return w('Play ', 'Toca ', 'Toca ') + it;
  };
  const STEP: Record<number, string> = {
    1: w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono'),
    2: w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    3: w('Go up three half steps', 'Sobe três meios-tons', 'Sube tres semitonos'),
    [-1]: w('Go down a half step', 'Desce meio-tom', 'Baja un semitono'),
    [-2]: w('Go down a whole step', 'Desce um tom', 'Baja un tono'),
  };

  // ---- Chords, by name. ----
  const kinds: Record<Kind, string> = {
    major,
    minor,
    dim,
    aug: w('augmented', 'aumentado', 'aumentado'),
  };
  /** "D minor", "Dm7". */
  const full = ({ root, kind, flats }: Chord) =>
    at(root, flats) + (kind in SEVENTHS ? SEVENTHS[kind] : ' ' + kinds[kind as Kind]);
  /** The same on a button: the word goes under the note. */
  const button = (chord: Chord) =>
    chord.kind in SEVENTHS
      ? { label: full(chord) }
      : {
          label: (
            <>
              {at(chord.root, chord.flats)}
              <small>{kinds[chord.kind as Kind]}</small>
            </>
          ),
          said: full(chord),
        };
  const view = ({ kind }: Chord) => (kind in SEVENTHS ? FOURS : THREES);
  const made3: Record<ChordKind, string> = {
    major: w('4 half steps, then 3.', '4 meios-tons, depois 3.', '4 semitonos, luego 3.'),
    minor: w('3 half steps, then 4.', '3 meios-tons, depois 4.', '3 semitonos, luego 4.'),
    dim: w('3 half steps, and 3 more.', '3 meios-tons, e mais 3.', '3 semitonos, y 3 más.'),
    aug: w('4 half steps, and 4 more.', '4 meios-tons, e mais 4.', '4 semitonos, y 4 más.'),
    major7: w('A major chord with a major 7th.', 'Um acorde maior com uma 7.ª maior.', 'Un acorde mayor con una 7.ª mayor.'),
    minor7: w('A minor chord with a minor 7th.', 'Um acorde menor com uma 7.ª menor.', 'Un acorde menor con una 7.ª menor.'),
    dominant: w('A major chord with a minor 7th.', 'Um acorde maior com uma 7.ª menor.', 'Un acorde mayor con una 7.ª menor.'),
  }; // prettier-ignore
  const over = [
    '',
    w('1st inversion: the 3rd is lowest.', '1.ª inversão: a 3.ª em baixo.', '1.ª inversión: la 3.ª abajo.'),
    w('2nd inversion: the 5th is lowest.', '2.ª inversão: a 5.ª em baixo.', '2.ª inversión: la 5.ª abajo.'),
  ];
  const of = w(' of ', ' de ', ' de ');
  const build = (chord: Chord, given: number, degree?: number, home?: number) => {
    if (degree)
      return (
        w('Build chord ', 'Constrói o acorde ', 'Construye el acorde ') +
        ROMAN[degree - 1] +
        of +
        at(home!, scaleOn(home!, 'major').flats)
      );
    if (given === 3) return w('Add the 7th: ', 'Junta a 7.ª: ', 'Añade la 7.ª: ') + full(chord);
    const low = at(chord.notes[0], chord.flats);
    return chord.position
      ? full(chord) + w(` with ${low} lowest`, ` com o ${low} em baixo`, ` con el ${low} abajo`)
      : w('Build ', 'Constrói ', 'Construye ') + full(chord);
  };

  // ---- Keys. ----
  const keyOf = (signature: number, dark?: boolean) =>
    dark ? `${keyName.minor(signature)} ${minor}` : `${keyName.major(signature)} ${major}`;
  /** The home chord of a key, note by note. */
  const home = (dark?: boolean) => (card: Card, finished?: () => void) => {
    const k = card.signature ?? card.circle?.at ?? 0;
    const n = dark ? minorHome(k) : majorHome(k);
    player.line(
      'card',
      [0, dark ? 3 : 4, 7, 0].map((x) => octave.tone((n > 6 ? n - 12 : n) + x)),
      { gap: 0.4, ring: 0.6 },
      finished,
    );
  };

  const chart = (chords: readonly Place[], hidden: readonly number[]) => ({
    notes: [],
    chart: { chords, names: chords.map(chordName), hidden },
  });
  const journey = ({ chart }: Card, finished?: () => void) =>
    player.phrase(
      'card',
      strummed(
        chart!.chords.map((c) => shape(c).notes),
        chart!.chords.map(() => 1.5),
        GAP,
        { guitar: !piano },
      ),
      finished,
    );

  /** One screen for each thing that can be asked. */
  function draw(x: Exercise): (props: StepProps) => ReactNode {
    switch (x.is) {
      case 'moves': {
        const ask = {
          step: ([a, b]: readonly [number, number]) => STEP[b - a] + from + at(a, x.flats),
          size: (pair: readonly [number, number]) => gaps.from(pair, x.flats),
          kind: ([a, b]: readonly [number, number]) =>
            w('Go up a ', 'Sobe uma ', 'Sube una ') + lower(gaps.wide[b - a]) + from + at(a, x.flats),
          relative: ([a]: readonly [number, number]) =>
            w('Play the relative minor of ', 'Toca a relativa menor de ', 'Toca la relativa menor de ') +
            at(a, x.flats),
        }[x.ask];
        const copy =
          x.ask === 'size'
            ? gaps.white
            : piano
              ? w(
                  'Black keys count too.',
                  'As teclas pretas também contam.',
                  'Las teclas negras también cuentan.',
                )
              : w('On the same string.', 'Na mesma corda.', 'En la misma cuerda.');
        return (props) => (
          <Reach
            {...props}
            label={say.find}
            copy={x.hint ? copy : undefined}
            asks={x.asks.map((pair) => ({ from: pair[0], to: pair[1], ask: ask(pair) }))}
            flats={x.flats}
            span={x.ask === 'step' ? undefined : { over: Math.max(12, ...x.asks.flat()) }}
            won={w('You found all five', 'Encontraste as cinco', 'Has encontrado las cinco')}
            hear={say.hear}
            // On the guitar a fifth is too many frets of one string to have in view.
            counted={x.ask === 'step' || (piano && x.ask !== 'size')}
          />
        );
      }
      case 'walk':
        return (props) => (
          <Reach
            {...props}
            label={w('Follow the path', 'Segue o caminho', 'Sigue el camino')}
            copy={w('Starting on ', 'A começar no ', 'Empezando en ') + at(x.line[0]) + '.'}
            asks={along(x.line).map((a) => ({ ...a, ask: STEP[a.to - a.from] }))}
            flats={x.flats}
            won={w('You got there', 'Chegaste ao fim', 'Has llegado al final')}
            hear={w('Hear it', 'Ouvir', 'Oírlo')}
            staff
            counted
          />
        );
      case 'climb': {
        const { scale, told, hint } = x;
        const falls = scale.notes[0] > scale.root;
        const because = falls
          ? w('Coming down, none is raised.', 'A descer, nenhuma sobe.', 'Al bajar, ninguna sube.')
          : why[scale.kind];
        return (props) => (
          <Reach
            {...props}
            label={falls ? w('Coming down', 'A descer', 'Hacia abajo') : w('Climb', 'Sobe', 'Sube')}
            copy={
              told
                ? w('Starting on ', 'A começar no ', 'Empezando en ') + at(scale.root, scale.flats) + '.'
                : hint
                  ? because
                  : undefined
            }
            asks={along(scale.notes).map((a) => ({ ...a, ask: told ? STEP[a.to - a.from] : play(scale) }))}
            flats={scale.flats}
            span={scale.span}
            won={scaleName(scale)}
            wonCopy={because}
            hear={w('Hear the scale', 'Ouvir a escala', 'Oír la escala')}
            staff
            counted={told}
          />
        );
      }
      case 'pairs': {
        const half = w('Half step', 'Meio-tom', 'Semitono');
        const whole = w('Whole step', 'Tom', 'Tono');
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={
              x.ask === 'step' ? w('Half or whole step?', 'Meio-tom ou tom?', '¿Semitono o tono?') : gaps.ask
            }
            copy={
              x.ask === 'size'
                ? gaps.count
                : x.ask === 'kind' &&
                  w('Count the half steps.', 'Conta os meios-tons.', 'Cuenta los semitonos.')
            }
            cards={x.cards.map(({ pair, flats, from }): Card => {
              const wide = pair[1] - pair[0];
              const it =
                wide === 1
                  ? w('a half step', 'meio-tom', 'un semitono')
                  : w('a whole step', 'um tom', 'un tono');
              return {
                notes: write({ notes: pair, flats }),
                shown: lettered(pair, flats),
                span: { over: 14 },
                ...(x.ask === 'size'
                  ? gaps.card(pair, from)
                  : x.ask === 'kind'
                    ? gaps.widths(from, wide)
                    : {
                        options: [{ label: w('Half', half, half) }, { label: w('Whole', whole, whole) }],
                        right: from.indexOf(wide),
                        yes: say.yes + it,
                        no: no + it,
                      }),
              };
            })}
            hear={gaps.hear}
            more={say.two}
            named
          />
        );
      }
      case 'wrong':
        return (props) => (
          <Quiz
            {...props}
            label={say.find}
            cards={x.cards.map(({ scale, whole, notes, flats, right }): Card => {
              // The two by name: it is not the note one tapped that is spoken of.
              const it =
                at(notes[right], flats) +
                w(' should be ', ' devia ser ', ' debería ser ') +
                at(whole[right], scale.flats);
              return {
                ask:
                  w('Tap what is not in ', 'Carrega na que não é de ', 'Pulsa la que no es de ') +
                  scaleName(scale),
                notes: write({ notes, flats }),
                shown: lettered(whole, scale.flats),
                right,
                yes: say.yes + it,
                no: no + it,
                fits: (i) => belongs(at(whole[i], scale.flats)),
                span: scale.span,
              };
            })}
            hear={line}
            more={another}
            named
          />
        );
      case 'tells':
        return (props) => (
          <Quiz
            {...props}
            label={say.find}
            cards={x.cards.map(({ scale, plain, notes, right }): Card => {
              const it = inside(called[scale.kind]);
              return {
                ask:
                  w('Tap what is not in ', 'Carrega na que não é de ', 'Pulsa la que no es de ') +
                  scaleName({ ...scale, kind: plain }),
                notes: write({ notes, flats: scale.flats }),
                shown: lettered(notes, scale.flats),
                right,
                yes: w('Yes, that makes it ', 'Sim, e isso fá-lo ', 'Sí, y eso lo hace ') + it,
                no: w('No, this makes it ', 'Não, esta é que o faz ', 'No, esta lo hace ') + it,
                fits: (i) => belongs(at(notes[i], scale.flats)),
                span: scale.span,
              };
            })}
            hear={line}
            more={another}
            named
          />
        );
      case 'scales': {
        const two = x.from.length === 2;
        const has = (k: ScaleKind) => x.from.includes(k);
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={
              two
                ? w('Major or minor?', 'Maior ou menor?', '¿Mayor o menor?')
                : has('dorian')
                  ? w('Which mode is it?', 'Que modo é?', '¿Qué modo es?')
                  : w('Which scale is it?', 'Que escala é?', '¿Qué escala es?')
            }
            copy={
              two
                ? w('The third note tells.', 'A terceira nota diz.', 'Lo dice la tercera nota.')
                : has('melodic')
                  ? w('Look at the 6th and the 7th.', 'Repara na 6.ª e na 7.ª.', 'Fíjate en la 6.ª y la 7.ª.')
                  : has('blues')
                    ? w('Count the notes first.', 'Conta primeiro as notas.', 'Cuenta primero las notas.')
                    : has('dorian')
                      ? w('One note gives it away.', 'Uma nota denuncia-o.', 'Una nota lo delata.')
                      : w(
                          'Look at the 3rd and the 7th.',
                          'Repara na 3.ª e na 7.ª.',
                          'Fíjate en la 3.ª y la 7.ª.',
                        )
            }
            cards={x.cards.map((scale): Card => ({
              notes: write({ notes: scale.notes, flats: scale.flats }),
              shown: lettered(scale.notes, scale.flats),
              options: x.from.map((k) => ({ label: called[k] })),
              right: x.from.indexOf(scale.kind),
              yes: say.yes + scaleName(scale),
              no: no + scaleName(scale),
              span: scale.span,
            }))}
            hear={line}
            more={another}
            named
            wordy={!two}
          />
        );
      }
      case 'keys':
        return (props) => (
          <Quiz
            {...props}
            label={x.round ? w('Same signs', 'Mesmos sinais', 'Mismos signos') : say.look}
            ask={
              x.minor
                ? w('Which minor key is this?', 'Que tonalidade menor é?', '¿Qué tonalidad menor es?')
                : w('Which major key is this?', 'Que tonalidade maior é?', '¿Qué tonalidad mayor es?')
            }
            copy={
              x.minor &&
              w(
                'Three half steps below the major.',
                'Três meios-tons abaixo da maior.',
                'Tres semitonos por debajo de la mayor.',
              )
            }
            cards={x.cards.map(({ signature, from }): Card => {
              const n = x.minor ? minorHome(signature) : majorHome(signature);
              const name = x.minor ? keyName.minor : keyName.major;
              return {
                ...(x.round
                  ? {
                      ask:
                        w('Which minor goes with ', 'A relativa menor de ', '¿La relativa menor de ') +
                        keyName.major(signature) +
                        '?',
                      notes: [],
                      circle: { at: signature, center: name(signature) + 'm' },
                    }
                  : {
                      notes: [{ n: 0, hidden: true }],
                      shown: [{ n, name: name(signature), flat: signature < 0 }],
                    }),
                signature,
                options: from.map((k) => ({ label: name(k) + (x.minor ? 'm' : '') })),
                right: from.indexOf(signature),
                yes: say.yes + keyOf(signature, x.minor),
                no: no + keyOf(signature, x.minor),
              };
            })}
            hear={home(x.minor)}
            more={w('Another key', 'Outra tonalidade', 'Otra tonalidad')}
            named={!x.round}
          />
        );
      case 'needs':
        return (props) => (
          <Quiz
            {...props}
            label={say.find}
            cards={x.cards.map(({ signature, notes, right }): Card => {
              const sign = signature < 0 ? '♭' : '♯';
              const mended = notes.map((n, i) => (i === right ? n + signature : n));
              const shown = lettered(mended, flatsOf(signature) ?? []);
              return {
                ask: w(
                  `Tap what needs a ${sign} in ${keyOf(signature)}`,
                  `Qual leva ${sign} em ${keyOf(signature)}?`,
                  `¿Cuál lleva ${sign} en ${keyOf(signature)}?`,
                ),
                notes: write({ notes }),
                shown,
                right,
                yes: say.yes + shown[right].name,
                no: say.here(shown[right].name),
              };
            })}
            hear={line}
            more={another}
            named
          />
        );
      case 'signs': {
        const list = (k: number) =>
          signed(k)
            .map((n) => at(n, flatsOf(k)))
            .join(' ');
        return (props) => (
          <Quiz
            {...props}
            label={w('Key signatures', 'Armações de clave', 'Armaduras')}
            copy={w(
              'Half steps only from 3 to 4 and from 7 to 8.',
              'Meios-tons só de 3 para 4 e de 7 para 8.',
              'Semitonos solo de 3 a 4 y de 7 a 8.',
            )}
            cards={x.cards.map(({ signature, from }): Card => {
              const { notes, flats, span } = scaleOn(majorHome(signature), 'major');
              return {
                ask: w('What changes in ', 'O que muda em ', '¿Qué cambia en ') + keyOf(signature) + '?',
                notes: write({ notes: notes.map((n) => plain(n, flats)) }),
                shown: lettered(notes, flats),
                options: from.map((k) => ({ label: list(k) })),
                right: from.indexOf(signature),
                yes: say.yes + list(signature),
                no: no + list(signature),
                span,
              };
            })}
            hear={line}
            more={another}
            named
            wordy
          />
        );
      }
      case 'stack': {
        // Only as much of the instrument as these need: its keys are wider then.
        const all = x.rounds.flatMap((r) => r.chord.notes);
        const span = { under: Math.max(0, -Math.min(...all)), over: Math.max(12, ...all) };
        return (props) => (
          <Stack
            {...props}
            label={w('Build it', 'Constrói-o', 'Constrúyelo')}
            rounds={x.rounds.map(({ chord, given = 0, degree, home }) => ({
              ask: build(chord, given, degree, home),
              copy: x.hint ? (chord.position ? over[chord.position] : made3[chord.kind]) : undefined,
              given: chord.notes.slice(0, given),
              want: chord.notes.slice(given),
              chord: chord.notes,
              flats: chord.flats,
              won: full(chord),
              wonCopy: chord.notes.map((n) => at(n, chord.flats)).join(' '),
            }))}
            span={span}
            more={more}
          />
        );
      }
      case 'chords': {
        const turned = x.cards.some((c) => c.chord.position);
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord is it?', 'Que acorde é?', '¿Qué acorde es?')}
            copy={
              turned
                ? w(
                    'Here it is the note above the wide gap.',
                    'Aqui é a nota acima do espaço largo.',
                    'Aquí es la nota sobre el hueco ancho.',
                  )
                : w(
                    'Stacked like this, the lowest note names it.',
                    'Empilhado assim, a nota de baixo dá o nome.',
                    'Apilado así, la nota de abajo le da nombre.',
                  )
            }
            cards={x.cards.map(({ chord, from }): Card => ({
              notes: [pile(chord.notes, chord.flats)],
              options: from.map(button),
              right: from.findIndex((c) => pc(c.root) === pc(chord.root) && c.kind === chord.kind),
              yes: say.yes + full(chord),
              no: no + full(chord),
              span: view(chord),
            }))}
            hear={ring}
            more={more}
            wordy
          />
        );
      }
      case 'kinds': {
        const some = Object.fromEntries(x.from.map((k) => [k, KIND[k]])) as Record<Kind, readonly number[]>;
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which kind is it?', 'De que tipo é?', '¿De qué tipo es?')}
            copy={w('Count the half steps.', 'Conta os meios-tons.', 'Cuenta los semitonos.')}
            cards={x.cards.map((chord): Card => ({
              notes: [pile(chord.notes, chord.flats)],
              options: kindOptions(some, kinds),
              right: x.from.indexOf(chord.kind as Kind),
              yes: say.yes + full(chord),
              no: no + full(chord),
              span: THREES,
            }))}
            hear={ring}
            more={more}
          />
        );
      }
      case 'positions': {
        const turnedOver = w('inversion', 'inversão', 'inversión');
        const names = [
          [w('Root', 'Estado', 'Estado'), w('position', 'fundamental', 'fundamental')],
          [w('1st', '1.ª', '1.ª'), turnedOver],
          [w('2nd', '2.ª', '2.ª'), turnedOver],
        ];
        const position = (i: number) => lower(names[i].join(' '));
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which position is it?', 'Em que posição está?', '¿En qué posición está?')}
            copy={w(
              'Is there a wide gap, and where?',
              'Há um espaço largo? Onde?',
              '¿Hay un hueco ancho? ¿Dónde?',
            )}
            cards={x.cards.map((chord): Card => ({
              notes: [pile(chord.notes, chord.flats)],
              options: names.map(([label, small], i) => ({
                label: (
                  <>
                    {label}
                    <small>{small}</small>
                  </>
                ),
                said: position(i),
              })),
              right: chord.position,
              yes: say.yes + position(chord.position),
              no: no + position(chord.position),
              span: THREES,
            }))}
            hear={ring}
            more={more}
            wordy
          />
        );
      }
      case 'degrees': {
        // While there are only three, the scale is there to count along.
        const three = new Set(x.cards.map((c) => c.degree)).size === 3;
        return (props) => (
          <Quiz
            {...props}
            label={say.look}
            copy={
              three
                ? w(
                    'IV: on the 4th note. V: on the 5th.',
                    'IV: na 4.ª nota. V: na 5.ª.',
                    'IV: en la 4.ª nota. V: en la 5.ª.',
                  )
                : undefined
            }
            cards={x.cards.map(({ home, degree, chord, from, degrees }): Card => {
              const scale = scaleOn(home, 'major');
              const tonic = at(home, scale.flats);
              return {
                ask: x.back
                  ? w(
                      `Which chord of ${tonic} is it?`,
                      `Que acorde de ${tonic} é?`,
                      `¿Qué acorde de ${tonic} es?`,
                    )
                  : w('Which is chord ', 'Qual é o acorde ', '¿Cuál es el ') +
                    ROMAN[degree - 1] +
                    of +
                    tonic +
                    '?',
                notes: x.back
                  ? [pile(chord.notes, chord.flats)]
                  : three
                    ? lettered(scale.notes, scale.flats)
                    : write({ notes: [plain(scale.root, scale.flats)] }),
                shown: [pile(chord.notes, chord.flats)],
                options: x.back ? degrees.map((d) => ({ label: ROMAN[d - 1] })) : from.map(button),
                right: degrees.indexOf(degree),
                yes: say.yes + (x.back ? ROMAN[degree - 1] : full(chord)),
                no: no + (x.back ? ROMAN[degree - 1] : full(chord)),
                span: THREES,
              };
            })}
            hear={ring}
            more={more}
            named={three}
            wordy={!x.back}
          />
        );
      }
      case 'tops':
        return (props) => (
          <Quiz
            {...props}
            label={say.fill}
            cards={x.cards.map(({ chord, from }): Card => ({
              ask: w('What is the 7th of ', 'Qual é a 7.ª de ', '¿Cuál es la 7.ª de ') + full(chord) + '?',
              notes: [pile(chord.notes.slice(0, 3), chord.flats)],
              shown: [pile(chord.notes, chord.flats)],
              options: from.map((n) => ({ label: at(n, chord.flats) })),
              right: from.indexOf(chord.notes[3]),
              yes: say.yes + at(chord.notes[3], chord.flats),
              no: no + at(chord.notes[3], chord.flats),
              span: FOURS,
            }))}
            hear={ring}
            more={more}
          />
        );
      case 'cadences':
      case 'endings': {
        const ends = ['authentic', 'plagal', 'half', 'deceptive'] as const;
        return (props) => (
          <Quiz
            {...props}
            label={w('Cadences', 'Cadências', 'Cadencias')}
            ask={w('How does it end?', 'Como acaba?', '¿Cómo acaba?')}
            copy={x.is === 'cadences' && w('Home is ', 'A casa é ', 'La casa es ') + chordName(1) + '.'}
            cards={
              x.is === 'cadences'
                ? x.cards.map(({ kind, chords }): Card => ({
                    ...chart(chords, []),
                    options: ends.map((k) => ({ label: cadence[k] })),
                    right: ends.indexOf(kind),
                    yes: say.yes + lower(cadence[kind]),
                    no: no + lower(cadence[kind]),
                  }))
                : x.cards.map(({ kind, chords, hidden, from }): Card => ({
                    ...chart(chords, [hidden]),
                    ask:
                      w(
                        `${cadence[kind]} cadence: `,
                        `Cadência ${lower(cadence[kind])}: `,
                        kind === 'half' ? 'Semicadencia: ' : `Cadencia ${lower(cadence[kind])}: `,
                      ) + w('which chord?', 'que acorde?', '¿qué acorde?'),
                    options: from.map((c) => ({ label: chordName(c) })),
                    right: from.indexOf(chords[hidden]),
                    yes: say.yes + chordName(chords[hidden]),
                    no: no + chordName(chords[hidden]),
                  }))
            }
            hear={journey}
            more={another}
            wordy={x.is === 'cadences'}
          />
        );
      }
      case 'pads':
        return (props) =>
          x.timed ? (
            <PadTime
              {...props}
              label={say.time.label}
              ask={w('Press once in every bar', 'Um toque por compasso', 'Un toque por compás')}
              line={x.line}
              pads={x.pads}
              won={w('Eight bars, all in time', 'Oito compassos, a tempo', 'Ocho compases, a tiempo')}
            />
          ) : (
            <PadLine
              {...props}
              label={w('Chord by chord', 'Acorde a acorde', 'Uno a uno')}
              line={x.line}
              pads={x.pads}
              won={w('Home again', 'Outra vez em casa', 'Otra vez en casa')}
            />
          );
      case 'time':
        return (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={x.scales?.length === 1 ? scaleName(x.scales[0]) + '.' : undefined}
            tunes={x.tunes}
            paces={PACES}
            more={
              x.scales
                ? w('Another scale', 'Outra escala', 'Otra escala')
                : w('Another tune', 'Outra melodia', 'Otra melodía')
            }
            meter
            end
          />
        );
    }
  }
  return Object.fromEntries(Object.entries(made).map(([id, x]) => [id, draw(x)]));
}
