import { createPortal } from 'react-dom';
import { DockToolsContext } from '../layout/dockTools';
import { useMemo, useContext, useCallback, useRef, useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  generateKeyboardKeys,
  octaveFitsKeyboard,
  chordFitsKeyboard,
  type PianoKey,
} from '../../core/utils/pianoLayout.ts';
import { PIANO_DIMS } from './pianoDimensions';
import { PianoKeyComponent } from './PianoKey.tsx';
import { useAudio } from '../../hooks/useAudio.ts';
import { useAppStore } from '../../state/store.ts';
import { blankInstrument } from '../../state/slices/instrumentSlice.ts';
import { useKeyContext } from '../../hooks/useKeyContext.ts';
import { useIsMobile, useIsCompact, useMediaQuery } from '../../hooks/useMediaQuery.ts';
import { ScrollStrip } from './ScrollStrip.tsx';
import { ChipGroup } from '../ui/ChoiceChip.tsx';
import { EdgeFade } from '../ui/EdgeFade.tsx';
import { noteToString } from '../../core/types/music.ts';
import { writtenOctave } from '../../core/utils/degreeSpelling.ts';
import { useFocusNote, useFocusNoteStore } from '../../state/focusNoteStore.ts';

const START_OCTAVE = 0;
const END_OCTAVE = 8;

// Computer keyboard → semitone offset from base octave C
// Bottom row = white keys, top row = black keys
// Layout: |W|E| |T|Y|U| |O|P|
//         |A|S|D|F|G|H|J|K|L|;|
const KEYBOARD_MAP: Record<string, number> = {
  'a': 0,   // C
  'w': 1,   // C#
  's': 2,   // D
  'e': 3,   // D#
  'd': 4,   // E
  'f': 5,   // F
  't': 6,   // F#
  'g': 7,   // G
  'y': 8,   // G#
  'h': 9,   // A
  'u': 10,  // A#
  'j': 11,  // B
  'k': 12,  // C (next octave)
  'o': 13,  // C#
  'l': 14,  // D
  'p': 15,  // D#
  ';': 16,  // E
};

export function Piano() {
  const { t } = useTranslation();
  const toolsSlot = useContext(DockToolsContext);
  const { noteOn, noteOff } = useAudio();
  const activeNotes = useAppStore((s) => s.activeNotes);
  const exerciseInputActive = useAppStore(blankInstrument);
  const baseOctave = useAppStore((s) => s.baseOctave);
  const setBaseOctave = useAppStore((s) => s.setBaseOctave);
  const { displayScale: scale, invertedNotes, scaleMidiNumbers, getNoteColor, spellPitchClass, chordVoicingMidi, hasSelectedChord } = useKeyContext();
  const scaleOctaves = useAppStore((s) => s.scaleOctaves);
  const selectedChord = useAppStore((s) => s.selectedChord);
  const exploring = useAppStore((s) => s.view === 'explore' && !s.exerciseInputActive);
  const focus = useFocusNote();
  const setFocus = useFocusNoteStore((s) => s.set);
  const clearFocus = useFocusNoteStore((s) => s.clear);
  const setLocations = useFocusNoteStore((s) => s.setLocations);

  // Octaves whose scale (and selected chord) stay on the 88 keys; the others'
  // buttons are disabled, and a stored octave that no longer fits (after a
  // key change) moves to the nearest one that does (audit W2-07).
  const octaveFits = useMemo(() => {
    const chordNotes = selectedChord ? (invertedNotes.length > 0 ? invertedNotes : selectedChord.notes) : [];
    return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((oct) =>
      octaveFitsKeyboard(scale.notes, oct, scaleOctaves) && chordFitsKeyboard(chordNotes, oct, selectedChord?.bassNote));
  }, [scale, scaleOctaves, selectedChord, invertedNotes]);

  useEffect(() => {
    if (octaveFits[baseOctave]) return;
    const candidates = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((o) => octaveFits[o]);
    if (candidates.length === 0) return;
    const nearest = candidates.reduce((best, o) => (Math.abs(o - baseOctave) < Math.abs(best - baseOctave) ? o : best));
    setBaseOctave(nearest);
  }, [octaveFits, baseOctave, setBaseOctave]);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeMidiMap = useRef<Map<number, number>>(new Map());
  // Note-ons still waiting for the audio system to wake up (resumeAudio), per
  // key. Recorded SYNCHRONOUSLY so a release that lands first can cancel it
  // (audit W8-02: the release found nothing to stop, so the note droned on
  // and the key stayed shown as pressed).
  const pendingNoteOns = useRef<Map<number, { released: boolean }>>(new Map());

  const phoneWidth = useIsMobile();
  // A phone held sideways (short + touch) gets the phone keyboard: the
  // tablet keys (160 px) left only a sliver at the sheet's Half (W11-A review).
  const shortTouch = useMediaQuery('(max-height: 500px) and (pointer: coarse)');
  const mobile = phoneWidth || shortTouch;
  const compact = useIsCompact();

  const sizeMode = mobile ? 'mobile' : compact ? 'tablet' : 'desktop';
  const { white: [keyWidth, whiteKeyHeight], black: [blackKeyWidth] } = PIANO_DIMS[sizeMode];
  // On a laptop the dock (260 px) holds the octaves and the keys, no more: 10 px under them made it scroll (release 46).
  const containerHeight = whiteKeyHeight + (sizeMode === 'desktop' ? 0 : 10);
  const blackKeyOffset = keyWidth - blackKeyWidth / 2;

  // Drag-to-scroll state (threshold-based: distinguishes click from drag)
  const DRAG_THRESHOLD = 8;
  const isPointerDown = useRef(false);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragScrollLeft = useRef(0);
  const lastPointerNoteKey = useRef<PianoKey | null>(null);

  const allKeys = useMemo(() => generateKeyboardKeys(START_OCTAVE, END_OCTAVE), []);

  // Show all keys on every device — octave buttons handle quick navigation
  const keys = allKeys;

  // ─── Keyboard navigation (roving tabindex) ───────────────────────
  // Focused key is tracked by MIDI number. Arrow L/R move between adjacent
  // keys (including black/white sequence); Home/End jump to endpoints.
  const sortedKeys = useMemo(
    () => [...keys].sort((a, b) => a.midiNumber - b.midiNumber),
    [keys],
  );
  const [focusedMidi, setFocusedMidi] = useState<number>(() => {
    // Default focus: middle C (60) if present, else first key.
    const hasMidi60 = sortedKeys.some((k) => k.midiNumber === 60);
    return hasMidi60 ? 60 : sortedKeys[0]?.midiNumber ?? 0;
  });

  const handleKeyFocus = useCallback((k: PianoKey, visible = false) => {
    setFocusedMidi(k.midiNumber);
    // Keyboard focus on a key makes it the linked focus note.
    if (visible) useFocusNoteStore.getState().set('keyboard', { pc: k.midiNumber % 12, midi: k.midiNumber, source: 'piano' });
  }, []);

  const handleKeyNavKeyDown = useCallback(
    (e: React.KeyboardEvent, k: PianoKey) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const idx = sortedKeys.findIndex((sk) => sk.midiNumber === k.midiNumber);
      if (idx < 0) return;
      let target = idx;
      if (e.key === 'ArrowLeft') target = Math.max(0, idx - 1);
      else if (e.key === 'ArrowRight') target = Math.min(sortedKeys.length - 1, idx + 1);
      else if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = sortedKeys.length - 1;
      const next = sortedKeys[target];
      if (next) setFocusedMidi(next.midiNumber);
    },
    [sortedKeys],
  );

  // ─── Linked focus note (W11-B, D-25) ─────────────────
  // A key touched on this piano always lights itself. From other surfaces,
  // among the keys the piano lights (scale / chord), the exact pitch if it is
  // one of them, else its pitch class; a note outside them lights its own
  // key, or (no exact pitch) its pitch class in the octave(s) shown.
  const focusKeys = useMemo(() => {
    const out = new Set<number>();
    if (!focus || !exploring) return out;
    if (focus.source === 'piano' && focus.midi !== undefined) return out.add(focus.midi);
    const shown = [...scaleMidiNumbers, ...chordVoicingMidi];
    if (focus.midi !== undefined && shown.includes(focus.midi)) return out.add(focus.midi);
    for (const m of shown) if (m % 12 === focus.pc) out.add(m);
    if (out.size > 0) return out;
    if (focus.midi !== undefined) return out.add(focus.midi);
    const base = 12 + baseOctave * 12;
    for (let m = base; m < base + 12 * scaleOctaves; m++) if (m % 12 === focus.pc) out.add(m);
    return out;
  }, [focus, exploring, scaleMidiNumbers, chordVoicingMidi, baseOctave, scaleOctaves]);

  // Tell the read-out which keys: "B4".
  useEffect(() => {
    if (focusKeys.size === 0) {
      setLocations(null);
      return;
    }
    const items = [...focusKeys].sort((a, b) => a - b).map((m) => {
      const spelled = spellPitchClass(m % 12);
      return `${noteToString(spelled)}${writtenOctave(spelled, Math.floor(m / 12) - 1)}`;
    });
    setLocations({ instrument: 'piano', items });
  }, [focusKeys, spellPitchClass, setLocations]);
  useEffect(() => () => setLocations(null), [setLocations]);

  const handleKeyHover = useCallback(
    (k: PianoKey, on: boolean) => {
      if (on) setFocus('hover', { pc: k.midiNumber % 12, midi: k.midiNumber, source: 'piano' });
      else clearFocus('hover', 'piano');
    },
    [setFocus, clearFocus],
  );
  const handleKeyBlur = useCallback(() => clearFocus('keyboard', 'piano'), [clearFocus]);

  const isInScale = useCallback(
    (key: PianoKey) => scaleMidiNumbers.has(key.midiNumber),
    [scaleMidiNumbers]
  );

  const isVoicingNote = useCallback(
    (key: PianoKey) => chordVoicingMidi.has(key.midiNumber),
    [chordVoicingMidi]
  );

  const isDimmed = useCallback(
    (key: PianoKey) =>
      hasSelectedChord &&
      scaleMidiNumbers.has(key.midiNumber) &&
      !chordVoicingMidi.has(key.midiNumber),
    [hasSelectedChord, scaleMidiNumbers, chordVoicingMidi]
  );

  const getKeyColor = useCallback(
    (key: PianoKey) => getNoteColor(key.note),
    [getNoteColor]
  );

  // Context-aware spelling for the key's printed name. Pitch class is the key's
  // physical identity (midiNumber % 12); the label may differ from key.note
  // (e.g. the physical B key reads "C♭" in a C♭-chord context) but the key's
  // position/black-white/octave stay on key.note. Label only.
  const getKeyLabelNote = useCallback(
    (key: PianoKey) => spellPitchClass(key.midiNumber % 12),
    [spellPitchClass]
  );

  const handleNoteOn = useCallback(
    (key: PianoKey) => {
      // The key played is the linked focus note until another one is.
      useFocusNoteStore.getState().set('pinned', { pc: key.midiNumber % 12, midi: key.midiNumber, source: 'piano' });
      lastPointerNoteKey.current = key;
      const pending = { released: false };
      pendingNoteOns.current.set(key.midiNumber, pending);
      noteOn(key.note, key.octave).then(
        (midi) => {
          if (pendingNoteOns.current.get(key.midiNumber) === pending) {
            pendingNoteOns.current.delete(key.midiNumber);
          }
          if (pending.released) {
            // Released while audio was waking: the tap sounds, then stops.
            noteOff(midi);
            return;
          }
          activeMidiMap.current.set(key.midiNumber, midi);
        },
        (e) => {
          if (pendingNoteOns.current.get(key.midiNumber) === pending) {
            pendingNoteOns.current.delete(key.midiNumber);
          }
          console.warn('[Piano] noteOn failed:', e);
        }
      );
    },
    [noteOn, noteOff]
  );

  const handleNoteOff = useCallback(
    (key: PianoKey) => {
      const pending = pendingNoteOns.current.get(key.midiNumber);
      if (pending) {
        pending.released = true;
        pendingNoteOns.current.delete(key.midiNumber);
      }
      const midi = activeMidiMap.current.get(key.midiNumber);
      if (midi !== undefined) {
        noteOff(midi);
        activeMidiMap.current.delete(key.midiNumber);
      }
    },
    [noteOff]
  );

  const whiteKeys = useMemo(() => keys.filter((k) => !k.isBlack), [keys]);
  const blackKeys = useMemo(() => keys.filter((k) => k.isBlack), [keys]);

  const midiToWhiteKeyIndex = useMemo(() => {
    const m = new Map<number, number>();
    whiteKeys.forEach((wk, idx) => {
      m.set(wk.midiNumber, idx);
    });
    blackKeys.forEach((bk) => {
      const bkIdx = keys.indexOf(bk);
      for (let i = bkIdx - 1; i >= 0; i--) {
        if (!keys[i].isBlack) {
          const wkIdx = whiteKeys.indexOf(keys[i]);
          if (wkIdx >= 0) m.set(bk.midiNumber, wkIdx);
          break;
        }
      }
    });
    return m;
  }, [whiteKeys, blackKeys, keys]);

  const scrollToMidiRange = useCallback(
    (midiSet: Set<number>) => {
      if (!containerRef.current || midiSet.size === 0) return;

      const midiArr = Array.from(midiSet).sort((a, b) => a - b);
      const minMidi = midiArr[0];
      const maxMidi = midiArr[midiArr.length - 1];

      const minIdx = midiToWhiteKeyIndex.get(minMidi);
      const maxIdx = midiToWhiteKeyIndex.get(maxMidi);
      if (minIdx === undefined || maxIdx === undefined) return;

      const centerIdx = (minIdx + maxIdx) / 2;
      const scrollTo = centerIdx * keyWidth - containerRef.current.clientWidth / 2 + keyWidth / 2;
      containerRef.current.scrollTo({ left: Math.max(0, scrollTo), behavior: 'auto' });
    },
    [midiToWhiteKeyIndex, keyWidth]
  );

  // Exercise highlights span every octave (and start empty). Navigate by
  // the selected octave independently of those highlights. Else retain the
  // Explore scale/chord range. A stable key preserves manual scrolling.
  const scrollTargetKey = useMemo(() => {
    const target = exerciseInputActive
      ? keys.filter((k) => k.octave === baseOctave).map((k) => k.midiNumber)
      : [...(chordVoicingMidi.size > 0 ? chordVoicingMidi : scaleMidiNumbers)];
    return target.sort((a, b) => a - b).join(',');
  }, [exerciseInputActive, keys, baseOctave, chordVoicingMidi, scaleMidiNumbers]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || !scrollTargetKey) return;
    const target = new Set(scrollTargetKey.split(',').map(Number));
    const scroll = () => scrollToMidiRange(target);
    scroll();
    // Dock/sheet opening and orientation changes can change the available
    // width after mount. Observe the actual container, not just the viewport.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(scroll);
    observer.observe(container);
    return () => observer.disconnect();
  }, [scrollTargetKey, scrollToMidiRange, exerciseInputActive]);

  const handleContainerPointerDown = useCallback((e: React.PointerEvent) => {
    isPointerDown.current = true;
    isDragging.current = false;
    dragStartX.current = e.clientX;
    dragScrollLeft.current = containerRef.current?.scrollLeft ?? 0;
    // If pointer landed on empty space (not a key), clear stale note tracking
    if (!(e.target as HTMLElement).closest('[role="button"]')) {
      lastPointerNoteKey.current = null;
    }
    // Capture pointer on container — overrides PianoKey on desktop
    containerRef.current?.setPointerCapture(e.pointerId);
  }, []);

  const handleContainerPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPointerDown.current || !containerRef.current) return;
    const dx = e.clientX - dragStartX.current;

    if (!isDragging.current && Math.abs(dx) > DRAG_THRESHOLD) {
      isDragging.current = true;
      containerRef.current.style.cursor = 'grabbing';
      // Cancel the note that started playing on pointer down
      if (lastPointerNoteKey.current) {
        handleNoteOff(lastPointerNoteKey.current);
        lastPointerNoteKey.current = null;
      }
    }

    if (isDragging.current) {
      containerRef.current.scrollLeft = dragScrollLeft.current - dx;
    }
  }, [handleNoteOff]);

  const handleContainerPointerUp = useCallback(() => {
    // Simple click (no drag) — release the note on mouse up
    if (!isDragging.current && lastPointerNoteKey.current) {
      handleNoteOff(lastPointerNoteKey.current);
    }
    isPointerDown.current = false;
    isDragging.current = false;
    lastPointerNoteKey.current = null;
    if (containerRef.current) containerRef.current.style.cursor = 'grab';
  }, [handleNoteOff]);

  // Computer keyboard → piano key mapping (uses all keys, not filtered)
  const midiLookup = useMemo(() => {
    const m = new Map<number, PianoKey>();
    for (const k of allKeys) m.set(k.midiNumber, k);
    return m;
  }, [allKeys]);

  // Maps held keyboard key → the PianoKey used for note-on, so note-off
  // always targets the same pitch even if baseOctave changes mid-hold.
  const keyboardHeldKeys = useRef(new Map<string, PianoKey>());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      // Don't intercept when typing in search or input fields
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (useAppStore.getState().quickSearchOpen) return;

      const semitone = KEYBOARD_MAP[e.key.toLowerCase()];
      if (semitone === undefined) return;
      if (keyboardHeldKeys.current.has(e.key)) return;

      const oct = useAppStore.getState().baseOctave;
      const midi = 12 + oct * 12 + semitone; // C4 = MIDI 60 when oct=4
      const pk = midiLookup.get(midi);
      if (!pk) return;

      e.preventDefault();
      keyboardHeldKeys.current.set(e.key, pk);
      handleNoteOn(pk);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const pk = keyboardHeldKeys.current.get(e.key);
      if (!pk) return;

      keyboardHeldKeys.current.delete(e.key);
      handleNoteOff(pk);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, [midiLookup, handleNoteOn, handleNoteOff]);

  const blackKeyPositions = useMemo(() => {
    return blackKeys.map((bk) => {
      const bkIdx = keys.indexOf(bk);
      let precedingWhiteIdx = 0;
      for (let i = bkIdx - 1; i >= 0; i--) {
        if (!keys[i].isBlack) {
          precedingWhiteIdx = whiteKeys.indexOf(keys[i]);
          break;
        }
      }
      return { key: bk, left: precedingWhiteIdx * keyWidth + blackKeyOffset };
    });
  }, [blackKeys, whiteKeys, keys, keyWidth, blackKeyOffset]);

  const octaveRow = (
    <div className="piano-octave-row flex items-center gap-2 px-3 max-sm:px-2 py-1.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
      <span className="type-label shrink-0" aria-hidden="true">{t('play.octave')}</span>
      {/* One sideways row on a phone: the fade says there are more octaves,
          and it rests on whole pills (index.css .octave-fit, QA audit Q14;
          not in the dock bar, whose width is the row's own). */}
      <div className={toolsSlot ? 'octave-wrap' : 'octave-wrap octave-fit'}>
        <EdgeFade>
          <ChipGroup
            label={t('instrument.baseOctave')}
            className="chip-row-phone min-w-0"
            value={baseOctave}
            onChange={setBaseOctave}
            options={[0, 1, 2, 3, 4, 5, 6, 7, 8].filter((oct) => octaveFits[oct]).map((oct) => ({ value: oct, label: `C${oct}` }))}
          />
        </EdgeFade>
      </div>
    </div>
  );

  return (
    <div role="group" aria-label={t('instrument.pianoKeyboard')} className="w-full flex flex-col" style={{ backgroundColor: 'var(--bg)', borderTop: '1px solid var(--border-subtle)' }}>
      {/* Octave chooser: a ChipGroup (D-28 choice chip). Only octaves that
          keep the scale (and chord) on the 88 keys — C8 never does, C0 only
          for A/B♭/B roots — so no dead chips (review item 6). */}
      {/* Short-screen instrument checks supply a bar slot so octaves stay
          available beside the instrument switch; otherwise below the keys. */}
      {toolsSlot ? createPortal(octaveRow, toolsSlot) : octaveRow}

      {/* Piano keyboard with drag-to-scroll */}
      <div
        ref={containerRef}
        className="overflow-x-auto overflow-y-hidden relative piano-scroll"
        style={{
          height: containerHeight,
          cursor: mobile ? undefined : 'grab',
          scrollbarWidth: 'none',
          // Mobile: the keys carry touch-action:none and fire on pointerdown, so
          // a finger on a key never scrolls (that scroll/tap arbitration was
          // dropping notes — WS12). The container stays overflow-scrollable for
          // the strip / keyboard / scrollbar; pan-x here would re-introduce the
          // arbitration on key presses, so it must be 'none' too.
          touchAction: mobile ? 'none' : undefined,
          overscrollBehavior: 'contain',
        }}
        onPointerDown={mobile ? undefined : handleContainerPointerDown}
        onPointerMove={mobile ? undefined : handleContainerPointerMove}
        onPointerUp={mobile ? undefined : handleContainerPointerUp}
        onPointerCancel={mobile ? undefined : handleContainerPointerUp}
      >
        <div
          className="relative flex"
          style={{ minWidth: '100%', width: whiteKeys.length * keyWidth, height: whiteKeyHeight, backgroundColor: 'var(--card)' }}
        >
          {whiteKeys.map((wk) => (
            <PianoKeyComponent
              key={wk.midiNumber}
              keyData={wk}
              displayNote={getKeyLabelNote(wk)}
              isHighlighted={isInScale(wk)}
              highlightColor={getKeyColor(wk)}
              isActive={activeNotes.has(wk.midiNumber)}
              isChordTone={false}
              isVoicingNote={isVoicingNote(wk)}
              isDimmed={isDimmed(wk)}
              onNoteOn={handleNoteOn}
              onNoteOff={handleNoteOff}
              showLabel={!mobile || isInScale(wk) || isVoicingNote(wk) || focusKeys.has(wk.midiNumber) || activeNotes.has(wk.midiNumber) || (wk.note.natural === 'C' && wk.note.accidental === '')}
              sizeMode={sizeMode}
              isFocused={focusedMidi === wk.midiNumber}
              onKeyDown={handleKeyNavKeyDown}
              onFocus={handleKeyFocus}
              isFocusNote={focusKeys.has(wk.midiNumber)}
              onHover={mobile ? undefined : handleKeyHover}
              onKeyBlur={handleKeyBlur}
            />
          ))}

          {blackKeyPositions.map(({ key: bk, left }) => (
            <div
              key={bk.midiNumber}
              className="absolute top-0"
              style={{ left }}
            >
              <PianoKeyComponent
                keyData={bk}
                displayNote={getKeyLabelNote(bk)}
                isHighlighted={isInScale(bk)}
                highlightColor={getKeyColor(bk)}
                isActive={activeNotes.has(bk.midiNumber)}
                isChordTone={false}
                isVoicingNote={isVoicingNote(bk)}
                isDimmed={isDimmed(bk)}
                onNoteOn={handleNoteOn}
                onNoteOff={handleNoteOff}
                showLabel={!mobile || isInScale(bk) || isVoicingNote(bk) || focusKeys.has(bk.midiNumber) || activeNotes.has(bk.midiNumber)}
                sizeMode={sizeMode}
                isFocused={focusedMidi === bk.midiNumber}
                onKeyDown={handleKeyNavKeyDown}
                onFocus={handleKeyFocus}
                isFocusNote={focusKeys.has(bk.midiNumber)}
                onHover={mobile ? undefined : handleKeyHover}
                onKeyBlur={handleKeyBlur}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: dedicated scroll handle. Keys own their touches (taps fire
          notes), so reaching other octaves happens here or via the octave
          buttons above; desktop scrolls by wheel/drag. */}
      {mobile && <ScrollStrip containerRef={containerRef} label={t('instrument.pianoKeyboard')} hint={t('instrument.scrollKeys')} />}
    </div>
  );
}
