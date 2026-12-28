import { beforeEach, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { everyExercise, everyStep } from './helpers/everyLesson';
import { reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
// What the course asks is answered as StudioView.tsx has it: no capo. Nobody may go past it to the setting itself.
vi.mock('../lesson/neck', async (original) => ({
  ...(await original<typeof import('../lesson/neck')>()),
  useCapo: () => 0,
}));
vi.setConfig({ testTimeout: 240_000 });
reset();
beforeEach(() => void vi.spyOn(Math, 'random').mockReturnValue(0.4));

it('a capo changes nothing on a screen of the course: its words, its staff and its neck are those of the open guitar', () => {
  const seen = (capoFret: number) => {
    useAppStore.setState({ instrument: 'guitar', capoFret });
    const all: Record<string, string> = {};
    const see = (at: string) => {
      all[at] = document.querySelector('.ft-lesson')!.innerHTML.replace(/_r_\w+_|«r\w+»|:r\w+:/g, '');
    };
    everyStep(see);
    everyExercise(see);
    return all;
  };
  const [open, capo] = [seen(0), seen(3)];
  useAppStore.setState({ capoFret: 0 });
  expect(Object.keys(open).filter((at) => open[at] !== capo[at])).toEqual([]);
});
