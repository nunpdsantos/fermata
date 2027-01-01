import { useWords } from '../words';

/** Where a song's own rhythm comes, and beside it the way on for whoever can play it already. */
export const useSoonOr = () => {
  const { w } = useWords();
  return (said: string, now: () => void) => (
    <>
      {said}{' '}
      <button className="ft-link" onClick={now}>
        <b>{w('Try it now', 'Experimentar já', 'Probar ya')}</b>
      </button>
    </>
  );
};
