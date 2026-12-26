# Neck, spelling, sound and instruments

- **Fretboard orientation is a setting (wave 1, 2026-11-10) — the owner's view is frozen.** Settings → "Guitar neck": `neckNutSide` (`left` | `right`) and `neckTopString` (`high` = thin string on top, as tab draws it | `low`). The owner's view is nut right, thick string on top (the June 2026 flip to textbook orientation was reverted on his feedback, he reads it natively; it is what you see facing a right-handed player): a save without the fields gets it, and since 2026-11-14 so does a browser with NO save (the owner, starting fresh on fermatina.com: "can we have the view i mentioned as a default") — `instrumentSlice.ts` starts at `LEGACY_NECK`, which partialize leaves OUT (it writes the fields only when they differ), so his save is written back byte for byte and a new browser saves nothing about the neck until the learner changes it. From 2026-11-10 to 2026-11-14 a browser with no save drew nut left, thin string on top and saved it explicitly: such a visitor keeps that view (intended; no migration, no version bump). **"⇄ Flip neck"** (`instruments/FlipNeckButton.tsx`, 2026-11-14, so a first-time player turns the neck without opening Settings): a secondary Button in the fretboard's controls row, right after "Edit fingering" on its line (where that chip is not shown — a chord, the whole neck — the row's item right before the tuning); it shows exactly where the tuning does (the dock in Explore and in Learn, not in an exercise answered on the instrument, the landscape full neck, Drill's reading board or the practice sheet). One tap mirrors BOTH settings through the store's two setters (`flippedNeck` in `neckOrientation.ts`: right ↔ left and low ↔ high, a mixed combination from Settings too), so it is timestamped and saved exactly as Settings saves it; keyboard focus stays on it. Its name says what it does and what is drawn now in Settings' own words (`neckView.flipName`: "Flip neck. Now: nut on the right, thick string on top."); its tooltip is the word. The word ("Flip neck" / "Virar braço" / "Girar mástil") shows where it costs no height (index.css `.flip-neck`, one rule for every language): beside "Edit fingering" (`data-place="after-edit"`) below 440 px wide, where that chip sits alone on its line, and everywhere from 1280 px; elsewhere — 440 to 1279 px, and before the tuning (`data-place="before-tuning"`) below 1280 px — the glyph stands alone in a `--tap` square, its tooltip and name unchanged. Measured with and without the button in the same run (216 cases: 1440×900, 1536×864, 1366×768, 1280×800, 1024×768, 768×1024, 844×390 Half / Full, 430 / 400 / 390 / 360 / 320 px Half / Full × EN / PT / ES × scale view / a chord × normal text / text 8 % wider): the dock or sheet keeps its height in every case but one listed below; the least room left on the button's line with the wider text is 47 px on laptops (ES at 1280×800) and 4–5 px at 320 px in PT / ES (scale view, the word shown — passes, near its limit). **Accepted, not asserted (the seat, 2026-11-14): a few screens gain one line, the dock or sheet one line taller at rest** — 768×1024 in PT / ES with text 8 % wider, scale view (+50 px: the glyph pushes the tuning off "Show … Edit fingering"'s line onto the legend's, which has no room either; 7.8 / 16.8 px short; with normal text it fits); phones about 440–500 px wide, scale view, sheet at Full (+52 px: "Show + segment + Edit fingering" just fill one line and the glyph wraps alone); 820×1180 with a chord, normal text (+50 px); and, inside the capped sideways sheet (844×390 with a chord, 667×375), one more line to scroll, the sheet's height unchanged. `e2e/neck-orientation.spec.ts` asserts "no change" (with and without the button, both text widths) only where at least 8 px are left with the wider text: laptops from 1280 px, 1024×768, 844×390 (scale view), 390 / 360 / 320 px at Half and Full (320 px in PT / ES only with a chord); since 19 November 2026, with the chord chips on one line (see "The audit fixes", instruments), also 1024×768 ES with a chord and 768×1024 PT / ES with a chord. Settings → Guitar neck keeps its two controls and its hint unchanged. Release 14. Entry file 490,267 B (490,049 B before: the two new words in three languages; the button is in the Fretboard chunk). Every guitar surface (dock, full neck, practice sheet, Drill reading board) takes its drawing order from `components/instruments/neckOrientation.ts`. What is SAID never turns: string and fret numbers, note names, screen-reader labels. ›, ] and → follow what is drawn (› and ] always step to higher frets; → moves to the cell drawn on the right — on the owner's board that is now a lower fret, a change he will feel; a keyboard cell on a fret the board stopped drawing — a position chosen after the whole neck — comes back onto the board at the nearest drawn fret on the next arrow, as main clamped). `legacyNeck.test.tsx` holds main's DOM for 17 scenarios (`fixtures/legacy-neck.json`, re-recorded at integration only for plain words' `data-term` marks, proved to be the only difference; and on 2026-11-13 for the practice neck's fret lines: only its four `practice-*` recordings changed, each proved by a script to equal its a9ca984 recording once the wire wrapper and overlay are taken out and the rows moved back one level, the other 13 byte-identical, and the script failed on three doctored inputs; and on 2026-11-14 for "Flip neck": only the 8 `dock-*` recordings changed, each equal to its e406b95 recording once the button's block is taken out, the other 9 byte-identical, and the script failed on five doctored inputs; and twice for the QA audit (commits of 18 and 19 November 2026, UTC): for the nut column's "Nfr" made screen-reader-only (Q6: only the three chord-above-the-nut recordings, by that span) and for the chord chips on one line (only the three dock chord recordings, by the chips' wrapper), each proved by the builder's script); `RECORD_LEGACY_NECK=1` is for a deliberate change to the legacy view only, run on the whole file (recording starts from an empty object, so a filtered run drops the other entries). Unit and e2e tests start as a learner with an old save (`src/test/setup.ts`, `e2e/helpers/welcome.ts` `LEGACY_NECK_SAVE`) — since 2026-11-14 that seed draws the same view as no save, so it no longer decides the neck; a test of a truly new browser clears it itself, and a test of the tab view sets the fields. Position legibility: the anchor-fret badge ("3fr") + nut-closest default voicing for chords, and the Roman-numeral badge for scale positions (see Audio & instruments below).
- **Spelling is one engine** (`src/core/utils/degreeSpelling.ts`, W1/W2 2026-10-30): note names, degree labels and colours (read from the spelled letter), interval names, key signatures, staff octaves/accidentals and the key picker's root names all go through it — never derive a label from a semitone count or a note's position in a list. Staves that show what the instrument plays (Explore, `followInstrument`) write the guitar an octave above sounding (treble-8vb, D-05). Explore chooses sounding pitches with `components/explore/exploreRegister.ts`: the guitar uses the piano staff’s octave-4 register minus one octave (A minor sounds A3–A4, written A4–A5), including strip taps, Play scale, chord detail/tone/chord/arpeggio playback, the builder and circle playback. Chords are voiced at the reference register BEFORE lowering, preserving their written pitches; the piano keeps its existing staff register and playback octave preference. Fretboard taps, practice routes/position walks and Drill reading already use real guitar pitches and are unchanged; Learn exercise staves are AUTHORED notation and are never transposed for the instrument; chords sound exactly the voicing the piano lights (`chordVoicingPitches` in `pianoLayout.ts`).
### Sound on an iPhone set to silent, and samples from the middle (26 December 2026)

- An iPhone's silent switch mutes Web Audio and tells the page nothing. `core/services/audioSession.ts` asks for the kind "playback" at every touch that wakes the sound, and "play-and-record" while the microphone is open (`microphone.ts`). Only Safari from 16.4 has it. It was written from the specification and tested against a stand-in: **no real iPhone on silent has been tried yet.**
- The piano's and the guitar's samples load from the middle of the instrument outwards (`services/fromTheMiddle.ts`), so the notes a first lesson uses have their real sound soonest.

### Audio & instruments (state as of 2026-10-30)

- **Piano sound = sampled Salamander Grand** (30 mp3s, minor-third ladder A0–C8, ~2 MB,
  CC-BY-3.0 — `public/samples/piano/` + LICENSE.txt; credited in README).
  `src/services/pianoSampler.ts` is the engine; `instrumentVoices.ts`
  (`registerInstrumentVoices()`, called in `main.tsx`) registers it into core audio via
  the `setInstrumentVoice()` seam in `src/core/services/audio.ts`. EVERY piano path
  (keyboard sustain, chord/arpeggio/scale playback, ear training) goes through core
  `playNote`/`startSustainedNote`, which try the sampler first and fall back to the FM
  synth (`synthConfig.ts` WARMTH_OVERRIDES) until samples decode — so sound is never
  silent, including a first visit offline. Samples are runtime-cached CacheFirst
  (`piano-samples` cache) for offline reuse.
- **Guitar sound = sampled FreePats Spanish classical guitar** (`public/samples/guitar/`,
  39 mp3s, ~1.7 MB, licence in LICENSE.txt; `src/services/guitarSampler.ts`), with
  **Karplus-Strong** (`src/services/karplusStrong.ts`) as the fallback while samples decode
  or when offline-uncached — the guitar voice never declines, so the FM synth never sounds
  in guitar mode. Runtime-cached in `guitar-samples`.
- **Samples download on first use (W8-03):** only the selected instrument's bank, on the
  first tap / key press or the first note asked for (the other bank when the learner
  switches) — not on page load.
- **Stopping playback (W8-01):** a new playback (Explore Play, chord panel, Circle of
  Fifths, chord builder, Drill reveal) calls core `cancelScheduledAudio()` first, and a
  view change cancels too. Core settles a cancelled scale/arpeggio/sequence's visuals:
  pending key highlights are dropped and its onComplete clean-up runs at once.
- **Fretboard chord display:** shapes default to the NUT-CLOSEST voicing (position chips
  sorted the same way), and the anchor fret (lowest fretted note = the barre) wears a bold
  accent badge ("3fr") above the board plus an accented number below. This is the fix for
  "every barre shape looks identical"; orientation is a setting (nut right, thick string on top for
  every save from before 2026-11-10 — the owner's — and, since 2026-11-14, every new browser; "Flip neck" on the board — see Gotchas). Anchor math must use ABSOLUTE frets (baseFret + pos.fret>0
  filter is wrong: transposed open shapes encode the barre as open strings + baseFret).
  Every displayed shape passes `isPlayableChordShape` (one finger per fret, no barre over
  open strings, ≤ fret 15; and since 19 November 2026, QA audit Q1, the hand: a finger on
  several strings lies across every string between them, fingers in order along the neck
  and a < b at most (b − a) + 1 frets apart, a drawn barre held by the index); inversions /
  slash chords put the requested bass lowest — the lowest PITCH since 19 November 2026
  (`lowestSoundingMidi`), not the lowest string — when a
  grip allows it, else the board says so (`arrangeShapesForBass`). Default order is
  `sortShapesForDefault` (nut-closest; the C-/G-shape major barres are offered, never the
  default — a test pins main's default grip for all 24 major/minor triads).
- **Fretboard scale positions (W3, 2026-10-30, decision D-02):** classical positions
  Open + I–XII GENERATED from the scale engine for any tuning
  (`src/core/utils/guitarPositions.ts` — 4-fret window, one finger per fret, one-sided
  stretch only to keep the scale continuous, exhaustive oracle test). On a stretched
  string the hand spreads (e.g. frets 5-6-8-9 = fingers 1-2-3-4) so no finger plays two
  frets — true for every scale except the chromatic (five notes on one string). Strings a
  5th apart (Drop D, DADGAD, open tunings) leave one note out of reach; the UI says so.
  The default view is
  a position (lowest holding the root on string 6/5), "All" = whole neck; the choice
  persists across key/scale/tuning changes and reloads (`guitarScalePosition`: 0–12 |
  'all' | null = automatic). Dots show fingers / degrees / notes; fingering overrides
  (teacher's fingerings) live in `src/state/fingeringStore.ts` (`fermata-fingering-v1`,
  in the backup file; ErrorBoundary carries the key as a literal, like the drill key). The
  hand-typed CAGED/3NPS library was deleted, not repaired. The guitar dock is content-sized
  on desktop (`AppShell`; the piano keeps 260 px) — a fixed height hid the high-E string
  under the wrapped controls; `e2e/fretboard-fit.spec.ts` measures it in a real browser.
- **Position walk and classical tunings (W10-UI-d):** the lazy guitar practice sheet's fourth tab, Position walk, uses `core/utils/positionWalk.ts`: up to four successive closed positions, each with a complete one- or two-octave tonic-to-tonic ascent. In-key connectors keep the selected form (also for melodic minor); every change of position is a same-string, same-finger guide slide, revalidated by `fingerLine` with exact pins. Positions hold one hand frame throughout, so some combinations have no suggested walk (e.g. C natural minor in 6=D 5=G); the sheet says so. The shared player names the guide and string on the neck and strip, marks both ends of a slide, supports tempo/stepping, and preserves teacher overrides (shift annotations remain the generated suggestion). Tuning order: Standard, Drop D (6=D), 6=D 5=G, Half Step Down, Open G, Open D, DADGAD. The new tuning's ID is `d-g`; all six old IDs and pitches are unchanged, store remains v6. The tuning selector is available from Standard on phones too. Generated dock positions already worked in every tuning and now include the new preset in the exhaustive independent oracle. Hand-written chord grips/right-hand chord patterns remain standard-only with their existing notices; Drill reading stays standard-tuning and does not alter Explore's tuning. Browser acceptance is in `e2e/guitar-practice.spec.ts` and the day/night practice sweep in `e2e/design-system.spec.ts`; the builder does not run them.
- **Exercise instrument input:** `useKeyContext` has an exercise-input mode
  (`exerciseInputActive` in the instrument slice) that suppresses Explore's scale/chord
  visuals during exercises and surfaces the learner's toggled notes through the
  chord-highlight channel on every octave.
  Since release 34 the instruments are blank as well while a question for the ear waits
  (`earQuestion`, set by `ExerciseRunner`; `blankInstrument` is the two together): a chord a
  lesson had shown on the piano used to stay lit through the check, as if it were the answer.
  `earQuestion` does not send played notes to the check, as `exerciseInputActive` does.
- **One-shot playback follows the selected instrument (WS8, 2026-06-10).** Core's
  voice seam is now `InstrumentVoice`/`setInstrumentVoice()` (was PianoVoice);
  `src/services/instrumentVoices.ts` registers the sampler-backed piano voice or a
  Karplus-Strong-backed guitar voice per `store.instrument` (persisted — boot can
  land on either) and re-registers on change, pushing the session volume into the
  swapped-in voice. Explore play buttons, Circle of Fifths, **ear training**
  (Nuno's call, 2026-06-10) and the celebration fanfare all follow. The FM synth
  remains the piano-only fallback while samples decode; the guitar voice never
  declines, so no synth leak in guitar mode.
  `karplusStrong.playNote(midi, when, duration, velocity)` is the scheduled
  one-shot (gain = velocity × 0.9; 0.3 s finger-lift release after duration;
  buffer capped to ~duration + 0.5 s for cheap scheduling). KS `setVolume` now
  remembers a value set before the chain exists (latent fix).

---

