import { useState, useEffect, useLayoutEffect, useCallback, useRef, useMemo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, m } from 'framer-motion';
import {setStudio,showTopic} from '../../studio/session';
import { useAppStore } from '../../state/store.ts';
import { useBackLayer } from '../../state/appHistory';
import { takeTyped, typeAhead, typedSoFar } from './typedAhead.ts';
import { getResults, searchNames, TOOL_WORDS, withCourse, type SearchResultType } from './quickSearchResults.ts';
import { toContentLanguage } from '../drill/drillText';
import { useLocalizedModuleIndex } from '../../hooks/useLocalizedModuleIndex.ts';
import { useLearnerProfile } from '../../state/learnerProfile.ts';
import { sheetOpened } from '../ui/sheetOpen.ts';

const TYPE_KEYS: Record<SearchResultType, string> = {
  Scale: 'search.typeScale',
  Chord: 'search.typeChord',
  Progression: 'search.typeProgression',
  Key: 'search.typeKey',
  Lesson: 'search.typeLesson',
  Tool: 'search.typeTool',
  Course: 'search.typeLesson',
};

/** Explore's first control: the name that opens the choices. */
const keyPicker = () => document.querySelector<HTMLElement>('[data-testid="studio-title"]');
/** How long focus waits for Explore's code to arrive. */
const EXPLORE_FOCUS_WAIT_MS = 10_000;

/**
 * After a result opened Explore from Learn or Drill (review of b94d761, item
 * 9): focus goes to Explore's first control, its key picker — never left on
 * <body> where the element it came from went with its view. Explore may still
 * be loading: then the picker is focused when it appears, unless the learner
 * put focus somewhere meanwhile.
 */
function focusExplore(): void {
  const now = keyPicker();
  if (now) {
    now.focus({ preventScroll: true });
    return;
  }
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
  };
  const observer = new MutationObserver(() => {
    const picker = keyPicker();
    if (!picker) return;
    stop();
    if (!document.activeElement || document.activeElement === document.body) picker.focus({ preventScroll: true });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  const timer = window.setTimeout(stop, EXPLORE_FOCUS_WAIT_MS);
}

// The app's own magnifier — the same drawing as the top bar's search button
// (layout/TopBar.tsx SEARCH_ICON; audit Q14: the dialog showed the 🔎 emoji).
const SEARCH_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16" y2="16" />
  </svg>
);

/**
 * Quick Search: an editable combobox whose popup is a listbox (WAI-ARIA
 * Authoring Practices, "Combobox Pattern",
 * https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ — audit A14). Focus stays
 * in the input; the arrows move the selected result, which is the input's
 * `aria-activedescendant` (so a screen reader names it) and is kept in view by
 * scrolling the list only.
 */
export function QuickSearch() {
  const { t } = useTranslation();
  const quickSearchOpen = useAppStore((s) => s.quickSearchOpen);
  const setQuickSearchOpen = useAppStore((s) => s.setQuickSearchOpen);
  const [query, setQuery] = useState(typedSoFar);
  // Taken once it is on the screen: a render that comes to nothing takes no letters with it.
  useEffect(() => {
    const typed = takeTyped();
    setQuery((q) => (typed.startsWith(q) ? typed : q));
  }, []);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Where focus goes back to when search closes: taken when it opens, kept
  // while a close's frame is still to come (search opened again inside it),
  // given back and forgotten in that frame.
  const previousFocusRef = useRef<HTMLElement | null>(null);
  // Frames asked for by restoreFocus and not yet come.
  const restores = useRef(0);
  // The row the arrow keys moved to: the selection change it makes scrolls it
  // into view. Cleared once used, on an arrow press that moved nothing (the
  // last row), and when a mouse points at a row — a mouse never scrolls the
  // list under it (review of b94d761, item 5).
  const revealRef = useRef<number | null>(null);
  /** Where the mouse was last over the list: not every browser says how far it moved. */
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const listId = useId();
  const optionId = (i: number) => `${listId}-option-${i}`;

  // Portuguese/Spanish lesson titles and keywords (lazy; English until loaded).
  const language = useAppStore((s) => s.language);
  const showSolfege = useAppStore((s) => s.showSolfege);
  const localizedIndex = useLocalizedModuleIndex(language);
  // Where track lessons rank among the lesson hits (level lessons first
  // without a track).
  const learnerProfile = useLearnerProfile();

  // Named in the learner's language, as Explore names them (A13); "Do7" read
  // as C7 first in PT / ES or with Dó-Ré-Mi on (A3).
  const names = useMemo(() => searchNames(language, showSolfege), [language, showSolfege]);
  // The course's own lessons, exercises and songs come first; fetched as search opens (offline, without them).
  const [course, setCourse] = useState<{ rows: typeof import('../../studio/front/found').courseRows; nearest: typeof import('../../studio/front/found').nearestTo } | null>(null);
  useEffect(() => {
    if (!quickSearchOpen || course) return;
    let gone = false;
    import('../../studio/front/found').then(({ courseRows, nearestTo }) => { if (!gone) setCourse({ rows: courseRows, nearest: nearestTo }); }, () => {});
    return () => { gone = true; };
  }, [quickSearchOpen, course]);
  const lang = toContentLanguage(language);
  const w = (en: string, pt: string, es: string) => (lang === 'pt' ? pt : lang === 'es' ? es : en);
  const theory = w('Theory', 'Teoria', 'Teoría');
  const { results, meant } = useMemo(() => {
    const look = (what: string) => withCourse(what, course?.rows(what, lang) ?? [], getResults(what, localizedIndex, learnerProfile, names), theory);
    const results = look(query);
    // Nothing has it as it was typed: perhaps it was meant for a word with a letter changed ("chrods", "ritimo").
    const near = results.length || !query.trim() ? null : course?.nearest(query, TOOL_WORDS);
    const other = near ? look(near) : [];
    return other.length ? { results: other, meant: near } : { results, meant: null };
  }, [query, localizedIndex, learnerProfile, names, course, lang, theory]);

  // Reset selection when results change
  useEffect(() => {
    queueMicrotask(() => setSelectedIdx(0));
    mouseRef.current = null;
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [results.length, query]);

  // Keep the selected result in view — the list scrolls, nothing else does.
  useEffect(() => {
    if (revealRef.current !== selectedIdx) return;
    revealRef.current = null;
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>(`[data-index="${selectedIdx}"]`);
    if (!list || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [selectedIdx]);

  // Focus goes back where it was when search opened, a frame later (leftovers
  // Q2). The frame looks at search as it is then: opened again meanwhile (any
  // run of keys inside one frame), it moves nothing and the element stays for
  // the close to come; closed, it gives focus back and forgets the element. So
  // a run of opens and closes ends where search first opened, and an open
  // inside the run never takes the closing dialog's own input as the place to
  // go back to (review item 3: close, open, close in one frame ended on <body>).
  const restoring = useCallback(() => restores.current > 0, []);
  const restoreFocus = useCallback(() => {
    restores.current++;
    requestAnimationFrame(() => {
      restores.current--;
      if (useAppStore.getState().quickSearchOpen) return;
      const back = previousFocusRef.current;
      previousFocusRef.current = null;
      back?.focus();
    });
  }, []);

  const closeDialog = useCallback(() => {
    setQuickSearchOpen(false);
    setQuery('');
    restoreFocus();
  }, [setQuickSearchOpen, restoreFocus]);
  // The browser's Back closes it, as Escape does (audit P3).
  useBackLayer(quickSearchOpen, closeDialog);

  // Cmd+K to toggle, Escape to close. Whether it is open is read from the
  // store at the key, not from a render's copy: a key pressed in the instant
  // between the dialog appearing and this effect running again was judged
  // by the old copy, so an Escape there closed nothing (seen on GitHub,
  // 20 November 2026). And the keys are listened for from the very step in
  // which the dialog is drawn (a layout effect): this component is fetched
  // and mounted the first time search opens, already open, and an ordinary
  // effect runs a moment after the dialog is on screen, so an Escape in that
  // moment found nobody listening (the same test, retried on GitHub again
  // with the first cure in, run 44709333098). Until this code is drawn, the
  // host (QuickSearchHost) listens instead, and lets go in the same step.
  useLayoutEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const open = useAppStore.getState().quickSearchOpen;
      // Either case: with Caps Lock on, Ctrl+K arrives as a capital K (the host that first opens search
      // already took both; this one did not, so search then opened once and never again).
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // A held key repeats: it acts once.
        if (e.repeat) return;
        // Closing by the key is closing as Escape does: focus goes back (leftovers Q2).
        if (open) closeDialog();
        else {
          setQuickSearchOpen(true);
          setQuery('');
        }
      }
      if (e.key === 'Escape' && open) {
        closeDialog();
      }
      // Typed before the box has the focus: into the box all the same.
      if (open && !dialogRef.current?.contains(document.activeElement) && typeAhead(e)) {
        const typed = takeTyped();
        setQuery((q) => q + typed);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setQuickSearchOpen, closeDialog]);

  // Capture previous focus and auto-focus input when opened. The focus is
  // taken back if the dialog closes first: a result chosen before the 50 ms
  // were up left this timer to focus the closing dialog's input, and focus
  // then fell to <body> instead of where the result sent it (Explore's key
  // picker; seen once on GitHub, 20 November 2026). The place to go back to
  // is kept if a close's frame is still to come (opened again inside it).
  // Closed by none of its own ways (no frame to come: the store set from
  // elsewhere, or the dialog unmounted), focus goes back at once and nothing
  // is remembered.
  useEffect(() => {
    if (!quickSearchOpen) return;
    sheetOpened();
    previousFocusRef.current ??= document.activeElement as HTMLElement;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(timer);
      if (restoring()) return;
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [quickSearchOpen, restoring]);

  const executeResult = useCallback(
    (idx: number) => {
      const r = results[idx];
      if (!r) return;
      if (r.type === 'Tool') {
        // A tool opens as the "⋯" menu opens it: search closes and focus is
        // back where it was first, so the tuner's sheet (or the metronome's
        // bar) takes it from there and gives it back there.
        setQuickSearchOpen(false);
        setQuery('');
        previousFocusRef.current?.focus({ preventScroll: true });
        previousFocusRef.current = null;
        requestAnimationFrame(() => r.action());
        return;
      }
      if (r.type === 'Course') {
        // The screen it opens takes focus itself (lesson/fresh.ts).
        setQuickSearchOpen(false);
        setQuery('');
        previousFocusRef.current = null;
        inputRef.current?.blur();
        r.action();
        return;
      }
      const before = useAppStore.getState().view;
      r.action();
      if(r.type==='Chord'||r.type==='Scale'||r.type==='Key'){
        showTopic(r.type==='Chord'?'chords':r.type==='Key'?'keys':'scales');
        setStudio({path:'explore',variant:0,tools:true});
        // Found from a theory lesson or the Quiz: a phone's Back returns there.
        if(before!=='explore') setStudio({map:false});
      }
      setQuickSearchOpen(false);
      setQuery('');
      if (before !== 'explore' && useAppStore.getState().view === 'explore') {
        previousFocusRef.current = null;
        // The input lets go first: while the dialog fades out it would still
        // hold focus, and a picker arriving meanwhile must find nothing focused.
        inputRef.current?.blur();
        requestAnimationFrame(focusExplore);
      } else {
        restoreFocus();
      }
    },
    [results, setQuickSearchOpen, restoreFocus],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = e.key === 'ArrowDown' ? Math.min(selectedIdx + 1, results.length - 1) : Math.max(selectedIdx - 1, 0);
        revealRef.current = next === selectedIdx ? null : next;
        setSelectedIdx(next);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeResult(selectedIdx);
      }
    },
    [results.length, selectedIdx, executeResult],
  );

  const label = t('search.dialogLabel');
  const expanded = results.length > 0;
  const active = expanded ? Math.min(selectedIdx, results.length - 1) : -1;

  return (
    <AnimatePresence>
      {quickSearchOpen && (
        <>
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={closeDialog}
          />
          {/* Search dialog */}
          <m.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-md z-50 px-4"
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              onKeyDown={(e) => {
                if (e.key !== 'Tab') return;
                const container = dialogRef.current;
                if (!container) return;
                const focusable = container.querySelectorAll<HTMLElement>(
                  'input, button, [tabindex]:not([tabindex="-1"])'
                );
                if (focusable.length === 0) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey) {
                  if (document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                  }
                } else {
                  if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                  }
                }
              }}
              className="quick-search-panel rounded-xl overflow-hidden"
              style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}
            >
              {/* The input is a full --tap target (the design system's rule); with a
                  mouse the row keeps its 44 px (4 + 36 + 4). */}
              <div className="flex items-center px-4 py-1" style={{ borderBottom: '1px solid var(--card)' }}>
                <span className="mr-2 inline-flex" style={{ color: 'var(--text-dim)' }}>{SEARCH_ICON}</span>
                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-label={label}
                  aria-autocomplete="list"
                  aria-expanded={expanded}
                  aria-controls={expanded ? listId : undefined}
                  aria-activedescendant={active >= 0 ? optionId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={w('Lesson, song, chord…', 'Aula, canção, acorde…', 'Lección, canción, acorde…')}
                  className="flex-1 min-h-(--tap) bg-transparent text-sm outline-none"
                  style={{ color: 'var(--text)' }}
                />
                {/* A finger has no Escape key: the box closes by touching what says so. Tab does not stop here, as Escape is there for the keyboard. */}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={t('common.close')}
                  onClick={closeDialog}
                  className="inline-flex items-center justify-end min-h-(--tap) min-w-(--tap) -mr-2 pr-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <kbd className="text-caption px-1.5 py-0.5 rounded pointer-coarse:hidden" style={{ backgroundColor: 'var(--card)' }}>
                    ESC
                  </kbd>
                  <svg className="hidden pointer-coarse:block" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 4l10 10M14 4L4 14" />
                  </svg>
                </button>
              </div>
              {meant && (
                <p className="px-4 pt-2 text-caption" style={{ color: 'var(--text-muted)' }}>
                  {w('Shown for “', 'Mostro “', 'Muestro “')}{meant}”
                </p>
              )}
              {expanded && (
                <div ref={listRef} id={listId} role="listbox" aria-label={label} className="relative max-h-64 overflow-y-auto">
                  {results.map((r, i) => (
                    <div
                      key={`${r.type}-${r.label}-${i}`}
                      id={optionId(i)}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      onClick={() => executeResult(i)}
                      // Keep focus (and the caret) in the input.
                      onMouseDown={(e) => e.preventDefault()}
                      className="w-full text-left px-4 py-2.5 min-h-(--tap) transition-colors flex items-center justify-between cursor-pointer"
                      style={{
                        backgroundColor: i === active ? 'var(--card-hover)' : 'transparent',
                      }}
                      // Moved, and not only lying where the list has appeared: until then Enter opens the first.
                      onMouseMove={(e) => {
                        const was = mouseRef.current;
                        mouseRef.current = { x: e.clientX, y: e.clientY };
                        const moved = e.movementX || e.movementY || (was && (was.x !== e.clientX || was.y !== e.clientY));
                        if (i === selectedIdx || !moved) return;
                        revealRef.current = null;
                        setSelectedIdx(i);
                      }}
                    >
                      <span className="text-sm" style={{ color: 'var(--text)' }}>{r.label}</span>
                      <span
                        className="text-caption px-1.5 py-0.5 rounded font-medium shrink-0"
                        data-search-type={r.type}
                        // Plain: they say what a row is, and the names are what is read.
                        style={{ backgroundColor: 'var(--card)', color: 'var(--text-muted)' }}
                      >
                        {r.badge ?? t(TYPE_KEYS[r.type])}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {query && results.length === 0 && (
                <div className="px-4 py-3 text-sm" style={{ color: 'var(--text-dim)' }}>
                  {w('Nothing with that name. Try “rhythm” or “Am”.', 'Nada com esse nome. Tenta “ritmo” ou “Am”.', 'Nada con ese nombre. Prueba “ritmo” o “Am”.')}
                </div>
              )}
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}
