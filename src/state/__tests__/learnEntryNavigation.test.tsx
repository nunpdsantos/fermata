import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getResults } from '../../components/navigation/quickSearchResults';
import { buildChord } from '../../core/constants/chords';
import { MODULE_INDEX } from '../../data/moduleIndex';
import { pickBootView } from '../bootView';
import { useAppStore } from '../store';

const lesson = MODULE_INDEX.find((entry) => entry.title === 'The Staff and Clefs')!;
const target = { levelId: lesson.level, unitId: lesson.unitId, moduleId: lesson.id };
const selection = {
  selectedKey: { natural: 'F', accidental: '#' } as const,
  selectedScale: 'melodic_minor' as const,
  selectedChord: buildChord({ natural: 'F', accidental: '#' }, 'minor'),
  selectedDegree: 1,
  detailPanelOpen: true,
  activeNotes: new Set([66]),
};
const savedState = () => JSON.parse(localStorage.getItem('music-theory-app')!).state;

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({
    ...selection,
    view: 'explore',
    lastView: 'explore',
    pendingLearnTarget: null,
    lessonLoan: null,
    language: 'en',
  });
});
afterEach(() => {
  useAppStore.setState(useAppStore.getInitialState(), true);
  localStorage.clear();
});

describe('Learn entry navigation', () => {
  it('a lesson chosen in search records the boot view without resetting selections', () => {
    const updates: unknown[] = [];
    const unsubscribe = useAppStore.subscribe(({ view, lastView, pendingLearnTarget }) => {
      updates.push({ view, lastView, pendingLearnTarget });
    });
    try {
      const result = getResults(lesson.title).find((hit) => hit.type === 'Lesson' && hit.label === lesson.title);
      expect(result).toBeDefined();
      result!.action();
    } finally {
      unsubscribe();
    }

    expect(useAppStore.getState()).toMatchObject({
      ...selection,
      view: 'learn',
      lastView: 'learn',
      pendingLearnTarget: target,
    });
    expect(updates).toEqual([{ view: 'learn', lastView: 'learn', pendingLearnTarget: target }]);
    expect(savedState()).toMatchObject({
      lastView: 'learn', selectedKey: selection.selectedKey, selectedScale: selection.selectedScale,
    });
    expect(pickBootView('', savedState().lastView)).toBe('learn');
  });

  it('a lesson asked for and left before Learn has loaded does not open later by itself', () => {
    const { openLearnTarget, setView } = useAppStore.getState();
    openLearnTarget(target);
    setView('explore');
    expect(useAppStore.getState()).toMatchObject({ view: 'explore', pendingLearnTarget: null });
    // Learn asked for twice still opens it.
    openLearnTarget(target);
    setView('learn');
    expect(useAppStore.getState().pendingLearnTarget).toEqual(target);
  });

  it('known-bad control: a raw view/target write leaves the persisted boot destination in Explore', () => {
    // The old implementation: the lesson opens now, but a boot restores Explore.
    useAppStore.setState({ view: 'learn', pendingLearnTarget: target });
    expect(useAppStore.getState().view).toBe('learn');
    expect(useAppStore.getState().lastView).toBe('explore');
    expect(savedState().lastView).toBe('explore');
    expect(pickBootView('', savedState().lastView)).toBe('explore');
  });
});
