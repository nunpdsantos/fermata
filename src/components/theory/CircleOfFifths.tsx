import { memo, useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { noteToString, type Note, type ScaleType } from '../../core/types/music.ts';
import { getPitchClass } from '../../core/constants/notes.ts';
import {
  keySignatureForScale,
  majorKeySignature,
  formatKeySignature,
  spellIntervalAbove,
} from '../../core/utils/degreeSpelling.ts';
import { exploreRegister } from '../explore/exploreRegister';
import { useAppStore } from '../../state/store.ts';
import { useKeyContext } from '../../hooks/useKeyContext.ts';
import { ChipGroup } from '../ui/ChoiceChip.tsx';
import { resumeAudio, playChordVoiced, cancelScheduledAudio } from '../../core/services/audio.ts';
import { getSynthConfig } from '../../services/synthConfig.ts';
import {
  CIRCLE_MAJOR, CIRCLE_MINOR,
  MINOR_SCALES,
  SIZE, CENTER, MAJOR_INNER, MAJOR_OUTER, MINOR_INNER, MINOR_OUTER,
  KEYSIG_R, SEG_GAP, TONIC_HUE, hoverFillFor, HOVER_STROKE,
  DIST_FILL_MAJOR, DIST_STROKE_MAJOR, DIST_TEXT_MAJOR,
  DIST_FILL_MINOR, DIST_STROKE_MINOR, DIST_TEXT_MINOR,
} from './circleOfFifthsConstants.ts';

import { innerLabelLayout } from './circleLabelLayout';
import { withGlyphs } from '../../core/utils/accidentalGlyphs';
import '../../i18n/exploreTools';

type Ring = 'major' | 'minor';

function isMinorScale(scale: ScaleType): boolean {
  return MINOR_SCALES.includes(scale);
}

/**
 * Scales whose key signature is their RELATIVE MINOR's (the parent major's
 * minor partner): they light the inner ring. Every other scale with a standard
 * signature (major family, church modes) lights its parent major on the outer
 * ring.
 */
const MINOR_RING_SCALES: ReadonlySet<ScaleType> = new Set<ScaleType>([
  'natural_minor', 'harmonic_minor', 'melodic_minor', 'pentatonic_minor', 'blues',
]);

// Neutral look for scales with no standard key signature: no accent, no
// distance gradient, no halo (review item 3).
const NEUTRAL_FILL_MAJOR = 'var(--bg-raised)';
const NEUTRAL_FILL_MINOR = 'var(--bg)';
const NEUTRAL_STROKE = 'var(--border-subtle)';
const NEUTRAL_TEXT = 'var(--text-muted)';
const NEUTRAL_HOVER = 'var(--card-hover)';

// Key-name and numeral sizes in SVG units. The circle renders about 254 px
// wide at 1440×900 (0.85 px per unit), so 10 units ≈ 8.5 px. Numerals sit
// UNDER the key name in the same segment, far enough apart that their boxes
// never touch, so they cannot collide at 3 and 9 o'clock (review item 2).
// viewBox units; at the 360 px drawing 1 unit = 1.2 px (and fs() raises any
// of them so nothing renders below 12 px).
const MAJOR_NAME_SIZE = 12;
const MINOR_NAME_SIZE = 11;
const NUMERAL_SIZE = 11;

function fifthsDistance(a: number, b: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, 12 - d);
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number, cy: number,
  innerR: number, outerR: number,
  startDeg: number, endDeg: number,
): string {
  const os = polarToCartesian(cx, cy, outerR, startDeg);
  const oe = polarToCartesian(cx, cy, outerR, endDeg);
  const ie = polarToCartesian(cx, cy, innerR, endDeg);
  const is_ = polarToCartesian(cx, cy, innerR, startDeg);
  const la = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${os.x} ${os.y}`,
    `A ${outerR} ${outerR} 0 ${la} 1 ${oe.x} ${oe.y}`,
    `L ${ie.x} ${ie.y}`,
    `A ${innerR} ${innerR} 0 ${la} 0 ${is_.x} ${is_.y}`,
    'Z',
  ].join(' ');
}

/** The key a wedge selects, in words, spelled with ♯ / ♭ ("F minor", "D♭ major"). */
const destinationName = (note: Note, ring: Ring, t: (key: string, o?: Record<string, unknown>) => string): string =>
  t(ring === 'major' ? 'circle.keyMajor' : 'circle.keyMinor', { note: withGlyphs(note) });

const circleIndexOf = (pc: number): number => {
  const idx = CIRCLE_MAJOR.findIndex((n) => getPitchClass(n) === pc);
  return idx >= 0 ? idx : 0;
};

/** The relative minor of a major key, spelled (C♯ → A♯, C♭ → A♭). */
const relativeMinorOf = (major: Note): Note => spellIntervalAbove(major, 6, 9);
/** The relative major of a minor key, spelled (A♯ → C♯, A♭ → C♭). */
const relativeMajorOf = (minor: Note): Note => spellIntervalAbove(minor, 3, 3);
/** Accidentals in a key's signature (a minor key counts its relative major's). */
const keySignatureSize = (key: Note, ring: 'major' | 'minor'): number =>
  majorKeySignature(ring === 'major' ? key : relativeMajorOf(key)).count;

export const CircleOfFifths = memo(function CircleOfFifths({ signatureInFacts = false }: { signatureInFacts?: boolean } = {}) {
  const { t } = useTranslation();
  const selectedKey = useAppStore((s) => s.selectedKey);
  const selectedScale = useAppStore((s) => s.selectedScale);
  const instrument = useAppStore((s) => s.instrument);
  const synthPreset = useAppStore((s) => s.synthPreset);
  const setKey = useAppStore((s) => s.setKey);
  const setScale = useAppStore((s) => s.setScale);
  const { diatonicChords } = useKeyContext();
  const selectedChord = useAppStore((s) => s.selectedChord);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  // The hover TINT follows a real mouse only: a tap is reported as a hover
  // that never leaves, and the tint left the label at 4.1:1 on touch (W11-A
  // review). The info panel still follows taps and focus.
  const [tintIdx, setTintIdx] = useState<number | null>(null);
  const [hoveredRing, setHoveredRing] = useState<Ring | null>(null);
  const [focusedSeg, setFocusedSeg] = useState<string | null>(null);
  // The keyboard tab stop once the user has moved it with the arrow keys;
  // until then it is the selected key (roving tabindex).
  const [navKey, setNavKey] = useState<{ ring: Ring; idx: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  // Text never renders below 12 px (D-28): sizes are in viewBox units, so
  // each one is raised to at least 12.5 px ÷ the drawing's current scale.
  const [unitFloor, setUnitFloor] = useState(0);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const w = svg.getBoundingClientRect().width;
      if (w > 0) setUnitFloor((12.5 * SIZE) / w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);
  const fs = (base: number) => Math.max(base, unitFloor);

  const isMinorSel = isMinorScale(selectedScale);

  // The key signature of the scale's SPELLED parent key (A dorian → G major's
  // 1♯; C♯ major → 7♯), or null when no standard signature applies — then the
  // circle shows none rather than the root's major signature (audit W2-01).
  const signature = useMemo(
    () => keySignatureForScale(selectedKey, selectedScale),
    [selectedKey, selectedScale],
  );
  const neutral = signature === null;

  // Circle position the colouring is measured from, and the highlighted
  // segment: the parent major (outer ring) or its relative minor (inner ring).
  const refIdx = circleIndexOf(getPitchClass(signature ? signature.parent : selectedKey));
  const selectedSeg = useMemo<{ ring: Ring; idx: number } | null>(
    () => (signature ? { ring: MINOR_RING_SCALES.has(selectedScale) ? 'minor' : 'major', idx: refIdx } : null),
    [signature, selectedScale, refIdx],
  );
  const focusKey = navKey ?? selectedSeg ?? { ring: 'major' as Ring, idx: refIdx };

  // The scale's real diatonic triads, on the ring matching their quality:
  // major/augmented outer, minor inner (W2-02). Each carries its
  // numeral and its root AS SPELLED in the selected key (C♯ major: F♯ IV,
  // D♯m ii — not G♭, E♭m). A diminished chord is not on it: no key has that
  // name, and "B° vii°" stood where B minor belongs, among the relative minors
  // (26 December 2026). The row of chords under the circle has it.
  const chordAt = useMemo(() => {
    const m = new Map<string, { numeral: string; root: Note; quality: string }>();
    for (const dc of diatonicChords) {
      const q = dc.chord.quality;
      if (q === 'diminished') continue;
      const ring: Ring = q === 'minor' ? 'minor' : 'major';
      m.set(`${ring}-${getPitchClass(dc.chord.root)}`, { numeral: dc.numeral, root: dc.chord.root, quality: q });
    }
    return m;
  }, [diatonicChords]);

  // The selected chord's root, marked on the circle (W11-B, D-30): on the
  // inner ring for a minor-type chord (minor, diminished, half-diminished),
  // else on the outer ring — where the circle already writes that chord.
  const chordMark = useMemo<{ ring: Ring; idx: number } | null>(() => {
    if (!selectedChord) return null;
    const pc = getPitchClass(selectedChord.root);
    const q = selectedChord.quality;
    const ring: Ring = q.startsWith('minor') || q.startsWith('diminished') || q === 'half_diminished7' ? 'minor' : 'major';
    const idx = (ring === 'major' ? CIRCLE_MAJOR : CIRCLE_MINOR).findIndex((n) => getPitchClass(n) === pc);
    return idx >= 0 ? { ring, idx } : null;
  }, [selectedChord]);

  // The KEY a segment selects and describes on hover. The selected position
  // keeps the selection's spelling (C♯ major reads "C♯ / A♯m", E♭ phrygian's
  // parent "C♭ / A♭m") as long as that key has at most 7 accidentals; every
  // other segment is the circle's own name, which always has the smaller
  // signature — so no click lands on G♯ major (8♯) or B♯ minor (9♯).
  // A segment hosting a diatonic chord may SHOW the chord's spelling (B♯°
  // in C♯ major), but clicking it still selects this key (C minor).
  const keyFor = useCallback(
    (ring: Ring, i: number): Note => {
      const circleName = ring === 'major' ? CIRCLE_MAJOR[i] : CIRCLE_MINOR[i];
      if (!signature || i !== refIdx) return circleName;
      const selection = ring === 'major' ? signature.parent : relativeMinorOf(signature.parent);
      return keySignatureSize(selection, ring) <= 7 ? selection : circleName;
    },
    [signature, refIdx],
  );

  const handleKeyClick = useCallback(
    async (note: Note, isMajor: boolean) => {
      // Through the store actions, so their resets apply (stale position chip,
      // comparison scale, chord) — audit W2-06.
      setKey(note);
      setScale(isMajor ? 'major' : 'natural_minor');
      await resumeAudio();
      const config = getSynthConfig(synthPreset);
      cancelScheduledAudio(); // a new key replaces the previous one's sound (W8-01)
      playChordVoiced([note], exploreRegister(instrument, useAppStore.getState().baseOctave).octave, 0.5, config);
    },
    [synthPreset, setKey, setScale, instrument],
  );

  const handleMinorVariant = (scaleType: ScaleType) => {
    setScale(scaleType);
  };

  const handleSegmentKeyDown = useCallback(
    (e: React.KeyboardEvent, ring: Ring, idx: number, note: Note) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleKeyClick(note, ring === 'major');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setNavKey({ ring, idx: (idx + 1) % 12 });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setNavKey({ ring, idx: (idx + 11) % 12 });
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        setNavKey({ ring: ring === 'major' ? 'minor' : 'major', idx });
      }
    },
    [handleKeyClick],
  );

  // Move focus to the tab stop ONLY while the user is already navigating the
  // circle with the keyboard. Focusing on mount used to steal focus and scroll
  // Explore down on load (audit W2-03).
  const segmentRefs = useRef(new Map<string, SVGGElement | null>());
  useEffect(() => {
    if (!navKey) return;
    const el = segmentRefs.current.get(`${navKey.ring}-${navKey.idx}`);
    const svg = svgRef.current;
    if (!el || !svg || !svg.contains(document.activeElement) || document.activeElement === el) return;
    el.focus({ preventScroll: true });
  }, [navKey]);

  // Build segment data — coloring based on harmonic distance from the key
  const majorSegs = useMemo(() => {
    return CIRCLE_MAJOR.map((_, i) => {
      const note = keyFor('major', i);
      const start = i * 30 - 15 + SEG_GAP;
      const end = i * 30 + 15 - SEG_GAP;
      const pc = getPitchClass(note);
      const selected = selectedSeg?.ring === 'major' && selectedSeg.idx === i;
      const dist = fifthsDistance(i, refIdx);
      const chord = chordAt.get(`major-${pc}`);
      const numeral = chord?.numeral;
      const display = chord
        ? `${noteToString(chord.root)}${chord.quality === 'augmented' ? '+' : ''}`
        : noteToString(note);
      // The label names a chord (C♯ V) but the tap selects another spelling (D♭ major): A8.
      const differs = display !== noteToString(note);
      const mid = polarToCartesian(CENTER, CENTER, (MAJOR_INNER + MAJOR_OUTER) / 2, i * 30);
      const fill = neutral ? NEUTRAL_FILL_MAJOR : DIST_FILL_MAJOR[dist];

      return {
        note, i, pc, selected, dist, numeral, display, differs, mid, fill,
        path: arcPath(CENTER, CENTER, MAJOR_INNER, MAJOR_OUTER, start, end),
        stroke: neutral ? NEUTRAL_STROKE : DIST_STROKE_MAJOR[dist],
        textFill: neutral ? NEUTRAL_TEXT : DIST_TEXT_MAJOR[dist],
        hoverFill: neutral ? NEUTRAL_HOVER : hoverFillFor(DIST_TEXT_MAJOR[dist]),
      };
    });
  }, [keyFor, selectedSeg, refIdx, chordAt, neutral]);

  const minorSegs = useMemo(() => {
    return CIRCLE_MINOR.map((_, i) => {
      const note = keyFor('minor', i);
      const start = i * 30 - 15 + SEG_GAP;
      const end = i * 30 + 15 - SEG_GAP;
      const pc = getPitchClass(note);
      const selected = selectedSeg?.ring === 'minor' && selectedSeg.idx === i;
      const dist = fifthsDistance(i, refIdx);
      const chord = chordAt.get(`minor-${pc}`);
      const numeral = chord?.numeral;
      const display = chord
        ? `${noteToString(chord.root)}m`
        : `${noteToString(note)}m`;
      // The label names a chord (D♯m, vi of F♯) but the tap selects the plain key (E♭ minor): A8.
      const differs = display !== `${noteToString(note)}m`;
      const mid = polarToCartesian(CENTER, CENTER, (MINOR_INNER + MINOR_OUTER) / 2, i * 30);
      const fill = neutral ? NEUTRAL_FILL_MINOR : DIST_FILL_MINOR[dist];

      return {
        note, i, pc, selected, dist, numeral, display, differs, mid, fill,
        path: arcPath(CENTER, CENTER, MINOR_INNER, MINOR_OUTER, start, end),
        stroke: neutral ? NEUTRAL_STROKE : DIST_STROKE_MINOR[dist],
        textFill: neutral ? NEUTRAL_TEXT : DIST_TEXT_MINOR[dist],
        hoverFill: neutral ? NEUTRAL_HOVER : hoverFillFor(DIST_TEXT_MINOR[dist]),
      };
    });
  }, [keyFor, selectedSeg, refIdx, chordAt, neutral]);

  // Outer ring: each position's signature, spelled from its major key. Where a
  // wedge names a chord spelled another way (C♯, the V of F♯), the signature
  // says whose it is: "D♭ 5♭", never 5♭ beside C♯.
  const outerSignatures = useMemo(
    () => majorSegs.map((s) => {
      const sig = formatKeySignature(majorKeySignature(s.note), '');
      return sig && s.differs ? `${withGlyphs(noteToString(s.note))} ${sig}` : sig;
    }),
    [majorSegs],
  );

  // Relative key connection line on hover
  const connLine = useMemo(() => {
    if (hoveredIdx === null) return null;
    const mj = polarToCartesian(CENTER, CENTER, (MAJOR_INNER + MAJOR_OUTER) / 2, hoveredIdx * 30);
    const mn = polarToCartesian(CENTER, CENTER, (MINOR_INNER + MINOR_OUTER) / 2, hoveredIdx * 30);
    return { x1: mj.x, y1: mj.y, x2: mn.x, y2: mn.y };
  }, [hoveredIdx]);

  // Hover / focus panel: everything spelled from the segment AS DISPLAYED
  // (review B2: C♯ major hovering C♯ said "5♭ · rel: B♭m").
  const hoverInfo = useMemo(() => {
    if (hoveredIdx === null || hoveredRing === null) return null;
    const dist = fifthsDistance(hoveredIdx, refIdx);
    const shown = hoveredRing === 'major' ? majorSegs[hoveredIdx].note : minorSegs[hoveredIdx].note;
    const major = hoveredRing === 'major' ? shown : relativeMajorOf(shown);
    const relative = withGlyphs(hoveredRing === 'major' ? `${noteToString(relativeMinorOf(shown))}m` : noteToString(major));
    const isSelection = selectedSeg !== null && selectedSeg.ring === hoveredRing && selectedSeg.idx === hoveredIdx;
    // The highlighted segment is the selected key — or, for a mode, its
    // parent key (A dorian highlights G major).
    const isParent = isSelection && getPitchClass(shown) !== getPitchClass(selectedKey);
    const distLabel = neutral
      ? null
      : dist === 0
        ? t(isParent ? 'circle.parentKey' : 'circle.currentKey')
        : t(`circle.distance${dist}`);
    const seg = hoveredRing === 'major' ? majorSegs[hoveredIdx] : minorSegs[hoveredIdx];
    return {
      name: withGlyphs(`${noteToString(shown)}${hoveredRing === 'minor' ? 'm' : ''}`),
      sig: formatKeySignature(majorKeySignature(major), t('circle.noAccidentals')),
      relative: t('circle.relative', { key: relative }),
      dist,
      distLabel,
      // A wedge that shows a chord's name selects a key of another name
      // (audit 2026-11-18, A8): say which, before the tap.
      opens: seg.differs ? t('exploreTools.circleOpens', { key: destinationName(shown, hoveredRing, t) }) : null,
    };
  }, [hoveredIdx, hoveredRing, refIdx, majorSegs, minorSegs, selectedSeg, selectedKey, neutral, t]);

  // The scale's own name under the key when it is not plain major / minor.
  const scaleLine = selectedScale === 'major' || isMinorSel ? null : t(`scaleName.${selectedScale}`);

  // Accessible name = the visible text (name and numeral) plus what a click
  // does (WCAG 2.5.3 label in name). A wedge that carries one of the scale's
  // chords names the chord and its key, then the key the tap selects — two
  // things, said apart (audit 2026-11-18, A8): "C♯ (V) in F♯ Major —
  // select D♭ major".
  const segmentLabel = (s: { display: string; numeral?: string; note: Note; i: number }, ring: Ring) => {
    const label = s.numeral
      ? t('exploreTools.circleChordLabel', {
        chord: withGlyphs(s.display), numeral: s.numeral,
        scale: `${withGlyphs(selectedKey)} ${t(`scaleName.${selectedScale}`)}`, key: destinationName(s.note, ring, t),
      })
      : t('circle.segmentLabel', { name: withGlyphs(s.display), key: destinationName(s.note, ring, t) });
    return chordMark?.ring === ring && chordMark.idx === s.i ? `${label}, ${t('explore.circleChordRoot')}` : label;
  };

  /** A dashed ring over the segment that holds the selected chord's root. */
  const markPath = (path: string, ring: Ring, i: number) =>
    chordMark?.ring === ring && chordMark.idx === i ? (
      <path
        data-testid="cof-chord-mark"
        d={path}
        fill="none"
        stroke="var(--text)"
        strokeWidth={2.5}
        strokeDasharray="5 3"
        className="pointer-events-none"
      />
    ) : null;

  /** Name + numeral stacked in a segment (numeral below, never overlapping). */
  const segmentText = (
    s: { i: number; mid: { x: number; y: number }; display: string; numeral?: string; textFill: string; fill: string },
    ring: Ring,
  ) => {
    const nameSize = fs(ring === 'major' ? MAJOR_NAME_SIZE : MINOR_NAME_SIZE);
    const numeralSize = fs(NUMERAL_SIZE);
    if (ring === 'minor') {
      return <g>{[false, ...(s.numeral ? [true] : [])].map((numeral) => {
        const lane = innerLabelLayout(s.i, numeral, !!s.numeral, unitFloor ? 12.5 * SIZE / unitFloor : 276, s.display, s.numeral);
        const text = withGlyphs(numeral ? s.numeral! : s.display);
        return <text key={String(numeral)} data-name={!numeral || undefined} data-numeral={numeral || undefined}
          x={lane.x} y={lane.y}
          textAnchor="middle" dominantBaseline="central" fontSize={lane.fontSize}
          textLength={lane.width} lengthAdjust="spacingAndGlyphs"
          className="font-medium select-none pointer-events-none"
          fill={numeral ? s.fill === TONIC_HUE ? 'var(--on-accent)' : 'var(--text)' : s.textFill}>{text}</text>;
      })}</g>;
    }
    // Glyph boxes run ~1.4× the font size tall at small sizes; half of each plus
    // 1 unit of air keeps name and numeral apart at every render size.
    const gap = (nameSize * 0.7 + numeralSize * 0.7 + 1) / 2;
    const nameY = s.numeral ? s.mid.y - gap : s.mid.y;
    const numeralY = s.mid.y + gap;
    // Full-contrast numerals: page text, or page background on the solid
    // accent of the key's own segment.
    const numeralFill = s.fill === TONIC_HUE ? 'var(--on-accent)' : 'var(--text)';
    return (
      <>
        <text
          data-name
          x={s.mid.x}
          y={nameY}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={nameSize}
          className={`${ring === 'major' ? 'font-semibold' : 'font-medium'} select-none pointer-events-none`}
          fill={s.textFill}
        >
          {withGlyphs(s.display)}
        </text>
        {s.numeral && (
          <text
            data-numeral
            x={s.mid.x}
            y={numeralY}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={numeralSize}
            className="font-semibold select-none pointer-events-none"
            fill={numeralFill}
          >
            {s.numeral}
          </text>
        )}
      </>
    );
  };

  const svgContent = (
    <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[360px] mx-auto">
      <defs>
        <filter id="cof-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Key signature labels — outermost ring, spelled from each position's
          displayed major key (C♯ selected: 7♯ there, not 5♭). */}
      {outerSignatures.map((sig, i) => {
        if (!sig) return null;
        const pos = polarToCartesian(CENTER, CENTER, KEYSIG_R, i * 30);
        return (
          <text
            key={`sig-${i}`}
            data-testid={`cof-sig-${i}`}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fs(11)}
            className="select-none pointer-events-none"
            fill="var(--text-dim)"
          >
            {sig}
          </text>
        );
      })}

      {/* Major ring */}
      {majorSegs.map((s) => {
        const isStop = focusKey.ring === 'major' && focusKey.idx === s.i;
        const segKey = `major-${s.i}`;
        return (
          <g
            key={`maj-${s.i}`}
            ref={(el) => { segmentRefs.current.set(segKey, el); }}
            role="button"
            tabIndex={isStop ? 0 : -1}
            aria-label={segmentLabel(s, 'major')}
            data-key={`${noteToString(s.note)} major`}
            aria-pressed={s.selected}
            data-focus-ring="custom"
            style={{ filter: s.selected ? 'url(#cof-glow)' : 'none', outline: focusedSeg === segKey ? '2px solid var(--focus-ring)' : 'none' }}
            onClick={() => handleKeyClick(s.note, true)}
            onMouseEnter={() => { setHoveredIdx(s.i); setHoveredRing('major'); }}
            onMouseLeave={() => { setHoveredIdx(null); setHoveredRing(null); }}
            onFocus={() => { setHoveredIdx(s.i); setHoveredRing('major'); setFocusedSeg(segKey); }}
            onBlur={() => { setHoveredIdx(null); setHoveredRing(null); setFocusedSeg(null); }}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setTintIdx(s.i); }}
            onPointerLeave={() => setTintIdx(null)}
            // A finger or pen shows where the wedge leads while it is down,
            // before the tap selects it (a mouse already does on hover; A8).
            onPointerDown={(e) => { if (e.pointerType !== 'mouse') { setHoveredIdx(s.i); setHoveredRing('major'); } }}
            onPointerCancel={() => { setHoveredIdx(null); setHoveredRing(null); }}
            onKeyDown={(e) => handleSegmentKeyDown(e, 'major', s.i, s.note)}
            className="cursor-pointer"
          >
            <path
              d={s.path}
              fill={tintIdx === s.i ? s.hoverFill : s.fill}
              stroke={tintIdx === s.i && !neutral ? HOVER_STROKE : s.stroke}
              strokeWidth={s.selected || tintIdx === s.i ? 2 : 1}
              style={{ transition: 'fill 0.15s, stroke 0.15s' }}
            />
            {markPath(s.path, 'major', s.i)}
            {segmentText(s, 'major')}
          </g>
        );
      })}

      {/* Minor ring */}
      {minorSegs.map((s) => {
        const isStop = focusKey.ring === 'minor' && focusKey.idx === s.i;
        const segKey = `minor-${s.i}`;
        return (
          <g
            key={`min-${s.i}`}
            ref={(el) => { segmentRefs.current.set(segKey, el); }}
            role="button"
            tabIndex={isStop ? 0 : -1}
            aria-label={segmentLabel(s, 'minor')}
            data-key={`${noteToString(s.note)} minor`}
            aria-pressed={s.selected}
            data-focus-ring="custom"
            style={{ filter: s.selected ? 'url(#cof-glow)' : 'none', outline: focusedSeg === segKey ? '2px solid var(--focus-ring)' : 'none' }}
            onClick={() => handleKeyClick(s.note, false)}
            onMouseEnter={() => { setHoveredIdx(s.i); setHoveredRing('minor'); }}
            onMouseLeave={() => { setHoveredIdx(null); setHoveredRing(null); }}
            onFocus={() => { setHoveredIdx(s.i); setHoveredRing('minor'); setFocusedSeg(segKey); }}
            onBlur={() => { setHoveredIdx(null); setHoveredRing(null); setFocusedSeg(null); }}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setTintIdx(s.i); }}
            onPointerLeave={() => setTintIdx(null)}
            // A finger or pen shows where the wedge leads while it is down,
            // before the tap selects it (a mouse already does on hover; A8).
            onPointerDown={(e) => { if (e.pointerType !== 'mouse') { setHoveredIdx(s.i); setHoveredRing('minor'); } }}
            onPointerCancel={() => { setHoveredIdx(null); setHoveredRing(null); }}
            onKeyDown={(e) => handleSegmentKeyDown(e, 'minor', s.i, s.note)}
            className="cursor-pointer"
          >
            <path
              d={s.path}
              fill={tintIdx === s.i ? s.hoverFill : s.fill}
              stroke={tintIdx === s.i && !neutral ? HOVER_STROKE : s.stroke}
              strokeWidth={s.selected || tintIdx === s.i ? 2 : 1}
              style={{ transition: 'fill 0.15s, stroke 0.15s' }}
            />
            {markPath(s.path, 'minor', s.i)}
            {segmentText(s, 'minor')}
          </g>
        );
      })}

      {/* Relative key connection line on hover */}
      {connLine && (
        <line
          x1={connLine.x1} y1={connLine.y1}
          x2={connLine.x2} y2={connLine.y2}
          stroke="var(--text)"
          strokeWidth={1}
          strokeDasharray="3 2"
          opacity={0.35}
          className="pointer-events-none"
        />
      )}

      {/* Center: the key name (hover shows the hovered key). The details sit
          in the caption under the circle, where they can be 12 px+ (D-28). */}
      {hoveredIdx !== null && hoverInfo ? (
        <text
          data-testid="cof-hover-name"
          x={CENTER} y={CENTER}
          textAnchor="middle" dominantBaseline="central"
          fontSize={fs(18)}
          className="font-bold select-none pointer-events-none"
          fill="var(--text)"
        >
          {hoverInfo.name}
        </text>
      ) : (
        <text
          data-testid="cof-centre-key"
          x={CENTER} y={CENTER}
          textAnchor="middle" dominantBaseline="central"
          fontSize={fs(20)}
          className="font-bold select-none"
          fill="var(--text)"
        >
          {withGlyphs(selectedKey)}{isMinorSel ? 'm' : ''}
        </text>
      )}
    </svg>
  );

  // Caption under the circle: the hovered key's relation, or the selected
  // key's scale + signature. Two fixed lines, so hovering never shifts layout.
  const caption = (
    <div className="cof-caption text-center text-ui mt-1 min-h-[2.9em]" style={{ color: 'var(--text-muted)' }} aria-live="polite">
      {hoveredIdx !== null && hoverInfo ? (
        <>
          {hoverInfo.opens
            ? <div data-testid="cof-hover-opens" style={{ color: 'var(--text-dim)' }}>{hoverInfo.opens}</div>
            : <div data-testid={hoverInfo.distLabel ? 'cof-hover-dist' : undefined} data-term={hoverInfo.distLabel ? 'relatedKeys' : undefined} style={{ color: 'var(--text-dim)' }}>{hoverInfo.distLabel || '\u00a0'}</div>}
          <div data-testid="cof-hover-sig">{hoverInfo.sig} · {hoverInfo.relative}</div>
        </>
      ) : (
        <>
          <div data-testid={scaleLine ? 'cof-centre-scale' : undefined} style={{ color: 'var(--text-dim)' }}>{scaleLine ?? '\u00a0'}</div>
          {signatureInFacts ? null : signature ? (
            <div data-testid="cof-centre-sig">{formatKeySignature(signature, t('circle.noAccidentals'))}</div>
          ) : (
            <div data-testid="cof-centre-nosig">{t('circle.noStandardSignature')}</div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="cof-root">
      {svgContent}
      {caption}
      {isMinorSel && (
        <div className="cof-variants flex justify-center mt-2">
          {/* Natural / harmonic / melodic: one of many (D-28 choice chip). */}
          <ChipGroup
            label={t('explore.minorVariant')}
            value={selectedScale}
            onChange={(st) => handleMinorVariant(st)}
            options={MINOR_SCALES.map((st) => ({ value: st, label: t(`scaleChip.${st}`) }))}
          />
        </div>
      )}
    </div>
  );
});
