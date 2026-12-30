import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import i18n from '../i18n';
import { Button } from './ui/Button';
import { useAppStore, type AppState } from '../state/store';
import { reloadPage } from '../utils/pageReload';
import { requestMetronomeStop } from '../services/metronome/stopRequest';
import type { ExportNote } from '../utils/backupFile';

/**
 * The view/selection part of the main store — what the learner is LOOKING AT,
 * not what they have learned or chosen as a preference. "Reset view settings"
 * restores exactly these to their defaults. theory lesson progress
 * ('music-theory-progress'), Drill memory ('fermata-drill-v1') and preferences
 * (instrument, tuning, colours, volume, theme, language, octave range) are
 * untouched. A persisted selection that crashes the render (audit W0-01: the
 * 8-note scales) is recoverable from here without losing anything.
 */
const VIEW_SETTINGS_DEFAULTS: Partial<AppState> = {
  selectedKey: { natural: 'C', accidental: '' },
  selectedScale: 'major',
  selectedChord: null,
  selectedDegree: null,
  chordInversion: 0,
  // A lesson's loan of Explore's selection (B2): while set, the save keeps
  // the loaned selection instead of the defaults above.
  lessonLoan: null,
  guitarScalePosition: null,
  comparisonScale: null,
  highlightedNotes: [],
  exerciseInputActive: false,
  earQuestion: false,
  view: 'explore',
  lastView: 'explore',
  detailPanelOpen: false,
  quickSearchOpen: false,
  pendingLearnTarget: null,
};

/**
 * Drill store localStorage key, inlined as a literal.
 *
 * ErrorBoundary is eager and app-level, so importing it would statically pull
 * `drillStore` → `drillScheduler` → ts-fsrs into the ENTRY chunk. ts-fsrs must
 * live only in the drill chunk (spec). Keep this in sync with DRILL_STORE_KEY in
 * src/state/drillStore.ts — src/state/__tests__/errorBoundaryDrillKey.test.ts
 * asserts the two are equal (the test imports both; ErrorBoundary imports neither).
 */
const DRILL_STORE_KEY_LITERAL = 'fermata-drill-v1';

/**
 * Guitar fingering-override store key (FINGERING_STORE_KEY in
 * src/state/fingeringStore.ts), inlined for the same reason as the drill key:
 * this eager, app-level boundary should not pull stores into its imports.
 * src/state/__tests__/fingeringStore.test.ts asserts the two stay equal.
 */
const FINGERING_STORE_KEY_LITERAL = 'fermata-fingering-v1';

/**
 * Where the learner is in Learn (LEARN_SESSION_KEY in
 * src/state/learnSessionStore.ts: the open lesson and an in-progress check,
 * restored after a reload — W4b). Both recoveries clear it: it is view state,
 * and a saved position must never be able to crash Learn on every reload.
 * src/state/__tests__/learnSessionStore.test.ts asserts the two stay equal.
 */
const LEARN_SESSION_KEY_LITERAL = 'fermata-learn-session-v1';

/**
 * Studio's own keys (its course and where the learner is: src/studio/courseSave.ts,
 * session.ts) all open on this. ErrorBoundary.test.tsx holds LESSON_KEY and FRONT_KEY to it.
 */
const STUDIO_KEYS = 'fermatina.studio.';

interface Props {
  children: ReactNode;
  /** When this value changes, the boundary resets (clears the error). */
  resetKey?: string;
  /** Custom fallback UI. If omitted, renders the default full-page error card. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  /** "Reset app data" was pressed: what goes is listed, and it waits for a yes. */
  asking?: boolean;
  /** What saving a backup from here had to say. */
  notes?: ExportNote[];
}

/**
 * A recovery's reload: this tab's history entry forgets its place first
 * (state/appHistory.ts keeps it across a reload), so the app comes back where
 * a fresh start puts it, not on the screen that may have crashed (second
 * audit round, review A7). With no entry of its own, the history module also
 * drops this tab's record of entries as it starts (kept out of this file,
 * which is in the entry bundle).
 */
function forgetPlace(): void {
  try {
    window.history.replaceState(null, '');
  } catch {
    // Nothing to forget.
  }
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    // The full-page card replaces the whole screen, the metronome's bar with
    // it: a running metronome would click on with nothing to stop it. (A
    // view's own boundary — ViewSlot, with its fallback — keeps the shell and
    // the bar on screen.) Eager and import-free: loads none of its code.
    if (!this.props.fallback) requestMetronomeStop();
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  /**
   * First-line recovery: reset only the view/selection state (see
   * VIEW_SETTINGS_DEFAULTS) and reload. Going through the store updates memory
   * AND the persisted 'music-theory-app' blob in one synchronous step, so
   * nothing can re-persist the crashing selection before the reload. If the
   * store itself is unusable, strip those fields from the persisted blob
   * directly instead; every other key is left alone.
   */
  private handleResetViewSettings = () => {
    localStorage.removeItem(LEARN_SESSION_KEY_LITERAL);
    // Studio's place goes and its course stays: no lesson is open, every one is as it was.
    localStorage.removeItem(`${STUDIO_KEYS}navigation.v1`);
    try {
      const course: unknown = JSON.parse(localStorage.getItem(`${STUDIO_KEYS}lesson.v1`) ?? 'null');
      if (course && typeof course === 'object') localStorage.setItem(`${STUDIO_KEYS}lesson.v1`, JSON.stringify({ ...course, open: null }));
    } catch {
      // Unreadable: the course reads each part on its own (courseSave.ts).
    }
    try {
      useAppStore.setState(VIEW_SETTINGS_DEFAULTS);
    } catch {
      try {
        const raw = localStorage.getItem('music-theory-app');
        const blob: unknown = raw ? JSON.parse(raw) : null;
        if (blob && typeof blob === 'object' && 'state' in blob && blob.state && typeof blob.state === 'object') {
          const state = blob.state as Record<string, unknown>;
          for (const k of Object.keys(VIEW_SETTINGS_DEFAULTS)) delete state[k];
          localStorage.setItem('music-theory-app', JSON.stringify(blob));
        }
      } catch {
        // Unreadable blob: the store's own shape guard drops bad fields on boot.
      }
    }
    forgetPlace();
    reloadPage();
  };

  /**
   * Last-resort recovery: corrupted persisted state can crash the app on
   * every reload. Clears all app localStorage (keys prefixed 'music-theory',
   * Studio's own, or matching known fermata-* store keys) and reloads fresh.
   * Asked for twice: the first press lists what goes (`asking`).
   */
  private handleResetAppData = () => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('music-theory') || key.startsWith(STUDIO_KEYS)) {
        localStorage.removeItem(key);
      }
    }
    // Drill store uses a 'fermata-' prefix — clear its storage FIRST (the
    // literal avoids a static drillStore import, keeping ts-fsrs out of the
    // entry chunk). Then lazily load the store for a best-effort in-memory
    // reset; the reload ALWAYS happens, even if that import fails.
    localStorage.removeItem(DRILL_STORE_KEY_LITERAL);
    // Guitar fingering overrides (a small store with no heavy dependencies).
    localStorage.removeItem(FINGERING_STORE_KEY_LITERAL);
    localStorage.removeItem(LEARN_SESSION_KEY_LITERAL);
    import('../state/drillStore')
      .then((m) => m.useDrillStore.getState().resetDrillData())
      .catch(() => {})
      .finally(() => {
        forgetPlace();
        reloadPage();
      });
  };

  /** A copy of what is about to go. Loaded when asked for: this file is in the entry bundle. */
  private handleBackup = () => {
    import('../utils/backupFile')
      .then((m) => m.exportAndTell(localStorage))
      .then((notes) => this.setState({ notes }))
      .catch(() => this.setState({ notes: [{ text: i18n.t('error.unexpectedError'), tone: 'error' }] }));
  };

  render() {
    if (this.state.hasError) {
      const error = this.state.error ?? new Error(i18n.t('error.unexpectedError'));

      if (this.props.fallback) {
        return this.props.fallback(error, this.handleReset);
      }

      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            backgroundColor: 'var(--bg)',
            color: 'var(--text)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <div
            style={{
              maxWidth: 420,
              padding: 32,
              borderRadius: 16,
              border: '1px solid var(--border)',
              backgroundColor: 'var(--card)',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
              {i18n.t('error.somethingWentWrong')}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
              {error.message}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Button variant="primary" onClick={this.handleResetViewSettings}>
                {i18n.t('error.resetViewSettings')}
              </Button>
              {/* Another way in, should Studio itself be what fails: the theory lessons are screens of their own. */}
              <a className="btn btn-secondary" href="/?view=learn">{i18n.t('error.theoryLessons')}</a>
              <Button variant="secondary" onClick={() => reloadPage()}>
                {i18n.t('common.reload')}
              </Button>
              {/* Destructive: erases the course, theory lesson progress and Drill memory. */}
              {this.state.asking ? (
                <div role="alertdialog" aria-labelledby="reset-ask" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <p id="reset-ask" style={{ fontSize: 14 }}>{i18n.t('error.resetAsk')}</p>
                  {this.state.notes?.map((note) => (
                    <p key={note.text} role="status" style={{ fontSize: 14, fontWeight: 600 }}>{note.text}</p>
                  ))}
                  <Button variant="secondary" onClick={this.handleBackup}>{i18n.t('error.resetBackup')}</Button>
                  <Button variant="secondary" autoFocus onClick={() => this.setState({ asking: false })}>{i18n.t('error.resetNo')}</Button>
                  <Button variant="quiet" onClick={this.handleResetAppData} style={{ color: 'var(--danger-text)' }}>{i18n.t('error.resetYes')}</Button>
                </div>
              ) : (
                <Button variant="quiet" onClick={() => this.setState({ asking: true })} style={{ color: 'var(--danger-text)' }}>
                  {i18n.t('error.resetAppData')}
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
