import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useMic } from '../../services/microphone/micSwitch';

const said: boolean[] = [];
vi.mock('../practice/Practice', () => ({
  Practice: ({ ear }: { ear: boolean }) => {
    said.push(ear);
    return null;
  },
}));
import Review from '../practice/Review';
import { picksFor } from '../practice/picks';
import { useFront } from '../front/front';
import type { Grade } from '../practice/skills';

afterEach(() => useMic.setState({ state: { kind: 'off' } }));

it('a review says who judged the singing: the app, if it listened, but never for a tune over a tapped line', () => {
  const kinds = new Set<boolean>();
  for (const grade of [1, 2, 3, 4, 5] as Grade[])
    for (const turn of [0, 1, 2, 3]) {
      useFront.setState({ steps: { [`review.${grade}`]: turn } });
      const mine = picksFor(grade, turn)[3] === 'two';
      kinds.add(mine);
      for (const on of [false, true]) {
        useMic.setState({
          state: { kind: on ? 'on' : 'off' } as ReturnType<typeof useMic.getState>['state'],
        });
        render(<Review grade={grade} />).unmount();
        expect(said.at(-1), `grade ${grade}, turn ${turn}, microphone ${on}`).toBe(mine || !on);
      }
    }
  // There is one of each among them.
  expect(kinds.size).toBe(2);
});
