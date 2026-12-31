/**
 * Which lesson section a missed question sends the learner back to ("Re-read
 * ›" on the result screen, and the check's pointer after a first miss, W4b).
 * Exercises carry no link to a concept, so it is the concept whose title and
 * explanation share the most content words with the question (its prompt
 * and explanation) and its answer, in the language the lesson is shown in.
 *
 * Ties — common on statement-style stems ("Which statement is true?") —
 * go to the concept most specific to the keyed answer: the answer's words
 * that the concept shares, each weighted by how few concepts use it (a word
 * only one concept uses counts 1, one that three use counts ⅓). Only then
 * the earlier concept; a question that shares nothing goes to the first. A
 * heuristic, pinned on real lessons by its test.
 */
import type { CurriculumConcept } from '../../../core/types/curriculum';

// Function words that carry no topic (EN / PT / ES); words of < 4 letters are skipped anyway.
const STOP = new Set([
  // en
  'this', 'that', 'these', 'those', 'which', 'what', 'when', 'where', 'with', 'from', 'into', 'than', 'then', 'they',
  'them', 'their', 'there', 'have', 'does', 'each', 'every', 'only', 'also', 'more', 'most', 'much', 'many', 'some',
  'other', 'about', 'between', 'because', 'would', 'could', 'should', 'your', 'yours', 'make', 'makes', 'note', 'notes',
  'true', 'statement', 'following', 'called', 'name', 'like', 'just', 'same', 'used', 'uses', 'using',
  // pt
  'esta', 'este', 'isto', 'essa', 'esse', 'qual', 'quais', 'quando', 'onde', 'como', 'para', 'pela', 'pelo', 'pelas',
  'pelos', 'entre', 'porque', 'mais', 'muito', 'muitos', 'cada', 'todo', 'toda', 'todos', 'todas', 'também', 'sobre',
  'outra', 'outro', 'nota', 'notas', 'afirmação', 'verdadeira', 'seguinte', 'chama', 'mesmo', 'mesma', 'teu', 'tua',
  // es
  'esto', 'cual', 'cuál', 'cuáles', 'cuando', 'donde', 'dónde', 'cómo', 'para', 'entre', 'porque', 'más', 'mucho',
  'muchos', 'cada', 'todos', 'todas', 'también', 'sobre', 'otra', 'otro', 'afirmación', 'verdadera', 'siguiente',
  'llama', 'mismo', 'misma', 'notas',
]);

export function contentWords(text: string): Set<string> {
  const words = text.toLowerCase().match(/[\p{L}\p{N}#♯♭]+/gu) ?? [];
  return new Set(words.filter((w) => w.length >= 4 && !STOP.has(w)));
}

/**
 * Questions whose words are nearer to another part of their lesson than to the
 * one that teaches them: the part to read, counted from 1 as the lesson does.
 */
const TAUGHT_IN: Readonly<Record<string, number>> = {
  l1u1m1g1: 2,
  l1u2m1g2: 3,
  l2u6m2g1: 1,
  l2u6m2g2: 1,
  l3u10m1g3: 2,
  l3u11m2g1: 3,
  l3u11m4g2: 2,
  l4u12m2g1: 3,
  l4u12m2g4: 2,
  l4u12m3g2: 3,
  l4u13m3e3: 1,
  l4u13m4e3: 3,
  l4u13m4g5: 2,
  l4u14m2e1: 1,
  l4u14m2e3: 4,
  l5u16m3g1: 2,
  l5u17m1g2: 1,
  l6u19m4e2: 3,
  l6u20m1e3: 3,
  l7u22m5g3: 1,
  l7u23m4g1: 2,
  l7u23m5g6: 3,
  l8u25m2g2: 3,
  l8u26m1g1: 2,
  l8u26m2g3: 1,
  l8u26m3g2: 2,
  l8u27m1g4: 2,
  l8u27m2e1: 1,
  l8u27m4g1: 3,
  l8u27m4g4: 2,
  l8u27m3g4: 3,
};

/** The concept index (0-based) a question is about, by its id where its words mislead; `answer` is the keyed answer, in words. */
export function conceptForQuestion(
  question: string,
  module: { concepts: readonly Pick<CurriculumConcept, 'title' | 'explanation'>[] },
  answer = '',
  id = '',
): number {
  const known = TAUGHT_IN[id];
  if (known && known <= module.concepts.length) return known - 1;
  const q = contentWords(`${question} ${answer}`);
  const a = contentWords(answer);
  const sets = module.concepts.map((c) => contentWords(`${c.title} ${c.title} ${c.explanation}`));
  const usedBy = (w: string) => sets.filter((s) => s.has(w)).length;
  let best = 0;
  let bestScore = 0;
  let bestSpecific = 0;
  sets.forEach((words, i) => {
    let score = 0;
    for (const w of q) if (words.has(w)) score++;
    let specific = 0;
    for (const w of a) if (words.has(w)) specific += 1 / usedBy(w);
    if (score > bestScore || (score === bestScore && score > 0 && specific > bestSpecific + 1e-9)) {
      best = i;
      bestScore = score;
      bestSpecific = specific;
    }
  });
  return best;
}
