import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../../i18n';
import '../../../i18n/drillTerms';
import type { DrillItem } from '../../../core/types/drill';
import { generateDrillBank } from '../../../core/utils/drillBank';
import { isItemUnlocked, unlockedFor } from '../../../data/drillUnlocks';
import { COURSE_UNLOCKS, withCourse } from '../../../data/courseUnlocks';
import { useAppStore } from '../../../state/store';
import { answerLabel } from '../answerText';
import { choiceLabel, itemPrompt, itemWhy, type NoteNames } from '../drillText';
import { partLabel } from '../followText';
import { useNoteNames } from '../noteNames';

const edition = vi.hoisted(() => ({ studio: true }));
vi.mock('../../../studio/session', async (original) => ({
  ...(await original<typeof import('../../../studio/session')>()),
  get studio() {
    return edition.studio;
  },
}));

const bank = generateDrillBank({ includeRead: true });
const open = withCourse(unlockedFor([]), Object.keys(COURSE_UNLOCKS), new Set());
const course = bank.filter((x) => isItemUnlocked(open, x));
const find = (id: RegExp | ((x: DrillItem) => boolean)) =>
  bank.find((x) => (typeof id === 'function' ? id(x) : id.test(x.id)))!;
const prompted = (key: string, params: Record<string, string>) =>
  find((x) => x.promptKey.endsWith(key) && Object.entries(params).every(([k, v]) => x.promptParams[k] === v));

const speak = async (lang: 'pt' | 'es' | 'en') => {
  await i18n.changeLanguage(lang);
  useAppStore.setState({ language: lang, showSolfege: true });
  return renderHook(() => useNoteNames()).result.current;
};
beforeEach(() => void (edition.studio = true));
afterEach(async () => {
  useAppStore.setState({ language: 'en', showSolfege: false });
  await i18n.changeLanguage('en');
});

describe('the Quiz says notes as the lessons do', () => {
  it('only in Studio, only with Dó Ré Mi on, and never in English', async () => {
    expect(await speak('en')).toBeUndefined();
    expect(await speak('pt')).toBeDefined();
    edition.studio = false;
    expect(await speak('pt')).toBeUndefined();
    edition.studio = true;
    useAppStore.setState({ showSolfege: false });
    expect(renderHook(() => useNoteNames()).result.current).toBeUndefined();
  });

  it('a note by its name, a key or a chord by its letter with the name beside it', async () => {
    const pt = await speak('pt');
    const t = i18n.t.bind(i18n) as never;
    const says = (x: DrillItem) => [itemPrompt(x, t, 'pt', pt), answerLabel(x, t, 'pt', pt)];
    expect(says(prompted('keyToCount', { key: 'G major' }))).toEqual([
      'Quantos sustenidos ou bemóis tem G (Sol) maior?',
      '1♯',
    ]);
    expect(says(prompted('noteAbove', { root: 'D', interval: 'major 3rd' }))).toEqual([
      'Que nota está uma 3.ª maior acima de Ré?',
      'Fá♯',
    ]);
    expect(says(prompted('letterThird', { letter: 'C' }))).toEqual(['Que nota está uma terceira acima de Dó?', 'Mi']);
    expect(says(prompted('relMinor', { key: 'C' }))[1]).toBe('A (Lá) menor');
    expect(says(prompted('relMinor', { key: 'C' }))[0]).toContain('C (Dó) maior');
    expect(says(prompted('spellChord', { chord: 'C minor' }))).toEqual(['Que notas formam o acorde de C (Dó) menor?', 'Dó Mi♭ Sol']);
    expect(says(prompted('spellChord', { chord: 'G Dominant 7th' }))[1]).toBe('Sol Si Ré Fá');
    const turned = find((x) => x.promptKey.endsWith('nameChord') && x.chord?.root === 'F' && x.chord.quality === 'major');
    expect(says(turned)[1]).toMatch(/^F \(Fá\) /);
    expect(says(turned)[0]).toMatch(/^(Dó|Lá|Fá) – (Dó|Lá|Fá) – (Dó|Lá|Fá) — /);
    expect(itemWhy(prompted('fifthUp', { note: 'C' }), t, 'pt', pt)).toContain('por Fá Dó Sol Ré Lá Mi Si;');
    expect(itemWhy(prompted('keyToCount', { key: 'G major' }), t, 'pt', pt)).toContain('a partir de Dó (sem');
    expect(partLabel([{ family: 'scale', keys: ['C', 'Bb', 'a'] }], t, pt)).toBe('Dó, Si♭, Lá menor');
    const es = await speak('es');
    expect(itemPrompt(prompted('keyToCount', { key: 'F major' }), t, 'es', es)).toContain('F (Fa) mayor');
  });

  it('in no question the course opens is a note left to its letter alone', async () => {
    for (const lang of ['pt', 'es'] as const) {
      const names = (await speak(lang)) as NoteNames;
      const t = i18n.t.bind(i18n) as never;
      // A letter that is a note's: alone, or with a sign; not with its name after it, and not the Spanish or Portuguese word.
      const alone = /(?<![\p{L}\d])[B-G][♯♭𝄪𝄫]?(?![\p{L}\d♯♭𝄪𝄫])(?! \([DRMFSL])|(?<![\p{L}])A[♯♭](?! \()/u;
      const bad = course.flatMap((x) => {
        const said = [
          itemPrompt(x, t, lang, names),
          answerLabel(x, t, lang, names),
          itemWhy(x, t, lang, names),
          ...(x.input.format === 'choice' ? x.input.choices.map((c) => choiceLabel(x, c, t, lang, names)) : []),
        ];
        return x.family === 'read' ? [] : said.filter((s) => alone.test(s)).map((s) => `${x.id}: ${s}`);
      });
      expect(bad.slice(0, 5)).toEqual([]);
    }
  });
});
