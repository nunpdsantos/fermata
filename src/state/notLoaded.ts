import i18n from '../i18n/index.ts';
import { applyUpdateOrReload } from '../hooks/usePWA.ts';
import { useToastStore } from './toastStore.ts';

/**
 * A part of the app that did not download. A browser does not ask for a file that failed again until the page is
 * loaded anew, so that is the button; what the learner does is saved as they do it. Said once, however often it is tried.
 */
export function sayNotLoaded(message: string): void {
  const { toasts, addToast } = useToastStore.getState();
  if (toasts.some((t) => t.message === message)) return;
  addToast({
    type: 'error',
    message,
    duration: 0,
    action: {
      label: i18n.t('common.reload'),
      onSelect: () => {
        if (!navigator.onLine && !navigator.serviceWorker?.controller) return queueMicrotask(() => sayNotLoaded(message));
        void applyUpdateOrReload();
      },
    },
  });
}
