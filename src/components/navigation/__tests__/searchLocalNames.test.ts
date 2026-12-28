/** "ré menor" and "re menor" are the chord as much as the scale, as "D minor" is in English (Codex F28). */
import { afterEach, expect, it } from 'vitest';
import i18n from '../../../i18n';
import { useAppStore } from '../../../state/store';
import { getResults, searchNames } from '../quickSearchResults';

afterEach(async () => {
  useAppStore.setState({ language: 'en' });
  await i18n.changeLanguage('en');
});
const found = async (lang: 'pt' | 'es', query: string) => {
  useAppStore.setState({ language: lang });
  await i18n.changeLanguage(lang);
  return getResults(query, null, null, searchNames(lang, true)).map((r) => `${r.type} ${r.label}`);
};

it.each([
  ['pt', 'ré menor', 'Chord D Menor'],
  ['pt', 'Fá sustenido maior', 'Chord F♯ Maior'],
  ['es', 're menor', 'Chord D Menor'],
  ['es', 'sol mayor', 'Chord G Mayor'],
  ['es', 'si bemol mayor', 'Chord B♭ Mayor'],
] as const)('%s “%s”: the scale, and %s', async (lang, query, chord) => {
  const rows = await found(lang, query);
  expect(rows[0]).toMatch(/^Scale /);
  expect(rows).toContain(chord);
});

it('a name that says scale or key is only that', async () => {
  expect((await found('pt', 'escala de ré menor')).filter((r) => r.startsWith('Chord'))).toEqual([]);
  expect((await found('es', 'tonalidad de re menor')).filter((r) => r.startsWith('Chord'))).toEqual([]);
});
