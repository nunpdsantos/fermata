import type { CurriculumUnit, CurriculumModule } from '../types/curriculum';
import { overBass, demonstration, run, note, chord, rest } from '../utils/demonstration';

// ---------------------------------------------------------------------------
// Level 5, Unit 15: Secondary Dominants and Tonicization (5 modules)
// ---------------------------------------------------------------------------

const l5u15m1: CurriculumModule = {
  id: 'l5u15m1',
  unitId: 'u15',
  levelId: 'l5',
  title: 'Secondary Dominants: V/V and V7/V',
  subtitle: 'The dominant of the dominant — your first applied chord',
  objectives: [
    'Understand what "V of something" means (temporarily tonicising a diatonic chord)',
    'Build and resolve V/V and V7/V in major keys',
    'Identify the chromatic note (raised 4th) that creates the leading tone to V',
  ],
  concepts: [
    {
      title: 'The Core Idea: V of V',
      explanation:
        'Any diatonic chord (except diminished) can be temporarily treated as a "tonic" and given its own dominant. V/V means "the dominant of the dominant." In C major, V = G major. The dominant of G is D major. D major contains F# — a chromatic note that acts as a leading tone to G. This is the simplest form of chromaticism: borrowing a note from outside the key to strengthen motion towards a diatonic chord.',
      tryThisQuery: 'chords: C D G',
      tryThisLabel: 'Hear C → D → G: D major pulls towards G',
    },
    {
      title: 'V7/V — Adding the Seventh',
      explanation:
        'The seventh chord form V7/V is even more common than the triad. V7/V in C major = D7 (D–F#–A–C). The tritone F#–C (a diminished 5th) contracts inwards to the major 3rd G–B. The seventh adds the pulling power that makes secondary dominants so effective. In D7 resolving to G: F# rises to G (leading tone resolution), C falls to B (seventh resolves down by step). These are the same voice-leading rules as V7 to I, just applied to V as the temporary target.',
      tryThisQuery: 'chords: C D7 G',
      tryThisLabel: 'Hear C → D7 → G: with the seventh it pulls harder',
    },
    {
      title: 'Resolution and Voice Leading',
      explanation:
        'Secondary dominants follow the same resolution rules as V7 to I. The chromatic "leading tone" resolves up by half step to the root of the target. The seventh (if present) resolves down by step. In D7 resolving to G: F# rises to G, C falls to B. The tritone F#–C (a diminished 5th) contracts inwards to the major 3rd G–B. Chromatic notes almost always resolve in the direction they were altered — sharps up, flats down.',
      tryThisQuery: 'chords: D7 G7 C',
      tryThisLabel: 'Hear D7 → G7 → C: each chord pulls to the next',
    },
  ],
  tasks: [
    {
      id: 'l5u15m1t1',
      instruction:
        "Tap 'D major chord' — this is V/V in C major. The F# is the only chromatic note. It acts as a leading tone to G.",
      query: 'D major chord',
    },
    {
      id: 'l5u15m1t2',
      instruction:
        "Tap 'D7' then 'G major chord' — hear how D7 creates a strong pull to G. The tritone F#–C inside D7 (a diminished 5th) contracts inwards to the major 3rd G–B.",
      query: 'D7',
    },
    {
      id: 'l5u15m1t3',
      instruction:
        "Compare 'D major chord' (V/V triad) with 'D7' (V7/V). The seventh form has more tension because of the tritone. Both target G, but D7 demands resolution more urgently.",
    },
  ],
  prerequisites: ['l4u14m5'],
};

const l5u15m2: CurriculumModule = {
  id: 'l5u15m2',
  unitId: 'u15',
  levelId: 'l5',
  title: 'Secondary Dominants of ii, iii, IV, vi',
  subtitle: 'Applied dominants for every diatonic target',
  objectives: [
    'Build and resolve V/ii, V/iii, V/IV, and V/vi in major keys',
    'Identify the chromatic note in each secondary dominant',
    'Recognise that V/IV uses the same notes as I (context determines function)',
  ],
  concepts: [
    {
      title: 'Secondary Dominants for Every Target',
      explanation:
        'Each diatonic chord (except vii°) gets its own secondary dominant. V/ii = A(7) targeting Dm, with chromatic C#. V/iii = B(7) targeting Em, with chromatic D# and F#. V/IV = C(7) targeting F — same notes as I, distinguished only by context. V/vi = E(7) targeting Am, with chromatic G#. The seventh chord form (V7/X) is more common because the tritone inside it creates stronger pull towards the target.',
      tryThisQuery: 'chords: C A7 Dm G7 C',
      tryThisLabel: 'Hear C → A7 → Dm → G7 → C: A7 leads to Dm',
    },
    {
      title: 'The Special Case: V/IV',
      explanation:
        'V/IV in C major is C–E–G — identical notes to the tonic triad. The distinction is purely contextual: if C major is followed by F major, it functions as V/IV rather than I. Adding the seventh clarifies the function: V7/IV = C7 (C–E–G–Bb). The Bb is chromatic in C major and creates a tritone with E that pulls towards F. This is why V7/IV is much more common than the triad form — the seventh removes the ambiguity.',
      tryThisQuery: 'chords: C C7 F',
      tryThisLabel: 'Hear C → C7 → F: one added note, B♭, sends it to F',
    },
    {
      title: 'Chromatic Notes and Their Targets',
      explanation:
        'The note from outside the key tells you where the chord is going. V7/ii brings C# (leading tone to D). V7/iii brings D# (leading tone to E). V7/IV brings Bb (seventh above C, pulling to A in F major). V7/vi brings G# (leading tone to A). These chromatic notes usually resolve in the direction they were altered: sharps resolve up, flats resolve down. The exception is a chain of dominants: when A7 moves to D7, the C# falls to C, the seventh of the new chord. Learning to hear these chromatic inflections is the key to identifying secondary dominants.',
      tryThisQuery: 'chords: C E7 Am',
      tryThisLabel: 'Hear C → E7 → Am: the G♯ in E7 rises to A',
      demo: overBass('l5u15m2 c2', [[['E4', 'G4', 'C5'], 'C3'], [['E4', 'G#4', 'B4', 'D5'], 'E3'], [['E4', 'A4', 'C5'], 'A2']]),
    },
  ],
  tasks: [
    {
      id: 'l5u15m2t1',
      instruction:
        "Tap 'A7' — this is V7/ii in C major. The C# acts as a leading tone to D. Now tap 'Dm' to hear the resolution.",
      query: 'A7',
    },
    {
      id: 'l5u15m2t2',
      instruction:
        "Tap 'E7' — this is V7/vi in C major. The G# pulls towards A. Compare with 'Em' (diatonic iii) — E7 has much more tension because of the chromatic G#.",
      query: 'E7',
    },
    {
      id: 'l5u15m2t3',
      instruction:
        "Tap 'C7' — this is V7/IV in C major. The Bb is the giveaway that this is not functioning as a tonic chord. Now tap 'F major chord' to hear the resolution.",
      query: 'C7',
    },
  ],
  prerequisites: ['l5u15m1'],
};

const l5u15m3: CurriculumModule = {
  id: 'l5u15m3',
  unitId: 'u15',
  levelId: 'l5',
  title: 'Secondary Leading-Tone Chords',
  subtitle: 'Building and resolving vii°/X chords',
  objectives: [
    'Build vii°/X and vii°7/X for each diatonic target chord',
    'Understand the choice between half-diminished and fully-diminished secondary LT chords',
    'Resolve secondary leading-tone chords properly',
  ],
  concepts: [
    {
      title: 'What Are Secondary Leading-Tone Chords?',
      explanation:
        'Just as V can be "applied" to any diatonic chord, so can vii°. Build a diminished triad (or seventh chord) on the note a half step below the target root. vii°/V in C major = F#dim (F#–A–C), targeting G. vii°/ii = C#dim (C#–E–G), targeting Dm. The leading-tone chord is a dominant substitute — it shares the same tritone as the corresponding V7 but lacks the root.',
      tryThisQuery: 'chords: C F#dim G',
      tryThisLabel: 'Hear C → F#dim → G: the F♯ rises to G',
    },
    {
      title: 'Fully Diminished vs. Half-Diminished',
      explanation:
        'The chord you are heading for decides: fully diminished before minor, either kind before major. vii°7/X (fully diminished seventh) is the more intense of the two, and the choice between them keys off the chord being tonicised rather than the home mode: minor targets take the fully diminished vii°7/X, while major targets may be approached by either vii°7/X or the milder viiø7/X — fully diminished secondary chords are common in major keys too. vii°7 is built of minor thirds, one on top of another, and from its top note back up to the root sounds like one more. That makes the chord symmetrical — any note could function as the root. That symmetry enables enharmonic reinterpretation, which becomes important for distant modulation in Level 6.',
      tryThisQuery: 'chords: C#dim7 Dm F#m7b5 G',
      tryThisLabel: 'Hear C#dim7 → Dm, then the milder F#m7b5 → G',
    },
    {
      title: 'Resolution and Comparison with V/X',
      explanation:
        'The root of the secondary leading-tone chord resolves up by half step to the root of the target, just as the diatonic leading tone resolves to the tonic. All other voices resolve by step or common tone, following standard diminished-chord resolution patterns. Comparing V7/X with vii°7/X targeting the same chord reveals a shared tritone but different bass motion: V7/X moves the bass down a fifth (strong), while vii°7/X moves the bass up a half step (smooth and chromatic). The choice depends on context — V/X is more emphatic, vii°/X is more subtle.',
      tryThisQuery: 'chords: C#dim Dm A7 Dm',
      tryThisLabel: 'Hear C#dim → Dm, then A7 → Dm: two ways to the same chord',
    },
  ],
  tasks: [
    {
      id: 'l5u15m3t1',
      instruction:
        "Tap 'F#dim' then 'G major chord' — the F# pulls up to G by half step. Compare this with 'D7' to 'G' — both target G but with different bass motion.",
      query: 'F#dim',
    },
    {
      id: 'l5u15m3t2',
      instruction:
        "Tap 'G#dim7' — this is vii°7/vi in C major. The G# is a leading tone to A. Now tap 'Am' to hear the resolution.",
    },
    {
      id: 'l5u15m3t3',
      instruction:
        "Compare 'E7' (V7/vi) with 'G#dim7' (vii°7/vi) — both target Am but the diminished chord has a smoother, more chromatic approach.",
    },
  ],
  prerequisites: ['l5u15m2'],
};

const l5u15m4: CurriculumModule = {
  id: 'l5u15m4',
  unitId: 'u15',
  levelId: 'l5',
  title: 'Tonicisation vs. Modulation',
  subtitle: 'Distinguishing brief tonicisation from permanent key change',
  objectives: [
    'Distinguish tonicisation from modulation (brief vs. permanent key change)',
    'Recognise tonicisation as a secondary dominant resolving to its target',
    'Identify extended tonicisation (ii/V to V7/V to V)',
  ],
  concepts: [
    {
      title: 'Tonicisation vs. Modulation',
      explanation:
        'Tonicisation is a brief, momentary emphasis on a non-tonic chord. One or two chords "point to" the target, then the music returns to the home key. No key signature change, no cadence in the new key. Modulation is an actual change of key that persists — confirmed by a cadence in the new key. The rule of thumb: if there is a cadence in the new key, it is a modulation. If it is just V/X resolving to X, it is a tonicisation.',
      tryThisQuery: 'chords: C D7 G F G7 C',
      tryThisLabel: 'Hear C → D7 → G → F → G7 → C: a visit to G, and C is still home',
    },
    {
      title: 'Brief vs. Extended Tonicisation',
      explanation:
        'A single V7/X to X is a brief tonicisation. But multiple chords can function in the "temporary key." ii/V to V7/V to V creates a mini ii–V–I in the key of V. The temporary key has its own pre-dominant and dominant, but the music still returns to the original tonic. Extended tonicisation blurs the line with modulation — the distinction depends on whether the music cadences and stays in the new key.',
      tryThisQuery: 'chords: C D7 G Am D7 G G7 C',
      tryThisLabel: 'Hear a longer visit to G before G7 turns back to C',
    },
    {
      title: 'Analysing Tonicisations in Real Music',
      explanation:
        'When analysing a passage with secondary dominants, bracket the tonicised region and label both the local function and the home-key function. In C major, the passage C–D7–G–C is analysed as I–[V7/V–V]–I, where the brackets show the tonicised area. The cadence V7–I at the end confirms C as the true tonic. If the passage had continued in G with a cadence (D7–G as V7–I in G), the analysis would shift to modulation. The cadence test is the reliable dividing line between tonicisation and modulation in real-world analysis.',
      tryThisQuery: 'chords: C A7 Dm D7 G C',
      tryThisLabel: 'Hear C → A7 → Dm → D7 → G → C: two chords are visited, Dm and G',
    },
  ],
  tasks: [
    {
      id: 'l5u15m4t1',
      instruction:
        "Open 'key of C' and think: if you hear D7 followed by G7 followed by C, the D7 briefly tonicises G, but the music returns to C. That is tonicisation, not modulation.",
      query: 'key of C',
    },
    {
      id: 'l5u15m4t2',
      instruction:
        "Think through an extended tonicisation: Am7 (ii/V) to D7 (V7/V) to G (V). Three chords function in the key of G, but the music returns to C. Still tonicisation because there is no cadence in G.",
    },
    {
      id: 'l5u15m4t3',
      instruction:
        "Now imagine: D7 to G, then Am to D7 to G with a PAC in G major. The cadence in G confirms this is a modulation, not a tonicisation. The cadence is the dividing line.",
    },
  ],
  prerequisites: ['l5u15m3'],

};

const l5u15m5: CurriculumModule = {
  id: 'l5u15m5',
  unitId: 'u15',
  levelId: 'l5',
  title: 'Dominant Chains and Sequential Tonicisation',
  subtitle: 'Chains of applied dominants descending by fifths',
  objectives: [
    'Build chains of secondary dominants (each dominant resolves to the next)',
    'Understand sequential tonicisation as a descending-fifths pattern with applied dominants',
    'Trace dominant chains on the Circle of Fifths',
  ],
  concepts: [
    {
      title: 'Chains of Secondary Dominants',
      explanation:
        'A chain of dominants where each resolves to the next: V7/vi to V7/ii to V7/V to V7 to I. Each chord is the dominant of the next, creating intense chromatic momentum descending by fifths. In C major: E7 targets Am, A7 targets Dm, D7 targets G, G7 targets C. The chain follows the Circle of Fifths anticlockwise. This technique creates powerful forward motion through accumulated chromatic tension.',
      tryThisQuery: 'chords: B7 E7 A7 D7 G',
      tryThisLabel: 'Hear B7 → E7 → A7 → D7 → G: a chain that ends in G',
    },
    {
      title: 'Sequential Tonicisation',
      explanation:
        'A harmonic sequence where each step tonicises the next diatonic chord. Descending fifths with secondary dominants: V7/IV to IV, V7/iii to iii, V7/ii to ii, V7 to I. Each pair is a miniature V–I in a temporary key. The sequential pattern creates a predictable harmonic rhythm while the chromatic notes add colour. This technique is common in Baroque sequences and jazz turnarounds.',
      tryThisQuery: 'chords: C A7 Dm B7 Em C7 F',
      tryThisLabel: 'Hear each step prepared by its own dominant: A7 → Dm, B7 → Em, C7 → F',
    },
    {
      title: 'Dominant Chains in Practice',
      explanation:
        'The most common chain in jazz and popular music is the "ragtime" progression: III7–VI7–II7–V7–I (in C: E7–A7–D7–G7–C). Each dominant seventh resolves down a fifth to the next. This is the backbone of rhythm changes bridges, jazz turnarounds, and countless pop progressions. The chain works because each resolution is a satisfying V7–I, and the overall motion drives relentlessly towards the tonic.',
      tryThisQuery: 'chords: E7 A7 D7 G7 C',
      tryThisLabel: 'Hear E7 → A7 → D7 → G7 → C: the ragtime chain',
    },
  ],
  tasks: [
    {
      id: 'l5u15m5t1',
      instruction:
        "Open the Circle of Fifths and trace a dominant chain: E7 targets Am, A7 targets Dm, D7 targets G, G7 targets C. Each step is a fifth — the chain follows the circle anticlockwise.",
      query: 'circle of fifths',
    },
    {
      id: 'l5u15m5t2',
      instruction:
        "Tap 'D7' then 'G7' then 'Cmaj7' — this is a chain of dominants. D7 tonicises G, G7 tonicises C. The final resolution to Cmaj7 confirms C as the real tonic.",
    },
    {
      id: 'l5u15m5t3',
      instruction:
        "Think through the full chain: E7 to A7 to D7 to G7 to C. Five chords, four dominant resolutions, each descending by fifth. Follow the raised note of each chord: it falls a half step to the seventh of the next (G# to G, C# to C, F# to F).",
    },
  ],
  prerequisites: ['l5u15m4'],

};

// ---------------------------------------------------------------------------
// Level 5, Unit 16: Modulation and Mode Mixture (5 modules)
// ---------------------------------------------------------------------------

const l5u16m1: CurriculumModule = {
  id: 'l5u16m1',
  unitId: 'u16',
  levelId: 'l5',
  title: 'Pivot Chord Modulation',
  subtitle: 'Finding shared chords between keys to modulate smoothly',
  objectives: [
    'Understand the pivot chord concept (a chord with valid function in both keys)',
    'Find pivot chords between any two closely related keys',
    'Analyse the modulatory process: establish key 1, pivot, confirm key 2',
  ],
  concepts: [
    {
      title: 'The Pivot Chord',
      explanation:
        'A pivot chord has a valid Roman numeral analysis in both the old key and the new key. It is the "hinge" — the listener reinterprets it. In a modulation from C major to G major, the chord Am is vi in C and ii in G. If the music pivots through Am, the ear transitions from hearing vi in C to ii in G. The pivot chord is the last chord that makes sense in the old key AND the first chord that makes sense in the new key.',
      tryThisQuery: 'chords: C Am D7 G',
      tryThisLabel: 'Hear C → Am → D7 → G: Am is vi in C and ii in G',
    },
    {
      title: 'The Modulatory Process',
      explanation:
        'Settle in the first key, reach a chord both keys share, then cadence in the new one. Five steps: (1) Establish key 1 with a clear progression. (2) Approach a chord that exists in both keys. (3) The pivot chord — reinterpreted by both keys. (4) Follow the pivot with dominant function in the new key (V or V7). (5) Cadence in key 2 to confirm the modulation. The pivot chord makes the key change smooth because the listener does not notice the shift until the new dominant arrives.',
      tryThisQuery: 'chords: C F G C Am D7 G',
      tryThisLabel: 'Hear C settle, Am turn the corner, then D7 → G: a new home',
    },
    {
      title: 'Analysis Notation for Pivot Chords',
      explanation:
        'At the pivot chord, write Roman numerals for both keys. C: I – IV – vi / ii – V7 – I :G. The slash marks the pivot — Am is vi in C and ii in G. Everything before the slash is analysed in C, everything after in G. This notation makes the double function explicit and shows exactly where the key shift happens.',
      tryThisQuery: 'chords: C Em D7 G',
      tryThisLabel: 'Hear C → Em → D7 → G: Em is iii in C and vi in G',
    },
  ],
  tasks: [
    {
      id: 'l5u16m1t1',
      instruction:
        "Open 'key of C' then 'key of G' — list every chord that appears in both keys. Those are your pivot chord options (Am, C, Em, G appear in both).",
      query: 'key of C',
    },
    {
      id: 'l5u16m1t2',
      instruction:
        "Think through a modulation from C to G: play C, Am (pivot — vi in C, ii in G), D7 (V7 in G), G (new tonic). The pivot chord is where the ear shifts.",
    },
    {
      id: 'l5u16m1t3',
      instruction:
        "Open the Circle of Fifths — pick any key and identify its immediate neighbours. Those neighbours share the most chords, making pivot chord modulation easiest between adjacent keys.",
      query: 'circle of fifths',
    },
  ],
  prerequisites: ['l5u15m5'],

};

const l5u16m2: CurriculumModule = {
  id: 'l5u16m2',
  unitId: 'u16',
  levelId: 'l5',
  title: 'Modulation to Closely Related Keys',
  subtitle: 'Practical modulations to V, IV, vi, and relative major/minor',
  objectives: [
    'Identify closely related keys (differ by 0 or 1 accidental)',
    'Execute pivot chord modulations to the dominant (V), subdominant (IV), and relative minor (vi)',
    'Recognise the most common modulation targets in major and minor keys',
  ],
  concepts: [
    {
      title: 'Closely Related Keys',
      explanation:
        'Closely related keys share most of their notes, differing by zero or one accidental. For C major, the closely related keys are: G major (dominant, one sharp), F major (subdominant, one flat), A minor (relative minor), D minor (ii becomes tonic), and E minor (iii becomes tonic). These are the easiest modulations because many chords are shared between the keys. The Circle of Fifths shows them: any key and its immediate neighbours are closely related.',
      tryThisQuery: 'chords: C G F Am',
      tryThisLabel: 'Hear the home chords of C and of three close keys: C, G, F and Am',
    },
    {
      title: 'Modulation to the Dominant (I to V)',
      explanation:
        'The most natural and common modulation in major keys. From C major to G major, shared chords include Am (vi/ii), C (I/IV), Em (iii/vi), G (V/I). The modulation becomes clear when F# appears — it belongs to G major but not C major. A typical path: C – Am – D7 – G. The Am serves as pivot (vi in C, ii in G), D7 is V7 in G, and G cadences the new key.',
      tryThisQuery: 'chords: C G/B Am D7 G',
      tryThisLabel: 'Hear C → G/B → Am → D7 → G: the F♯ in D7 opens the new key',
    },
    {
      title: 'Modulation to IV and vi',
      explanation:
        'Modulation to the subdominant (IV): From C major to F major, the arrival of Bb signals the new key. Shared chords include F (IV/I), Am (vi/iii), Dm (ii/vi), C (I/V). Modulation to the relative minor (vi): From C major to A minor, the arrival of G# (leading tone in A minor) confirms the shift. In minor keys, the most common modulation is to the relative major (III) — from A minor to C major.',
      tryThisQuery: 'chords: C C7 F Bb C7 F',
      tryThisLabel: 'Hear C → C7 → F → Bb → C7 → F: B♭ arrives and F becomes home',
    },
  ],
  tasks: [
    {
      id: 'l5u16m2t1',
      instruction:
        "Open 'key of C' and 'key of F' — identify shared chords. F major (IV in C, I in F), Dm (ii in C, vi in F), Am (vi in C, iii in F) are all potential pivot chords for modulating to IV.",
      query: 'key of C',
    },
    {
      id: 'l5u16m2t2',
      instruction:
        "Open the Circle of Fifths and pick C major. Count the closely related keys: G (one clockwise), F (one anticlockwise), Am (relative minor), Dm (ii), Em (iii). Five closely related keys total.",
      query: 'circle of fifths',
    },
    {
      id: 'l5u16m2t3',
      instruction:
        "Think through a modulation from C to Am: C – F – Dm (pivot: ii in C, iv in Am) – E7 (V7 in Am) – Am. The E7 with its G# confirms we have left C major.",
    },
  ],
  prerequisites: ['l5u16m1'],

};

const l5u16m3: CurriculumModule = {
  id: 'l5u16m3',
  unitId: 'u16',
  levelId: 'l5',
  title: 'Direct, Common-Tone, and Chromatic Modulation',
  subtitle: 'Modulation without diatonic pivot chords',
  objectives: [
    'Execute direct (phrase) modulation',
    'Understand common-tone modulation',
    'Recognise chromatic modulation (chromatic pivot)',
  ],
  concepts: [
    {
      title: 'Direct (Phrase) Modulation',
      explanation:
        'The music jumps straight into a new key, with no pivot chord to prepare it. One phrase ends in key 1, the next phrase begins in key 2. The key change happens between phrases, often with a breath or pause. This is the "truck driver" modulation common in pop music — the final chorus shifts up a half step or whole step for energy. It is the most abrupt type of modulation, relying on surprise rather than harmonic logic.',
      tryThisQuery: 'chords: C G C Db Ab Db',
      tryThisLabel: 'Hear C → G → C, then the same a half step higher',
    },
    {
      title: 'Common-Tone and Chromatic Modulation',
      explanation:
        'In common-tone modulation, one note is sustained or repeated while the harmony shifts to a new key. The held note connects the two key areas like a thread. A sustained G connects C major to Eb major (G is the 5th of C and the 3rd of Eb). In chromatic modulation, a chord is altered chromatically to signal the shift — the altered chord has no diatonic function in the original key. Both are more dramatic than pivot chord modulation.',
      tryThisQuery: 'Eb major chord',
      tryThisLabel: 'Hear G stay while the chord under it changes from C to E♭',
      demo: demonstration('l5u16m3 c1', {
        tempo: 76, time: '4/4',
        voices: [
          { staff: 'treble', events: [note('w', 'G4', { tie: true }), note('w', 'G4')] },
          { staff: 'bass', events: [chord('w', ['C3', 'E3']), chord('w', ['Eb3', 'Bb3'])] },
        ],
      }),
    },
    {
      title: 'Sequential and Enharmonic Modulation',
      explanation:
        'A harmonic sequence carries the music into a new key. The pattern\'s internal logic overrides the need for a pivot. A descending-fifths sequence can gradually shift the tonal centre without any single chord functioning as a pivot. The listener follows the pattern rather than the key. Enharmonic modulation (using the same sound spelled differently to pivot between distant keys) is previewed here and treated in full in Level 6.',
      tryThisQuery: 'chords: C F D G E A',
      tryThisLabel: 'Hear C → F, D → G and E → A: the same move, a step higher each time',
    },
  ],
  tasks: [
    {
      id: 'l5u16m3t1',
      instruction:
        "Tap 'C major scale' then 'Db major scale' — imagine a song ending a phrase in C and starting the next in Db. That is a direct modulation — up a half step, no pivot needed.",
    },
    {
      id: 'l5u16m3t2',
      instruction:
        "Compare 'key of C' and 'key of Eb' — G is the 5th degree in C and the 3rd degree in Eb. A sustained G could connect these two distant keys via common-tone modulation.",
    },
    {
      id: 'l5u16m3t3',
      instruction:
        "Open the Circle of Fifths and trace: a sequence moving C, F, Bb, Eb gradually modulates from C major into Eb major. The pattern overrides the need for a formal pivot.",
      query: 'circle of fifths',
    },
  ],
  prerequisites: ['l5u16m2'],

};

const l5u16m4: CurriculumModule = {
  id: 'l5u16m4',
  unitId: 'u16',
  levelId: 'l5',
  title: 'Mode Mixture — Borrowed Chords',
  subtitle: 'Borrowing chords from the parallel minor for expressive colour',
  objectives: [
    'Borrow chords from the parallel minor into a major-key context',
    'Identify the most common borrowed chords: bVI, bIII, bVII, iv, ii°',
    'Understand how lowered scale degrees create chromatic voice leading',
  ],
  concepts: [
    {
      title: 'What Is Mode Mixture?',
      explanation:
        'Mode mixture means borrowing chords from the parallel key. In C major, the parallel key is C minor. Borrowing brings C-minor-family chords into a C major context. The result: unexpected darkness, wistfulness, or emotional depth that pure major harmony cannot achieve. The most common borrowed chords are iv (Fm), bVI (Ab), bVII (Bb), bIII (Eb), and ii° (Ddim). Each adds a distinct colour.',
      tryThisQuery: 'chords: C Ab Bb C',
      tryThisLabel: 'Hear C → Ab → Bb → C: two chords borrowed from C minor',
    },
    {
      title: 'The Most Common Borrowed Chords',
      explanation:
        'Four borrowed chords turn up most often in a major key: iv, bVI, bVII and bIII. iv (F minor in C) replaces IV with a dark subdominant. bVI (Ab major in C) is dramatic and cinematic — the Hollywood chord. bVII (Bb major in C) creates a rock cadence or modal feel. bIII (Eb major in C) sounds surprisingly bright despite containing a flat. These chords share lowered scale degrees (b3, b6, b7) from the parallel minor. The chromatic voice leading between diatonic and borrowed chords is part of what makes mode mixture so effective.',
      tryThisQuery: 'chords: C F Fm C',
      tryThisLabel: 'Hear C → F → Fm → C: the borrowed Fm turns the light down',
    },
    {
      title: 'Voice Leading with Borrowed Chords',
      explanation:
        'Chromatic notes from borrowed chords follow their natural tendencies: lowered notes (b3, b6, b7) resolve downwards. When iv (Fm) moves to I (C), the Ab in Fm falls to G in C major — smooth chromatic voice leading. When bVI (Ab) moves to V (G), the Ab falls to G by half step. These chromatic connections are part of what makes mode mixture so expressive. The colour comes not just from the chord, but from the motion into and out of it.',
      tryThisQuery: 'Fm',
      tryThisLabel: 'Hear A fall to A♭ and then to G: F, Fm and C',
      demo: demonstration('l5u16m4 c2', {
        tempo: 76, time: '4/4',
        voices: [{ staff: 'treble', events: [chord('h', ['C4', 'F4', 'A4']), chord('h', ['C4', 'F4', 'Ab4']), chord('w', ['C4', 'E4', 'G4'])] }],
      }),
    },
  ],
  tasks: [
    {
      id: 'l5u16m4t1',
      instruction:
        "Tap 'Ab major chord' in the context of C major — Ab contains Ab, C, Eb. The Ab and Eb are borrowed from C minor. This is bVI, the most cinematic borrowed chord.",
      query: 'Ab major chord',
    },
    {
      id: 'l5u16m4t2',
      instruction:
        "Compare 'F major chord' (diatonic IV) with 'Fm' (borrowed iv). The only difference is one note: A becomes Ab. That single chromatic change transforms the emotional character.",
    },
    {
      id: 'l5u16m4t3',
      instruction:
        "Tap 'Bb major chord' — this is bVII in C major, borrowed from C minor. It is everywhere in rock and pop. Now tap 'C major chord' to hear the bVII to I resolution.",
    },
  ],
  prerequisites: ['l5u16m3'],
};

const l5u16m5: CurriculumModule = {
  id: 'l5u16m5',
  unitId: 'u16',
  levelId: 'l5',
  title: 'Picardy Third and Mode Mixture in Minor',
  subtitle: 'Borrowing from parallel major into a minor-key context',
  objectives: [
    'Understand the Picardy third (major I ending a minor-key piece)',
    'Identify mode mixture in minor keys (borrowing from parallel major)',
    'Recognise the expressive effect of major chords in a minor context',
  ],
  concepts: [
    {
      title: 'The Picardy Third',
      explanation:
        'The Picardy third is mode mixture in the opposite direction: borrowing from parallel major into a minor key. A minor-key piece ends its final cadence on a major tonic (I instead of i). In C minor, the final chord becomes C major — the raised third (E natural instead of Eb) creates unexpected brightness, a ray of light at the end. Common in Baroque and Renaissance music, where minor-key pieces often end with a Picardy third, especially in late-Renaissance and early-Baroque cadences.',
      tryThisQuery: 'chords: Cm Fm G C',
      tryThisLabel: 'Hear Cm → Fm → G → C: the last chord turns major',
    },
    {
      title: 'Mode Mixture in Minor Keys',
      explanation:
        'Borrowing from parallel major into minor is less common but effective. Using IV (major) instead of iv (minor), or using I (major) instead of i (minor) at internal cadences. In C minor: F major (IV borrowed from C major) replaces the expected Fm. The raised note (A natural instead of Ab) adds brightness without leaving the minor key. This technique creates moments of warmth within an otherwise dark harmonic landscape.',
      tryThisQuery: 'chords: Cm F Cm',
      tryThisLabel: 'Hear Cm → F → Cm: the F comes from C major',
    },
    {
      title: 'The Expressive Range of Mode Mixture',
      explanation:
        'Mode mixture in both directions gives composers an enormous expressive palette. Major keys can darken by borrowing from minor (bVI, iv, bVII). Minor keys can brighten by borrowing from major (Picardy third, major IV). The ability to move freely between major and minor versions of chords built on the same roots is one of the defining features of Romantic-era harmony. It blurs the major/minor boundary entirely.',
      tryThisQuery: 'chords: C Fm C Cm F Cm',
      tryThisLabel: 'Hear C borrow Fm from minor, then Cm borrow F from major',
    },
  ],
  tasks: [
    {
      id: 'l5u16m5t1',
      instruction:
        "Tap 'C minor scale' to establish the minor context. Now tap 'C major chord' — that raised third (E natural instead of Eb) is the Picardy third. Bright ending to a dark key.",
      query: 'C minor scale',
    },
    {
      id: 'l5u16m5t2',
      instruction:
        "Compare 'Fm' (diatonic iv in C minor) with 'F major chord' (borrowed IV from C major). The A natural instead of Ab adds a surprising warmth to the minor-key context.",
    },
    {
      id: 'l5u16m5t3',
      instruction:
        "Think through a minor-key ending with Picardy third: Dm7b5 (iiø7 in C minor), G7 (V7), then C major chord (Picardy I instead of Cm). The major ending transforms the entire emotional character of the cadence.",
    },
  ],
  prerequisites: ['l5u16m4'],
};

// ---------------------------------------------------------------------------
// Level 5, Unit 17: Form, Texture, and Voice Leading (4 modules)
// ---------------------------------------------------------------------------

const l5u17m1: CurriculumModule = {
  id: 'l5u17m1',
  unitId: 'u17',
  levelId: 'l5',
  title: 'Binary and Ternary Forms',
  subtitle: 'Two-part and three-part musical structures',
  objectives: [
    'Analyse binary form (simple, rounded, balanced)',
    'Analyse ternary form (ABA, composite)',
    'Distinguish sectional from continuous forms',
  ],
  concepts: [
    {
      title: 'Binary Form',
      explanation:
        "Binary form has two sections, each usually repeated. Simple binary (AB): the first section moves away from tonic (modulates or ends on V), the second returns. Rounded binary (ABA'): the A material returns at the end of the B section, providing closure. This is extremely common and is the basis of sonata form. Balanced binary: both sections end with the same material even if they begin differently. Most Baroque dances use binary form.",
      tryThisQuery: 'chords: C F D7 G D7 G G7 C',
      tryThisLabel: 'Hear a binary plan in chords: C travels to G, then G travels back to C',
    },
    {
      title: 'Ternary Form',
      explanation:
        'Ternary form (ABA) has three sections: statement, contrast, return. Each section is self-contained with its own cadences. The B section provides contrast — different key, different mood, different thematic material. Composite ternary nests forms within forms — Minuet and Trio is a composite ternary where each part is itself binary. The return of A after contrasting B material creates one of the most satisfying structures in music.',
      tryThisQuery: 'chords: C G C Am E Am C G C',
      tryThisLabel: 'Hear A, B and A in chords: C major, A minor, C major again',
    },
    {
      title: 'Sectional vs. Continuous',
      explanation:
        'What separates them is how the first section ends. In a sectional form it closes with a full cadence in the home key, so it could stand alone. In a continuous form it ends anywhere else — on a half cadence, or in a new key — so the music has to go on. The same letter-scheme (AB, ABA) can be either sectional or continuous. Sectional feels more like separate rooms; continuous feels like one flowing space divided by curtains.',
      tryThisQuery: 'chords: C F G C C F D7 G',
      tryThisLabel: 'Hear two endings: closed, on C; then open, on G',
    },
  ],
  tasks: [
    {
      id: 'l5u17m1t1',
      instruction:
        "Think of a song you know well. Can you identify the sections? Label them with letters: A for the first idea, B for contrasting material, A' if the first idea returns with changes.",
    },
    {
      id: 'l5u17m1t2',
      instruction:
        "Open 'key of C' then 'key of G' — in binary form, the first section often modulates from C to G (tonic to dominant). The second section returns to C. This tonal plan creates the two-part structure.",
    },
    {
      id: 'l5u17m1t3',
      instruction:
        "Consider ternary form: A section in C major, B section modulates to G major for contrast, then A returns in C major. The key scheme reinforces the three-part structure.",
    },
  ],
  prerequisites: ['l5u16m5'],

};

const l5u17m2: CurriculumModule = {
  id: 'l5u17m2',
  unitId: 'u17',
  levelId: 'l5',
  title: 'Song Forms and Large Forms Introduction',
  subtitle: 'Verse-chorus, AABA, sonata form, rondo, and theme & variations',
  objectives: [
    'Recognise song forms (verse-chorus, AABA, strophic)',
    'Understand sonata form (exposition, development, recapitulation)',
    'Know rondo form and theme and variations structure',
  ],
  concepts: [
    {
      title: 'Song Forms',
      explanation:
        'Strophic form uses the same music for each verse — simple and repetitive (hymns, folk songs). Verse-chorus alternates changing verses with a fixed chorus — the most common pop form. AABA (32-bar form) has four eight-bar sections: A (theme), A (repeat), B (bridge/contrast), A (return) — standard in jazz standards. Through-composed has no repeated sections, used for narrative songs where the music follows the text.',
      tryThisQuery: 'chords: Am F C G C G F G',
      tryThisLabel: 'Hear a verse loop, Am → F → C → G, then a chorus loop, C → G → F → G',
    },
    {
      title: 'Sonata Form',
      explanation:
        'Sonata form sets two keys against each other, then brings everything home to one. Three large sections: (1) Exposition — two theme groups in contrasting keys (first theme in tonic, second in dominant or relative major), usually repeated. (2) Development — themes are fragmented, recombined, and modulated through many keys. The most harmonically adventurous section. (3) Recapitulation — the exposition returns, but now both themes are in the tonic. The tonal conflict is resolved. Optional slow introduction and coda.',
      tryThisQuery: 'chords: C G7 C D7 G D7 G',
      tryThisLabel: 'Hear C settle as the first key, then D7 open the second, G',
    },
    {
      title: 'Rondo and Theme & Variations',
      explanation:
        'In rondo form, a main theme (A) alternates with contrasting episodes. Five-part rondo: A–B–A–C–A. Seven-part rondo: A–B–A–C–A–B–A. The recurring A provides familiarity; the episodes provide variety. Common in Classical finales. Theme and variations states a theme and then repeats it with changes: melodic, harmonic, rhythmic, modal (major/minor switch), or character variation. Chaconne and passacaglia keep the bass line constant while upper voices vary.',
      tryThisQuery: 'chords: C G C Am C F C',
      tryThisLabel: 'Hear C come back between the episodes: C, G, C, Am, C, F, C',
    },
  ],
  tasks: [
    {
      id: 'l5u17m2t1',
      instruction:
        'Consider verse-chorus form: the verse changes lyrics each time (A, A\', A\'\') while the chorus stays the same (B). How does this compare to AABA form where A repeats before the bridge?',
    },
    {
      id: 'l5u17m2t2',
      instruction:
        "Sonata form practice: open 'key of C' (tonic) and 'key of G' (dominant). In the exposition, theme 1 is in C, theme 2 is in G. In the recapitulation, both themes return in C.",
    },
    {
      id: 'l5u17m2t3',
      instruction:
        "Tap 'C major scale' then 'C minor scale' — switching from major to minor is one of the most common variation techniques (modal variation). Same tonic, completely different character.",
    },
  ],
  prerequisites: ['l5u17m1'],

};

const l5u17m3: CurriculumModule = {
  id: 'l5u17m3',
  unitId: 'u17',
  levelId: 'l5',
  title: 'Texture',
  subtitle: 'Monophonic, homophonic, polyphonic, and other texture types',
  objectives: [
    'Identify the five texture types by ear',
    'Understand how texture choice affects musical character',
    'Recognise texture changes within a piece',
  ],
  concepts: [
    {
      title: 'Monophony and Homophony',
      explanation:
        'Monophony is a single melodic line with no accompaniment — everyone performs the same melody, possibly in octaves. Gregorian chant and unaccompanied solo melodies are monophonic. Pure, focused, exposed. Homophony is one melody with chordal accompaniment — the melody dominates while other voices support. This is the most common texture in Western music: pop songs, hymns, Classical piano writing, orchestral melody with accompaniment.',
      tryThisQuery: 'C major scale',
      tryThisLabel: 'Hear a line alone, then the same line over chords',
      demo: demonstration('l5u17m3 c0', {
        tempo: 120, time: '4/4',
        voices: [
          { staff: 'treble', events: [...run('q', ['C5', 'E5', 'D5', 'B4', 'C5', 'E5', 'D5', 'B4']), note('w', 'C5')] },
          { staff: 'bass', events: [rest('w'), chord('h', ['C3', 'G3']), chord('h', ['G2', 'G3']), chord('w', ['C3', 'G3'])] },
        ],
      }),
    },
    {
      title: 'Polyphony and Counterpoint',
      explanation:
        'Polyphony means two or more independent melodies sounding simultaneously, each with its own rhythmic and melodic interest. Fugues, inventions, and Renaissance motets are polyphonic. Homorhythm is a specific texture where all voices move in the same rhythm but with different pitches — chorale-style writing. Heterophony occurs when multiple performers play the same melody simultaneously with individual variations, common in folk traditions.',
      tryThisQuery: 'key of C',
      tryThisLabel: 'Hear two lines, each with its own rhythm',
      demo: demonstration('l5u17m3 c1', {
        tempo: 96, time: '4/4',
        voices: [
          { staff: 'treble', events: [note('h', 'C5'), ...run('q', ['B4', 'C5', 'D5', 'C5']), note('h', 'B4'), note('w', 'C5')] },
          { staff: 'bass', events: [...run('q', ['C3', 'D3']), ...run('h', ['E3', 'F3', 'G3']), note('w', 'C3')] },
        ],
      }),
    },
    {
      title: 'Texture Changes Within a Piece',
      explanation:
        'Most pieces use multiple textures. A symphonic movement might begin with a monophonic theme, develop it homophonically with orchestral accompaniment, build to a polyphonic climax, and return to homophony. Texture changes are a primary tool for creating contrast and structure. A shift from homophony to polyphony increases complexity and intensity; a shift back provides relief and clarity.',
      tryThisQuery: 'C major chord',
      tryThisLabel: 'Hear three textures: one line, two lines, then a chord',
      demo: demonstration('l5u17m3 c2', {
        tempo: 108, time: '4/4',
        voices: [
          { staff: 'treble', events: [...run('q', ['C4', 'D4', 'E4', 'G4', 'C5', 'B4', 'C5', 'G4']), chord('w', ['C4', 'E4', 'G4'])] },
          { staff: 'bass', events: [rest('w'), ...run('h', ['C3', 'E3']), note('w', 'C3')] },
        ],
      }),
    },
  ],
  tasks: [
    {
      id: 'l5u17m3t1',
      instruction:
        'Play a single scale — that is monophonic texture. Now play a chord underneath a melody note — that is homophonic texture. The distinction is whether the accompaniment has independent melodic interest.',
    },
    {
      id: 'l5u17m3t2',
      instruction:
        'Think of five songs you know. Classify each by its primary texture: monophonic (solo unaccompanied), homophonic (melody + chords), or polyphonic (multiple independent melodies).',
    },
    {
      id: 'l5u17m3t3',
      instruction:
        'Consider a hymn: all voices move in the same rhythm with different pitches. That is homorhythm, a specific type of homophony. Compare with a fugue where each voice enters separately with the same melody.',
    },
  ],
  prerequisites: ['l5u17m2'],

};

const l5u17m4: CurriculumModule = {
  id: 'l5u17m4',
  unitId: 'u17',
  levelId: 'l5',
  title: 'Guide Tone Lines',
  subtitle: 'Tracing 3rds and 7ths through progressions',
  objectives: [
    'Define guide tones as the 3rds and 7ths of chords',
    'Trace guide tone lines through progressions',
    'Use guide tone voice leading as a composition tool',
  ],
  concepts: [
    {
      title: 'What Are Guide Tones?',
      explanation:
        'The 3rd and 7th of each chord are the notes that do most to define its quality. The root tells you the chord name; the 3rd tells you major or minor; the 7th, read together with the 3rd, tells you the seventh-chord type (for example, major 3rd + major 7th = major 7th; major 3rd + minor 7th = dominant 7th; minor 3rd + minor 7th = minor 7th). That is why jazz musicians call the 3rd and 7th the chord\u2019s identity \u2014 with one caveat: Cm7 and Cm7b5 share the same 3rd and 7th (Eb and Bb), so for half-diminished chords the 5th matters too. A bass player covering the root plus a pianist playing only the 3rd and 7th gives you a clear harmonic picture. Most of the rest is colour.',
      tryThisQuery: 'Dm7',
      tryThisLabel: 'Hear Dm7, then only its 3rd and 7th: F and C',
      demo: demonstration('l5u17m4 c0', {
        tempo: 66,
        voices: [{ staff: 'treble', events: [chord('h', ['D4', 'F4', 'A4', 'C5']), chord('h', ['F4', 'C5'])] }],
      }),
    },
    {
      title: 'Tracing Guide Tone Lines Through ii–V–I',
      explanation:
        'When you trace the 3rds and 7ths through a ii–V–I progression in C major, they form smooth voice-leading lines. Dm7: 3rd = F, 7th = C. G7: 3rd = B, 7th = F. Cmaj7: 3rd = E, 7th = B. The 7th of each chord becomes the 3rd of the next (C (7th of Dm7) drops to B (3rd of G7); F (7th of G7) drops to E (3rd of Cmaj7)). For improvisers, targeting guide tones guarantees you hit the essential chord tones. For arrangers, guide tone lines are the skeleton of inner voice parts.',
      tryThisQuery: 'G7',
      tryThisLabel: 'Hear F–C, F–B and E–B over D, G and C: one note moves at a time',
      demo: demonstration('l5u17m4 c1', {
        tempo: 72, time: '4/4',
        voices: [
          { staff: 'treble', events: [chord('h', ['F4', 'C5']), chord('h', ['F4', 'B4']), chord('w', ['E4', 'B4'])] },
          { staff: 'bass', events: [...run('h', ['D3', 'G2']), note('w', 'C3')] },
        ],
      }),
    },
    {
      title: 'Guide Tones as a Composition and Improvisation Tool',
      explanation:
        'Guide tone voice leading is the Berklee approach to smooth inner-voice writing. To compose an arrangement, start with bass notes (roots or inversions) and guide tones (3rds and 7ths), then fill in colour tones (5ths, extensions, alterations) around that skeleton. For improvisation, playing only the guide tones of a chord progression outlines the harmony with maximum efficiency — a bass player covering roots plus a pianist playing 3rds and 7ths gives a complete harmonic picture. Guide tone awareness transforms random note choices into targeted, harmonically connected lines.',
      tryThisQuery: 'chords: Dm7 G7 Cmaj7',
      tryThisLabel: 'Hear Dm7 → G7 → Cmaj7, and listen for C falling to B inside',
    },
  ],
  tasks: [
    {
      id: 'l5u17m4t1',
      instruction:
        "Tap 'Dm7' and find the 3rd (F) and 7th (C). Now tap 'G7' — the 3rd is B and the 7th is F. Notice: the 7th of Dm7 (C) moved down to B (3rd of G7), and the 3rd of Dm7 (F) stayed as the 7th of G7.",
      query: 'Dm7',
    },
    {
      id: 'l5u17m4t2',
      instruction:
        "Tap 'G7' then 'Cmaj7' — trace the guide tones: G7's 3rd (B) becomes Cmaj7's 7th (B, common tone). G7's 7th (F) drops to Cmaj7's 3rd (E). Every connection is stepwise or static.",
      query: 'G7',
    },
    {
      id: 'l5u17m4t3',
      instruction:
        "Play the full ii–V–I: 'Dm7', 'G7', 'Cmaj7'. The guide tone lines are F–F–E (descending by step) and C–B–B (descending by step then holding). This is the smoothest voice leading in tonal music.",
    },
  ],
  prerequisites: ['l5u17m3'],
};

// ---------------------------------------------------------------------------
// Exported units
// ---------------------------------------------------------------------------

export const L5_UNITS: CurriculumUnit[] = [
  {
    id: 'u15',
    levelId: 'l5',
    title: 'Secondary Dominants and Tonicisation',
    description:
      'Applied dominants, secondary leading-tone chords, tonicisation, and dominant chains',
    icon: 'chords',
    modules: [l5u15m1, l5u15m2, l5u15m3, l5u15m4, l5u15m5],
    milestone: {
      skillsSummary: [
        'Build secondary dominants (V/X) for every diatonic target, including V7/V',
        'Build secondary leading-tone chords (vii°/X) as dominant substitutes',
        'Distinguish tonicisation from modulation and trace dominant chains descending by fifths',
      ],
      bridgeText:
        'You can now inject chromatic tension into any diatonic progression and chain dominants for momentum. Next you\u2019ll learn how to leave the key entirely — through modulation — and how to borrow chords from the parallel key for expressive colour.',
      tryThisQuery: 'D7',
      tryThisLabel: 'Play D7 (V7/V in C major)',
      tryThisPrompt:
        'What note inside D7 is chromatic in C major? Where does it want to resolve?',
    },
  },
  {
    id: 'u16',
    levelId: 'l5',
    title: 'Modulation and Mode Mixture',
    description:
      'Pivot chord modulation, closely related keys, other modulation types, and modal borrowing',
    icon: 'harmony',
    modules: [l5u16m1, l5u16m2, l5u16m3, l5u16m4, l5u16m5],
    milestone: {
      skillsSummary: [
        'Execute pivot chord modulations to closely related keys (V, IV, vi)',
        'Recognise direct, common-tone, chromatic, and sequential modulation types',
        'Borrow chords from the parallel key in both directions (mode mixture in major and minor, Picardy third)',
      ],
      bridgeText:
        'You can now leave a key and return, borrow chords across mode boundaries, and navigate chromatic harmony with confidence. The final unit explores musical form, texture, and guide tone voice leading — the tools for understanding how entire pieces are structured.',
      tryThisQuery: 'Ab major chord',
      tryThisLabel: 'Play Ab (bVI borrowed chord in C major)',
      tryThisPrompt:
        'Which notes in Ab major are chromatic in C major? What parallel key do they come from?',
    },
  },
  {
    id: 'u17',
    levelId: 'l5',
    title: 'Form, Texture, and Voice Leading',
    description:
      'Musical forms, texture types, and guide tone voice leading',
    icon: 'scales',
    modules: [l5u17m1, l5u17m2, l5u17m3, l5u17m4],
    milestone: {
      skillsSummary: [
        'Analyse binary, ternary, and song forms with letter labels',
        'Identify sonata form, rondo, and theme-and-variations structures',
        'Trace guide tone lines (3rds and 7ths) through chord progressions for smooth voice leading',
      ],
      bridgeText: '',
      tryThisQuery: 'Dm7',
      tryThisLabel: 'Start a ii–V–I guide tone trace',
      tryThisPrompt:
        'Find the 3rd and 7th of Dm7. Can you predict where each moves in G7?',
    },
  },
];
