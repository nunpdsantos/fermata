/** Interval names in the lessons' checks, in the learner's language (Codex D012). */
import { describe, expect, it } from 'vitest';
import { INTERVAL_LABELS } from '../../../core/constants/chords';
import type { ExerciseDefinition } from '../../../core/types/exercise';
import { choicesForExercise, spelledIntervalName } from '../../../components/learn/exercises/exerciseHelpers';
import { validateAnswer } from '../../../components/learn/exercises/validateExercise';
import { intervalInSentence, translateInterval } from '../musicTerms';
import pt from '../../locales/pt.json';
import es from '../../locales/es.json';

const said =
  (texts: typeof pt) =>
  (key: string, o: Record<string, unknown> = {}) => {
    const text = key.split('.').reduce<unknown>((at, k) => (at as Record<string, unknown>)?.[k], texts);
    return String(text ?? key).replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(o[name]));
  };
const heard = (targetSemitones: number) =>
  ({
    id: 'x',
    prompt: '',
    config: { type: 'ear_training', mode: 'interval', root: 'C', targetSemitones },
  }) as unknown as ExerciseDefinition;

describe('interval names', () => {
  it('every one a check can offer has a Portuguese and a Spanish name', () => {
    const names = Object.entries(INTERVAL_LABELS)
      .filter(([n]) => n !== '0')
      .map(([, name]) => name);
    for (let n = 1; n <= 13; n++)
      for (let semitones = 0; semitones <= 22; semitones++) {
        const name = spelledIntervalName(n, semitones);
        if (name) names.push(name);
      }
    expect(names.length).toBeGreaterThan(40);
    for (const lang of ['pt', 'es'] as const)
      expect(
        names.filter((n) =>
          /\d(?:st|nd|rd|th)|Major|Minor|Perfect|Octave|Unison|Tritone/.test(translateInterval(n, lang)),
        ),
      ).toEqual([]);
  });
  it('as the Quiz says them', () => {
    expect(translateInterval('Minor 3rd', 'pt')).toBe('3.ª menor');
    expect(translateInterval('Perfect 4th', 'es')).toBe('4.ª justa');
    expect(translateInterval('Tritone', 'es')).toBe('Tritono');
    expect(translateInterval('Perfect Octave', 'pt')).toBe('Oitava');
    expect(translateInterval('Minor 3rd', 'en')).toBe('Minor 3rd');
  });
  it('the choices, and the correction, with its article', () => {
    const labels = choicesForExercise(heard(3), (k) => k, 'es').map((o) => o.label);
    expect(labels).toContain('3.ª menor');
    expect(labels.join(' ')).not.toMatch(/Major|Minor|Perfect/);
    expect(validateAnswer(heard(6).config, '5', said(es as typeof pt), 'es').explanation).toBe(
      'Era un tritono, no una 4.ª justa.',
    );
    expect(validateAnswer(heard(4).config, '4', said(pt), 'pt').explanation).toBe(
      'Correto! É uma 3.ª maior.',
    );
    expect(validateAnswer(heard(12).config, '7').explanation).toBe('That was an Octave, not a Perfect 5th.');
    expect(intervalInSentence('Uníssono', 'pt')).toBe('um uníssono');
  });
});
