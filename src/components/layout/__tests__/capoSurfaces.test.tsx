/**
 * The capo outside the board (wave 2, stream C): Settings → Guitar neck →
 * "Capo" (none, 1…9, EN / PT / ES),
 * and the practice sheet's one line while a capo is on.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import i18n from '../../../i18n/index';
import { useAppStore } from '../../../state/store';
import { getCapoFret, setCapoFret } from '../../../state/capo';

vi.mock('../../instruments/Piano.tsx', () => ({ Piano: () => <div data-testid="piano-mock" /> }));
vi.mock('../../instruments/Fretboard.tsx', () => ({ Fretboard: () => <div data-testid="fret-mock" /> }));
vi.mock('../../../core/services/audio', () => ({
  SYNTH_PRESETS: {}, resumeAudio: vi.fn().mockResolvedValue(undefined), cancelScheduledAudio: vi.fn(), playTimedNotes: vi.fn(),
}));
vi.mock('../../notation/StaffNotation', () => ({ StaffNotation: () => <div data-testid="staff-notes" /> }));

import { SettingsSheet } from '../SettingsSheet';
import GuitarPractice from '../../practice/GuitarPractice';

beforeEach(() => {
  useAppStore.setState({ view: 'explore', instrument: 'guitar', exerciseInputActive: false, capoFret: 0, language: 'en', dockDetents: { explore: 'half', learn: 'peek' } });
});
afterEach(async () => {
  cleanup();
  useAppStore.setState({ capoFret: 0 });
  await act(() => i18n.changeLanguage('en'));
});

describe('Settings → Guitar neck → Capo', () => {
  it('none, 1 … 9; choosing one sets it; "No capo" takes it off', () => {
    render(<SettingsSheet open onClose={() => {}} />);
    const row = screen.getByTestId('capo-setting');
    const select = within(row).getByRole('combobox', { name: 'Capo' }) as HTMLSelectElement;
    expect([...select.options].map((o) => o.textContent)).toEqual(['No capo', 'Capo 1', 'Capo 2', 'Capo 3', 'Capo 4', 'Capo 5', 'Capo 6', 'Capo 7', 'Capo 8', 'Capo 9']);
    expect(select.value).toBe('0');
    fireEvent.change(select, { target: { value: '3' } });
    expect(getCapoFret()).toBe(3);
    expect(select.value).toBe('3');
    fireEvent.change(select, { target: { value: '0' } });
    expect(getCapoFret()).toBe(0);
    expect(within(row).getByText(/Explore's guitar shows it\. The lessons, the Quiz and Practise on the guitar show the neck without it, so take it off there\./)).toBeTruthy();
    // Inside the Guitar neck row.
    expect(screen.getByTestId('neck-settings').contains(row)).toBe(true);
  });

  it.each([
    ['pt', 'Sem capo', 'Capo 3', /A guitarra de Explorar mostra-o\. As aulas, o Quiz e Praticar na guitarra mostram o braço sem ele: aí, tira-o\./],
    ['es', 'Sin capo', 'Capo 3', /La guitarra de Explorar lo muestra\. Las lecciones, el Quiz y Practicar en la guitarra muestran el mástil sin él: ahí, quítalo\./],
  ] as const)('%s', async (lang, none, three, hint) => {
    await act(() => i18n.changeLanguage(lang));
    render(<SettingsSheet open onClose={() => {}} />);
    const row = screen.getByTestId('capo-setting');
    const select = within(row).getByRole('combobox', { name: 'Capo' }) as HTMLSelectElement;
    expect(select.options[0].textContent).toBe(none);
    expect(select.options[3].textContent).toBe(three);
    expect(within(row).getByText(hint)).toBeTruthy();
    // ES never calls the capo "cejilla" (that word is the barre).
    expect(row.textContent).not.toMatch(/cejilla/i);
  });
});

describe('the practice sheet draws the neck without the capo, and says so', () => {
  it('one line while a capo is on; none without', () => {
    useAppStore.setState({ selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', guitarTuningId: 'standard' });
    const { rerender } = render(<GuitarPractice />);
    expect(screen.queryByTestId('practice-capo-note')).toBeNull();
    act(() => setCapoFret(2));
    rerender(<GuitarPractice />);
    expect(screen.getByTestId('practice-capo-note').textContent).toBe('The capo is off here: these exercises use the neck without one.');
    // Its neck has no capo drawn.
    expect(screen.getByTestId('practice-neck').querySelector('[data-capo-bar], [data-out-of-play]')).toBeNull();
  });
});

describe('the capo\'s words, exactly, in every language', () => {
  it.each([
    ['en', 'The capo is off here: these exercises use the neck without one.'],
    ['pt', 'O capo está desligado aqui: estes exercícios usam o braço sem capo.'],
    ['es', 'Aquí el capo está desactivado: estos ejercicios usan el mástil sin capo.'],
  ] as const)('%s', async (lang, note) => {
    const t = i18n.getFixedT(lang);
    expect(t('capo.practiceNote')).toBe(note);
    // The hint names the practice sheet by its own title.
    const title = (await import(`../../../i18n/practice/${lang}.json`)).default.title as string;
    expect(t('capo.settingHint')).toContain(title);
  });
});
