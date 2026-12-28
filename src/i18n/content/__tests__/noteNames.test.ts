/**
 * W6-06 / D-18 — Portuguese and Spanish text names notes with letters
 * (C, D, E…), matching the instruments, the answers and chord symbols.
 *
 * Solfège survives only where a sentence is ABOUT solfège syllables (movable
 * do, "the syllable Mi"), in clef names ("clave de sol", "Clave de Fá"), and
 * in a few proper names. Spanish "La"/"Si" at a sentence start are the
 * article/conjunction, not notes. And, since release 41, with its letter right
 * after it, where a text sets two single notes side by side: "Si (B) e Si♭ (B♭)".
 *
 * The detector is proven on planted strings (the audit's own examples of
 * mixed sentences) before it runs on the real overlays.
 */
import { describe, it, expect } from 'vitest';
import { overlayStrings } from './overlayStrings';

const ACC = '(?:##|bb|#|b|♯|♭)?';
const SUFFIX = '(?:maj|min|dim|aug|sus|add|alt|m|M|o(?=\\d)|ø|°|º|\\+)?';
const END = '(?![A-Za-zÀ-ÿ])';

/** Strings whose subject is the solfège syllables themselves. */
const ABOUT_SOLFEGE = /solfej|solfeo|\bti\b|\bTi\b|[A-G]\((?:Do|Ti)\)|«Mi»|"Mi"/;
/** Proper names and labels that look like solfège. */
const NAMES = /La Monte|La Primavera|Where Do I|Dom\. Alt\.|Domin\./;
const CLEF = /[Cc]laves? de (?:Sol|Fá|Fa|Dó|Do)(?: e de \S+)?(?!\s+(?:maior|menor|mayor))/g;

/** A note's name with its own letter beside it: the bridge from one to the other, not a mixture of the two. */
const BRIDGE = /(?<![\wÀ-ÿ])(?:D[óo] \(C\)|R[ée] \(D\)|Mi \(E\)|F[áa] \(F\)|Sol \(G\)|L[áa] \(A\)|Si \(B\)|D[óo]([♯♭]) \(C\1\)|R[ée]([♯♭]) \(D\2\)|Mi([♯♭]) \(E\3\)|F[áa]([♯♭]) \(F\4\)|Sol([♯♭]) \(G\5\)|L[áa]([♯♭]) \(A\6\)|Si([♯♭]) \(B\7\))/g;

/** Solfège note tokens a string still contains (empty = none). */
export function solfegeNotes(lang: 'pt' | 'es', text: string): string[] {
  if (ABOUT_SOLFEGE.test(text)) return [];
  const t = text.replace(BRIDGE, ' ').replace(NAMES, ' ').replace(CLEF, ' ');
  const found: string[] = [];
  if (lang === 'pt') {
    // Accented forms are unambiguous; Mi/Sol/Si are not PT words when capitalised.
    const re = new RegExp(`(?<![\\wÀ-ÿ])(?:Dó|Ré|Fá|Lá|Mi|Sol|Si)${ACC}${SUFFIX}${END}`, 'g');
    for (const m of t.matchAll(re)) {
      // A bare "Sim" is the word "yes" ("Sim, repor"); "Sim7" would still be a chord.
      if (m[0] === 'Sim' && !/^\d/.test(t.slice((m.index ?? 0) + 3))) continue;
      found.push(m[0]);
    }
  } else {
    const sure = new RegExp(`(?<![\\wÀ-ÿ])(?:Do|Re|Fa|Mi|Sol)${ACC}${SUFFIX}${END}`, 'g');
    for (const m of t.matchAll(sure)) found.push(m[0]);
    // La / Si: a note when an accidental, suffix or digit is attached, when
    // joined to another note, or mid-sentence before a key word.
    const laSi = new RegExp(
      `(?<![\\wÀ-ÿ])(?:La|Si)(?:(?:##|bb|#|b|♯|♭|m|dim|maj|º|°)[0-9]*${END}|[0-9]${END}|(?=[–\\-/]))|` +
        `(?<=[–\\-/])(?:La|Si)${END}|` +
        `(?<=[a-zà-ÿ,] )(?:La|Si)(?= (?:mayor|menor|natural)\\b)|` +
        `(?<![\\wÀ-ÿ])(?:La|Si)(?= (?:sostenido|bemol)\\b)`,
      'g',
    );
    for (const m of t.matchAll(laSi)) found.push(m[0]);
  }
  return found;
}

/**
 * Letter note names. A bare "A"/"E" counts only mid-sentence (after a word),
 * so the PT article "A" / conjunction "E" at a sentence start are not notes.
 */
export function letterNotes(text: string): string[] {
  const re = /(?<![\wÀ-ÿ])(?:[BCDFG]|[A-G](?:##|bb|#|b|♯|♭)|[A-G](?:##|bb|#|b|♯|♭)?(?:m|maj|dim|aug|sus|7|9|[0-8]))(?![\wÀ-ÿ])|(?<=[\wÀ-ÿ,] )[AE](?![\wÀ-ÿ])/g;
  return [...text.matchAll(re)].map((m) => m[0]);
}

/**
 * Sentence starts where a letter note name and a word collide (review B2):
 * PT "A"/"E" and ES "La"/"A" directly before menor/maior/mayor/natural/
 * harmónica/armónica/melódica read as the article ("A menor harmónica eleva…"
 * = "the harmonic minor raises…") or as the note ("A minor…"), and PT
 * "E está / E é" reads as "and (it) is". The fix is a noun: "A escala menor
 * harmónica…", "A tonalidade de E maior…", "A nota E está…".
 * A string that is only a key label ("A menor", "E maior") is an answer chip
 * whose question gives the context, so it is allowed.
 */
export function ambiguousLetterStarts(lang: 'pt' | 'es', text: string): string[] {
  const lead = lang === 'pt' ? '(?:A|E)' : '(?:La|A)';
  if (new RegExp(`^${lead}(?:#|b)? (?:menor|maior|mayor)$`, 'u').test(text.trim())) return [];
  const start = '(?:^|[.!?:;]\\s+|—\\s+)';
  const qual = '(?:[Mm]enor|[Mm]aior|[Mm]ayor|[Nn]atural|[Hh]armónica|[Aa]rmónica|[Mm]elódica)';
  // A letter carrying an accidental ("Ab maior") cannot be read as a word, and
  // a chord spelled out right after its name ("A maior (A, C#, E) — …") is
  // unambiguous.
  const out = [...text.matchAll(new RegExp(`${start}(${lead}\\s+${qual})(?![\\p{L}])(?! \\([A-G])`, 'gu'))].map((m) => m[1]);
  if (lang === 'pt') out.push(...[...text.matchAll(new RegExp(`${start}(E\\s+(?:está|é))(?![\\p{L}])`, 'gu'))].map((m) => m[1]));
  return out;
}

describe('sentence-initial letter names that read as words (review B2)', () => {
  it.each([
    ['pt', 'A menor harmónica eleva o 7.º grau.'],
    ['pt', 'Toca a escala de C menor. A menor soa mais sombria.'],
    ['pt', 'E maior tem 4 sustenidos: F#, C#, G#, D#'],
    ['pt', 'Escreve "Am/E". E está no baixo.'],
    ['pt', 'A Menor Harmónica Muda Tudo'],
    ['es', 'La menor armónica eleva el 7.º grado.'],
    ['es', 'La Menor Armónica Lo Cambia Todo'],
    ['es', 'A mayor está tres pasos en el sentido de las agujas del reloj.'],
  ] as const)('%s "%s" is flagged', (lang, text) => {
    expect(ambiguousLetterStarts(lang, text).length).toBeGreaterThan(0);
  });

  it.each([
    ['pt', 'A escala menor harmónica eleva o 7.º grau.'],
    ['pt', 'A tonalidade de E maior tem 4 sustenidos.'],
    ['pt', 'A nota E está no baixo.'],
    ['pt', 'E menor'],
    ['pt', 'A 3.ª maior soa brilhante.'],
    ['es', 'La escala menor armónica eleva el 7.º grado.'],
    ['es', 'La mayoría de las canciones pop.'],
    ['es', 'Toca la escala de A menor natural.'],
    ['pt', 'A maior (A, C#, E) — a dominante de D menor'],
    ['pt', 'Ab maior tem 4 bemóis: Bb, Eb, Ab, Db'],
  ] as const)('%s "%s" is not flagged', (lang, text) => {
    expect(ambiguousLetterStarts(lang, text)).toEqual([]);
  });

  it('no PT/ES string starts a sentence with a letter that reads as a word', () => {
    const hits = overlayStrings()
      .filter((s) => ambiguousLetterStarts(s.lang, s.text).length > 0)
      .map((s) => `${s.file} ${s.path}: ${ambiguousLetterStarts(s.lang, s.text).join(', ')} | ${s.text.slice(0, 90)}`);
    expect(hits, hits.join('\n')).toEqual([]);
  });
});

describe('detector proven on planted strings (audit examples)', () => {
  it.each([
    ['pt', 'sobre D em Lá menor'],
    ['pt', '…de Lá menor harmónica… resolve para A'],
    ['pt', 'em torno de E em Dó maior'],
    ['pt', 'Sidim7 resolve para C'],
    ['pt', 'O C central e o Fá# acima'],
    ['es', 'en La menor resuelve a G'],
    ['es', 'Si bemol y F'],
    ['es', 'Do–Mi–Sol sobre C'],
    ['pt', 'diferem numa nota: Si (B♭) e Si♭ (B)'],
  ] as const)('%s "%s" is flagged as mixed', (lang, text) => {
    expect(solfegeNotes(lang, text).length).toBeGreaterThan(0);
    expect(letterNotes(text).length).toBeGreaterThan(0);
  });

  it.each([
    ['es', 'La escala de C mayor'],
    ['es', 'Si tocas G7, la 7.ª resuelve'],
    ['es', 'La menor armónica eleva el 7.º grado'],
    ['pt', 'A clave de sol centra-se no G'],
    ['pt', 'Clave de Sol e Clave de Fá'],
    ['pt', 'No solfejo móvel, "Do" representa sempre a tónica. Em C maior, Do = C.'],
    ['es', 'El minimalismo de drone (La Monte Young) sostiene sonidos'],
    ['pt', 'Sim, repor'],
    ['pt', 'A única diferença é uma nota: Si (B) e Si♭ (B♭).'],
  ] as const)('%s "%s" is not flagged', (lang, text) => {
    expect(solfegeNotes(lang, text)).toEqual([]);
  });
});

describe('PT/ES overlays name notes with letters (D-18)', () => {
  // l9u32m4e1 asks which movable-do SYLLABLE names the tonic; its answer
  // choices are the syllables themselves (Do, La, Sol, Re).
  // The `solfege` namespace of pt.json / es.json is the "Also show Dó, Ré, Mi"
  // setting (wave 1): its subject IS the syllables, beside the letters (C = Dó).
  const strings = overlayStrings().filter(
    (s) => !s.path.startsWith('l9u32m4e1.choices') && !(s.file.endsWith('.json') && s.path.startsWith('solfege.')),
  );

  it('reads a meaningful number of strings', () => {
    expect(strings.length).toBeGreaterThan(10_000);
  });

  it('no string mixes solfège and letter note names', () => {
    const mixed = strings
      .filter((s) => solfegeNotes(s.lang, s.text).length > 0 && letterNotes(s.text).length > 0)
      .map((s) => `${s.file} ${s.path}: ${solfegeNotes(s.lang, s.text).join(', ')} | ${s.text.slice(0, 120)}`);
    expect(mixed, mixed.join('\n')).toEqual([]);
  });

  it('no string uses solfège note names outside solfège-topic sentences, clef names and proper names', () => {
    const solfege = strings
      .filter((s) => solfegeNotes(s.lang, s.text).length > 0)
      .map((s) => `${s.file} ${s.path}: ${solfegeNotes(s.lang, s.text).join(', ')} | ${s.text.slice(0, 120)}`);
    expect(solfege, solfege.join('\n')).toEqual([]);
  });
});
