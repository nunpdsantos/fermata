import { useTranslation } from 'react-i18next';
import { toContentLanguage } from '../components/drill/drillText';
import type { Subject } from './session';
import type { Note, ScaleType } from '../core/types/music';
import { useAppStore } from '../state/store';
import { solfegeName } from '../i18n/solfege';
import { useNoteLabel } from '../hooks/useSolfege';
import { nameOf } from './music';

// "C major", as the lessons write it; a mode or a scale named after a place keeps its capital.
const PLAIN_SCALE_WORDS =
  /\b(Major|Minor|Natural|Harmonic|Melodic|Pentatonic|Blues|Whole|Tone|Chromatic|Diminished|Altered|Dominant|Augmented|Double)\b/g;

export function useWords() {
  const { t, i18n } = useTranslation(),
    lang = toContentLanguage(i18n.language);
  const w = (en: string, pt: string, es: string) => (lang === 'pt' ? pt : lang === 'es' ? es : en);
  const labels: Record<Subject, string> = {
    notes: w('Notes', 'Notas', 'Notas'),
    intervals: w('Intervals', 'Intervalos', 'Intervalos'),
    chords: w('Chords', 'Acordes', 'Acordes'),
    scales: w('Scales', 'Escalas', 'Escalas'),
    keys: w('Keys', 'Tonalidades', 'Tonalidades'),
    progressions: w('Progressions', 'Progressões', 'Progresiones'),
  };
  const distance = (n: number) =>
    [
      '',
      w('Minor second', 'Segunda menor', 'Segunda menor'),
      w('Major second', 'Segunda maior', 'Segunda mayor'),
      w('Minor third', 'Terceira menor', 'Tercera menor'),
      w('Major third', 'Terceira maior', 'Tercera mayor'),
      w('Perfect fourth', 'Quarta perfeita', 'Cuarta justa'),
      w('Augmented fourth', 'Quarta aumentada', 'Cuarta aumentada'),
      w('Perfect fifth', 'Quinta perfeita', 'Quinta justa'),
      w('Minor sixth', 'Sexta menor', 'Sexta menor'),
      w('Major sixth', 'Sexta maior', 'Sexta mayor'),
      w('Minor seventh', 'Sétima menor', 'Séptima menor'),
      w('Major seventh', 'Sétima maior', 'Séptima mayor'),
      w('Octave', 'Oitava', 'Octava'),
    ][n];
  const inversion = (i: number) =>
    !i
      ? w('Root position', 'Estado fundamental', 'Estado fundamental')
      : w(
          (['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][i] ?? String(i)) + ' inversion',
          i + '.ª inversão',
          i + '.ª inversión',
        );
  const sol = useAppStore((s) => s.showSolfege);
  const label = useNoteLabel();
  /** A note on its own: "Dó" with Dó Ré Mi on, else "C" (as the staff and the keys say it). */
  const noteName = (n: Note) => (sol && solfegeName(n, lang)) || nameOf(n);
  const scaleWords = (scale: ScaleType) => {
    const name = t('scaleName.' + scale);
    return lang === 'en' ? name.replace(PLAIN_SCALE_WORDS, (word) => word.toLowerCase()) : name;
  };
  /** "C major"; with Dó Ré Mi on, "C (Dó) maior": the letter always first. */
  const keyName = (root: Note, scale: ScaleType) => label(root) + ' ' + scaleWords(scale);
  const halfSteps = (n: number) =>
    n + ' ' + (n === 1 ? w('half step', 'meio-tom', 'semitono') : w('half steps', 'meios-tons', 'semitonos'));
  return {
    w,
    t,
    lang,
    labels,
    distance,
    inversion,
    noteName,
    noteLabel: label,
    scaleWords,
    keyName,
    halfSteps,
  };
}
