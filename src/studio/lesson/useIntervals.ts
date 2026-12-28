import { useWords } from '../words';
import type { Card } from './cards';
import { sizeIn, sizeOf, type Pair } from './intervals';
import { FLATS } from './scales';
import { pairFlats, spell, write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import type { Player } from './usePlayer';

/** What intervals are called, how one is asked for, and a question about one. */
export function useIntervals(player: Player) {
  const { w, noteName } = useWords();
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames(FLATS);
  const { piano } = player;
  /** "3rd", on a button. */
  const short = (size: number) =>
    size === 8
      ? w('Octave', 'Oitava', 'Octava')
      : size + w(({ 2: 'nd', 3: 'rd' } as Record<number, string>)[size] ?? 'th', '.ª', '.ª');
  /** "a third", in a sentence. */
  const long = (size: number) =>
    [
      w('a second', 'uma segunda', 'una segunda'),
      w('a third', 'uma terceira', 'una tercera'),
      w('a fourth', 'uma quarta', 'una cuarta'),
      w('a fifth', 'uma quinta', 'una quinta'),
      w('a sixth', 'uma sexta', 'una sexta'),
      w('a seventh', 'uma sétima', 'una séptima'),
      w('an octave', 'uma oitava', 'una octava'),
    ][size - 2];
  /** "Go up a 3rd from C". */
  const from = (pair: Pair, flats: readonly number[] = pairFlats(pair)) => {
    const size = sizeIn(pair, flats);
    const it = size === 8 ? short(8).toLowerCase() : short(size);
    return (
      (pair[1] > pair[0] ? w('Go up ', 'Sobe ', 'Sube ') : w('Go down ', 'Desce ', 'Baja ')) +
      w(size === 8 ? 'an ' : 'a ', 'uma ', 'una ') +
      it +
      w(' from ', ' desde o ', ' desde ') +
      noteName(spell(pair[0], flats))
    );
  };
  /** The two notes with their names, over as many letters as it says; and without the second, whose name would be the answer. */
  const notes = (pair: Pair) => {
    const flats = pairFlats(pair);
    return write({ notes: pair, flats }).map((x) => ({ ...x, name: noteName(spell(x.n!, flats)) }));
  };
  const second = (pair: Pair) => notes(pair).map((x, i) => (i ? { ...x, name: undefined, hidden: true } : x));
  /** How far is it, to the eye or to the ear? */
  const card = (pair: Pair, sizes: readonly number[], byEar = false): Card => ({
    notes: byEar ? second(pair) : pair.map((n) => ({ n })),
    shown: notes(pair),
    options: sizes.map((s) => ({ label: short(s) })),
    right: sizes.indexOf(sizeOf(pair)),
    yes: say.yes + long(sizeOf(pair)),
    no: say.no + long(sizeOf(pair)),
  });
  /** By the half steps in them. */
  const wide: Record<number, string> = {
    1: w('Minor 2nd', '2.ª menor', '2.ª menor'),
    2: w('Major 2nd', '2.ª maior', '2.ª mayor'),
    3: w('Minor 3rd', '3.ª menor', '3.ª menor'),
    4: w('Major 3rd', '3.ª maior', '3.ª mayor'),
    5: short(4),
    6: w('Tritone', 'Trítono', 'Tritono'),
    7: short(5),
    8: w('Minor 6th', '6.ª menor', '6.ª menor'),
    9: w('Major 6th', '6.ª maior', '6.ª mayor'),
    10: w('Minor 7th', '7.ª menor', '7.ª menor'),
    11: w('Major 7th', '7.ª maior', '7.ª mayor'),
    12: short(8),
  };
  const lower = (text: string) => text.replace(/^\p{L}/u, (c) => c.toLowerCase());
  const hear = (pair: Card, finished?: () => void) =>
    player.line(
      'card',
      (pair.shown ?? pair.notes).map(({ n }) => octave.tone(n)),
      { gap: 0.7, ring: 0.8 },
      finished,
    );
  return {
    short,
    long,
    from,
    name,
    notes,
    second,
    card,
    hear,
    wide,
    /** What there is to choose from by half steps, and which it was. */
    widths: (from: readonly number[], n: number) => ({
      options: from.map((x) => ({ label: wide[x] })),
      right: from.indexOf(n),
      yes: say.yes + lower(wide[n]),
      no: w('No, ', 'Não, ', 'No, ') + lower(wide[n]),
    }),
    /** Every quiz about two notes. */
    quiz: { hear, named: true, more: say.two },
    ask: w('How far apart?', 'A que distância?', '¿A qué distancia?'),
    count: w('Count the lines and spaces.', 'Conta linhas e espaços.', 'Cuenta líneas y espacios.'),
    white: piano
      ? w('White keys only.', 'Só teclas brancas.', 'Solo teclas blancas.')
      : w('No sharps, no flats.', 'Sem sustenidos nem bemóis.', 'Sin sostenidos ni bemoles.'),
  };
}
