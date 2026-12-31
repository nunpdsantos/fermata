import { htmlLangFor } from '../i18n/language.ts';
import { useAppStore } from './store.ts';
import { useToastStore } from './toastStore.ts';

const SAID: Record<string, string> = {
  en: 'This browser is not saving anything. Your progress is lost when this page is closed or loaded again.',
  pt: 'Este browser não está a guardar nada. O teu progresso perde-se quando fechares ou recarregares esta página.',
  es: 'Este navegador no está guardando nada. Tu progreso se pierde al cerrar esta página o volver a cargarla.',
};
/** Long enough to be read, and put away with ✕ before that. */
const NOTICE_MS = 15_000;

let said = false;
/** Said once in a visit, for whoever would otherwise find out the next time (state/storageBoot.ts; `lost` in state/lost.ts). */
export function sayNothingIsKept(): void {
  if (said) return;
  said = true;
  const { language } = useAppStore.getState();
  useToastStore.getState().addToast({
    type: 'warning',
    message: SAID[language] ?? SAID.en,
    lang: htmlLangFor(language),
    duration: NOTICE_MS,
  });
}
