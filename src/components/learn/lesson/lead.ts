/**
 * An explanation in two parts: the sentence that says it, shown, and the rest,
 * folded under "Read more" (ModuleView). A sentence ends before a capital, a
 * figure ("4/4 is …") or a degree ("b9 darkens …", "iv replaces …"), but not
 * after "vs." or "e.g.", nor inside a bracket; a letter alone does end one
 * ("IV → V. The …").
 */
const SHORT = /(?:^|[\s(“"«])(?:vs|e\.g|i\.e|p\. ?ex|p\. ?ej|cf|Op|op)\.$/;
const NEXT = /[.!?…][)"”’»]*\s+(?=["“«¿¡(]*(?:[A-ZÁÉÍÓÚÂÊÔÃÕÀÇÑ]|\d|[b#♭♯](?:\d|[IV])|[iv]+[°ø\d]*[\s/]))/g;
const open = (text: string) => (text.match(/\(/g)?.length ?? 0) > (text.match(/\)/g)?.length ?? 0);
/** A pattern of steps ("W-W-H-W-W-W-H") is read as one thing: it never breaks at a hyphen. */
export const unbroken = (text: string) => text.replace(/(?<![\wÀ-ÿ♯♭])(?:[\w½♯♭]{1,3}-){3,}[\w½♯♭]{1,3}(?![\wÀ-ÿ♯♭])/g, (p) => p.replaceAll('-', '-\u2060'));
export function splitLead(text: string): { lead: string; rest: string } {
  for (const m of text.matchAll(NEXT)) {
    const lead = text.slice(0, m.index + m[0].trimEnd().length);
    if (SHORT.test(lead) || open(lead)) continue;
    return { lead, rest: text.slice(m.index + m[0].length) };
  }
  return { lead: text, rest: '' };
}
