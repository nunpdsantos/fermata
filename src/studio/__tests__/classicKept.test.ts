/** Classic is out of the app since release 47, and kept: one line brings it back (`CLASSIC_LIVE`, session.ts). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const EDITION = 'fermatina.edition';
async function boot(address: string, edition?: string) {
  localStorage.clear();
  if (edition) localStorage.setItem(EDITION, edition);
  history.replaceState(null, '', address);
  vi.resetModules();
  return import('../session');
}
beforeEach(() => localStorage.clear());
afterEach(() => {
  history.replaceState(null, '', '/');
  localStorage.clear();
  localStorage.setItem(EDITION, 'classic-kept');
  vi.resetModules();
});

describe('Classic, out of the app', () => {
  it('is not live', async () => expect((await boot('/')).CLASSIC_LIVE).toBe(false));
  it.each(['/', '/?classic=1', '/?studio=0', '/?classic=1&view=explore'])(
    '%s opens Studio, for whoever had chosen Classic too',
    async (address) => {
      expect((await boot(address)).studio).toBe(true);
      expect((await boot(address, 'classic')).studio).toBe(true);
      // What they had chosen is left as it is: the line put back returns them to it.
      expect(localStorage.getItem(EDITION)).toBe('classic');
    },
  );
  it('is still there whole, for its tests', async () => {
    expect((await boot('/', 'classic-kept')).studio).toBe(false);
  });
});
