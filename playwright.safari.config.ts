import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

/**
 * The same browser tests in Safari's engine (WebKit), which every iPhone uses:
 * the app's own screens from one end to the other, without the long walks
 * through each lesson. It is not Safari on a phone (phones.yml opens that one),
 * and it has no MIDI, no clipboard to read and no Chromium tools: a test that
 * needs one of those skips itself here. On GitHub's Linux its letters are wide
 * ones, as on a phone whose owner has chosen such a letter.
 */
export default defineConfig({
  ...base,
  // The engine is slower than Chromium on the same machine.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  testMatch: [
    'home-fallback', 'plain-words', 'search-audit', 'studio', 'studio-both-hands', 'studio-course-backup', 'studio-course-repairs',
    'studio-front', 'studio-left-and-back', 'studio-lesson', 'studio-level-one', 'studio-level-five', 'studio-newcomers',
    'studio-questions', 'studio-repairs', 'studio-second-look', 'studio-songs', 'studio-sounds', 'studio-tools',
    'studio-voice', 'studio-way-back', 'studio-ways-in', 'studio-ways-to-play',
  ].map((name) => `**/${name}.spec.ts`),
  projects: [{ name: 'webkit', use: { ...devices['Desktop Safari'] } }],
});
