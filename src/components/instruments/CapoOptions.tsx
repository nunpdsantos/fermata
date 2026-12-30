import { useTranslation } from 'react-i18next';
import { MAX_CAPO_FRET } from '../../state/capo.ts';

/** "No capo", "Capo 1" … "Capo 9": the choices, in Settings and in Explore. */
export function CapoOptions() {
  const { t } = useTranslation();
  return (
    <>
      <option value={0}>{t('capo.none')}</option>
      {Array.from({ length: MAX_CAPO_FRET }, (_, i) => i + 1).map((f) => (
        <option key={f} value={f}>{t('capo.onFret', { fret: f })}</option>
      ))}
    </>
  );
}
