import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';

/**
 * A phone held sideways has room for half the neck under a question: this
 * brings the other three strings, and then the first ones back. Not there
 * where all six are in view.
 */
export function OtherStrings() {
  const { t } = useTranslation();
  const place = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<'fits' | 'top' | 'foot'>('fits');
  const neck = () => place.current?.closest('[data-testid="instrument-dock"]')?.querySelector<HTMLElement>('.detent-content');
  useEffect(() => {
    const box = neck();
    if (!box) return;
    const look = () => {
      const under = box.scrollHeight - box.clientHeight;
      setAt(box.clientHeight === 0 || under < 24 ? 'fits' : box.scrollTop > under / 2 ? 'foot' : 'top');
    };
    look();
    box.addEventListener('scroll', look, { passive: true });
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(look);
    size?.observe(box);
    if (box.firstElementChild) size?.observe(box.firstElementChild);
    return () => {
      box.removeEventListener('scroll', look);
      size?.disconnect();
    };
  }, []);
  return (
    <span ref={place} className="shrink-0">
      {at !== 'fits' && (
        <Button
          variant="secondary"
          data-testid="other-strings"
          onClick={() => neck()?.scrollTo({ top: at === 'top' ? neck()!.scrollHeight : 0 })}
          endIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: at === 'top' ? 'rotate(180deg)' : undefined }}>
            <path d="M6 15l6-6 6 6" />
          </svg>}
        >
          {t('dock.otherStrings')}
        </Button>
      )}
    </span>
  );
}
