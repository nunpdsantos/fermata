import { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useInstrumentName } from '../../hooks/useSolfege.ts';
import { withGlyphs } from '../../core/utils/accidentalGlyphs.ts';
import type { Note } from '../../core/types/music.ts';
import type { FingerNumber } from '../../core/constants/guitarChordShapes.ts';
import { fingerLabel, readableTextOn } from './fretboardConstants.ts';
import type { PositionDot } from './fretboardConstants.ts';

interface FretCellProps {
  fret: number;
  stringIdx: number;
  /**
   * Context-aware spelling for the note name shown in this cell (chord/scale/key
   * aware). Letter + accidental only — the fretboard prints no octave number, so
   * a C♭/B♯ relabel never shifts anything. Positions, colours and pitch are
   * driven by `fret`/`stringIdx`/`color`, never by this label.
   */
  displayNote: Note;
  color: string | undefined;
  dotColor: string;
  isActive: boolean;
  isRoot: boolean;
  isMuted: boolean;
  fretMinWidth: number;
  isChordView: boolean;
  mobile?: boolean;
  // Voicing
  showVoicing: boolean;
  finger: FingerNumber | undefined;
  /** Classical-position dot for this cell (position view), if any. */
  positionDot?: PositionDot | null;
  // Scale dot (full fretboard)
  showScaleDot: boolean;
  /** Label for the full-neck scale dot (degree or note); defaults to the note name. */
  scaleDotLabel?: string;
  /** Plain highlight (exercise taps, chord tones in alternate tunings). */
  showHighlight?: boolean;
  // Keyboard navigation
  isFocused: boolean;
  /** Lit as the linked focus note (W11-B): a ring around the cell's centre. */
  isFocusNote?: boolean;
  /** A scale note outside the selected chord, drawn faded (no label) behind
   *  the chord's shape — the scale stays in view, as on the strip (W11-B). */
  contextColor?: string;
  /** A real mouse entered (true) / left (false) the cell. */
  onHover?: (on: boolean) => void;
  onClick: () => void;
  /**
   * A capo (Explore, wave 2; absent = none, the cell exactly as before).
   * `outOfPlay`: a fret behind the capo — drawn, but no dot, not tappable,
   * hidden from screen readers. `capoBar`: the capo's own fret, drawn as a
   * bar across the strings ('top' / 'bottom' = its rounded ends).
   * `ariaLabel`: what the cell says instead of the plain label.
   */
  outOfPlay?: boolean;
  capoBar?: 'top' | 'middle' | 'bottom';
  ariaLabel?: string;
  /** Reading input: locations only, with the answer revealed after grading. */
  exercise?: {
    label: string;
    disabled: boolean;
    inPosition: boolean;
    mark?: 'correct' | 'wrong';
    tabIndex: number;
    onFocus: () => void;
  };
}

/** A dot is round while its name is short; "Sol" or "Fá♯" makes it a pill as tall. */
const dotWidth = (label: string, size: number) => (label.length > 2 ? { minWidth: size, padding: '0 4px' } : { width: size });

/**
 * On touch the finger's landing plays, and the click the same touch ends in is
 * swallowed, on whichever cell it arrives: what the first note put on screen
 * may have moved the neck under the finger. One for the neck, not one a cell.
 */
let touched = false;
let letGo: ReturnType<typeof setTimeout> | undefined;
const LATE_CLICK_MS = 400;
function touchPlayed() {
  touched = true;
  clearTimeout(letGo);
  const up = () => {
    window.removeEventListener('pointerup', up, true);
    window.removeEventListener('pointercancel', up, true);
    letGo = setTimeout(() => (touched = false), LATE_CLICK_MS);
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
}

export const FretCell = memo(function FretCell({
  fret,
  stringIdx,
  displayNote,
  color,
  dotColor,
  isActive,
  isRoot,
  isMuted,
  fretMinWidth,
  isChordView,
  mobile = false,
  showVoicing,
  finger,
  positionDot = null,
  showScaleDot,
  scaleDotLabel,
  showHighlight = false,
  isFocused,
  isFocusNote = false,
  contextColor,
  onHover,
  onClick,
  exercise,
  outOfPlay = false,
  capoBar,
  ariaLabel,
}: FretCellProps) {
  const { t } = useTranslation();
  const noteLabel = useInstrumentName()(displayNote);
  const solidText = readableTextOn(dotColor);
  const dotData = (kind: string) => ({
    'data-dot': kind,
    'data-dot-string': stringIdx,
    'data-dot-fret': fret,
  });

  // Mobile fires on pointerdown for instant, scroll-arbitration-free triggering
  // (the cell carries touch-action:none, so a finger here never scrolls — the
  // scroll strip handles that). preventDefault on pointerdown suppresses the
  // compatibility click; `touched` guards against the browser that still
  // emits one, so a tap never double-fires. Desktop keeps onClick so the
  // container's drag-to-scroll click-suppression (onClickCapture) still works.

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!mobile || exercise?.disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault(); // suppress the synthetic click that would double-fire
      touchPlayed();
      onClick();
    },
    [mobile, onClick, exercise?.disabled],
  );

  const handleClick = useCallback(() => {
    // The pointerdown already played; swallow the click it ends in, also once it has closed the question.
    if (touched) return void (touched = false);
    if (exercise?.disabled) return;
    onClick();
  }, [onClick, exercise?.disabled]);

  const scaleLabel = scaleDotLabel ?? noteLabel;
  const scaleSolid = isActive || isRoot;

  // Behind the capo: the string runs on, faded; nothing to tap or read out.
  if (outOfPlay) {
    return (
      <div
        data-fret={fret}
        data-string-row={stringIdx}
        data-out-of-play=""
        aria-hidden="true"
        className="flex-1 flex items-center justify-center relative"
        style={{ minWidth: fretMinWidth, backgroundColor: 'var(--card)' }}
      >
        <div
          className="absolute w-full"
          style={{ height: 1 + (5 - stringIdx) * 0.3, backgroundColor: 'var(--border)', top: '50%', transform: 'translateY(-50%)' }}
        />
      </div>
    );
  }

  return (
    <div
      data-fret={fret}
      data-string-row={stringIdx}
      role="button"
      aria-label={
        exercise?.label ??
        ariaLabel ??
        // Which finger, too, where the dot says it.
        [t('fretboard.cellLabel', { note: noteLabel, fret, string: 6 - stringIdx }), !positionDot?.context && positionDot?.description].filter(Boolean).join(', ')
      }
      aria-disabled={exercise?.disabled}
      tabIndex={exercise?.tabIndex}
      onFocus={exercise?.onFocus}
      data-answer={exercise?.mark}
      aria-pressed={isActive}
      className="flex-1 flex items-center justify-center relative cursor-pointer"
      style={{
        minWidth: fretMinWidth,
        ...(exercise ? {
          minHeight: 44,
          borderRight: '1px solid var(--border)',
          backgroundColor: exercise.inPosition ? 'var(--card-hover)' : 'var(--bg)',
        } : undefined),
        // Mobile: the cell owns its touch so a tap fires instantly and is never
        // arbitrated into a scroll (that arbitration dropped taps — WS12).
        ...(mobile ? { touchAction: 'none' } : undefined),
        ...(isFocused ? {
          outline: '2px solid var(--focus-ring)',
          outlineOffset: -2,
          borderRadius: 4,
        } : undefined),
      }}
      data-focus-note={isFocusNote || undefined}
      onPointerDown={handlePointerDown}
      onPointerEnter={onHover ? (e) => { if (e.pointerType === 'mouse') onHover(true); } : undefined}
      onPointerLeave={onHover ? (e) => { if (e.pointerType === 'mouse') onHover(false); } : undefined}
      onClick={handleClick}
    >
      {exercise?.mark && (
        <span className="relative z-10 rounded-full flex items-center justify-center text-ui font-bold"
          style={{ width: 28, height: 28, backgroundColor: 'var(--card)', color: exercise.mark === 'correct' ? 'var(--success-text)' : 'var(--danger-text)', border: '2px solid currentColor' }}
          aria-hidden="true">
          {exercise.mark === 'correct' ? '✓' : '×'}
        </span>
      )}
      {isFocusNote && <span aria-hidden="true" className="focus-note-ring" />}
      {/* String line */}
      <div
        className="absolute w-full"
        style={{
          height: 1 + (5 - stringIdx) * 0.3,
          backgroundColor: isMuted ? 'var(--border)' : 'var(--text-dim)',
          top: '50%',
          transform: 'translateY(-50%)',
        }}
      />
      {/* The capo: a bar across all six strings at its fret, under the dots. */}
      {capoBar && (
        <div
          data-capo-bar={capoBar}
          aria-hidden="true"
          className="absolute"
          style={{
            width: 14,
            left: 'calc(50% - 7px)',
            top: capoBar === 'top' ? '12%' : 0,
            bottom: capoBar === 'bottom' ? '12%' : 0,
            backgroundColor: 'var(--text-muted)',
            borderTopLeftRadius: capoBar === 'top' ? 7 : 0,
            borderTopRightRadius: capoBar === 'top' ? 7 : 0,
            borderBottomLeftRadius: capoBar === 'bottom' ? 7 : 0,
            borderBottomRightRadius: capoBar === 'bottom' ? 7 : 0,
          }}
        />
      )}
      {/* A scale note outside the chord: a small faded dot, no label. */}
      {contextColor && !capoBar && !showVoicing && !positionDot && !showHighlight && !showScaleDot && (
        <div
          {...dotData('context')}
          aria-hidden="true"
          className="relative z-10 rounded-full"
          style={{ width: 14, height: 14, backgroundColor: contextColor, opacity: 0.45 }}
        />
      )}
      {/* Chord voicing dot */}
      {showVoicing && (
        <div
          {...dotData('voicing')}
          className="relative z-10 rounded-full flex items-center justify-center font-bold"
          style={{
            ...dotWidth(fingerLabel(finger) || noteLabel, isChordView ? (mobile ? 30 : 26) : (mobile ? 26 : 22)),
            height: isChordView ? (mobile ? 30 : 26) : (mobile ? 26 : 22),
            fontSize: finger && fingerLabel(finger) && isChordView ? (mobile ? 13 : 12) : 12,
            backgroundColor: dotColor,
            color: solidText,
            boxShadow: isRoot
              ? `0 0 16px ${dotColor}aa, 0 0 6px ${dotColor}88`
              : `0 0 12px ${dotColor}88, 0 0 4px ${dotColor}66`,
            border: isRoot
              ? '3px solid #ffffff'
              : `2px solid ${dotColor}`,
          }}
        >
          {fingerLabel(finger) || withGlyphs(noteLabel)}
        </div>
      )}
      {/* Classical position dot */}
      {positionDot && (
        <div
          {...dotData(positionDot.context ? 'context' : 'position')}
          title={positionDot.description}
          className="relative z-10 rounded-full flex items-center justify-center font-bold"
          style={{
            ...(positionDot.context ? {} : dotWidth(positionDot.label, mobile ? 30 : 28)),
            height: mobile ? 30 : 28,
            fontSize: mobile ? 13 : 12,
            backgroundColor: dotColor,
            color: solidText,
            boxShadow: positionDot.isRoot
              ? `0 0 16px ${dotColor}aa, 0 0 6px ${dotColor}88`
              : `0 0 10px ${dotColor}88`,
            border: positionDot.isRoot
              ? '3px solid #ffffff'
              : `2px solid ${dotColor}`,
            ...(positionDot.context ? { opacity: 0.35, width: 14, height: 14, boxShadow: 'none' } : undefined),
            // A stretch (outside the 4-fret window) wears a dashed ring.
            ...(positionDot.isStretch && !positionDot.context ? { outline: '2px dashed var(--text)', outlineOffset: 1 } : undefined),
          }}
        >
          {positionDot.context ? '' : withGlyphs(positionDot.label)}
          {positionDot.isEdited && (
            // Small corner mark: this is the learner's own fingering.
            <span
              aria-hidden="true"
              data-edited-mark
              className="absolute rounded-full"
              style={{ width: 7, height: 7, top: -1, right: -1, backgroundColor: 'var(--text)', border: '1px solid var(--bg)' }}
            />
          )}
        </div>
      )}
      {/* Plain highlight (exercise taps / chord tones without a shape) */}
      {showHighlight && !showVoicing && !positionDot && (
        <div
          {...dotData('highlight')}
          className="relative z-10 rounded-full flex items-center justify-center font-bold"
          style={{
            ...dotWidth(noteLabel, mobile ? 26 : 24),
            height: mobile ? 26 : 24,
            fontSize: 12,
            backgroundColor: dotColor,
            color: solidText,
            border: isRoot ? '3px solid #ffffff' : `2px solid ${dotColor}`,
          }}
        >
          {withGlyphs(noteLabel)}
        </div>
      )}
      {/* Scale dot (no chord, whole-neck view) */}
      {showScaleDot && !showHighlight && (
        <div
          {...dotData('scale')}
          className="relative z-10 rounded-full flex items-center justify-center font-bold transition-all"
          style={{
            ...dotWidth(scaleLabel, scaleSolid ? (mobile ? 26 : 24) : (mobile ? 24 : 22)),
            height: scaleSolid ? (mobile ? 26 : 24) : (mobile ? 24 : 22),
            fontSize: 12,
            backgroundColor: scaleSolid ? color : `${color}30`,
            // On the capo bar the pale tint keeps the page colour under it,
            // so its label never sits on the dark bar.
            ...(capoBar && !scaleSolid ? { backgroundImage: `linear-gradient(${color}30, ${color}30)`, backgroundColor: 'var(--bg)' } : undefined),
            // Non-root dots keep the pale tint but print their label in the
            // body text colour — ≥ 4.5:1 in both themes (audit W3-14; the old
            // label was the degree colour on its own tint, ~1.5:1).
            color: scaleSolid ? readableTextOn(color ?? '') : 'var(--text)',
            border: scaleSolid ? 'none' : `1.5px solid ${color}`,
            transform: isActive ? 'scale(1.2)' : 'scale(1)',
            boxShadow: isActive ? `0 0 12px ${color}, 0 0 4px ${color}88` : 'none',
          }}
        >
          {withGlyphs(scaleLabel)}
        </div>
      )}
    </div>
  );
});
