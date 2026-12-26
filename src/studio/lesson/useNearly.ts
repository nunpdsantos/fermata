import { useWords } from '../words';
import type { Judged } from './pulse';

/** A tap this near its beat says nothing about early or late. */
const EVEN = 0.08;
/** What went wrong, when it is one thing: how many were missing or too many, or which way they fell. */
export function slipOf({ hits, asked }: Judged) {
  if (!hits.length) return 'none';
  const by = hits.length - asked;
  if (by) return by;
  const loose = hits.filter((h) => !h.ok && Math.abs(h.off) > EVEN);
  if (!loose.length) return undefined;
  const early = loose.filter((h) => h.off < 0).length;
  return early === loose.length ? 'early' : early ? 'both' : 'late';
}

/** What a rhythm that did not come out is told: once more, and why, in as few words as there are. */
export function useNearly() {
  const { w } = useWords();
  return (read: Judged | null): { title: string; why?: string } => {
    const slip = read ? slipOf(read) : 'none';
    if (slip === 'none')
      return {
        title: w('Nothing yet. Once more', 'Ainda nada. Mais uma vez', 'Aún nada. Otra vez'),
        why: w(
          'After the count, it is your turn.',
          'Depois da contagem, é a tua vez.',
          'Tras la cuenta, te toca a ti.',
        ),
      };
    const title = w('Nearly. Once more', 'Quase. Mais uma vez', 'Casi. Otra vez');
    if (typeof slip === 'number') {
      const n = Math.abs(slip);
      return {
        title,
        why:
          slip < 0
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
}
