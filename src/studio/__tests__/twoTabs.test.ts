import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'fermatina.studio.lesson.v1';
/** A tab: its own copy of the app, over the same storage. */
async function tab() {
  vi.resetModules();
  return import('../lesson/place');
}
const kept = (id: string) => JSON.parse(localStorage.getItem(KEY)!).at[id];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('the same lesson open in two tabs', () => {
  it('keeps what was played in either', async () => {
    const one = await tab();
    const two = await tab();
    one.openLesson('high');
    two.openLesson('high');
    one.tried();
    one.goToStep(1);
    expect(kept('high')).toMatchObject({ step: 1, did: true, screens: 1 });
    two.goToStep(1);
    two.goToStep(2);
    expect(kept('high')).toMatchObject({ step: 2, did: true, screens: 1 });
    two.tried();
    expect(kept('high')).toMatchObject({ screens: 0b101 });
  });
  it('begun again, begins without them', async () => {
    const one = await tab();
    const two = await tab();
    one.openLesson('high');
    one.tried();
    two.openLesson('high');
    two.startAgain();
    two.goToStep(1);
    expect(kept('high')).toMatchObject({ step: 1, runs: 1 });
    expect(kept('high').screens).toBeUndefined();
  });
});
