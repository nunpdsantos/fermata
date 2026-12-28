/**
 * The course in the backup file (24 December 2026). Until now a learner who
 * moved to another phone with a backup kept their settings, lessons and Drill
 * and lost their place in the course: its two saves were not in the file.
 *
 * Here the course's own code writes the saves and reads them back, so a save
 * it could not write, or could not read, is never what is tested.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import {
  buildBackup,
  buildCheckedBackup,
  applyBackup,
  backupSections,
  validateBackup,
} from '../../utils/backupHelpers';
import { exportWarnings, importFailedText } from '../../utils/backupFile';
import { FRONT_KEY, LESSON_KEY } from '../courseSave';

/** The app as a page load finds it: the course reads what this browser holds. */
async function page() {
  vi.resetModules();
  const { closeLesson, finishLesson, goToStep, LESSONS, openLesson, tried, useLesson } =
    await import('../lesson/place');
  const { finishTune, practise, showLevel, songPlayed, useFront } = await import('../front/front');
  return {
    closeLesson,
    finishLesson,
    goToStep,
    LESSONS,
    openLesson,
    tried,
    useLesson,
    finishTune,
    practise,
    showLevel,
    songPlayed,
    useFront,
  };
}
const roundTrip = async () => {
  const { backup } = await buildCheckedBackup(localStorage);
  const read = await validateBackup(JSON.parse(JSON.stringify(backup, null, 2)));
  if (!read.ok) throw new Error(read.reason);
  return read.backup;
};
const file = (data: object) => ({ format: 'fermata-backup', version: 1, exportedAt: 'x', data });

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  await i18n.changeLanguage('en');
});
afterEach(() => {
  localStorage.clear();
  localStorage.setItem('music-theory-app', JSON.stringify({ state: {}, version: 6 }));
});

describe('the course in a backup', () => {
  it('goes to another phone whole: every lesson, the level shown, the songs, the steps practised, and the lesson left half-way', async () => {
    const here = await page();
    here.finishTune();
    for (const id of ['high', 'beat', 'page'] as const) {
      here.openLesson(id);
      here.LESSONS[id].forEach((_, step) => {
        here.goToStep(step);
        here.tried();
      });
      here.finishLesson();
    }
    here.openLesson('eighth');
    here.tried();
    here.goToStep(3);
    here.showLevel(2);
    here.songPlayed('hans');
    here.practise('rhythm.dot');
    here.practise('rhythm.dot');
    here.practise('read.bass');
    const [lessons, front] = [localStorage.getItem(LESSON_KEY), localStorage.getItem(FRONT_KEY)];
    const backup = await roundTrip();
    expect(backupSections(backup)).toEqual(['course']);

    localStorage.clear();
    expect(applyBackup(backup, localStorage)).toEqual({ ok: true });
    expect(localStorage.getItem(LESSON_KEY)).toBe(lessons);
    expect(localStorage.getItem(FRONT_KEY)).toBe(front);
    const there = await page();
    expect(there.useLesson.getState().at).toEqual(here.useLesson.getState().at);
    expect(there.useLesson.getState().at.page.done).toBe(true);
    expect(there.useLesson.getState().at.eighth).toEqual({ step: 3, runs: 0, did: true, screens: 1 });
    expect(there.useFront.getState()).toMatchObject({
      played: true,
      past: true,
      tune: false,
      level: 2,
      known: ['hans'],
      steps: { 'rhythm.dot': 2, 'read.bass': 1 },
    });
  });

  it('is in the file of someone who only practised', async () => {
    const here = await page();
    here.practise('read.five');
    const backup = await roundTrip();
    localStorage.clear();
    applyBackup(backup, localStorage);
    expect((await page()).useFront.getState().steps).toEqual({ 'read.five': 1 });
  });

  it('two tabs: what one practised is not lost when the other saves', async () => {
    const one = await page();
    const other = await page();
    one.practise('read.five');
    one.practise('read.five');
    other.practise('rhythm.long');
    expect(JSON.parse(localStorage.getItem(FRONT_KEY)!).steps).toEqual({ 'read.five': 2, 'rhythm.long': 1 });
  });

  it('two tabs, a lesson in each: neither takes the other back', async () => {
    const one = await page();
    const other = await page();
    one.openLesson('high');
    one.tried();
    one.goToStep(1);
    other.openLesson('long');
    other.goToStep(1);
    expect(JSON.parse(localStorage.getItem(LESSON_KEY)!).at).toMatchObject({
      high: { step: 1, did: true, screens: 1 },
      long: { step: 1 },
    });
  });

  it('is not in the file of someone who never began it, although the Learn tab has saved every lesson; importing that file leaves the course as it is', async () => {
    const here = await page();
    here.closeLesson(); // what the Learn tab does
    expect(Object.keys(JSON.parse(localStorage.getItem(LESSON_KEY)!).at)).toHaveLength(
      Object.keys(here.LESSONS).length,
    );
    localStorage.setItem(FRONT_KEY, '{"played":false}');
    expect(buildBackup(localStorage).data).toEqual({});
    const checked = await buildCheckedBackup(localStorage);
    expect(checked).toMatchObject({ backup: { data: {} }, missing: [], partly: [], newer: [] });
    expect(checked.backup.damaged).toBeUndefined();

    const mine = JSON.stringify({ open: null, at: { high: { step: 0, runs: 1, done: true } } });
    localStorage.setItem(LESSON_KEY, mine);
    applyBackup(checked.backup, localStorage);
    expect(localStorage.getItem(LESSON_KEY)).toBe(mine);
  });

  it('a file from before the course was in it still imports', async () => {
    expect(await validateBackup(file({ 'music-theory-app': { state: {}, version: 6 } }))).toMatchObject({
      ok: true,
    });
  });

  it('a file from another version of the course is good: a lesson, a song or a field this one does not know', async () => {
    const data = {
      [LESSON_KEY]: {
        open: 'later',
        at: { later: { step: 9, runs: 2, done: true, best: 5 }, high: { step: 1, runs: 0 } },
        extra: 1,
      },
      [FRONT_KEY]: { played: true, known: ['later'], level: 40, steps: { 'sing.later': 2, 'read.five': 1 } },
    };
    const read = await validateBackup(file(data));
    expect(read).toMatchObject({ ok: true });
    if (read.ok) applyBackup(read.backup, localStorage);
    const there = await page();
    expect(there.useLesson.getState()).toMatchObject({ open: null, at: { high: { step: 1, runs: 0 } } });
    expect(there.useFront.getState()).toMatchObject({
      played: true,
      level: 0,
      known: [],
      steps: { 'read.five': 1 },
    });
  });

  it.each([
    ['a step that is no number', LESSON_KEY, { open: null, at: { high: { step: 'two', runs: 0 } } }],
    ['a negative count', LESSON_KEY, { open: null, at: { high: { step: 0, runs: -1 } } }],
    [
      '"done" that is not yes or no',
      LESSON_KEY,
      { open: null, at: { high: { step: 0, runs: 0, done: 'yes' } } },
    ],
    ['a lesson that is a list', LESSON_KEY, { open: null, at: { high: [1] } }],
    ['no lessons but a list', LESSON_KEY, { open: null, at: [] }],
    ['an open lesson that is no name', LESSON_KEY, { open: 7, at: {} }],
    ['a tune played "true"', FRONT_KEY, { played: 'true' }],
    ['a level that is no number', FRONT_KEY, { played: true, level: 'two' }],
    ['a lesson last opened that is no name', FRONT_KEY, { played: true, last: 4 }],
    ['songs that are no list', FRONT_KEY, { played: true, known: 'hans' }],
    ['a song that is no name', FRONT_KEY, { played: true, known: ['hans', 3] }],
    ['steps that are a list', FRONT_KEY, { played: true, steps: [1] }],
    ['a step practised "often"', FRONT_KEY, { played: true, steps: { 'read.five': 'often' } }],
  ])('a file that would lose something is refused before anything is asked: %s', async (_name, key, bad) => {
    const read = await validateBackup(file({ [key]: bad }));
    expect(read).toEqual({ ok: false, reason: `${key}: the course does not match the saved format` });
  });

  it('damaged here: the file keeps every lesson that can be read, says so once, and imports', async () => {
    const raw = JSON.stringify({
      open: null,
      at: { high: { step: 0, runs: 1, done: true }, beat: { step: 'x', runs: 1, done: true }, long: 7 },
    });
    localStorage.setItem(LESSON_KEY, raw);
    localStorage.setItem(FRONT_KEY, JSON.stringify({ played: true, known: ['hans', null], level: 1 }));
    const checked = await buildCheckedBackup(localStorage);
    expect(checked).toMatchObject({ missing: [], partly: [LESSON_KEY, FRONT_KEY], newer: [] });
    expect(checked.backup.damaged?.[LESSON_KEY]).toBe(raw);
    expect(exportWarnings(checked)).toEqual([
      i18n.t('backupFile.exportedPartly', { count: 1, sections: 'course progress' }),
    ]);
    const backup = await roundTrip();
    localStorage.clear();
    applyBackup(backup, localStorage);
    const there = await page();
    expect(there.useLesson.getState().at.high).toEqual({ step: 0, runs: 1, done: true });
    expect(there.useLesson.getState().at.beat).toEqual({ step: 0, runs: 1, done: true });
    expect(there.useFront.getState()).toMatchObject({ played: true, level: 1, known: ['hans'] });
  });

  it.each(['{"open":null,"at":{"hi', '[]', '7'])(
    'beyond reading (%s): left out, its text kept, and the learner is told',
    async (raw) => {
      localStorage.setItem(LESSON_KEY, raw);
      const checked = await buildCheckedBackup(localStorage);
      expect(checked).toMatchObject({
        missing: [LESSON_KEY],
        partly: [],
        backup: { data: {}, damaged: { [LESSON_KEY]: raw } },
      });
      expect(exportWarnings(checked)).toEqual([
        i18n.t('backupFile.exportedWithout', { count: 1, sections: 'course progress' }),
      ]);
    },
  );

  it.each([
    ['en', 'course progress'],
    ['pt', 'progresso no curso'],
    ['es', 'progreso en el curso'],
  ])('%s: the course is one part, named once, whichever of its two saves is meant', async (lang, name) => {
    await i18n.changeLanguage(lang);
    const text = importFailedText({ ok: false, restored: false, notRestored: [LESSON_KEY, FRONT_KEY] });
    expect(text).toBe(i18n.t('backupFile.importFailedPartly', { count: 1, sections: name }));
    expect(text.split(name)).toHaveLength(2);
  });
});
