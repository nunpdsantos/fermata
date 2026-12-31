import type { CurriculumUnit, CurriculumModule } from '../types/curriculum';
import { overBass, demonstration, run, note, chord, rest } from '../utils/demonstration';

// ---------------------------------------------------------------------------
// Level 7, Unit 21: Jazz Harmony (6 modules)
// Covers 7.1 (Chord Symbols, Shell Voicings) and 7.2 (ii-V-I, Tritone Sub,
// Blues Forms, Rhythm Changes/Turnarounds)
// ---------------------------------------------------------------------------

const l7u21m1: CurriculumModule = {
  id: 'l7u21m1',
  unitId: 'u21',
  levelId: 'l7',
  title: 'Jazz Chord Symbols and Extensions',
  subtitle: 'The letter-based chord language of jazz — qualities, extensions, and alterations',
  objectives: [
    'Read and write jazz chord symbols fluently, including quality indicators (maj7, m7, 7, ø7, o7)',
    'Build extended chords (9th, 11th, 13th) and understand the stacking principle',
    'Distinguish between extensions (imply 7th) and added tones (no 7th)',
    'Understand how alterations (b9, #9, #11, b13) chromatically modify extensions',
  ],
  concepts: [
    {
      title: 'The Jazz Chord Symbol System',
      explanation:
        'Jazz uses a letter-based system instead of Roman numerals. A root letter (C, D, E…) is followed by a quality indicator: maj7 (or triangle) for bright and stable, m7 (or dash) for warm and dark, 7 for dominant tension, ø7 for half-diminished instability, and o7 for fully diminished symmetry. This system is universal across jazz lead sheets and fake books. Every jazz musician must read symbols at sight — the symbol IS the chord.',
      tryThisQuery: 'Cmaj7',
      tryThisLabel: 'Build Cmaj7 — the bright, stable major seventh',
    },
    {
      title: 'Extensions: 9th, 11th, 13th',
      explanation:
        'Extensions are chord tones beyond the seventh, built by continuing to stack thirds above the octave. The 9th is an octave plus a 2nd, the 11th is an octave plus a 4th, and the 13th is an octave plus a 6th. A chord symbol with 13 implies the 7th, 9th, and 13th are present — the 11th is usually omitted in major and dominant chords because the natural 11th clashes with the major 3rd. Extensions vs. added tones: Cmaj9 implies a 7th; Cadd9 does not. Each extension adds harmonic richness and specificity to the voicing.',
      tryThisQuery: 'chords: G7 G9 G13',
      tryThisLabel: 'Hear G7 → G9 → G13: one more layer each time',
    },
    {
      title: 'Alterations: b9, #9, #11, b13',
      explanation:
        'Alterations chromatically modify extensions on dominant chords. b9 darkens the sound, common on V7 resolving to minor. #9 is the "Hendrix chord" with its bluesy bite — actually a minor third above the root, notated as an augmented 9th. #11 replaces the natural 11 for a brighter colour, avoiding the 3rd/11 clash. b13 creates a tense altered dominant sound, enharmonic with #5. These alterations give jazz musicians precise control over colour and tension on any dominant chord.',
      tryThisQuery: 'chords: C7b9 Fm',
      tryThisLabel: 'Hear C7b9 → Fm: the D♭ falls to C',
      demo: overBass('l7u21m1 c2', [[['E4', 'G4', 'Bb4', 'Db5'], 'C3'], [['F4', 'Ab4', 'C5'], 'F2']]),
    },
  ],
  tasks: [
    {
      id: 'l7u21m1t1',
      instruction:
        "Tap 'Cmaj9', 'Dm11', and 'G13' one after another. For each chord, identify the root, quality, and which extensions are present. Notice how maj9 implies maj7, m11 implies m7+9+11, and 13 implies 7+9+13.",
    },
    {
      id: 'l7u21m1t2',
      instruction:
        "Compare 'Cmaj9' with 'Cadd9'. The first implies a 7th (C-E-G-B-D); the second does not (C-E-G-D). This distinction — extension vs. added tone — is critical to reading jazz symbols correctly.",
    },
    {
      id: 'l7u21m1t3',
      instruction:
        "Build a dominant alteration ladder: tap 'C7', then 'C7b9', then 'C7#9', then 'C7#11'. Each alteration chromatically modifies one extension while keeping the dominant shell (C-E-Bb) intact.",
    },
  ],
  prerequisites: ['l6u20m4'],
};

const l7u21m2: CurriculumModule = {
  id: 'l7u21m2',
  unitId: 'u21',
  levelId: 'l7',
  title: 'Shell Voicings and Altered Chords',
  subtitle: 'Root-3rd-7th shells, the alt chord, and suspended dominants',
  objectives: [
    'Construct shell voicings (root, 3rd, 7th) for every chord quality',
    'Understand why the shell defines the chord — extensions are colour, the shell is identity',
    'Build the "alt" chord (7alt) and understand its maximum-tension role',
    'Use sus4 and 7sus4 chords as pre-resolution dominant voicings',
  ],
  concepts: [
    {
      title: 'Shell Voicings: Root, 3rd, 7th',
      explanation:
        'Shell voicings strip a chord to its essentials: root, 3rd, and 7th. These three notes define the quality — major 3rd + major 7th = maj7, minor 3rd + minor 7th = m7, major 3rd + minor 7th = dominant 7. In maj7, m7 and dominant 7 chords the 5th is perfect, so it adds no quality information and is omitted. In m7b5 and dim7 chords the flatted 5th is the defining tone and stays in the voicing: Cm7 and Cm7b5 share the same root, 3rd and 7th (C, Eb, Bb). Extensions are layered on top of the shell. Shell voicings are the starting point for jazz piano comping and guitar chord-melody: learn the shells, then dress them with extensions.',
      tryThisQuery: 'Dm7',
      tryThisLabel: 'Hear the Dm7 shell, D, F and C, then the full Dm7 with its 5th (A)',
      // Second audit, M53: the shell first, without its 5th, then the whole chord to compare.
      demo: demonstration('l7u21m2 c0', {
        tempo: 120,
        voices: [{ staff: 'treble', events: [chord('w', ['D4', 'F4', 'C5']), chord('w', ['D4', 'F4', 'A4', 'C5'])] }],
      }),
    },
    {
      title: 'The Alt Chord: Maximum Chromatic Tension',
      explanation:
        'C7alt is a dominant 7th (C, E, Bb) with an altered 5th, an altered 9th, or both. Four alterations are available: b9, #9, #11 (enharmonic with b5), and b13 (enharmonic with #5). A voicing needs one or more of them over the shell: C, E and Bb with D# (#9) and Ab (b13) is already a C7alt. The app\'s C7alt plays all four at once, the maximum chromatic tension possible before resolution — every non-shell tone is chromatically displaced. The alt chord pairs with the altered scale, which holds all four: it is mode 7 of melodic minor a half step above the root (C altered = Db melodic minor). This is the go-to dominant sound for resolving to minor chords in jazz.',
      tryThisQuery: 'chords: C7alt Fm',
      tryThisLabel: 'Hear C7alt → Fm: all that tension lets go',
    },
    {
      title: 'Suspended Dominants: 7sus4',
      explanation:
        'The 7sus4 chord replaces the 3rd with a 4th in a dominant 7th, creating an open, unresolved sound. C7sus4 contains C-F-G-Bb — no E, so no major/minor identity. In jazz, 7sus4 functions as a pre-resolution voicing: the sus4 resolves to the 3rd, then the entire chord resolves to I. The 7sus4 also serves as an open, modal-sounding chord: a 9sus chord built a perfect 4th above (a 5th below) the root of the ii chord — that is, on V — fuses ii and V into one sound: G9sus4 (G-C-D-F-A) is Dm7 over a G bass (Dm7/G), often written F/G, and can stand in for Dm7-G7. Sus2 works similarly, replacing the 3rd with a 2nd for a bright, open quality.',
      tryThisQuery: 'chords: G7sus4 G7 C',
      tryThisLabel: 'Hear G7sus4 → G7 → C: the 4th falls to the 3rd, then home',
    },
  ],
  tasks: [
    {
      id: 'l7u21m2t1',
      instruction:
        "Build shells across qualities: tap 'Cmaj7', 'Cm7', 'C7', 'Cm7b5'. In each, identify the root, 3rd, and 7th. The 3rd and 7th tell Cmaj7, Cm7 and C7 apart, but Cm7 and Cm7b5 share the same 3rd and 7th (Eb and Bb) — only the flatted 5th (Gb) separates them, so keep it in the m7b5 shell.",
    },
    {
      id: 'l7u21m2t2',
      instruction:
        "Tap 'C7alt' — the app plays a dominant 7th with all four available alterations (b9, #9, #11/b5, b13/#5); a C7alt voicing needs only one or more of them. Count the chromatic notes compared to a plain C7. With all four, this chord is maximum tension before resolution.",
    },
    {
      id: 'l7u21m2t3',
      instruction:
        "Compare 'G7' with 'G7sus4' — the sus4 replaces the B (major 3rd) with C (perfect 4th). The dominant function remains (the b7 still pulls downwards), but the sound is open and unresolved.",
    },
  ],
  prerequisites: ['l7u21m1'],
};

const l7u21m3: CurriculumModule = {
  id: 'l7u21m3',
  unitId: 'u21',
  levelId: 'l7',
  title: 'The ii-V-I Progression',
  subtitle: 'The foundational unit of jazz harmony — in major and minor keys',
  objectives: [
    'Master the ii-V-I progression in major keys (Dm7-G7-Cmaj7)',
    'Master the ii-V-i progression in minor keys (Dm7b5-G7b9-Cm7)',
    'Understand related ii-V pairs — every V7 can be preceded by its ii',
    'Analyse jazz standards as chains of ii-V-I units, some complete, some partial',
  ],
  concepts: [
    {
      title: 'Major ii-V-I',
      explanation:
        'The ii-V-I is the foundational unit of jazz harmony. In C major: Dm7-G7-Cmaj7. The ii chord (Dm7) acts as a pre-dominant, setting up the V7 (G7) whose tritone (B-F) creates maximum tension, resolving to Cmaj7. The voice leading is remarkably smooth: the 3rd of ii (F) becomes the 7th of V, the 7th of ii (C) steps down to the 3rd of V (B), and the tritone of V resolves inwards to the root and 3rd of I. This three-chord unit drives virtually every jazz standard.',
      tryThisQuery: 'chords: Dm7 G7 Cmaj7',
      tryThisLabel: 'Hear Dm7 → G7 → Cmaj7: ii-V-I in C major',
    },
    {
      title: 'Minor ii-V-i',
      explanation:
        'The minor ii-V-i uses the half-diminished ii and an altered dominant V. In C minor: Dm7b5-G7b9-Cm7. The Dm7b5 (half-diminished) has a darker pre-dominant colour than the minor 7th used in major. The G7b9 adds the b9 (Ab) — the dark, tense alteration that pulls towards a minor resolution. The b9 is the b6 of the target minor key, which is why it sounds "right" resolving to minor. Many jazz musicians use G7alt instead of G7b9 for even more chromatic tension.',
      tryThisQuery: 'chords: Dm7b5 G7b9 Cm7',
      tryThisLabel: 'Hear Dm7b5 → G7b9 → Cm7: ii-V-i in C minor',
    },
    {
      title: 'Related ii-V Pairs',
      explanation:
        'Every dominant 7th chord can be preceded by its related ii chord — the minor 7th built a perfect 4th below the dominant root (or a 5th above). This "prepares" the dominant and creates smoother voice leading. If a song has E7 resolving somewhere, you can insert Bm7 before it: Bm7-E7 is a ii-V pair. Jazz musicians chain these pairs across key centres: Bm7-E7-Am7-D7-Gmaj7 is a chain of ii-V pairs cascading through the cycle of fifths, each pair targeting the next key.',
      tryThisQuery: 'chords: Bm7 E7 Am7 D7 Gmaj7',
      tryThisLabel: 'Hear Bm7 → E7 → Am7 → D7 → Gmaj7: each pair leads to the next',
    },
  ],
  tasks: [
    {
      id: 'l7u21m3t1',
      instruction:
        "Build a major ii-V-I in C: tap 'Dm7', then 'G7', then 'Cmaj7'. Listen to the tension build from ii through V and resolve to I. The tritone in G7 (B and F) resolves inwards to C and E.",
    },
    {
      id: 'l7u21m3t2',
      instruction:
        "Now build a minor ii-V-i in C minor: tap 'Dm7b5', then 'G7b9', then 'Cm7'. Compare the mood — the half-diminished ii and the b9 alteration darken everything compared to the major version.",
    },
    {
      id: 'l7u21m3t3',
      instruction:
        "Chain ii-V pairs: tap 'Em7', 'A7', 'Dm7', 'G7', 'Cmaj7'. This is a cascading ii-V-I where each pair targets the next — Em7-A7 targets Dm7, then Dm7-G7 targets Cmaj7. The cycle of fifths in action.",
    },
  ],
  prerequisites: ['l7u21m2'],
};

const l7u21m4: CurriculumModule = {
  id: 'l7u21m4',
  unitId: 'u21',
  levelId: 'l7',
  title: 'Tritone Substitution',
  subtitle: 'Replacing dominants a tritone away for chromatic bass motion',
  objectives: [
    'Apply tritone substitution to any dominant 7th chord',
    'Understand why tritone subs work — shared tritone interval between the two dominants',
    'Add the related ii of the substituted dominant for an even richer chromatic line',
    'Recognise the back-door dominant (bVII7-I) as a related reharmonisation technique',
  ],
  concepts: [
    {
      title: 'The Tritone Substitution',
      explanation:
        'Replace any dominant 7th chord with the dominant 7th a tritone away. G7 resolving to C becomes Db7 resolving to C. This works because G7 and Db7 share the same tritone interval (B-F enharmonic to Cb-F) — the 3rd of G7 (B) becomes the 7th of Db7, and vice versa. This guide-tone swap means the pair of notes that drives the resolution stays intact. The root and fifth change, but the tritone engine stays intact. The resulting chromatic bass motion (Db down to C) is smoother than the cycle-of-fifths motion (G to C), creating a sophisticated half-step descent.',
      tryThisQuery: 'chords: Dm7 Db7 Cmaj7',
      tryThisLabel: 'Hear Dm7 → Db7 → Cmaj7: the bass slides down by half steps',
    },
    {
      title: 'Tritone Sub with Related ii',
      explanation:
        'Adding the related ii of the substituted dominant creates an even richer chromatic line. The ii of Db7 is Abm7, so the full tritone-sub ii-V-I is: Abm7-Db7-Cmaj7. Its bass moves Ab-Db-C: Abm7 to Db7 keeps the ii-V root motion (up a 4th), and only the final Db to C is a chromatic half step. Compare this with the original: Dm7-G7-Cmaj7 (bass: D-G-C). For a fully chromatic bass, keep the original ii and substitute only the V: Dm7-Db7-Cmaj7 (bass: D-Db-C). Jazz arrangers frequently mix both approaches in the same piece.',
      tryThisQuery: 'chords: Abm7 Db7 Cmaj7',
      tryThisLabel: 'Hear Abm7 → Db7 → Cmaj7: a ii–V from another key lands on C',
    },
    {
      title: 'The Back-Door Dominant',
      explanation:
        'The back-door dominant (bVII7-I) approaches the tonic from a whole step below instead of a fifth above. In C: Bb7-Cmaj7. The 3rd of Bb7 (D) resolves up to the 3rd of Cmaj7 (E), and the 7th of Bb7 (Ab) resolves down to the 5th of Cmaj7 (G). This creates a surprising, warm resolution that avoids the expected V7-I cadence. Common in jazz standards and bossa nova, the back-door dominant is best understood as borrowed from the parallel minor — it is the dominant of bIII (Eb), arriving instead at I. Its guide tones (D and Ab) are shared with the altered home dominant (G7b9), which is why Bb7 pulls so convincingly to C: D rises a whole step to E, and Ab falls a half step to G as an upper leading tone.',
      tryThisQuery: 'chords: Fm7 Bb7 Cmaj7',
      tryThisLabel: 'Hear Fm7 → Bb7 → Cmaj7: in by the back door',
    },
  ],
  tasks: [
    {
      id: 'l7u21m4t1',
      instruction:
        "Apply tritone substitution: play 'Dm7', then 'Db7', then 'Cmaj7'. The Db7 replaces G7 — same tritone (F and B/Cb), but with chromatic bass descent (D-Db-C) instead of cycle-of-fifths (D-G-C).",
    },
    {
      id: 'l7u21m4t2',
      instruction:
        "Build the full tritone-sub ii-V: play 'Abm7', then 'Db7', then 'Cmaj7'. The bass moves Ab-Db-C — ii-V root motion, then a chromatic half step down to C. Compare with the original Dm7-G7-Cmaj7, and with Dm7-Db7-Cmaj7, whose bass (D-Db-C) is fully chromatic.",
    },
    {
      id: 'l7u21m4t3',
      instruction:
        "Try the back-door dominant: play 'Bb7' then 'Cmaj7'. The Bb7 resolves UP by a whole step to C instead of DOWN by a fifth. It sounds warm and unexpected — a favourite surprise ending in jazz ballads.",
    },
  ],
  prerequisites: ['l7u21m3'],
};

const l7u21m5: CurriculumModule = {
  id: 'l7u21m5',
  unitId: 'u21',
  levelId: 'l7',
  title: 'Blues Forms',
  subtitle: 'The 12-bar blues, jazz blues, and minor blues',
  objectives: [
    'Play the basic 12-bar blues form using dominant 7th chords throughout',
    'Understand the jazz blues enrichment: ii-V insertions, tritone subs, diminished passing chords',
    'Build a minor blues form with minor 7th chords and bVI7',
    'Recognise why every chord of the basic blues is dominant — the pervasive tension IS the blues sound',
  ],
  concepts: [
    {
      title: 'The 12-Bar Blues',
      explanation:
        'The 12-bar blues is the most played form in jazz and popular music. It is built on three dominant 7th chords: I7 for four bars, IV7 for two, I7 for two, then V7-IV7-I7-V7 for the final four. In C: C7-C7-C7-C7 / F7-F7-C7-C7 / G7-F7-C7-G7. In classical theory, only V should be dominant, but in blues EVERY chord is dominant. That pervasive dominant tension — tritones everywhere, nothing fully resolved — IS the blues sound. Over these changes players improvise with the minor pentatonic scale (1 ♭3 4 5 ♭7: C Eb F G Bb in C) and the blues scale, which adds the ♭5 blue note between the 4th and the 5th (C Eb F Gb G Bb). Every jazz musician must navigate this form in all 12 keys.',
      tryThisQuery: 'chords: C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7',
      tryThisLabel: 'Hear the twelve bars in C, one chord for each bar',
    },
    {
      title: 'Jazz Blues',
      explanation:
        'Jazz blues enriches the basic 12-bar form with ii-V insertions, tritone substitutions, and diminished passing chords. A common jazz blues in C: C7 / F7 / C7 / C7 / F7 / F#dim7 / C7 / A7 / Dm7 / G7 / C7-A7 / Dm7-G7. The #IVdim7 (F#dim7) acts as a chromatic passing chord between IV7 and I7. A7 (V7/ii) pulls to Dm7, supplying the ii-V logic of bars 8–9 and the turnaround. The final four bars become a turnaround with a ii-V (Dm7-G7) that cycles back to the top. Bird blues (Charlie Parker) adds even more substitutions and ii-V chains.',
      // The passing diminished chord with its bass line F–F#–G (audit A29).
      tryThisQuery: 'chords: F7 F#dim7 C7/G',
      tryThisLabel: 'Hear F7 → F#dim7 → C7/G: the bass climbs F–F#–G',
    },
    {
      title: 'Minor Blues',
      explanation:
        'Minor blues substitutes minor 7th chords for the dominant I and IV, creating a darker, more melancholic feel. A standard minor blues in C: Cm7-Cm7-Cm7-Cm7 / Fm7-Fm7-Cm7-Cm7 / Ab7-G7-Cm7-G7. The bVI7 (Ab7) replaces V7 in bar 9, creating a chromatic approach to V7 (G7) in bar 10. The minor blues is the foundation of hard bop and soul jazz. The overall mood is heavier and more introspective than the major blues.',
      tryThisQuery: 'chords: Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 Ab7 G7 Cm7 G7',
      tryThisLabel: 'Hear the twelve bars of a minor blues in C, one chord for each bar',
    },
  ],
  tasks: [
    {
      id: 'l7u21m5t1',
      instruction:
        "Build the basic blues changes: play 'C7', 'F7', 'G7'. All three are dominant 7ths — in classical theory only V should be dominant, but in blues every chord is dominant. That pervasive tension IS the blues sound.",
    },
    {
      id: 'l7u21m5t2',
      instruction:
        "Add the jazz blues passing chord: tap 'F7', 'F#dim7' and 'C7/G' (C7 with its 5th, G, in the bass) to see each chord, then, under Jazz Blues above, press Hear it to hear the three in a row: the diminished chord connects IV7 to I7 with a chromatic bass ascent (F-F#-G). This is the signature jazz blues move.",
    },
    {
      id: 'l7u21m5t3',
      instruction:
        "Build the minor blues cadence: play 'Ab7' then 'G7' then 'Cm7'. The bVI7 (Ab7) drops chromatically to V7 (G7), which resolves to the minor tonic (Cm7). This bVI7-V7-i cadence defines the minor blues sound.",
    },
  ],
  prerequisites: ['l7u21m4'],
};

const l7u21m6: CurriculumModule = {
  id: 'l7u21m6',
  unitId: 'u21',
  levelId: 'l7',
  title: 'Rhythm Changes and Turnarounds',
  subtitle: 'The AABA form, turnaround patterns, and the cycle of dominants',
  objectives: [
    'Understand rhythm changes as a 32-bar AABA form derived from "I Got Rhythm"',
    'Build turnaround patterns: I-vi-ii-V, chromatic, diminished approach',
    'Analyse the rhythm changes bridge as a cycle of dominants (III7-VI7-II7-V7)',
    'Apply turnarounds at the end of any section to create smooth harmonic cycles',
  ],
  concepts: [
    {
      title: 'Rhythm Changes',
      explanation:
        'Rhythm changes, derived from Gershwin, is one of the two most common jazz forms (the other being the blues). It is a 32-bar AABA structure. The A sections use a turnaround-based progression: I-vi-ii-V in Bb major becomes Bbmaj7-Gm7-Cm7-F7. The bridge (B section) cycles through dominants a fourth apart: D7-G7-C7-F7 (III7-VI7-II7-V7). This bridge is one of the great improvisational challenges — four different key areas in eight bars. Hundreds of jazz compositions use rhythm changes as their harmonic foundation.',
      tryThisQuery: 'chords: Bbmaj7 Gm7 Cm7 F7',
      tryThisLabel: 'Hear the chords that open rhythm changes: Bbmaj7 → Gm7 → Cm7 → F7',
    },
    {
      title: 'Turnaround Patterns',
      explanation:
        'A turnaround is a short progression (usually two bars) at the end of a section that circles back to the beginning. The basic turnaround is I-vi-ii-V: in C, Cmaj7-Am7-Dm7-G7. Variants include the chromatic turnaround (I-bIII7-bVI7-bII7: Cmaj7-Eb7-Ab7-Db7) where every chord is a tritone sub, and the diminished approach (I-#Io7-ii-V: Cmaj7-C#dim7-Dm7-G7) where the diminished chord provides a chromatic bass connection. Each turnaround creates a satisfying sense of harmonic circularity.',
      tryThisQuery: 'chords: Cmaj7 Am7 Dm7 G7 Cmaj7',
      tryThisLabel: 'Hear Cmaj7 → Am7 → Dm7 → G7, and back to the start',
    },
    {
      title: 'The Cycle of Dominants',
      explanation:
        'The bridge of rhythm changes uses a cycle of dominant 7th chords moving in fourths: D7-G7-C7-F7 in Bb. Each dominant resolves to the next as if it were a V-I, but the "I" is itself a dominant chord, so the resolution is perpetually deferred. This creates forward momentum without ever landing on a stable tonic. The cycle of dominants appears throughout jazz — in bridges, intros, and transitional passages. Each dominant chord implies its own key centre briefly, making it a rich arena for improvisation.',
      tryThisQuery: 'chords: D7 G7 C7 F7 Bb',
      tryThisLabel: 'Hear the bridge: D7 → G7 → C7 → F7, which lands on Bb',
    },
  ],
  tasks: [
    {
      id: 'l7u21m6t1',
      instruction:
        "Build a turnaround in C: play 'Cmaj7', 'Am7', 'Dm7', 'G7'. This I-vi-ii-V loop is the A section of rhythm changes (transposed from Bb). Notice how the G7 at the end pulls you back to Cmaj7.",
    },
    {
      id: 'l7u21m6t2',
      instruction:
        "Build the rhythm changes bridge cycle: play 'D7', 'G7', 'C7', 'F7'. Each dominant resolves to the next by a fourth — perpetual motion. Follow the guide tones as you go: the 3rd and 7th of each chord slide down a half step into the next (D7's F# and C become G7's F and B).",
    },
    {
      id: 'l7u21m6t3',
      instruction:
        "Apply the chromatic turnaround: play 'Cmaj7', 'Eb7', 'Ab7', 'Db7'. Every chord after the I is a tritone substitution — Eb7 subs for A7, Ab7 subs for D7, Db7 subs for G7. The roots C–Eb–Ab–Db move up a minor 3rd, then up two perfect 4ths — and the final Db7 resolves down a half step to C, the chromatic payoff of the substitutions.",
    },
  ],
  prerequisites: ['l7u21m5'],
};

// ---------------------------------------------------------------------------
// Level 7, Unit 22: Advanced Jazz, Modal, and Pop (5 modules)
// Covers 7.3 (Chord-Scale Theory, Upper Structures, Coltrane) and
// 7.4 (Modal Harmony, Quartal Voicings)
// ---------------------------------------------------------------------------

const l7u22m1: CurriculumModule = {
  id: 'l7u22m1',
  unitId: 'u22',
  levelId: 'l7',
  title: 'Chord-Scale Theory',
  subtitle: 'Matching scales to chord symbols — a foundational approach to jazz improvisation',
  objectives: [
    'Map every standard chord quality to its primary and alternative scales',
    'Understand why certain scales "work" over certain chords — shared chord tones as the basis',
    'Apply chord-scale theory to analyse and improvise over ii-V-I progressions',
    'Use the altered scale for 7alt chords and Lydian dominant for 7#11 chords',
  ],
  concepts: [
    {
      title: 'The Seven Modes of the Major Scale',
      explanation:
        'Each of these seven modes has the notes of a major scale, with another of them as its home note. Keep the notes of one parent major scale and start on each of its seven degrees in turn: C Ionian, D Dorian, E Phrygian, F Lydian, G Mixolydian, A Aeolian, B Locrian — seven modes, all with C major as their parent. The notes stay the same, but each mode has its own tonic, so its pattern of whole and half steps changes. Compare each with the scale it most resembles: Ionian is the major scale itself; Lydian is major with a ♯4; Mixolydian is major with a ♭7; Aeolian is the natural minor; Dorian is natural minor with a ♮6; Phrygian is natural minor with a ♭2; Locrian is natural minor with a ♭2 and a ♭5. That altered note is the characteristic note that gives each mode its colour. To find a mode\'s parent, count down to degree 1: D Dorian starts on degree 2 of its parent, so its parent is C major.',
      tryThisQuery: 'D dorian',
      tryThisLabel: 'See D Dorian — the notes of C major, starting on D',
    },
    {
      title: 'The Chord-Scale Map',
      explanation:
        'Every chord implies one or more compatible scales that provide the note palette for melody and improvisation. Maj7 maps to Ionian or Lydian, m7 to Dorian (most common), Aeolian, or Phrygian. Dominant 7 maps to Mixolydian, Lydian dominant, altered, whole-tone, or diminished half-whole depending on harmonic context. Half-diminished (m7b5) maps to Locrian or Locrian natural 2. Fully diminished uses the diminished whole-half scale. The m(maj7) chord maps to melodic minor or harmonic minor. This system is the core of jazz improvisation pedagogy.',
      tryThisQuery: 'C altered scale',
      tryThisLabel: 'See the altered scale — the scale for C7alt',
    },
    {
      title: 'Dominant Chord-Scale Choices',
      explanation:
        'The dominant 7th chord has the richest set of scale choices, determined by harmonic context. Unaltered dominant (resolving normally) uses Mixolydian. Dominant with #11 uses Lydian dominant (melodic minor mode 4). Dominant resolving to minor uses altered or Phrygian dominant. Dominant with b9 in a diminished context uses diminished half-whole. Dominant with a whole-tone sound uses the whole-tone scale. The choice is not arbitrary — it depends on what the chord resolves to and which extensions are specified in the symbol.',
      tryThisQuery: 'C lydian dominant',
      tryThisLabel: 'Hear Lydian dominant — the #11 dominant sound',
    },
    {
      title: 'Chord-Scale Alignment in ii-V-I',
      explanation:
        'In a major ii-V-I in C, the chord-scale alignment is: Dm7 = D Dorian, G7 = G Mixolydian, Cmaj7 = C Ionian. All three scales share the same notes — they are modes of C major. (C Lydian is a popular colour over Cmaj7, but its F# steps outside that shared pool.) This means the improviser can think in one key across the whole progression. In minor, the alignment shifts: Dm7b5 = D Locrian nat.2, G7alt = G altered (Ab melodic minor), Cm(maj7) = C melodic minor. Now three different note pools are in play, demanding faster thinking.',
      tryThisQuery: 'D dorian',
      tryThisLabel: 'See D Dorian — the chord-scale for Dm7 in C major',
    },
  ],
  tasks: [
    {
      id: 'l7u22m1t1',
      instruction:
        "Match chord to scale: tap 'Dm7' (Dorian), then 'D dorian' to see the scale. Now try 'G7' (Mixolydian) and 'G mixolydian'. The chord tones sit inside the scale — this is chord-scale alignment.",
    },
    {
      id: 'l7u22m1t2',
      instruction:
        "Explore the altered dominant: tap 'C altered scale', then 'C7alt'. Every note of the chord is contained in the scale. To find any altered scale quickly: play melodic minor a half step above the root (C altered = Db melodic minor).",
    },
    {
      id: 'l7u22m1t3',
      instruction:
        "Compare two dominant scales: tap 'G mixolydian' (unaltered dominant) and then 'G altered scale' (maximum alteration). Mixolydian is bright and stable; altered is dark and chromatic. Context determines which to use.",
    },
  ],
  prerequisites: ['l7u21m6'],
};

const l7u22m2: CurriculumModule = {
  id: 'l7u22m2',
  unitId: 'u22',
  levelId: 'l7',
  title: 'Upper Structures and Reharmonisation',
  subtitle: 'Voicing complex chords with simple triads, and enriching progressions',
  objectives: [
    'Construct upper-structure triads over dominant bass notes to voice extensions',
    'Understand how the upper triad creates specific extensions without spelling each note',
    'Apply basic reharmonisation: substitute chords within the same function',
    'Use tritone subs, secondary dominants, and passing chords to enrich simple progressions',
  ],
  concepts: [
    {
      title: 'Upper-Structure Triads',
      explanation:
        'Upper-structure voicing places a simple triad in the upper register over a bass note and guide tones below. The triad creates specific extensions without spelling out each note individually. A D major triad over a C7 bass yields C13#11 — the D, F#, and A become the 9th, #11th, and 13th. An Eb major triad over C7 produces C7(#9). An Ab major triad over C7 produces C7(#9,b13). A Gb (F#) major triad over C7 produces C7(b9,#11) — the tritone-sub sound, since Gb7 is the tritone sub of C7. The upper triad is chosen for the extensions it generates, not for its own identity. This technique allows jazz pianists and arrangers to voice complex chords with simple shapes. (See Mark Levine, The Jazz Piano Book, 1989, ch. 14, "Upper Structures".)',
      tryThisQuery: 'C13#11',
      tryThisLabel: 'Hear C, E and B♭, then a D major chord on top',
      demo: demonstration('l7u22m2 c0', {
        tempo: 60, time: '4/4',
        voices: [
          { staff: 'treble', events: [rest('h'), chord('h', ['D4', 'F#4', 'A4'])] },
          { staff: 'bass', events: [chord('w', ['C3', 'E3', 'Bb3'])] },
        ],
      }),
    },
    {
      title: 'Reharmonisation Principles',
      explanation:
        'Reharmonisation replaces the original chords of a melody with different chords that still support the melody notes. The melody notes become different extensions of the new chords. Basic techniques: substitute chords within the same function (iii for I, vi for IV), add secondary dominants before target chords, insert tritone substitutions, use passing diminished chords between diatonic chords, and apply chromatic bass motion. Every reharmonisation must preserve the melody — the melody note must be a chord tone or acceptable extension of the new chord.',
      tryThisQuery: 'chords: C F G C Em7 Am7 G7 C',
      tryThisLabel: 'Hear C → F → G → C, then Em7 and Am7 in the place of C and F',
    },
    {
      title: 'Chromatic Bass Lines and Passing Chords',
      explanation:
        'One of the most powerful reharmonisation tools is creating a chromatic bass line by inserting passing chords. Between C and Dm, insert C#dim7 — the bass walks C-C#-D. Between F and C/G, insert F#dim7 — the bass walks F-F#-G. Diminished 7th chords are the most versatile passing chords because every diminished chord is enharmonically equivalent to three others (due to symmetric construction), so they connect to multiple destinations. Combined with tritone subs and secondary dominants, chromatic bass motion transforms simple diatonic progressions into rich jazz harmony.',
      tryThisQuery: 'chords: C C#dim7 Dm7 G7',
      tryThisLabel: 'Hear C → C#dim7 → Dm7 → G7: the bass climbs C–C♯–D',
    },
  ],
  tasks: [
    {
      id: 'l7u22m2t1',
      instruction:
        "Explore upper structures: tap 'C13#11' — this is the sound of a D major triad (D-F#-A = 9-#11-13) over a C7 shell (C-E-Bb). The complex symbol is voiced with a simple triad on top.",
    },
    {
      id: 'l7u22m2t2',
      instruction:
        "Try a function substitution: play 'Cmaj7' then play 'Em7'. Both are tonic-function chords in C major — Em7 shares three notes with Cmaj7 (E-G-B) but adds a different colour. This is the simplest reharmonisation.",
    },
    {
      id: 'l7u22m2t3',
      instruction:
        "Build a chromatic passing-chord line: play 'Cmaj7', then 'C#dim7', then 'Dm7'. The diminished chord creates a chromatic bass ascent (C-C#-D). From Cmaj7 to C#dim7 every voice moves by a half step or stays the same; into Dm7, C# and E rise a half step (to D and F) while G and Bb rise a whole step (to A and C).",
    },
  ],
  prerequisites: ['l7u22m1'],
};

const l7u22m3: CurriculumModule = {
  id: 'l7u22m3',
  unitId: 'u22',
  levelId: 'l7',
  title: 'Coltrane Changes and Advanced Jazz Harmony',
  subtitle: 'Giant Steps matrix, constant structure, and three-key-centre architecture',

  objectives: [
    'Analyse the Coltrane (Giant Steps) matrix — three major key centres a major third apart',
    'Understand why each key centre is approached by its V7 dominant chord',
    'Recognise constant structure as a related technique — parallel chord motion regardless of key',
    'Appreciate the improvisational challenge of navigating three key centres at high tempo',
  ],
  concepts: [
    {
      title: 'The Giant Steps Matrix',
      explanation:
        'John Coltrane devised chord progressions that cycle through three major key centres separated by major thirds, dividing the octave into three equal parts. The Giant Steps progression: Bmaj7-D7-Gmaj7-Bb7-Ebmaj7-F#7-Bmaj7, touching keys B, G, and Eb (abbreviated — the full tune interleaves ii7 chords such as Am7-D7). Each key centre is approached by its V7 chord. The result is extremely rapid harmonic rhythm that demands thinking in three keys simultaneously — one of the great challenges in jazz improvisation and a summit of chord-scale mastery.',
      tryThisQuery: 'chords: Bmaj7 D7 Gmaj7 Bb7 Ebmaj7',
      tryThisLabel: 'Hear Bmaj7 → D7 → Gmaj7 → Bb7 → Ebmaj7: three homes, a major 3rd apart',
    },
    {
      title: 'Constant Structure',
      explanation:
        'Constant structure moves the same chord quality chromatically or by some interval pattern regardless of key. Cmaj7-Dbmaj7-Dmaj7-Ebmaj7 (ascending major sevenths) creates parallel voice leading (planing) with a modern jazz colour. This technique abandons functional harmony entirely — there is no key, only motion. Wayne Shorter and Herbie Hancock used constant structure extensively. It is related to Coltrane changes in that both treat chord movement as geometric patterns rather than functional progressions.',
      tryThisQuery: 'chords: Cmaj7 Dbmaj7 Dmaj7 Ebmaj7',
      tryThisLabel: 'Hear one chord shape climb by half steps: Cmaj7 → Dbmaj7 → Dmaj7 → Ebmaj7',
    },
    {
      title: 'Three-Key-Centre Improvisation',
      explanation:
        'Improvising over Coltrane changes requires thinking in three keys simultaneously at high tempo. The standard approach: play the major scale (or pentatonic) of each key centre for the duration of that chord, switching instantly when the harmony moves. More advanced approaches use enclosures, digital patterns (1235, 1357), and superimposed pentatonics. The difficulty lies in the speed of harmonic rhythm — each key centre may last only two beats. This is the Everest of jazz improvisation, requiring total command of all 12 keys.',
      tryThisQuery: 'chords: Bmaj7 Gmaj7 Ebmaj7 Bmaj7',
      tryThisLabel: 'Hear the three home chords alone, and round again: Bmaj7 → Gmaj7 → Ebmaj7 → Bmaj7',
    },
  ],
  tasks: [
    {
      id: 'l7u22m3t1',
      instruction:
        "Trace the Coltrane cycle: play 'Bmaj7', 'D7', 'Gmaj7', 'Bb7', 'Ebmaj7', 'F#7'. The three key centres (B, G, Eb) are a major third apart — they divide the octave into three equal parts.",
    },
    {
      id: 'l7u22m3t2',
      instruction:
        "Verify the three-key geometry: play 'B major chord', 'G major chord', 'Eb major chord'. These three roots (B, G, Eb) form an augmented triad — the most symmetric division of the octave into three parts.",
    },
    {
      id: 'l7u22m3t3',
      instruction:
        "Explore constant structure: play 'Cmaj7', 'Dbmaj7', 'Dmaj7', 'Ebmaj7'. The same chord quality moves chromatically — parallel motion that abandons functional harmony entirely. Listen to the colour shift as the root ascends.",
    },
  ],
  prerequisites: ['l7u22m2'],
};

const l7u22m4: CurriculumModule = {
  id: 'l7u22m4',
  unitId: 'u22',
  levelId: 'l7',
  title: 'Modal Harmony Fundamentals',
  subtitle: 'Composing outside tonal gravity — modes as harmonic systems',
  objectives: [
    'Distinguish modal harmony from tonal harmony and understand why V-I is generally avoided',
    'Identify the characteristic tone of each mode and use it to select chords',
    'Build modal chord progressions that preserve the modal colour',
    'Use pedal points, drones, and ostinato patterns to anchor the modal tonic',
  ],
  concepts: [
    {
      title: 'Modal vs. Tonal Thinking',
      explanation:
        'In tonal music, the V-I relationship defines the key and creates the gravitational pull that organises all harmony. In modal music, V-I is generally avoided because it tends to collapse the modal colour back into major or minor tonality. Modal harmony establishes the tonic through repetition, pedal points, drones, and non-dominant chord relationships. Miles Davis, McCoy Tyner, and Herbie Hancock built entire compositions on this principle — "So What" spends 16 bars in D Dorian, 8 in Eb Dorian and 8 more in D Dorian: two modal centres for a whole tune. The mode itself IS the harmony.',
      tryThisQuery: 'D dorian',
      tryThisLabel: 'See D Dorian — the jazz modal staple',
    },
    {
      title: 'Characteristic Tones',
      explanation:
        'Each mode has one note that distinguishes it from plain major or natural minor — the characteristic tone. Dorian has a raised 6th compared to natural minor (the note that makes it brighter). Phrygian has a lowered 2nd (dark, Spanish flavour). Lydian has a raised 4th (bright, floating, dreamlike). Mixolydian has a lowered 7th (bluesy, rock). Heard against plain major or minor they sound like alterations, but in modal writing they are the essential notes that must be emphasised in both melody and chord choices to establish the mode.',
      tryThisQuery: 'F lydian',
      tryThisLabel: 'Hear F Lydian — the raised 4th defines it',
    },
    {
      title: 'Modal Chord Progressions',
      explanation:
        'Each mode supports specific chord movements that reinforce its colour. Dorian\'s defining colour chord is the major IV over an i tonic — the raised 6th lives in it (Dm-G-Dm); ii and bVII serve as secondary colours. Phrygian centres on i and bII — the bII is a half step above the tonic, the signature Phrygian sound (Em-F-Em). Lydian\'s defining colour chord is the major II over a I tonic — the raised 4th lives in it (C-D-C); vii shares that raised 4th as a secondary colour. Mixolydian leans on I and bVII — the lowered 7th sits in the bVII chord (G-F-Dm-G). Avoid any chord that implies dominant-tonic resolution.',
      tryThisQuery: 'chords: Dm G Dm Em F Em',
      tryThisLabel: 'Hear Dorian, Dm → G → Dm, then Phrygian, Em → F → Em',
    },
  ],
  tasks: [
    {
      id: 'l7u22m4t1',
      instruction:
        "Tap 'D dorian' and identify the characteristic tone (B natural — the raised 6th). Now tap 'D natural minor scale' and compare — only one note differs. That single note defines the Dorian sound.",
    },
    {
      id: 'l7u22m4t2',
      instruction:
        "Tap 'E phrygian' — the characteristic tone is F (the lowered 2nd). Build a Phrygian vamp: play 'Em' then 'F major chord' and back to 'Em'. The half-step root motion is the Phrygian signature.",
    },
    {
      id: 'l7u22m4t3',
      instruction:
        "Compare 'F lydian' with 'F major scale' — the only difference is the raised 4th (B natural instead of Bb). This single note transforms the entire harmonic character from grounded major to floating Lydian.",
    },
  ],
  prerequisites: ['l7u22m3'],
};

// Second audit: a scale over a D pedal, the pedal held (tied) under every note.
const overDPedal = (where: string, scale: Parameters<typeof run>[1]) => demonstration(where, {
  tempo: 100,
  time: '4/4',
  voices: [
    { staff: 'treble', events: run('q', scale) },
    { staff: 'bass', events: [note('w', 'D3', { tie: true }), note('w', 'D3')] },
  ],
});
const D_PEDAL_MINOR = overDPedal('l7u22m5 c2', ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5']);

const l7u22m5: CurriculumModule = {
  id: 'l7u22m5',
  unitId: 'u22',
  levelId: 'l7',
  title: 'Quartal/Quintal Voicings and Drones',
  subtitle: 'Stacking fourths and fifths for ambiguous, open modal sounds',

  objectives: [
    'Build quartal voicings (stacked perfect fourths) and understand their harmonic ambiguity',
    'Understand quintal voicings as inverted quartal — stacked perfect fifths for an open, spacious sound',
    'Use pedal points and drones to anchor modal compositions without dominant function',
    'Recognise quartal voicing as McCoy Tyner\'s signature technique in modal jazz',
  ],
  concepts: [
    {
      title: 'Quartal Voicings',
      explanation:
        'Quartal chords are built by stacking perfect fourths instead of thirds. A quartal voicing on D: D-G-C-F. This could imply Dm7, Dm11, or simply a floating quartal sonority with no clear major/minor identity. The ambiguity is intentional and perfect for modal music — quartal voicings do not pull towards resolution the way triads do. McCoy Tyner built his entire signature sound on quartal stacks, often moving them in parallel over a bass pedal. Moving one chord shape up or down in parallel is called planing: chromatic planing keeps its exact intervals, diatonic planing fits every note to the key. In the left hand: fourths, over the modal tonic struck low as a drone. In the right hand: the melody.',
      tryThisQuery: 'Dm11',
      tryThisLabel: 'Hear D–G–C–F — perfect fourths stacked on D, one at a time, then together',
      // Second audit, M51: the voicing the sentence names, five half steps between neighbours.
      demo: demonstration('l7u22m5 c0', {
        tempo: 100,
        voices: [{ staff: 'treble', events: [...run('q', ['D4', 'G4', 'C5', 'F5']), chord('w', ['D4', 'G4', 'C5', 'F5'])] }],
      }),
    },
    {
      title: 'Quintal Voicings and Open Spacing',
      explanation:
        'Quintal voicings stack perfect fifths: D-A-E-B. Inverting a fourth gives a fifth, so quintal voicings are quartal voicings turned upside down: the fourths of D-G-C-F become the fifths of F-C-G-D. The sound is spacious, open, and orchestral. Quintal voicings appear in 20th-century classical music (Bartok, Hindemith) and in modal jazz. The wide intervals create transparency — each note has room to resonate. Combined with a bass pedal, quintal voicings suggest modality without committing to any specific chord quality.',
      tryThisQuery: 'D5',
      tryThisLabel: 'Hear D, A, E and B together: three 5ths stacked up',
      demo: demonstration('l7u22m5 c1', {
        tempo: 60,
        voices: [
          { staff: 'treble', events: [chord('w', ['E4', 'B4'])] },
          { staff: 'bass', events: [chord('w', ['D3', 'A3'])] },
        ],
      }),
    },
    {
      title: 'Pedal Points and Drones',
      explanation:
        'A pedal point is a sustained or repeated bass note over which the upper harmonies change freely. A drone is a continuously sounding pitch (or fifth) that anchors the tonal centre. In modal music, pedal points and drones replace dominant function — the tonic is established by sheer persistence rather than by harmonic gravity. Indian classical music is entirely built on a drone (the tanpura). Miles Davis used pedal points in modal jazz to free the harmony from functional chord changes, allowing the soloist to explore the mode freely.',
      tryThisQuery: 'D natural minor scale',
      tryThisLabel: 'Hear D natural minor over a D pedal — a low D sounds under every note of the scale',
      // Second audit, M52: the scale climbs over a low D held, tied across
      // the bar, under every note of it to the end (fix pass: struck again,
      // it left the scale bare for a moment).
      demo: D_PEDAL_MINOR,
    },
  ],
  tasks: [
    {
      id: 'l7u22m5t1',
      instruction:
        "Build a quartal sound: tap 'Dm11' — this contains the notes D-G-C-F when voiced in fourths. Compare with 'Dm7' — the 11th extension adds the quartal stacking that creates the open, ambiguous quality.",
      // Second audit, fix pass: 'Dm11' stacked in thirds, then the same
      // chord's notes D-G-C-F voiced in fourths, as the sentence says.
      demos: {
        Dm11: demonstration('l7u22m5t1', {
          tempo: 100,
          voices: [{ staff: 'treble', events: [chord('w', ['D4', 'F4', 'A4', 'C5', 'E5', 'G5']), chord('w', ['D4', 'G4', 'C5', 'F5'])] }],
        }),
      },
    },
    {
      id: 'l7u22m5t2',
      instruction:
        "Explore the power chord as a minimal fifth stack: tap 'C5', then 'D5', then 'E5'. Power chords are neither major nor minor — pure fifths with no third. This is quintal thinking at its most basic.",
    },
    {
      id: 'l7u22m5t3',
      instruction:
        "Compare 'D dorian' with 'D natural minor scale'. Over a D pedal drone, Dorian's raised 6th (B natural) creates a brighter modal colour. The pedal anchors D as tonic while the scale defines the mode.",
      // Second audit, fix pass: both scales over the D pedal the sentence names.
      demos: {
        'D dorian': overDPedal('l7u22m5t3 D dorian', ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5']),
        'D natural minor scale': D_PEDAL_MINOR,
      },
    },
  ],
  prerequisites: ['l7u22m4'],
};

// ---------------------------------------------------------------------------
// Level 7, Unit 23: Pop Harmony and Complete Taxonomy (5 modules)
// Covers 7.5 (Pop Progressions, Modal Mixture), 7.6 (Scale Taxonomy),
// and 7.7 (Chord Taxonomy)
// ---------------------------------------------------------------------------

const l7u23m1: CurriculumModule = {
  id: 'l7u23m1',
  unitId: 'u23',
  levelId: 'l7',
  title: 'Pop Progressions and Nashville Numbers',
  subtitle: 'Pop chord loops, the Nashville Number System, and loop-based harmony',
  objectives: [
    'Analyse the most common pop chord progressions and their emotional signatures',
    'Understand the Nashville Number System and use it for instant transposition',
    'Recognise loop-based harmony as a distinct approach — the loop IS the harmony',
    'Identify the Axis (I-V-vi-IV), Sensitive (vi-IV-I-V), and other standard pop loops',
  ],
  concepts: [
    {
      title: 'Common Pop Progressions',
      explanation:
        'Pop music relies on a small set of chord loops with distinct emotional signatures. The I-V-vi-IV "Axis" progression feels uplifting and anthemic. Its rotation vi-IV-I-V ("Sensitive") feels emotional and modern. I-bVII-IV produces a Mixolydian, bluesy rock feel. The i-bVII-bVI-V "Andalusian" cadence — a stepwise descending bass from tonic to dominant, straight out of flamenco — sounds dark and cinematic. I-vi-IV-V is the classic 50s progression, nostalgic and warm. These loops repeat through entire sections — harmonic variation comes from melody, production, and arrangement rather than chord changes.',
      tryThisQuery: 'chords: C G Am F',
      tryThisLabel: 'Hear C → G → Am → F: I–V–vi–IV',
    },
    {
      title: 'Nashville Numbers and Loop Harmony',
      explanation:
        'The Nashville Number System simplifies Roman numerals for session musicians: plain numbers for major chords (1, 4, 5), a dash for minor (2-, 6-), superscript 7 for seventh chords. The key is stated once at the top of the chart, and everything else is relative — "1 5 6- 4" in the key of G means G-D-Em-C. This allows instant transposition: change the key declaration and play the same numbers. Modern pop builds on 2-4 chord loops that repeat through an entire section. The loop provides harmonic stability; all variation happens in the layers above it.',
      tryThisQuery: 'chords: G D Em C',
      tryThisLabel: 'Hear 1 5 6- 4 in the key of G: G → D → Em → C',
    },
    {
      title: 'Loop Rotations and Emotional Shifts',
      explanation:
        'The same four chords produce different emotional effects depending on which chord starts the loop. I-V-vi-IV starting on I feels triumphant and resolved. vi-IV-I-V starting on vi feels vulnerable and yearning. IV-I-V-vi (starting on IV) creates a sense of aspiration. The starting chord defines where the emotional "home" sits within the loop. In pop production, the starting chord often aligns with the vocal melody hook, reinforcing the emotional shape of the lyric.',
      tryThisQuery: 'chords: C G Am F Am F C G',
      tryThisLabel: 'Hear the same four chords start on C, then on Am',
    },
  ],
  tasks: [
    {
      id: 'l7u23m1t1',
      instruction:
        "Build the Axis progression in C: play 'C major chord', 'G major chord', 'Am', 'F major chord'. This four-chord loop powers hundreds of pop hits — the I-V-vi-IV structure.",
    },
    {
      id: 'l7u23m1t2',
      instruction:
        "Now rotate to the Sensitive version: play 'Am', 'F major chord', 'C major chord', 'G major chord'. Same four chords (vi-IV-I-V), but starting on the minor chord creates a completely different emotional landscape.",
    },
    {
      id: 'l7u23m1t3',
      instruction:
        "Try the Mixolydian rock loop: play 'C major chord', 'Bb major chord', 'F major chord'. This I-bVII-IV pattern uses a borrowed bVII from the parallel minor, giving it a bluesy, classic rock feel.",
    },
  ],
  prerequisites: ['l7u22m5'],
};

const l7u23m2: CurriculumModule = {
  id: 'l7u23m2',
  unitId: 'u23',
  levelId: 'l7',
  title: 'Modal Mixture and Chromatic Mediants in Pop',
  subtitle: 'Borrowed chords in pop and rock, chromatic mediants in film scores',
  objectives: [
    'Apply modal mixture (borrowed chords from the parallel minor) in pop and rock contexts',
    'Recognise the minor iv, bVI, and bVII as the most common borrowed chords in pop',
    'Understand chromatic mediants (major-third-related chords) and their dramatic colour shifts',
    'Identify the "Mario cadence" (bVI-bVII-I) and direct modulations in contemporary songwriting',
  ],
  concepts: [
    {
      title: 'Modal Mixture in Pop',
      explanation:
        'Borrowed chords from the parallel minor appear constantly in pop and rock. Minor iv replacing major IV creates the "heartbreak" sound — Fm in a C major song instantly shifts the mood to bittersweet. The b6 scale degree (Ab in C) is doing the emotional work, pulling the bright major sound towards minor darkness without fully committing. bVI and bVII are rock and cinematic staples: the progression bVI-bVII-I (Ab-Bb-C in C) is the "Mario cadence," a hallmark of 80s rock with its triumphant ascending bass.',
      tryThisQuery: 'chords: Ab Bb C',
      tryThisLabel: 'Hear Ab → Bb → C: bVI–bVII–I, a rock ending',
    },
    {
      title: 'Chromatic Mediants in Film and Pop',
      explanation:
        'Chromatic mediants are chords whose roots are a major or minor third apart and which share zero or one common tones. C major to Ab major (down a major 3rd) creates a sudden darkening — used in film scores for mystery or foreboding. C major to E major (up a major 3rd) brightens dramatically — the "wonder" sound in fantasy film scores. These shifts work because the ear expects diatonic relationships; the chromatic mediant is close enough to be related but far enough to surprise. Pop uses them as surprise chord changes between sections.',
      tryThisQuery: 'chords: C Ab C Eb C',
      tryThisLabel: 'Hear C → Ab and C → Eb: a 3rd away each time',
    },
    {
      title: 'Direct Modulation and Truck Driver Key Changes',
      explanation:
        'Direct modulation shifts the key abruptly — no pivot chord, no preparation. The most common form is the "truck driver modulation": the final chorus jumps up a half step (or whole step) for a burst of energy. This works through sheer novelty — the sudden brightness of a higher key registers as emotional escalation. More sophisticated direct modulations use chromatic mediants: a verse in C major jumping to the bridge in Ab major creates a dramatic mood shift without any transition chords.',
      tryThisQuery: 'chords: C F G C Db Gb Ab Db',
      tryThisLabel: 'Hear the loop in C, then all of it a half step higher',
    },
  ],
  tasks: [
    {
      id: 'l7u23m2t1',
      instruction:
        "Apply modal mixture: replace the F major (IV) with 'Fm' (iv, borrowed from C minor). Hear how the mood shifts from bright to bittersweet — that Ab in the Fm is the borrowed b6 doing the emotional work.",
    },
    {
      id: 'l7u23m2t2',
      instruction:
        "Build the Mario cadence in C: play 'Ab major chord' (bVI), 'Bb major chord' (bVII), 'C major chord' (I). Both Ab and Bb are borrowed from C minor. The ascending bass (Ab-Bb-C) creates a triumphant arrival.",
    },
    {
      id: 'l7u23m2t3',
      instruction:
        "Try a chromatic mediant shift: play 'C major chord' then 'E major chord'. The root jumps up a major third, sharing only one common tone (E). This is the 'wonder' shift — used in film scores for magical or awe-inspiring moments.",
    },
  ],
  prerequisites: ['l7u23m1'],
};

const l7u23m3: CurriculumModule = {
  id: 'l7u23m3',
  unitId: 'u23',
  levelId: 'l7',
  title: 'Scales: Melodic Minor Modes',
  subtitle: 'Seven modes of melodic minor and their jazz applications',
  objectives: [
    'Navigate all seven modes of the ascending melodic minor scale',
    'Pair each mode with its primary chord-scale application in jazz',
    'Use Lydian dominant (mode 4) for dominant 7#11 chords',
    'Use the altered scale (mode 7) for 7alt chords — the most chromatic dominant sound',
  ],
  concepts: [
    {
      title: 'The Melodic Minor Parent Scale',
      explanation:
        'Raise the 6th and 7th of natural minor and you have melodic minor; jazz keeps them raised on the way down too. Explore labels its up-and-down practice as classical melodic minor, whose descent uses natural minor. The ascending melodic minor scale raises both the 6th and 7th of natural minor, creating a scale with a minor 3rd but major 6th and 7th. Its interval pattern (W-H-W-W-W-W-H) generates seven modes, each with a distinct character and jazz application. Mode 1 (jazz minor itself) pairs with minor-major 7th chords — the m(maj7) sound. Like the modes of the major scale, the seven modes of one melodic minor scale all share its notes; each still has its own chromatic colour, which makes them essential for navigating altered jazz harmony.',
      tryThisQuery: 'C melodic minor',
      tryThisLabel: 'See C melodic minor — the parent of 7 modes',
    },
    {
      title: 'Lydian Dominant and Mixolydian b6',
      explanation:
        'Mode 4 of melodic minor is Lydian dominant (#4 and b7) — the go-to scale for dominant 7#11 chords. It combines the raised 4th of Lydian with the flat 7th of Mixolydian, creating a bright dominant sound with no 3rd/11 clash. Mode 5 is Mixolydian b6 (also called Hindu or Aeolian dominant) — it works over dominant chords resolving to minor, providing a b6 that anticipates the minor key destination. Both modes sit at the heart of jazz improvisation over dominant chords with specific extensions.',
      tryThisQuery: 'C lydian dominant',
      tryThisLabel: 'Hear Lydian dominant — mode 4 of melodic minor',
    },
    {
      title: 'The Altered Scale (Super Locrian)',
      explanation:
        'Mode 7 of melodic minor is the altered scale, also called Super Locrian. Its formula from the root: H-W-H-W-W-W-W. It contains every possible alteration of a dominant chord: b9, #9, b5 (#11), and #5 (b13). The altered scale pairs with 7alt chords — it holds all four of their alterations — and is THE essential sound for dominant chords resolving to minor with maximum tension. The shortcut: the altered scale on any root equals the melodic minor scale starting a half step above (C altered = Db melodic minor). Locrian natural 2 (mode 6) is the standard half-diminished scale.',
      tryThisQuery: 'C altered scale',
      tryThisLabel: 'See the altered scale — mode 7 of melodic minor',
    },
  ],
  tasks: [
    {
      id: 'l7u23m3t1',
      instruction:
        "Explore the melodic minor family: tap 'C melodic minor', then 'F lydian dominant', then 'B altered scale'. These are modes 1, 4, and 7 of one parent scale, C melodic minor: the same seven notes (C D Eb F G A B), starting on C, F and B. Each has a completely different character.",
    },
    {
      id: 'l7u23m3t2',
      instruction:
        "Verify the altered scale shortcut: tap 'C altered scale', then tap 'Db melodic minor'. They contain the same notes — the altered scale on any root is the melodic minor a half step above. This is the fastest way to find any altered scale.",
    },
    {
      id: 'l7u23m3t3',
      instruction:
        "Match mode to chord: tap 'C lydian dominant' alongside 'C7#11'. Every note of the chord sits inside the scale. Now try 'C altered scale' alongside 'C7alt'. The scale contains every altered extension — perfect alignment.",
    },
  ],
  prerequisites: ['l7u23m2'],
};

const l7u23m4: CurriculumModule = {
  id: 'l7u23m4',
  unitId: 'u23',
  levelId: 'l7',
  title: 'Scales: Harmonic Minor Modes, Symmetric, and World',
  subtitle: 'Harmonic minor modes, whole-tone, diminished, and world scales',
  objectives: [
    'Recognise the seven modes of harmonic minor by their augmented-second signature, and play the two built into the app: harmonic minor and Phrygian dominant (mode 5)',
    'Understand symmetric scales (whole-tone, diminished) and their limited transpositions',
    'Explore world and ethnic scales: double harmonic major, Hungarian minor, Persian, and more',
    'Use Phrygian dominant (harmonic minor mode 5) for flamenco, klezmer, and Middle Eastern sounds',
  ],
  concepts: [
    {
      title: 'Modes of Harmonic Minor',
      explanation:
        'Harmonic minor yields seven modes, each marked by a distinctive augmented-second interval that gives them an exotic colour. The 5th mode, Phrygian dominant, is used extensively in flamenco, klezmer, and Middle Eastern music — it has a major 3rd over a Phrygian framework, creating a bright yet dark sound. The 4th mode, Dorian #4 (Ukrainian Dorian), appears in Eastern European folk traditions. The 6th mode, Lydian #2, begins with an augmented second that sounds immediately distinctive. Each mode has a defined chord-scale pairing and a characteristic cultural context. (The app can show and play harmonic minor and Phrygian dominant; the other five modes are described here for reference.)',
      tryThisQuery: 'C phrygian dominant',
      tryThisLabel: 'Hear Phrygian dominant — flamenco and klezmer',
    },
    {
      title: 'Symmetric Scales: Whole-Tone and Diminished',
      explanation:
        'Symmetric scales have repeating interval patterns that limit their transpositions. The whole-tone scale (W-W-W-W-W-W) has only 2 unique forms and produces a dreamy, unresolved, Debussy-like sound — 6 notes, no half steps, no strong pull in any direction. The diminished scale comes in two flavours: half-whole (H-W-H-W-H-W-H-W) and whole-half (W-H-W-H-W-H-W-H), with only 3 unique forms each. The half-whole version pairs with dominant b9 chords; the whole-half version pairs with diminished 7th chords. Both have 8 notes and divide the octave into four equal parts.',
      tryThisQuery: 'C whole tone scale',
      tryThisLabel: 'Hear the whole-tone scale — 6 notes, 2 unique forms',
    },
    {
      title: 'World and Ethnic Scales',
      explanation:
        'Beyond Western functional scales, the engine includes scales from diverse musical traditions. Double harmonic major (1-b2-3-4-5-b6-7) is used in Middle Eastern, Romani, and Indian music — two augmented seconds create an intensely exotic flavour. Hungarian minor (1-2-b3-#4-5-b6-7) features the raised 4th combined with minor quality. Persian (1-b2-3-4-b5-b6-7) has a distinctive dark colour. Neapolitan minor and major provide the flattened 2nd of Neapolitan harmony. Each scale carries its cultural origin in its intervals.',
      tryThisQuery: 'C hungarian minor',
      tryThisLabel: 'Hear Hungarian minor — raised 4th in a minor scale',
    },
  ],
  tasks: [
    {
      id: 'l7u23m4t1',
      instruction:
        "Explore Phrygian dominant: tap 'C phrygian dominant'. It has a b2 (Db) and a major 3rd (E) — the augmented second between them is the signature interval. This is the flamenco/klezmer sound. Compare with 'C phrygian' to hear the difference the major 3rd makes.",
    },
    {
      id: 'l7u23m4t2',
      instruction:
        "Tap 'C whole tone scale' — notice only 6 notes and no half steps anywhere. Now tap 'Db whole tone scale'. These are the only two unique whole-tone scales; every other root duplicates one of them. Total symmetry means total ambiguity.",
    },
    {
      id: 'l7u23m4t3',
      instruction:
        "Compare world scales: tap 'C double harmonic major', then 'C hungarian minor'. Both feature augmented seconds but in different positions, creating very different melodic characters. The engine has many more scales — explore freely.",
    },
  ],
  prerequisites: ['l7u23m3'],
};

const l7u23m5: CurriculumModule = {
  id: 'l7u23m5',
  unitId: 'u23',
  levelId: 'l7',
  title: 'Complete Chord Taxonomy',
  subtitle: 'Every chord type in the engine — extended, suspended, added-tone, and special structures',
  objectives: [
    'Build any extended chord (9th, 11th, 13th) in any quality from a root',
    'Understand suspended and added-tone chords and how they differ from extensions',
    'Explore special structures: quartal chords, power chords, and polychords',
    'Use the chord engine to identify and build any chord from its symbol',
  ],
  concepts: [
    {
      title: 'Extended Chords: 9ths Through 13ths',
      explanation:
        'Extended chords continue the third-stacking process beyond the seventh. Major, minor, and dominant qualities each produce distinct extension families. Cmaj9 adds a major 9th to Cmaj7. Cm11 adds a perfect 11th to Cm9. G13 adds a major 13th to G9 (with the 11th usually omitted, in dominant and major 13th chords alike, because it clashes with the major 3rd). Altered extensions (b9, #9, #11, b13) create the chromatic tension essential to jazz voice leading. The engine supports all standard extensions across every quality.',
      tryThisQuery: 'Cmaj13',
      tryThisLabel: 'Hear the full stack of thirds, C, E, G, B, D, F and A, then Cmaj13 as it is usually played: without the 11th (F), which clashes with the 3rd (E)',
      // Second audit, M55: every third up to the 13th, then the chord as the
      // engine (and common practice) voices it, F left out.
      demo: demonstration('l7u23m5 c0', {
        tempo: 120,
        voices: [{ staff: 'treble', events: [...run('q', ['C4', 'E4', 'G4', 'B4', 'D5', 'F5', 'A5']), chord('w', ['C4', 'E4', 'G4', 'B4', 'D5', 'A5'])] }],
      }),
    },
    {
      title: 'Suspended and Added-Tone Chords',
      explanation:
        'Suspended chords replace the 3rd with a 2nd (sus2) or 4th (sus4), removing the major/minor identity and creating an open, unresolved sound. The 7sus4 is a dominant 7th with a suspended 4th — common in jazz as a pre-resolution voicing. Added-tone chords keep the 3rd and add a tone without implying a 7th: Cadd9 has root, 3rd, 5th, and 9th but no 7th. The 6/9 chord (C6/9) adds both a 6th and 9th to a triad — a rich, stable jazz voicing that functions as an alternative tonic to maj7.',
      tryThisQuery: 'chords: Csus2 C Csus4 C',
      tryThisLabel: 'Hear Csus2 → C, then Csus4 → C: the 3rd comes back',
    },
    {
      title: 'Special Structures: Quartal, Power, and Beyond',
      explanation:
        'Not all chords are built from stacked thirds. Quartal chords stack perfect fourths (D-G-C-F), producing an ambiguous, open quality central to modal jazz — McCoy Tyner built his signature sound on these voicings. Power chords (root and fifth only, no third) are the backbone of rock guitar, neither major nor minor. Polychords stack two independent triads to create complex sonorities used in orchestral and jazz writing. A minor triad with a major 7th on top is the minor-major seventh: C-Eb-G-B, dark and unsettled, the chord on the tonic of harmonic and melodic minor. The engine covers dozens of chord types spanning triads, sevenths, extensions, alterations, suspensions, added tones, and power chords.',
      tryThisQuery: 'C6/9',
      tryThisLabel: 'Hear C6/9 — a classic jazz voicing with no 7th',
    },
  ],
  tasks: [
    {
      id: 'l7u23m5t1',
      instruction:
        "Build the extension ladder on C: tap 'Cmaj7', 'Cmaj9', 'Cmaj13' in sequence. Hear how each extension adds richness while the shell (C, E, B) remains the same.",
    },
    {
      id: 'l7u23m5t2',
      instruction:
        "Compare suspended and added-tone chords: tap 'Csus4', then 'Cadd9', then 'C6/9'. Notice that sus4 has no 3rd, add9 has no 7th, and 6/9 has neither a 7th nor the resolution tension of a suspended chord.",
    },
    {
      id: 'l7u23m5t3',
      instruction:
        "Explore dominant variations: tap 'C7', 'C9', 'C7sus4', 'C7b9', 'C7#9', 'C13'. All are dominant-family chords, but each has a distinct colour — from warm (C9) to dark (C7b9) to gritty (C7#9) to wide (C13).",
    },
  ],
  prerequisites: ['l7u23m4'],
};

// ---------------------------------------------------------------------------
// Exported units
// ---------------------------------------------------------------------------

export const L7_UNITS: CurriculumUnit[] = [
  {
    id: 'u21',
    levelId: 'l7',
    title: 'Jazz Harmony',
    description:
      'Jazz chord symbols, extensions, shell voicings, ii-V-I progressions, tritone substitution, blues forms, rhythm changes, and turnarounds',
    icon: 'harmony',
    modules: [l7u21m1, l7u21m2, l7u21m3, l7u21m4, l7u21m5, l7u21m6],
    milestone: {
      skillsSummary: [
        'Read and build any jazz chord symbol including extensions, alterations, and shell voicings',
        'Construct ii-V-I progressions in major and minor, apply tritone substitution and back-door dominants',
        'Navigate blues forms (12-bar, jazz blues, minor blues) and rhythm changes with turnarounds',
      ],
      bridgeText:
        'You command the full jazz harmonic vocabulary — symbols, progressions, blues forms, and turnarounds. Now deepen with chord-scale theory, reharmonisation, and modal thinking.',
      tryThisQuery: 'Dm9',
      tryThisLabel: 'Build Dm9 — start a ii-V-I',
      tryThisPrompt:
        'Can you play a full ii-V-I with extensions? Try Dm9 — G13 — Cmaj9.',
    },
  },
  {
    id: 'u22',
    levelId: 'l7',
    title: 'Advanced Jazz, Modal, and Pop',
    description:
      'Chord-scale theory, upper structures, reharmonisation, Coltrane changes, modal chord progressions, quartal voicings, and drones',
    icon: 'scales',
    modules: [l7u22m1, l7u22m2, l7u22m3, l7u22m4, l7u22m5],
    milestone: {
      skillsSummary: [
        'Match any chord to its compatible scales using chord-scale theory',
        'Voice complex chords using upper-structure triads and apply reharmonisation techniques',
        'Build modal progressions that preserve each mode\'s characteristic colour using pedal points and quartal voicings',
      ],
      bridgeText:
        'You can think in jazz, modal, and tonal frameworks and understand the advanced techniques that connect them. The final step: commanding the complete catalogue of scales, chords, and pop harmony the engine offers.',
      tryThisQuery: 'E phrygian',
      tryThisLabel: 'Explore E Phrygian mode',
      tryThisPrompt:
        'Build a Phrygian vamp: alternate between Em and F major. Hear the lowered 2nd define the mode.',
    },
  },
  {
    id: 'u23',
    levelId: 'l7',
    title: 'Pop Harmony and Complete Taxonomy',
    description:
      'Pop progressions, Nashville numbers, modal mixture, chromatic mediants, the engine\'s scale families (melodic minor modes, harmonic minor modes, symmetric, world), and its full set of chord types',
    icon: 'chords',
    modules: [l7u23m1, l7u23m2, l7u23m3, l7u23m4, l7u23m5],
    milestone: {
      skillsSummary: [
        'Analyse pop chord loops, apply modal mixture and chromatic mediants in contemporary contexts',
        'Navigate every scale family in the engine: melodic minor modes, harmonic minor modes, symmetric, pentatonic, bebop, and world',
        'Build any of the engine\'s chord types from any root and match any chord to its compatible scales',
      ],
      bridgeText:
        'You have explored the full scope of the engine — every scale, every chord, every harmonic relationship across jazz, modal, and pop contexts. This is the complete toolkit for analysis, composition, and improvisation across any genre.',
      tryThisQuery: 'C altered scale',
      tryThisLabel: 'Revisit the altered scale',
      tryThisPrompt:
        'Play C7alt alongside the C altered scale. Every chord tone sits inside the scale — full chord-scale alignment.',
    },
  },
];
