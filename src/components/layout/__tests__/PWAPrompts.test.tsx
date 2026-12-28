/**
 * Review B1 (W9): the update, offline-ready and install toasts each sat at the
 * same fixed spot, so later ones covered the update toast — with all three
 * up only "Install" was visible, and with offline-ready up a tap on Reload
 * hit its ✕. They now stack in ONE fixed container, update first; no toast
 * positions itself, so they can never overlap (real-browser layout check:
 * e2e/pwa.spec.ts).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act, within, fireEvent } from '@testing-library/react';

const { reloadPage } = vi.hoisted(() => ({ reloadPage: vi.fn() }));
vi.mock('../../../utils/pageReload', () => ({ reloadPage }));

type Stub = typeof import('../../../test/stubs/pwa-register');

async function fresh() {
  vi.resetModules();
  const stub: Stub = await import('../../../test/stubs/pwa-register');
  stub.pwaRegisterStub.reset();
  const { PWAPrompts } = await import('../PWAPrompts');
  return { stub: stub.pwaRegisterStub, PWAPrompts };
}

function fireInstallPrompt() {
  const e = new Event('beforeinstallprompt') as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
  e.prompt = async () => {};
  e.userChoice = Promise.resolve({ outcome: 'dismissed' });
  window.dispatchEvent(e);
}

beforeEach(() => reloadPage.mockClear());
afterEach(cleanup);

describe('PWA toasts never overlap (review B1)', () => {
  it('all three at once: one stack, update first, every action reachable', async () => {
    const { stub, PWAPrompts } = await fresh();
    render(<PWAPrompts />);
    // Mid-use (the learner has touched the app): an update asks (W9b — at a
    // fresh start with nothing in progress it would apply silently instead).
    fireEvent.pointerDown(window);
    act(() => {
      stub.lastOptions!.onOfflineReady!();
      stub.lastOptions!.onNeedRefresh!();
      fireInstallPrompt();
    });

    const toasts = screen.getAllByRole('alert');
    expect(toasts).toHaveLength(3);
    // Priority order: update > offline-ready > install.
    expect(toasts[0].textContent).toMatch(/new version/i);
    expect(toasts[1].textContent).toMatch(/offline/i);
    expect(toasts[2].textContent).toMatch(/install/i);

    // One container holds them all; no toast positions itself. The stack is
    // placed by ToastRegion (the one fixed region, above the instrument dock —
    // W9-22 / W11-A; see ToastRegion.test.tsx).
    const stack = toasts[0].parentElement!;
    expect(toasts.every((t) => t.parentElement === stack)).toBe(true);
    expect(stack.getAttribute('data-testid')).toBe('pwa-toast-stack');
    expect(stack.className).toMatch(/\bflex-col\b/);
    expect(stack.className).not.toMatch(/\b(fixed|absolute)\b/);
    for (const t of toasts) expect(t.className).not.toMatch(/\b(fixed|absolute)\b/);

    // Each toast carries its own controls (Reload is not under another ✕).
    expect(within(toasts[0]).getByRole('button', { name: /reload/i })).toBeTruthy();
    expect(within(toasts[1]).getByRole('button', { name: /dismiss/i })).toBeTruthy();
    expect(within(toasts[2]).getByRole('button', { name: /install/i })).toBeTruthy();
  });

  it('the install offer never covers a screen of Studio, which has a row for it; an update may', async () => {
    localStorage.setItem('fermatina.edition', 'studio');
    const { stub, PWAPrompts } = await fresh();
    const { studio } = await import('../../../studio/session');
    const { useAppStore } = await import('../../../state/store');
    expect(studio).toBe(true);
    useAppStore.setState({ view: 'explore' });
    render(<PWAPrompts />);
    fireEvent.pointerDown(window);
    act(() => {
      stub.lastOptions!.onNeedRefresh!();
      fireInstallPrompt();
    });
    expect(screen.getAllByRole('alert').map((t) => t.textContent)).toEqual([expect.stringMatching(/new version/i)]);
    act(() => useAppStore.setState({ view: 'learn' }));
    expect(screen.getAllByRole('alert')[1].textContent).toMatch(/install/i);
    localStorage.setItem('fermatina.edition', 'classic-kept');
  });

  it('no toast → no stack element at all', async () => {
    const { PWAPrompts } = await fresh();
    const { container } = render(<PWAPrompts />);
    expect(container.innerHTML).toBe('');
  });
});

describe('the install offer (wave 1: the start screen stands in place of the shell on a first visit)', () => {
  it('an offer the browser made before PWAPrompts mounted (while the start screen was up) is still offered', async () => {
    const { PWAPrompts } = await fresh();
    // The app's code has loaded (the start screen is up), the shell is not mounted.
    fireInstallPrompt();
    render(<PWAPrompts />);
    expect(screen.getByText('Install Fermatina?')).toBeTruthy();
  });
});
