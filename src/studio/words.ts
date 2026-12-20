import { useTranslation } from 'react-i18next';
import { toContentLanguage } from '../components/drill/drillText';
import type { Subject } from './session';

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
  return { w, t, lang, labels, distance, inversion };
}
