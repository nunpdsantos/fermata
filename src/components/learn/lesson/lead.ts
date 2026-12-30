/**
 * An explanation in two parts: the sentence that says it, shown, and the rest,
 * folded under "Read more" (ModuleView). A sentence ends before a capital, but
 * not after "vs." or "e.g."; a letter alone does end one ("IV → V. The …").
 */
const SHORT = /(?:^|[\s(“"«])(?:vs|e\.g|i\.e|p\. ?ex|p\. ?ej|cf|Op|op)\.$/;
export function splitLead(text: string): { lead: string; rest: string } {
  const ends = /[.!?…][)"”’»]*\s+(?=["“«¿¡(]*[A-ZÁÉÍÓÚÂÊÔÃÕÀÇÑ])/g;
  for (let m = ends.exec(text); m; m = ends.exec(text)) {
    const lead = text.slice(0, m.index + m[0].trimEnd().length);
    if (SHORT.test(lead)) continue;
    return { lead, rest: text.slice(m.index + m[0].length) };
  }
  return { lead: text, rest: '' };
}
