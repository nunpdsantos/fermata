import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion';
import { AppShell } from './components/layout/AppShell.tsx';
import { ViewSlot, ViewLoadingFallback, type ViewLoader } from './components/ViewSlot.tsx';
import { QuickSearchHost } from './components/navigation/QuickSearchHost.tsx';
import { useTheme } from './hooks/useTheme.ts';
import { useLanguage } from './hooks/useLanguage.ts';
import { useStopPlaybackOnViewChange } from './hooks/useStopPlaybackOnViewChange.ts';
import { useAppStore } from './state/store.ts';
import { brokenTry, noteOpenedOn, pickBootView } from './state/bootView.ts';
import { readShareParams, cleanedAddress, markOpenedFromShareLink } from './state/shareParams.ts';
import { LANG_PARAM } from './i18n/language.ts';
import { ShareLinkHost } from './components/share/ShareLinkHost.tsx';
import { openLinkCode } from './services/shareLinkBoot.ts';
import { useToastStore } from './state/toastStore.ts';
import i18n from './i18n/index.ts';
import type { ViewMode } from './state/storeTypes.ts';
import { useExternalNotes } from './services/externalNotesHost.ts';
import { restoreMidiKeyboard } from './services/midi/midiStatus.ts';

// Code-split views. ViewSlot owns the lazy() wrappers so a failed download
// can be retried (audit W9-03); this table must stay a stable module constant.
const VIEW_LOADERS: Record<ViewMode, ViewLoader> = {
  explore: () => import('./studio/StudioView.tsx'),
  learn: () => import('./views/LearnView.tsx').then((m) => ({ default: m.LearnView })),
  drill: () => import('./views/DrillView.tsx').then((m) => ({ default: m.DrillView })),
};

/** What a shared link may set (services/shareLinkOpen.ts applyShareTarget). */
const LINK_SETS = ['view', 'selectedKey', 'selectedScale', 'selectedChord', 'chordInversion', 'instrument', 'pendingLearnTarget', 'capoFret'] as const;

function App() {
  const view = useAppStore((s) => s.view);
  // Sync theme preference to <html> class
  useTheme();
  // Sync language preference to i18next
  useLanguage();
  // Leaving a view stops its playback (W8-01)
  useStopPlaybackOnViewChange();
  // Notes played on a real instrument (wave 3): the one listener, above the
  // shell; a MIDI keyboard left on comes back if allowed.
  useExternalNotes();
  useEffect(() => restoreMidiKeyboard(), []);

  // Boot view resolution (runs ONCE, before first paint of the view):
  //  - a valid ?view= param wins (PWA shortcut / deep link), else restore
  //    the persisted lastView. The param is then stripped from the URL so a
  //    plain refresh doesn't re-force it. `view` itself isn't persisted, so on
  //    a fresh boot it is the slice default 'explore' until this resolves it.
  //  - a shared link (?key= &scale= &chord= &inst= &lesson=, state/shareParams.ts)
  //    is opened by its own lazy chunk (it needs the chord parser); the view
  //    waits for it, so the learner never sees the old key flash first and no
  //    view mounts (writing its state or history) before the link applies;
  //    meanwhile the work area shows a view's loading sign. Going elsewhere or
  //    choosing anything the link would set meanwhile ends the wait: that is
  //    drawn and the link is offered ("Open"), never applied over it. A failed
  //    download says so, with "Try Again" (services/shareLinkBoot.ts). Its
  //    parameters leave the address bar at once, like ?view=.
  const [linkOpening, setLinkOpening] = useState(
    () => readShareParams(window.location.search, window.location.hash) !== null,
  );
  // The view the app opened on, until the learner leaves it: it does not fade in (below).
  const [opened, setOpened] = useState<string | null>(view);
  if (opened !== null && opened !== view) setOpened(null);
  const bootResolved = useRef(false);
  // The learner has gone elsewhere since a shared link began to open (below).
  const moved = useRef(false);
  useLayoutEffect(() => {
    if (bootResolved.current) return; // guard StrictMode's double-invoke
    bootResolved.current = true;

    const { search, hash, pathname } = window.location;
    const params = new URLSearchParams(search);
    const paramView = params.get('view');
    const link = readShareParams(search, hash);
    const { setView, lastView } = useAppStore.getState();
    setView(pickBootView(search, lastView, window.history.state));
    setOpened(useAppStore.getState().view);
    noteOpenedOn(useAppStore.getState().view);

    // Strip ?view=, ?lang= (i18n/language.ts: it has chosen the language of a
    // first visit by now, or was ignored) and the link's parameters (keep
    // other params) without a navigation.
    if (paramView !== null || link !== null || params.has(LANG_PARAM)) {
      window.history.replaceState(window.history.state, '', cleanedAddress(pathname, search, hash));
    }

    if (brokenTry(search)) {
      const left = new URL(window.location.href);
      left.searchParams.delete('try');
      window.history.replaceState(window.history.state, '', left.pathname + left.search + left.hash);
      useToastStore.getState().addToast({ type: 'info', message: i18n.t('share.unreadable'), duration: 6000 });
    }

    // Back and Forward inside the app (P3): its own chunk, once the boot view is set.
    import('./state/appHistory.ts').catch(() => undefined);

    if (link !== null) {
      markOpenedFromShareLink();
      // Until the link is applied, offered, held or has failed: the learner
      // going elsewhere or choosing anything the link would set (by a tab,
      // Quick Search, the instrument switch, Settings' capo), Back or Forward
      // to any entry (another screen of the same view too: only the address
      // and the entry change) ends the wait, and the link is then offered,
      // never applied over it. Only this tab's
      // own acts can change these: the settings store does not follow other
      // tabs (state/tabSafe.ts).
      const end = () => {
        moved.current = true;
        setLinkOpening(false);
      };
      const unwatch = useAppStore.subscribe((s, p) => {
        if (LINK_SETS.some((k) => s[k] !== p[k])) end();
      });
      window.addEventListener('popstate', end);
      const stop = () => {
        unwatch();
        window.removeEventListener('popstate', end);
      };
      const asked = () => {
        stop();
        return moved.current;
      };
      void openLinkCode(link, readShareParams(search), asked, pathname + search + hash)
        .finally(() => {
          stop();
          setLinkOpening(false);
        });
    }
  }, []); // run-once on mount

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
      <AppShell>
        {/* A view fades in and does NOT fade out (20 November 2026): the one
            it replaces is unmounted at once. Until then the view on its way
            out stayed mounted for a 150 ms exit and the next one waited for
            it (AnimatePresence, mode "wait"). With Back (or a tab) pressed
            just as a lesson was arriving, the lesson mounted inside the Learn
            view that was already leaving: it wrote its screen and drove the
            instrument (now also refused where they are written: appHistory
            `shown`, lessonInstrument), and its exit never ended, so Explore
            never mounted: the tab said Explore and the screen stayed the
            lesson until a tab was tapped (GitHub's back-button A6, twice on a
            first attempt; here 8 of 60 with the CPU slowed, with and without
            reduced motion). With no view on its way out there is nothing to
            arrive in. The guards are still needed: a lesson drawn just before
            the view is left runs its first effects before the next view is
            drawn, with the store already on that view.
            The view the app opens on is simply there (25 December 2026): on
            one of GitHub's iPhones the fade never began, and the first screen
            stayed empty for as long as it was looked at. */}
        <m.div
          key={view}
          initial={opened === null ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="h-full flex flex-col min-h-0"
          id={`${view}-panel`}
        >
          {linkOpening ? <ViewLoadingFallback /> : <ViewSlot viewKey={view} loaders={VIEW_LOADERS} />}
        </m.div>
      </AppShell>
      <QuickSearchHost />
      <ShareLinkHost />
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
