import { useState, type ComponentProps } from 'react';
import { InTime } from '../lesson/reading';
import { useWords } from '../words';

type Props = Omit<ComponentProps<typeof InTime>, 'tunes' | 'unseen'> & {
  /** Each to be read once: after a miss, or for whoever wants more, there is another. */
  pages: ComponentProps<typeof InTime>['tunes'];
};
/** Reading at first sight: the same page again is practice, and is called so. */
export function Unseen({ pages, player, ...props }: Props) {
  const { w } = useWords();
  const [page, setPage] = useState(0);
  return (
    <InTime
      key={page}
      {...props}
      player={player}
      tunes={[pages[page]]}
      unseen={{
        won: w('In time. Now a new one?', 'A tempo. E uma nova?', 'A tiempo. ¿Y una nueva?'),
        ...(page < pages.length - 1 && {
          other: {
            id: 'new',
            label: w('A new page', 'Uma página nova', 'Una página nueva'),
            run: () => {
              player.stop();
              setPage(page + 1);
            },
          },
        }),
      }}
    />
  );
}
