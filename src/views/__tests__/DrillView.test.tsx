import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import { DrillView } from '../DrillView';
import { useDrillStore, type ActiveSession, DEFAULT_SETTINGS } from '../../state/drillStore';
import { useAppStore } from '../../state/store';
import { generateDrillBank } from '../../core/utils/drillBank';
import { DRILL_FAMILY_TO_MODULE } from '../../data/drillFamilyToModule';
import i18n from '../../i18n';
import type { DrillFamily, DrillItem } from '../../core/types/drill';

// Spy on the reveal-audio player so we can assert it's invoked (Task 10)
// without a real AudioContext. The real planner logic is unit-tested separately.
vi.mock('../../components/drill/answerAudio', () => ({
  playAnswerAudio: vi.fn(),
}));
import { playAnswerAudio } from '../../components/drill/answerAudio';

// ── framer-motion → plain elements (mirrors sibling view tests) ───────────────
// The component TYPE per tag must be cached: constructed-input components hold
// local selection state, and a fresh proxy fn each render would remount them.
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const MOTION_RE = /^(while|initial|animate|exit|transition|layout|variants|drag|onDrag)/;
  const cache = new Map<string, React.FC<Record<string, unknown>>>();
  function makeMotion(tag: string) {
    const cached = cache.get(tag);
    if (cached) return cached;
    const Comp = function MotionProxy(props: Record<string, unknown>) {
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) {
        if (k === 'children' || !MOTION_RE.test(k)) clean[k] = v;
      }
      return React.createElement(tag, clean);
    };
    cache.set(tag, Comp);
    return Comp;
  }
  // One of each, as the library has: a new one at every drawing would rebuild what is on the screen.
  const made = new Map<string, unknown>();
  const proxy = new Proxy({}, { get: (_t: unknown, prop: string) => made.get(prop) ?? made.set(prop, makeMotion(prop)).get(prop) });
  return {
    motion: proxy,
    m: proxy,
    useReducedMotion: () => false,
    AnimatePresence: (p: { children: React.ReactNode }) => p.children,
    LazyMotion: (p: { children: React.ReactNode }) => p.children,
    domAnimation: {},
  };
});

// The runner memoizes generateDrillBank() at module level; it is deterministic,
// so a fresh call here is deep-equal (same ids + answers) and lets us look up
// the correct choice for whichever question is on screen.
const BANK: DrillItem[] = generateDrillBank();
const BY_ID = new Map(BANK.map((i) => [i.id, i]));

// Only choice-format families — guarantees ChoiceChips renders for every
// question (UnsupportedInput never appears).
const CHOICE_FAMILIES: Record<DrillFamily, boolean> = {
  keysig: true,
  circle: true,
  degree: true,
  scale: false,
  interval: false,
  triad: false,
  seventh: false,
  roman: false,
  function: false, read: false,
};

function resetStore(length: 12 | 24 | 40 = 24) {
  useDrillStore.getState().resetDrillData();
  // High newPerSession so the initial queue fills to `length` deterministically
  // (a fresh store has no due/review items — only fresh ones populate the queue).
  useDrillStore.getState().updateSettings({
    families: CHOICE_FAMILIES,
    length,
    newPerSession: length,
  });
  // Past the first-visit intro (its own tests below start from a fresh store).
  useDrillStore.setState({ introDone: true });
}

/** Read the answer.correct for the question currently on screen, then tap it. */
function answerCurrentCorrectly() {
  const session = useDrillStore.getState().activeSession!;
  const id = session.queue[session.index];
  const item = BY_ID.get(id)!;
  const correct = item.answer.kind === 'choice' ? item.answer.correct : '';
  const btn = screen.getByRole('button', { name: correct });
  fireEvent.click(btn);
}

/** Read the current question's answer + return a WRONG choice to tap. */
function currentWrongChoice(): string {
  const session = useDrillStore.getState().activeSession!;
  const item = BY_ID.get(session.queue[session.index])!;
  const correct = item.answer.kind === 'choice' ? item.answer.correct : '';
  const choices = item.input.format === 'choice' ? item.input.choices : [];
  return choices.find((c) => c !== correct)!;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  useDrillStore.getState().resetDrillData();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
  resetStore();
});

describe('DrillView — auto-start', () => {
  it('auto-starts a session on mount (null → active) and renders a question', () => {
    expect(useDrillStore.getState().activeSession).toBeNull();
    render(<DrillView />);
    const session = useDrillStore.getState().activeSession;
    expect(session).not.toBeNull();
    // A choice question is on screen: its group of chips renders.
    expect(screen.getByRole('group')).toBeDefined();
    // Progress shows "1 of 24".
    expect(screen.getByText(/1 of 24/)).toBeDefined();
  });
});

describe('DrillView — answering flow', () => {
  it('correct answer shows feedback, then auto-advances after 600ms', () => {
    vi.useFakeTimers();
    render(<DrillView />);

    const beforeId = useDrillStore.getState().activeSession!.queue[0];
    act(() => answerCurrentCorrectly());

    // Feedback strip: the "Correct" line is present.
    expect(screen.getByText('Correct')).toBeDefined();
    // Store recorded the answer.
    expect(useDrillStore.getState().activeSession!.asked).toBe(1);

    // Auto-advance fires after 600ms → feedback gone, next question shown.
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByText('Correct')).toBeNull();
    // Progress advanced to question 2.
    expect(screen.getByText(/2 of 24/)).toBeDefined();
    const afterId = useDrillStore.getState().activeSession!.queue[useDrillStore.getState().activeSession!.index];
    expect(afterId).not.toBe(beforeId);
  });

  it('wrong answer holds feedback until Continue is tapped (no auto-advance)', () => {
    vi.useFakeTimers();
    render(<DrillView />);

    const wrong = currentWrongChoice();
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: wrong }));
    });

    // "Not quite" + a Continue button appear.
    expect(screen.getByText('Not quite')).toBeDefined();
    const cont = screen.getByRole('button', { name: 'Continue' });

    // Time passes — still on feedback (no auto-advance for wrong answers).
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('Not quite')).toBeDefined();

    // Continue advances to the next question.
    act(() => {
      fireEvent.click(cont);
    });
    expect(screen.queryByText('Not quite')).toBeNull();
    expect(screen.getByText(/2 of 24/)).toBeDefined();
  });
});

describe('DrillView — end session + summary', () => {
  it('end-session ✕ ends the session and shows the summary', () => {
    render(<DrillView />);
    fireEvent.click(screen.getByRole('button', { name: 'End session' }));
    expect(useDrillStore.getState().activeSession).toBeNull();
    // Summary: "New session" button present.
    expect(screen.getByRole('button', { name: 'New session' })).toBeDefined();
  });

  it('shows the summary after `length` questions are answered', () => {
    vi.useFakeTimers();
    resetStore(12);
    render(<DrillView />);

    // Answer 12 correctly, flushing each auto-advance.
    for (let i = 0; i < 12; i++) {
      act(() => answerCurrentCorrectly());
      act(() => {
        vi.advanceTimersByTime(600);
      });
    }

    expect(useDrillStore.getState().activeSession!.asked).toBe(12);
    // Summary score line renders (e.g. "12 of 12 correct").
    expect(screen.getByText(/of 12 correct/)).toBeDefined();
    expect(screen.getByRole('button', { name: 'New session' })).toBeDefined();
  });

  it('New session resets and presents a fresh question', () => {
    render(<DrillView />);
    fireEvent.click(screen.getByRole('button', { name: 'End session' }));
    expect(screen.getByRole('button', { name: 'New session' })).toBeDefined();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'New session' }));
    });
    expect(useDrillStore.getState().activeSession).not.toBeNull();
    expect(screen.getByRole('group')).toBeDefined();
    expect(screen.getByText(/1 of/)).toBeDefined();
  });
});

describe('DrillView — resume', () => {
  it('resumes an existing session at its stored index (no restart)', () => {
    // Pre-seed an active session positioned at index 3 with a known choice queue.
    const choiceIds = BANK.filter((i) => i.input.format === 'choice').slice(0, 8).map((i) => i.id);
    const session: ActiveSession = {
      id: 's-resume',
      queue: choiceIds,
      index: 3,
      asked: 3,
      correct: 2,
      startedAt: 1,
      seed: 1,
      missRequeues: {},
    };
    useDrillStore.setState({ activeSession: session, settings: { ...DEFAULT_SETTINGS, families: CHOICE_FAMILIES } });

    render(<DrillView />);

    // Did NOT restart: same session id, still at index 3.
    expect(useDrillStore.getState().activeSession!.id).toBe('s-resume');
    expect(useDrillStore.getState().activeSession!.index).toBe(3);
    // Question 4 is on screen (asked 3 → "4 of …").
    expect(screen.getByText(/4 of/)).toBeDefined();
    // It renders the 4th queued item's prompt.
    const expectedItem = BY_ID.get(choiceIds[3])!;
    const expectedChoices = expectedItem.input.format === 'choice' ? expectedItem.input.choices : [];
    for (const c of expectedChoices) {
      expect(screen.getByRole('button', { name: c })).toBeDefined();
    }
  });
});

describe('DrillView — instrument area absent', () => {
  it('does not render the instrument region inside the drill view subtree', () => {
    // DrillView itself must not contain any instrument area; AppShell gates it.
    const { container } = render(<DrillView />);
    expect(container.querySelector('[data-tour="play-note"]')).toBeNull();
  });
});

// ── noteChips (constructed input) end-to-end ──────────────────────────────────
// Triad-only families surface the lowest-rank triad item first:
// `triad:name-to-notes:C:major` (noteChips, answer C E G). This exercises the
// full Task 9 path: NoteChips → grading.gradeAnswer('noteChips') →
// recordAnswer → FeedbackStrip, including the enharmonic near-miss branch.
const TRIAD_FAMILIES: Record<DrillFamily, boolean> = {
  keysig: false,
  circle: false,
  degree: false,
  scale: false,
  interval: false,
  triad: true,
  seventh: false,
  roman: false,
  function: false, read: false,
};

function startTriadSession() {
  useDrillStore.getState().resetDrillData();
  useDrillStore.setState({ introDone: true }); // past the first-visit intro
  useDrillStore.getState().updateSettings({
    families: TRIAD_FAMILIES,
    length: 12,
    newPerSession: 12,
  });
}

describe('DrillView — noteChips end-to-end (triad family)', () => {
  it('renders a note-chip question and grades a correct spelling, then auto-advances', () => {
    vi.useFakeTimers();
    startTriadSession();
    render(<DrillView />);

    // First triad item is C major spelling; its prompt renders.
    expect(screen.getByText('Spell C major')).toBeDefined();
    // The chip group is present (not the choice group — these are note chips).
    expect(screen.getByRole('group')).toBeDefined();

    // Tap the three correct chips (C, E, G are naturals → display == ascii).
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'E' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'G' })));

    // Graded correct → feedback + store recorded one correct answer.
    expect(screen.getByText('Correct')).toBeDefined();
    expect(useDrillStore.getState().activeSession!.asked).toBe(1);
    expect(useDrillStore.getState().activeSession!.correct).toBe(1);

    // Auto-advances after 600ms to the next triad question.
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByText('Correct')).toBeNull();
    expect(screen.getByText(/2 of 12/)).toBeDefined();
  });

  it('flags an enharmonic spelling as a near-miss (wrong, hold for Continue)', () => {
    vi.useFakeTimers();
    startTriadSession();
    render(<DrillView />);

    expect(screen.getByText('Spell C major')).toBeDefined();

    // B♯ is enharmonic with C — same sound, wrong spelling. {B♯,E,G} matches
    // the pitch classes of {C,E,G} so grading returns a near-miss.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'B♯' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'E' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'G' })));

    // Near-miss copy appears (amber variant) and it counts as WRONG.
    expect(screen.getByText(/Same sound, wrong spelling/)).toBeDefined();
    expect(useDrillStore.getState().activeSession!.asked).toBe(1);
    expect(useDrillStore.getState().activeSession!.correct).toBe(0);

    // No auto-advance for a near-miss; a Continue button holds the feedback.
    const cont = screen.getByRole('button', { name: 'Continue' });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText(/Same sound, wrong spelling/)).toBeDefined();

    act(() => fireEvent.click(cont));
    expect(screen.queryByText(/Same sound, wrong spelling/)).toBeNull();
    expect(screen.getByText(/2 of 12/)).toBeDefined();
  });
});

// ── Task 10: reveal audio + learn deep-link ───────────────────────────────────
function startDegreeSession() {
  useDrillStore.getState().resetDrillData();
  useDrillStore.setState({ introDone: true }); // past the first-visit intro
  useDrillStore.getState().updateSettings({
    families: {
      keysig: false, circle: false, degree: true, scale: false, interval: false,
      triad: false, seventh: false, roman: false, function: false, read: false,
    },
    length: 12,
    newPerSession: 12,
  });
}

describe('DrillView — reveal audio (Task 10)', () => {
  it('plays the answer on reveal when sound is ON (chord item)', () => {
    vi.clearAllMocks();
    startTriadSession(); // sound defaults to true
    render(<DrillView />);
    expect(playAnswerAudio).not.toHaveBeenCalled();

    act(() => fireEvent.click(screen.getByRole('button', { name: 'C' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'E' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'G' })));

    expect(playAnswerAudio).toHaveBeenCalledTimes(1);
    // It received the C-major item.
    const arg = (playAnswerAudio as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as DrillItem;
    expect(arg.id).toBe('triad:name-to-notes:C:major');
  });

  it('does NOT play audio when sound is OFF', () => {
    vi.clearAllMocks();
    startTriadSession();
    useDrillStore.getState().updateSettings({ sound: false });
    render(<DrillView />);

    act(() => fireEvent.click(screen.getByRole('button', { name: 'C' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'E' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'G' })));

    expect(playAnswerAudio).not.toHaveBeenCalled();
  });
});

describe('DrillView — learn deep-link (Task 10)', () => {
  it('navigates to the family module on a wrong answer', () => {
    vi.clearAllMocks();
    // Reset the app store navigation state before asserting on it.
    useAppStore.setState({ view: 'drill', lastView: 'drill', pendingLearnTarget: null });
    startDegreeSession();
    render(<DrillView />);

    // The first degree question is on screen; tap a wrong choice.
    const session = useDrillStore.getState().activeSession!;
    const item = BY_ID.get(session.queue[session.index])!;
    const correct = item.answer.kind === 'choice' ? item.answer.correct : '';
    const choices = item.input.format === 'choice' ? item.input.choices : [];
    const wrong = choices.find((c) => c !== correct)!;
    act(() => fireEvent.click(screen.getByRole('button', { name: wrong })));

    // The "Learn about this" link appears (wrong answers only) and navigates.
    const link = screen.getByRole('button', { name: /Learn about this/ });
    act(() => fireEvent.click(link));

    const app = useAppStore.getState();
    expect(app.view).toBe('learn');
    expect(app.lastView).toBe('learn');
    expect(JSON.parse(localStorage.getItem('music-theory-app')!).state.lastView).toBe('learn');
    expect(app.pendingLearnTarget?.moduleId).toBe(DRILL_FAMILY_TO_MODULE.degree);
  });

  it('shows no learn link on a correct answer', () => {
    vi.clearAllMocks();
    startDegreeSession();
    render(<DrillView />);
    act(() => answerCurrentCorrectly());
    expect(screen.queryByRole('button', { name: /Learn about this/ })).toBeNull();
  });
});

// ── Task 11: sub-screen navigation (settings / mastery / sprint) ──────────────

describe('DrillView — settings sub-screen', () => {
  it('⚙ opens the full settings screen and Back returns to the SAME running question (no restart)', () => {
    render(<DrillView />);
    // A question is on screen.
    expect(screen.getByText(/1 of 24/)).toBeDefined();

    // Capture the exact session identity + current item BEFORE opening settings.
    // The settings round-trip must be a pure overlay: same session, same index,
    // same queued item — a restart (new id / re-shuffled queue / reset index)
    // would silently lose the learner's place, which this pins against.
    const before = useDrillStore.getState().activeSession!;
    const beforeSessionId = before.id;
    const beforeIndex = before.index;
    const beforeItemId = before.queue[before.index];

    // Open settings via the gear (aria-label "Quiz settings").
    fireEvent.click(screen.getByRole('button', { name: 'Quiz settings' }));
    // Settings screen: the "New facts per session" control renders.
    expect(screen.getByText('New facts per session')).toBeDefined();
    // The session is NOT ended (still active) — settings overlay only.
    expect(useDrillStore.getState().activeSession).not.toBeNull();

    // Back returns to the question.
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/1 of 24/)).toBeDefined();

    // Same session id, same index, same current item id — proven identical, not
    // merely "a question at position 1" (which a fresh restart would also show).
    const after = useDrillStore.getState().activeSession!;
    expect(after.id).toBe(beforeSessionId);
    expect(after.index).toBe(beforeIndex);
    expect(after.queue[after.index]).toBe(beforeItemId);
  });

  it('changing session length from settings writes the store', () => {
    render(<DrillView />);
    fireEvent.click(screen.getByRole('button', { name: 'Quiz settings' }));
    act(() => {
      fireEvent.click(screen.getByRole('radio', { name: '40' }));
    });
    expect(useDrillStore.getState().settings.length).toBe(40);
  });
});

describe('DrillView — summary navigation to sub-screens', () => {
  it('Mastery map button from the summary opens the mastery screen', () => {
    render(<DrillView />);
    fireEvent.click(screen.getByRole('button', { name: 'End session' }));
    // Summary is up.
    expect(screen.getByRole('button', { name: 'Mastery map' })).toBeDefined();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Mastery map' }));
    });
    // Mastery screen header renders, with a family switch.
    expect(screen.getByRole('button', { name: 'Triads' })).toBeDefined();

    // Back returns to the summary.
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    });
    expect(screen.getByRole('button', { name: 'New session' })).toBeDefined();
  });

  it('Sprint button from the summary opens the sprint (empty-state on a fresh store)', () => {
    render(<DrillView />);
    fireEvent.click(screen.getByRole('button', { name: 'End session' }));
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Sprint' }));
    });
    // Fresh store has no mastered items → empty-state, not a started run.
    expect(screen.getByText('A sprint asks only what you already know.')).toBeDefined();
  });
});

// ── Task 11: showTimer elapsed counter ───────────────────────────────────────

describe('DrillView — showTimer setting', () => {
  it('renders the elapsed mm:ss counter only when showTimer is ON', () => {
    vi.useFakeTimers();
    // OFF (default): no mm:ss counter in the header.
    const { unmount } = render(<DrillView />);
    expect(screen.queryByText(/^\d+:\d{2}$/)).toBeNull();
    unmount();

    // ON: the counter renders.
    useDrillStore.getState().updateSettings({ showTimer: true });
    render(<DrillView />);
    expect(screen.getByText(/^\d+:\d{2}$/)).toBeDefined();
  });

  it('a session opened again goes on after a reload, and counts from now if it was left long ago', () => {
    vi.useFakeTimers();
    useDrillStore.getState().updateSettings({ showTimer: true });
    const first = render(<DrillView />);
    const clock = () => screen.getByText(/^\d+:\d{2}$/).textContent;
    act(() => void vi.advanceTimersByTime(65_000));
    expect(clock()).toBe('1:05');
    first.unmount();
    const again = render(<DrillView />);
    expect(clock()).toBe('1:05');
    again.unmount();
    vi.setSystemTime(Date.now() + 56 * 24 * 3600_000);
    render(<DrillView />);
    expect(clock()).toBe('0:00');
    act(() => void vi.advanceTimersByTime(3_000));
    expect(clock()).toBe('0:03');
  });
});

// ── Audit W0-02: input lock on a back-to-back repeat + honest "x of N" ───────

describe('DrillView — same item twice in a row stays answerable (W0-02 / D-4)', () => {
  // A stale persisted queue (or any adjacent repeat) puts the same rootQuality
  // item twice in a row. Before the fix the input was keyed by item id only,
  // so RootQualityChips kept its "already committed" lock and ignored taps.
  const X = 'triad:notes-to-name:C:minor'; // rootQuality, answer C minor
  const FILLER = 'triad:notes-to-name:C:major';

  it('known ids are rootQuality items (test precondition)', () => {
    expect(BY_ID.get(X)!.input.format).toBe('rootQuality');
    expect(BY_ID.get(FILLER)!.input.format).toBe('rootQuality');
  });

  it('a missed item shown again immediately accepts a new answer', () => {
    useDrillStore.setState({
      settings: { ...DEFAULT_SETTINGS, families: TRIAD_FAMILIES, sound: false },
      activeSession: {
        id: 's-lock', queue: [FILLER, X, X], index: 1, asked: 1, correct: 1,
        startedAt: 1, seed: 1, missRequeues: {},
      },
    });
    render(<DrillView />);

    // Miss: right root, wrong quality.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Major' })));
    const s1 = useDrillStore.getState().activeSession!;
    expect(s1.asked).toBe(2);
    expect(s1.queue[s1.index]).toBe(X); // the repeat is next
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Continue' })));

    // Same question again — the taps must register.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C' })));
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Minor' })));
    expect(useDrillStore.getState().activeSession!.asked).toBe(3);
    expect(screen.getByText('Correct')).toBeDefined();
  });
});

describe('DrillView — progress counter (W0-02 / D-11)', () => {
  function startShortSession(newPerSession = 3) {
    useDrillStore.getState().resetDrillData();
    useDrillStore.setState({ introDone: true }); // past the first-visit intro
    // Degree facts only, 3 new per session, target 24 → the real queue is 3.
    useDrillStore.getState().updateSettings({
      families: { ...CHOICE_FAMILIES, keysig: false, circle: false },
      length: 24,
      newPerSession,
    });
  }

  it('shows the real session length, not the 24-question target', () => {
    vi.useFakeTimers();
    startShortSession();
    render(<DrillView />);
    expect(useDrillStore.getState().activeSession!.queue).toHaveLength(3);
    // 3 new degree facts + the second looks the store can place: two of them
    // are siblings, so one second look has nowhere to go (never next to a
    // sibling) — 5, decided at the start (seat review 2, 2026-11-09).
    expect(screen.getByText('1 of 5')).toBeDefined();
    const seen: string[] = [];
    for (let guard = 0; guard < 10 && screen.queryByText(/^\d+ of \d+$/); guard++) {
      seen.push(screen.getByText(/^\d+ of \d+$/).textContent!);
      act(() => answerCurrentCorrectly());
      act(() => {
        vi.advanceTimersByTime(600);
      });
    }
    expect(seen).toEqual(['1 of 5', '2 of 5', '3 of 5', '4 of 5', '5 of 5']);
    expect(screen.getByText('Session complete')).toBeDefined();
  });

  it('keeps the answered question number during feedback and advances on Continue', () => {
    vi.useFakeTimers();
    // 4 new degree facts: degree 1 → name, degree 2 → name, Tonic → number,
    // Supertonic → number (siblings kept apart, W7-04), so a miss on the
    // first one has a non-adjacent slot to be requeued into.
    startShortSession(4);
    render(<DrillView />);
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: currentWrongChoice() }));
    });
    // Feedback for question 1: still "1 of …" (was "2 of 24" before the fix).
    // The miss is requeued, but the total stays put (brief 2026-11-09: it read
    // "1 of 4" then "1 of 5" — the goalposts moved). 4 new facts + their
    // second looks = 8 from the start.
    expect(useDrillStore.getState().activeSession!.queue).toHaveLength(5);
    expect(screen.getByText('Not quite')).toBeDefined();
    expect(screen.getByText('1 of 8')).toBeDefined();
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Continue' })));
    expect(screen.getByText('2 of 8')).toBeDefined();
  });

  it('a correct answer also holds its number until the auto-advance', () => {
    vi.useFakeTimers();
    startShortSession();
    render(<DrillView />);
    act(() => answerCurrentCorrectly());
    expect(screen.getByText('Correct')).toBeDefined();
    expect(screen.getByText(/^1 of \d+$/)).toBeDefined();
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText(/^2 of \d+$/)).toBeDefined();
  });
});

// ─── W7-09: resuming a session saved by an older release ────────────────────

describe('DrillView — resume with a stale queue head (W7-09)', () => {
  it('after answering the first known question, the NEXT question is a different one', () => {
    vi.useFakeTimers();
    const first = BY_ID.get('degree:num-to-name:1')!;
    const second = BY_ID.get('circle:next-sharp:F#')!;
    const session: ActiveSession = {
      id: 's-old',
      queue: ['degree:removed-in-new-release', first.id, second.id],
      index: 0,
      asked: 0,
      correct: 0,
      startedAt: 1,
      seed: 1,
      missRequeues: {},
    };
    useDrillStore.setState({ activeSession: session });
    render(<DrillView />);
    expect(screen.getByText('Scale degree 1 is called…?')).toBeDefined();
    const correct = first.answer.kind === 'choice' ? first.answer.correct : '';
    act(() => fireEvent.click(screen.getByRole('button', { name: correct })));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByText('Scale degree 1 is called…?')).toBeNull();
    expect(screen.getByText(/which sharp is added after F♯/)).toBeDefined();
  });
});

// ─── W7-06: the counter over a whole default first session ──────────────────
// Ported from the auditors' sched-probe Scenario C: a new learner on default
// settings gets a session that ends after 8 questions while the header read
// "x of 24". Fixed in W0-02; this pins the whole run, not just question 1.

describe('DrillView — counter across a full default first session (W7-06)', () => {
  it('never shows the 24 target, never runs past its total, and ends on "N of N"', () => {
    vi.useFakeTimers();
    useDrillStore.getState().resetDrillData(); // defaults: all topics, 4 new, length 24
    useDrillStore.setState({ introDone: true }); // past the first-visit intro
    render(<DrillView />);
    const seen: string[] = [];
    let againSeen = 0;
    for (let guard = 0; guard < 40; guard++) {
      const counter = screen.queryByText(/^\d+ of \d+$/);
      if (!counter) break; // summary reached
      const text = counter.textContent!;
      seen.push(text);
      if (screen.queryByTestId('drill-again')) againSeen++;
      const [x, n] = text.split(' of ').map(Number);
      expect(x, text).toBeLessThanOrEqual(n);
      act(() => answerCurrentCorrectly());
      act(() => {
        vi.advanceTimersByTime(600);
      });
    }
    expect(screen.getByText('Session complete')).toBeDefined();
    const asked = useDrillStore.getState().lifetime.answered;
    expect(seen.length).toBe(asked);
    expect(seen.some((t) => t.endsWith(' of 24'))).toBe(false);
    // The total never changes and the count moves every question (brief +
    // seat review 2026-11-09): 4 new facts and their 4 second looks, 1 … 8 of 8,
    // the second looks marked Again.
    const totals = new Set(seen.map((t) => t.split(' of ')[1]));
    expect(totals.size).toBe(1);
    const n = Number([...totals][0]);
    expect(n).toBe(8);
    expect(asked).toBe(n);
    expect(seen).toEqual(Array.from({ length: n }, (_, i) => `${i + 1} of ${n}`));
    expect(againSeen).toBe(4);
  });
});

// ─── W6-07: the running Drill speaks Portuguese / Spanish ───────────────────

describe('DrillView — degree names, answer and explanation in PT (W6-07)', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('chips, the revealed answer and the why line are Portuguese', async () => {
    await i18n.changeLanguage('pt');
    const it_ = BY_ID.get('degree:num-to-name:7')!;
    useDrillStore.setState({
      activeSession: {
        id: 's-pt',
        queue: [it_.id, 'circle:next-sharp:F#'],
        index: 0,
        asked: 0,
        correct: 0,
        startedAt: 1,
        seed: 1,
        missRequeues: {},
      },
    });
    render(<DrillView />);
    expect(screen.getByText('O grau 7 da escala chama-se…?')).toBeDefined();
    // Every chip is a Portuguese degree name; tapping one still grades the
    // English value underneath.
    expect(screen.getByRole('button', { name: 'Sensível' })).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Leading Tone' })).toBeNull();
    const wrong = it_.input.format === 'choice' ? it_.input.choices.find((c) => c !== 'Leading Tone')! : '';
    const wrongPt = (
      {
        Tonic: 'Tónica',
        Supertonic: 'Supertónica',
        Mediant: 'Mediante',
        Subdominant: 'Subdominante',
        Dominant: 'Dominante',
        Submediant: 'Submediante',
      } as Record<string, string>
    )[wrong];
    act(() => fireEvent.click(screen.getByRole('button', { name: wrongPt })));
    expect(useDrillStore.getState().items[it_.id].history[0].correct).toBe(false);
    expect(screen.getByText(/— é Sensível/)).toBeDefined();
    expect(screen.getByText('O grau 7 da escala é a Sensível.')).toBeDefined();
  });
});
