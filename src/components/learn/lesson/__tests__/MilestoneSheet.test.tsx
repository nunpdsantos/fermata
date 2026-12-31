/**
 * What a unit's last sheet plays (release 54): a question for the ear hides its
 * notes until they are asked for, a chord that has to move does move, and
 * nothing offers to show itself on the instrument the sheet covers.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const audio = vi.hoisted(() => ({ timed: [] as { note: { natural: string; accidental: string; octave: number }; at: number }[][] }));
vi.mock('../../../../core/services/audio', async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  resumeAudio: async () => {},
  cancelScheduledAudio: () => {},
  playTimedNotes: (notes: never[]) => { audio.timed.push(notes); },
}));
vi.mock('../../../notation/StaffNotation', () => ({ StaffNotation: () => <div data-testid="staff" /> }));

import { MilestoneSheet } from '../MilestoneSheet';
import { L1_UNITS } from '../../../../core/constants/curriculumL1';
import { L2_UNITS } from '../../../../core/constants/curriculumL2';
import { L3_UNITS } from '../../../../core/constants/curriculumL3';
import { L4_UNITS } from '../../../../core/constants/curriculumL4';
import { L5_UNITS } from '../../../../core/constants/curriculumL5';
import { L6_UNITS } from '../../../../core/constants/curriculumL6';
import { L7_UNITS } from '../../../../core/constants/curriculumL7';
import { L8_UNITS } from '../../../../core/constants/curriculumL8';
import { L9_UNITS } from '../../../../core/constants/curriculumL9';
import { siteLevel } from '../../../../site/content';
import { useAppStore } from '../../../../state/store';

const units = [L1_UNITS, L2_UNITS, L3_UNITS, L4_UNITS, L5_UNITS, L6_UNITS, L7_UNITS, L8_UNITS, L9_UNITS].flat().filter((u) => u.milestone);
const unit = (id: string) => units.find((u) => u.id === id)!;
const open = (id: string) => render(<MilestoneSheet unit={unit(id)} accent="#3b82f6" onClose={() => {}} />);

beforeEach(() => {
  audio.timed = [];
  useAppStore.setState({ language: 'en', instrument: 'guitar' });
});
afterEach(cleanup);

describe('the last sheet of a unit', () => {
  it.each(units.map((u) => u.id))('%s never offers what the sheet itself covers', (id) => {
    open(id);
    expect(screen.queryByRole('button', { name: /^Show on/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Hear it' })).toBeTruthy();
  });
  it('asks the ear first: the notes, and Explore with them, come when they are asked for', async () => {
    open('u30');
    expect(screen.queryByTestId('staff')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Open in Explore' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show the notes' }));
    expect(await screen.findByTestId('staff')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open in Explore' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Show the notes' })).toBeNull();
  });
  it('plays G7 and the chord it goes to, B to C and F to E', async () => {
    open('u12');
    fireEvent.click(screen.getByRole('button', { name: 'Hear it' }));
    await waitFor(() => expect(audio.timed).toHaveLength(1));
    const at = (t: number) => audio.timed[0].filter((x) => x.at === t).map((x) => `${x.note.natural}${x.note.octave}`).sort();
    const [first, second] = [...new Set(audio.timed[0].map((x) => x.at))];
    expect(at(first)).toEqual(['B4', 'D5', 'F5', 'G3']);
    expect(at(second)).toEqual(['C3', 'C5', 'E5']);
  });
  it('says the same of itself in each language, and plays the same', () => {
    for (const lang of ['pt', 'es'] as const)
      for (const id of ['u6', 'u12', 'u30', 'u31']) {
        const its = unit(id).milestone!;
        const now = siteLevel(unit(id).levelId, lang).units.find((u) => u.id === id)!.milestone!;
        expect(now.tryThisLabel, `${lang} ${id}`).not.toBe(its.tryThisLabel);
        for (const key of ['tryThisDemo', 'tryThisRhythm', 'tryThisCovered'] as const) expect(now[key], `${lang} ${id}`).toBe(its[key]);
      }
  });
});
