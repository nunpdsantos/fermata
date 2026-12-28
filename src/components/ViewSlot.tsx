import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from './ErrorBoundary.tsx';
import { applyUpdateOrReload } from '../hooks/usePWA.ts';
import { isChunkLoadError } from '../utils/chunkLoadError.ts';
import { Button } from './ui/Button.tsx';

export type ViewLoader = () => Promise<{ default: ComponentType }>;

/** For so long only a sign that something is on its way is shown. */
const SLOW_MS = 8000;

/** The page starts again within 17 s of a tap (hooks/usePWA.ts); if it has not by then, the button can be tapped once more. */
const AGAIN_MS = 20_000;

/** "Try again" may ask the server first, which takes seconds: the button says that it is trying. */
function TryAgain({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  const [trying, setTrying] = useState(false);
  useEffect(() => {
    if (!trying) return;
    const timer = setTimeout(() => setTrying(false), AGAIN_MS);
    return () => clearTimeout(timer);
  }, [trying]);
  return (
    <Button variant="primary" loading={trying} onClick={() => { setTrying(true); onClick(); }}>
      {t(trying ? 'common.tryingAgain' : 'common.tryAgain')}
    </Button>
  );
}

/**
 * A view's loading sign; App.tsx also shows it while a shared link's own code
 * is on its way, and Studio (`quiet`: nothing at all for the first second, so
 * that going from screen to screen does not blink). A file can hang without
 * ever failing, and then no error comes: after a while it says so, with a way
 * to try again (release 41: a screen stayed blank on an iPad).
 */
export function ViewLoadingFallback({ sizeClassName, quiet }: { sizeClassName?: string; quiet?: boolean }) {
  const { t } = useTranslation();
  const [stage, setStage] = useState(quiet ? 0 : 1);
  useEffect(() => {
    const timers = [setTimeout(() => setStage((s) => Math.max(s, 1)), 1000), setTimeout(() => setStage(2), SLOW_MS)];
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className={`flex-1 flex flex-col items-center justify-center ${sizeClassName ?? ''}`} data-testid="view-loading">
      {stage > 0 && (
        <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--text-muted)' }} />
      )}
      <div role="status" className="text-center">
        {stage > 1 && (
          <div className="p-6">
            <p className="text-ui mb-4" style={{ color: 'var(--text-muted)' }}>{t('error.slow')}</p>
            <TryAgain onClick={() => void applyUpdateOrReload()} />
          </div>
        )}
      </div>
    </div>
  );
}

function ViewErrorFallback({ onRetry, sizeClassName }: { onRetry: () => void; sizeClassName?: string }) {
  const { t } = useTranslation();
  return (
    // index.html looks for this mark: no screen yet, so it may start the page again (e2e/start-again.spec.ts).
    <div className={`flex-1 flex items-center justify-center ${sizeClassName ?? ''}`} data-view-missing="">
      <div role="status" className="text-center p-8">
        {/* Tokens, not the stray Tailwind blue / zinc (W11-A). */}
        <p className="text-ui mb-4" style={{ color: 'var(--text-muted)' }}>{t('error.viewError')}</p>
        <TryAgain onClick={onRetry} />
      </div>
    </div>
  );
}

// The lazy() wrappers outlive any one ViewSlot: App remounts the slot on every
// view switch (its wrapper is keyed by view), and a fresh lazy()
// per mount would flash the spinner each time. Keyed by the (stable) loaders
// table; a retry swaps in a new wrapper for the failed view only.
const lazyCache = new WeakMap<object, Record<string, ComponentType>>();

function lazyViews<K extends string>(loaders: Record<K, ViewLoader>): Record<K, ComponentType> {
  let views = lazyCache.get(loaders) as Record<K, ComponentType> | undefined;
  if (!views) {
    views = {} as Record<K, ComponentType>;
    for (const key of Object.keys(loaders) as K[]) views[key] = lazy(loaders[key]);
    lazyCache.set(loaders, views);
  }
  return views;
}

/**
 * Renders one code-split view behind its own error boundary, with a "Try
 * again" that can actually recover (audit W9-03 / F-07).
 *
 * React caches a rejected `lazy()` import permanently, so resetting the
 * boundary alone re-throws the same failure. "Try again" therefore:
 *  - after a failed DOWNLOAD while online — typically a deploy has replaced
 *    the old file names (they 404) or a network blip — reloads (activating a
 *    waiting app update first, see usePWA), so the browser fetches current
 *    files with a fresh module map;
 *  - otherwise (offline, or a render error) builds a fresh `lazy()` for that
 *    view only and re-renders, so the download is attempted again.
 * Nothing here reloads on its own: only the learner's tap does, or the script in
 * index.html, for somebody who has not touched the app and has no screen yet.
 */
export function ViewSlot<K extends string>({
  viewKey,
  loaders,
  fallbackClassName,
}: {
  viewKey: K;
  loaders: Record<K, ViewLoader>;
  /** Size for the spinner / error screen, so the space doesn't jump while the
   *  chunk loads (e.g. the guitar dock — review item 3). */
  fallbackClassName?: string;
}) {
  const [, setAttempt] = useState(0);

  const retry = useCallback(
    (error: Error, reset: () => void) => {
      if (isChunkLoadError(error) && navigator.onLine) {
        void applyUpdateOrReload();
        return;
      }
      lazyCache.set(loaders, { ...lazyViews(loaders), [viewKey]: lazy(loaders[viewKey]) });
      setAttempt((n) => n + 1);
      reset();
    },
    [viewKey, loaders],
  );

  const View: ComponentType = lazyViews(loaders)[viewKey];
  return (
    <ErrorBoundary
      resetKey={viewKey}
      fallback={(error, reset) => <ViewErrorFallback onRetry={() => retry(error, reset)} sizeClassName={fallbackClassName} />}
    >
      <Suspense fallback={<ViewLoadingFallback sizeClassName={fallbackClassName} />}>
        <View />
      </Suspense>
    </ErrorBoundary>
  );
}
