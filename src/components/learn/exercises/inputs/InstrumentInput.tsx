import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../../../state/store';
import type { Note, PitchedNote } from '../../../../core/types/music';
import { useNoteLabel } from '../../../../hooks/useSolfege';
import { directionSpeller } from '../../../../core/utils/spelling';
import { Button } from '../../../ui/Button';
import { accentText } from '../../../../design/tokens/learnColors';
import { openDockForLesson, foldDockAfterLesson } from '../../../../services/lessonDock';
import { upwardsFrom } from '../exerciseHelpers';
import { SHORT_SCREEN_QUERY } from '../../../../state/dock';
import { setExternalAnswerTarget } from '../../../../services/externalAnswer';
import { MicSwitch } from '../../../tuner/MicSwitch';
import { MicLines } from '../../../tuner/MicLines';
import { useMic } from '../../../../services/microphone/micSwitch';

interface InstrumentInputProps {
  expectedCount: number;
  initialSelection?: readonly number[];
  onSelectionChange?: (notes: number[]) => void;
  /** The item is over (right, or the last try used): picks are frozen. */
  submitted: boolean;
  onSubmit: (pitchClasses: Set<number>) => void;
  accentColor: string;
  /**
   * The notes the exercise asks for. Only their sharp/flat DIRECTION is used to
   * name the learner's picks (F major's B♭ reads "Bb", not "A#"); their exact
   * spellings are never shown, so a chip can't reveal a right answer (W1-08).
   */
  spellingContext?: readonly Note[];
  /** The pitch class the question names (its root): the picks are listed from it upwards. */
  from?: number;
}

export function InstrumentInput({ expectedCount, submitted, onSubmit, accentColor, spellingContext, from = 0, initialSelection, onSelectionChange }: InstrumentInputProps) {
  const { t } = useTranslation();
  const spell = useMemo(() => directionSpeller(spellingContext ?? []), [spellingContext]);
  const [toggledPCs, setToggledPCs] = useState<Set<number>>(() => new Set(initialSelection));
  const activeNotes = useAppStore((s) => s.activeNotes);
  const setHighlightedNotes = useAppStore((s) => s.setHighlightedNotes);
  const setExerciseInputActive = useAppStore((s) => s.setExerciseInputActive);

  useEffect(() => {
    onSelectionChange?.([...toggledPCs].sort((a, b) => a - b));
  }, [toggledPCs, onSelectionChange]);

  // The open instrument takes the lower half: what was picked, and the button
  // that checks it, stay in view above it.
  const answerRef = useRef<HTMLDivElement>(null);
  const picked = toggledPCs.size;
  useEffect(() => {
    if (picked > 0 && !submitted) answerRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [picked, submitted]);

  // While mounted, the instruments suppress Explore visuals and render the
  // toggled selection instead (see useKeyContext exercise-input mode).
  useEffect(() => {
    setExerciseInputActive(true);
    // The answer is played on the instrument: open the dock if it is folded
    // (Learn rests at Peek, D-20) and fold it back when this question is done.
    openDockForLesson();
    return () => {
      setExerciseInputActive(false);
      foldDockAfterLesson();
    };
  }, [setExerciseInputActive]);

  // On a screen as low as a phone held sideways, the verdict and Continue need
  // the instrument's room once the question is over.
  useEffect(() => {
    if (submitted && window.matchMedia?.(SHORT_SCREEN_QUERY).matches) foldDockAfterLesson();
  }, [submitted]);

  // Toggle a pitch class once per NOTE-ON. Diffing against the previous
  // active set means held notes and dyads toggle each note exactly once
  // (the old all-active reprocessing made two held notes cancel out).
  // The diff runs during render with state-tracked previous value (react.dev
  // "storing information from previous renders") rather than setState inside
  // an effect body.
  // A note already down when the question opens belongs to the one before it:
  // the first note of a visit rings on after its finger has gone (useAudio).
  const [prevActiveNotes, setPrevActiveNotes] = useState<Set<number>>(activeNotes);
  if (activeNotes !== prevActiveNotes) {
    const added: number[] = [];
    for (const midi of activeNotes) {
      if (!prevActiveNotes.has(midi)) added.push(midi);
    }
    setPrevActiveNotes(activeNotes);
    if (!submitted && added.length > 0) {
      setToggledPCs((prev) => {
        const next = new Set(prev);
        for (const midi of added) {
          const pc = midi % 12;
          if (next.has(pc)) next.delete(pc);
          else next.add(pc);
        }
        return next;
      });
    }
  }

  // A note played on a real instrument (a MIDI keyboard, the microphone —
  // wave 3, services/externalAnswer.ts) ADDS its note, as a tap that turns it
  // on does; it never removes one. Only while the learner can still answer.
  useEffect(() => {
    if (submitted) return;
    return setExternalAnswerTarget((midi) => {
      const pc = ((midi % 12) + 12) % 12;
      setToggledPCs((prev) => (prev.has(pc) ? prev : new Set(prev).add(pc)));
    });
  }, [submitted]);

  // Update highlighted notes on instrument whenever toggled set changes
  useEffect(() => {
    if (submitted) return;
    const highlighted: PitchedNote[] = [];
    for (const pc of toggledPCs) {
      highlighted.push({ ...spell(pc), octave: 4 });
    }
    setHighlightedNotes(highlighted);

    return () => {
      setHighlightedNotes([]);
    };
  }, [toggledPCs, submitted, setHighlightedNotes, spell]);

  const handleClear = useCallback(() => {
    setToggledPCs(new Set());
  }, []);

  // The microphone switch names a heard note as the chips below do.
  const nameNote = useNoteLabel();
  const nameOf = useCallback((midi: number) => nameNote(spell(((midi % 12) + 12) % 12)), [spell, nameNote]);

  const micOn = useMic((s) => s.state.kind !== 'off');

  // The same notes checked again would only use up the second try.
  const now = [...toggledPCs].sort((a, b) => a - b).join();
  const [checked, setChecked] = useState('');
  const handleCheck = useCallback(() => {
    setChecked(now);
    onSubmit(toggledPCs);
  }, [toggledPCs, now, onSubmit]);

  return (
    <div className="space-y-3">
      {/* Once the question is over, what was played stands alone under the verdict. */}
      {!submitted && <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
          {t('exercise.instrumentSelected', { selected: toggledPCs.size, expected: expectedCount })}
        </span>
        <span className="text-caption flex items-center gap-1.5" style={{ color: 'var(--text-dim)' }}>
          {t('exercise.instrumentToggle')}
        </span>
      </div>}

      <div ref={answerRef} className="space-y-3" data-testid="instrument-answer">
      {/* Toggled notes display */}
      {/* Its row is there from the start: the first note must not move the instrument under the finger. */}
      {(!submitted || toggledPCs.size > 0) && (
        <div className="flex flex-wrap gap-1.5 min-h-6">
          {upwardsFrom(toggledPCs, from).map((pc) => {
            const label = nameNote(spell(pc));
            return (
              <span
                key={pc}
                className="px-2 py-0.5 rounded-md text-xs font-medium"
                style={{
                  backgroundColor: `${accentColor}20`,
                  color: accentText(accentColor),
                }}
              >
                {label}
              </span>
            );
          })}
        </div>
      )}

      {!submitted && (
        <div className="flex gap-2">
          <button
            onClick={handleClear}
            className="inline-flex items-center justify-center min-h-(--tap) px-3 rounded-lg text-ui transition-colors"
            style={{ color: 'var(--text-dim)', border: '1px solid color-mix(in srgb, var(--border) 50%, transparent)' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--card-hover)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ''; }}
          >
            {t('common.clear')}
          </button>
          <Button variant="primary" onClick={handleCheck} disabled={toggledPCs.size === 0 || now === checked}>
            {t('exercise.checkAnswer')}
          </Button>
        </div>
      )}
      </div>

      {/* Answer by playing a real instrument: the app's one microphone switch
          (brief U), off until the learner taps it, and what it does here. */}
      {(!submitted || micOn) && (
        <div className="flex flex-col gap-2 items-start" data-testid="check-mic">
          <MicSwitch place="check" />
          <MicLines place="check" here active={!submitted} nameOf={nameOf} />
        </div>
      )}
    </div>
  );
}
