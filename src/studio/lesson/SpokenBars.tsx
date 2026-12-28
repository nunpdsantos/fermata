import { useWords } from '../words';

/** A long score for whoever hears it: a list, one bar after another, to go through at one's own pace. */
export function SpokenBars({ bars }: { bars: readonly string[] }) {
  const { w } = useWords();
  return (
    <ol className="sr-only">
      {bars.map((said, i) => (
        <li key={i}>
          {w('Bar ', 'Compasso ', 'Compás ')}
          {i + 1}: {said}
        </li>
      ))}
    </ol>
  );
}
