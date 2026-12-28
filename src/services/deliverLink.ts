/**
 * Giving somebody a link: the device's share sheet, the clipboard, or a field
 * to copy it from. Apart from shareLinkMake.ts, which knows chords and their
 * parser: the top bar is in the app's first file and only needs this.
 */
import i18n from '../i18n/index.ts';
import { showShareFallback } from '../state/shareFallbackStore.ts';
import { toast } from '../state/toastStore.ts';
import { copyToClipboard } from '../utils/exportHelpers.ts';

/** Phones and tablets: where "Share link" opens the device's share sheet. */
export const COARSE_POINTER_QUERY = '(pointer: coarse)';

/** Where the device offers a share sheet that "Share link" should use (phones and tablets). */
export function prefersShareSheet(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  try {
    return window.matchMedia(COARSE_POINTER_QUERY).matches;
  } catch {
    return false;
  }
}

export type DeliverResult = 'shared' | 'cancelled' | 'copied' | 'fallback';

/** Share sheet, else clipboard + toast, else the selectable field. */
export async function deliverLink(url: string, title?: string): Promise<DeliverResult> {
  const t = (key: string) => i18n.t(key) as string;
  if (prefersShareSheet()) {
    try {
      await navigator.share(title ? { url, title } : { url });
      return 'shared';
    } catch (e) {
      // The learner closed the sheet: nothing more to do.
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  if (await copyToClipboard(url)) {
    toast(t('share.copied'), 'success');
    return 'copied';
  }
  showShareFallback(url);
  return 'fallback';
}
