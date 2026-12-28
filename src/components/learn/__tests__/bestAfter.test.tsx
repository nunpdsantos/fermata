/**
 * Every theory lesson opens, so none shows a padlock: a lesson that builds on
 * one still to do says which (Codex E61).
 */
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import type { CurriculumProgress } from '../../../core/types/curriculum';
import { LEVEL_METADATA, loadLevel } from '../../../data/curriculumLoader';
import { loadModuleIndex } from '../../../data/moduleIndexI18n';
import i18n from '../../../i18n';
import { useAppStore } from '../../../state/store';
import { LevelCard } from '../LevelCard';
import { UnitDetail } from '../UnitDetail';

afterEach(async () => {
  cleanup();
  useAppStore.setState({ language: 'en' });
  await i18n.changeLanguage('en');
});

const none = () => undefined;
async function unit(completed: string[], onOpenModule: (id: string) => void = none) {
  const level = (await loadLevel('l1'))!;
  const progress = { completedModules: completed, moduleProgress: {} } as unknown as CurriculumProgress;
  render(
    <LazyMotion features={domAnimation}>
      <UnitDetail
        level={level}
        unit={level.units[0]}
        unitIndex={0}
        progress={progress}
        isModuleCompleted={(id) => completed.includes(id)}
        onOpenModule={onOpenModule}
        onBack={none}
        onBackToLevels={none}
      />
    </LazyMotion>,
  );
  return level.units[0].modules;
}

it('a lesson names the one it builds on, and opens', async () => {
  const open = vi.fn();
  const [first, second] = await unit([], open);
  expect(second.prerequisites).toContain(first.id);
  const said = screen.getAllByTestId('best-after').map((x) => x.textContent);
  expect(said[0]).toBe(`Best after: ${first.title}`);
  expect(document.querySelector('[data-testid=best-after] svg, button svg rect')).toBeNull();
  // Its own row, not the one that names it.
  fireEvent.click(screen.getAllByRole('button', { name: new RegExp(second.title) })[0]);
  expect(open).toHaveBeenCalledWith(second.id);
});

it('once that one is done it says nothing', async () => {
  const modules = await unit([]);
  const before = screen.getAllByTestId('best-after').length;
  cleanup();
  await unit([modules[0].id]);
  expect(screen.queryAllByTestId('best-after')).toHaveLength(before - 1);
});

it.each([
  ['pt', 'Melhor depois de: ', 'Depois do nível 1'],
  ['es', 'Mejor después de: ', 'Después del nivel 1'],
] as const)('%s, with the title in that language; the level cards the same', async (lang, lead, after) => {
  useAppStore.setState({ language: lang });
  await i18n.changeLanguage(lang);
  const index = (await loadModuleIndex(lang))!;
  await unit([]);
  const said = (await screen.findAllByTestId('best-after'))[0].textContent!;
  expect(said.startsWith(lead)).toBe(true);
  expect(JSON.stringify(index)).toContain(said.slice(lead.length));
  render(
    <LazyMotion features={domAnimation}>
      <LevelCard level={LEVEL_METADATA[1]} state="locked" completedModuleCount={0} index={1} onClick={none} />
    </LazyMotion>,
  );
  expect(screen.getByText(after)).toBeTruthy();
});
