import { useState } from 'react';
import { useWords } from '../words';
import type { Judged } from './pulse';

/** A tap this near its beat says nothing about early or late. */
const EVEN = 0.08;
/** Every tap further than this from its beat: they were between the beats, not nearly on them. */
const APART = 0.22;
/** What went wrong, when it is one thing: how many were missing or too many, or which way they fell. */
export function slipOf({ hits, asked }: Judged) {
  if (!hits.length) return 'none';
  const by = hits.length - asked;
  if (by) return by;
  if (hits.every((h) => !h.ok && Math.abs(h.off) > APART)) return 'apart';
  const loose = hits.filter((h) => !h.ok && Math.abs(h.off) > EVEN);
  if (!loose.length) return undefined;
  const early = loose.filter((h) => h.off < 0).length;
  return early === loose.length ? 'early' : early ? 'both' : 'late';
}

/**
 * What a rhythm that did not come out is told: once more, and why, in as few
 * words as there are. `begin` starts a round, `soon` is a tap while it is still
 * time to listen: whoever tapped then is not told that nothing was heard.
 */
export function useNearly() {
  const { w } = useWords();
  const [early, setEarly] = useState(false);
  const say = (read: Judged | null): { title: string; why?: string } => {
    const slip = read ? slipOf(read) : 'none';
    if (slip === 'none')
      return {
        title: early
          ? w('Too soon. Once more', 'Cedo demais. Mais uma vez', 'Antes de tiempo. Otra vez')
          : w('Nothing yet. Once more', 'Ainda nada. Mais uma vez', 'Aún nada. Otra vez'),
        why: w(
          'After the count, it is your turn.',
          'Depois da contagem, é a tua vez.',
          'Tras la cuenta, te toca a ti.',
        ),
      };
    if (slip === 'apart')
      return {
        title: w('Not yet. Once more', 'Ainda não. Mais uma vez', 'Todavía no. Otra vez'),
        why: w(
          'Tap with the clicks, not between.',
          'Bate com os cliques, não entre eles.',
          'Toca con los clics, no entre ellos.',
        ),
      };
    const { kept, asked } = read!;
    // Less than half of it is not nearly: said as it is, and how much there was.
    if (kept * 2 < asked)
      return {
        title: w('Not yet. Once more', 'Ainda não. Mais uma vez', 'Todavía no. Otra vez'),
        why: w(
          `${kept} of ${asked} came in time.`,
          `${kept} de ${asked} a tempo.`,
          `${kept} de ${asked} a tiempo.`,
        ),
      };
    const title = w('Nearly. Once more', 'Quase. Mais uma vez', 'Casi. Otra vez');
    if (typeof slip === 'number') {
      const n = Math.abs(slip);
      const loose = read!.kept < read!.hits.length;
      return {
        title,
        why:
          slip < 0 && loose
            ? w(
                `${n} missing, and not all in time.`,
                `${n > 1 ? `Faltaram ${n}` : 'Faltou uma'}, e nem todas a tempo.`,
                `${n > 1 ? `Faltaron ${n}` : 'Faltó una'}, y no todas a tiempo.`,
              )
            : slip < 0
              ? w(
                  `${n} missing.`,
                  n > 1 ? `Faltaram ${n}.` : 'Faltou uma.',
                  n > 1 ? `Faltaron ${n}.` : 'Faltó una.',
                )
              : w(
                  `${n} too many.`,
                  n > 1 ? `${n} a mais.` : 'Uma a mais.',
                  n > 1 ? `${n} de más.` : 'Una de más.',
                ),
      };
    }
    const why = {
      early: w('A little early.', 'Um pouco cedo.', 'Un poco pronto.'),
      late: w('A little late.', 'Um pouco tarde.', 'Un poco tarde.'),
      both: w('Some early, some late.', 'Umas cedo, outras tarde.', 'Unas pronto, otras tarde.'),
    };
    return { title, why: slip && why[slip] };
  };
  return { say, soon: () => setEarly(true), begin: () => setEarly(false) };
}
