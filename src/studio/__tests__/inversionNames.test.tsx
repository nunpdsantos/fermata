import { renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CHORD_FORMULAS } from '../../core/constants/chords';
import i18n from '../../i18n';
import { useWords } from '../words';

/** Audit W2-09 (C-59): no two inversions of a chord share a name, however many notes it has. */
afterEach(() => i18n.changeLanguage('en'));
const most = Math.max(...Object.values(CHORD_FORMULAS).map((f) => f.length));
it.each([
  ['en', 'Root position', 'Fourth inversion'],
  ['pt', 'Estado fundamental', '4.ª inversão'],
  ['es', 'Estado fundamental', '4.ª inversión'],
])('%s: every inversion has a name of its own', async (lang, first, fourth) => {
  await i18n.changeLanguage(lang);
  const { inversion } = renderHook(() => useWords()).result.current;
  const names = Array.from({ length: most }, (_, i) => inversion(i));
  expect(most).toBe(7);
  expect(new Set(names).size).toBe(most);
  expect([names[0], names[4]]).toEqual([first, fourth]);
});
