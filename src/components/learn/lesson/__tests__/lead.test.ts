/** The sentence a part of a lesson opens with, and the rest under "Read more". */
import { describe, it, expect } from 'vitest';
import { splitLead } from '../lead';
import { CURRICULUM_LEVELS } from '../../../../core/constants/curriculum';

const explanations = CURRICULUM_LEVELS.flatMap((l) => l.units).flatMap((u) => u.modules).flatMap((m) => m.concepts.map((c) => c.explanation));

describe('splitLead', () => {
  it.each([
    ['One thing. Another thing.', 'One thing.', 'Another thing.'],
    ['Only one sentence.', 'Only one sentence.', ''],
    ['Compare major vs. Minor here. Then listen.', 'Compare major vs. Minor here.', 'Then listen.'],
    ['It is called "tonic." The rest follows.', 'It is called "tonic."', 'The rest follows.'],
    ['The same motion as IV → V. The drama is above.', 'The same motion as IV → V.', 'The drama is above.'],
    ['No 2.º grau, a nota desce. É assim.', 'No 2.º grau, a nota desce.', 'É assim.'],
    ['¿Qué es? ¡Escucha!', '¿Qué es?', '¡Escucha!'],
  ])('%s', (text, lead, rest) => {
    expect(splitLead(text)).toEqual({ lead, rest });
  });

  it('loses no word of any lesson', () => {
    expect(explanations.length).toBeGreaterThan(300);
    for (const text of explanations) {
      const { lead, rest } = splitLead(text);
      expect(`${lead} ${rest}`.split(/\s+/).join(' ').trim()).toBe(text.split(/\s+/).join(' ').trim());
    }
  });
});
