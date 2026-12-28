/** With Dó, Ré, Mi on, the theory lessons' keyboard and neck say what the course's do (Codex F35). Classic's keep the letters. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';
import { useAppStore } from '../../../state/store';

const edition = vi.hoisted(() => ({ studio: true }));
vi.mock('../../../studio/session', async (real) => ({
  ...(await real<object>()),
  get studio() {
    return edition.studio;
  },
}));
import { useInstrumentName } from '../../../hooks/useSolfege';

afterEach(() => {
  cleanup();
  edition.studio = true;
  useAppStore.setState({ language: 'en', showSolfege: false });
});
const name = (language: 'en' | 'pt' | 'es', showSolfege: boolean) => {
  useAppStore.setState({ language, showSolfege });
  return renderHook(() => useInstrumentName()).result.current({ natural: 'F', accidental: '#' });
};

describe('a key or a fret is named', () => {
  it.each([
    ['pt', true, 'Fá♯'],
    ['es', true, 'Fa♯'],
    ['pt', false, 'F#'],
    ['en', true, 'F#'],
  ] as const)('%s, Dó Ré Mi %s: %s', (lang, on, said) => expect(name(lang, on)).toBe(said));
  it('in Classic by its letter', () => {
    edition.studio = false;
    expect(name('pt', true)).toBe('F#');
  });
});
