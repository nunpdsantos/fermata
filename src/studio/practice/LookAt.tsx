import { useState } from 'react';
import { Page, type StepProps } from '../lesson/parts';
import { useWords } from '../words';
import type { Look } from './hands';
import { Drawing } from './Pictures';

/**
 * What to look at in one's own hands. No screen can see them: the learner says
 * what is so, one point at a time, and nobody else is asked.
 */
export function LookAt({ done, undone, look, copy }: StepProps & { look: Look; copy?: string }) {
  const { w } = useWords();
  const [so, setSo] = useState<readonly number[]>([]);
  const all = so.length === look.points.length;
  function tick(i: number) {
    const now = so.includes(i) ? so.filter((x) => x !== i) : [...so, i];
    setSo(now);
    if (now.length === look.points.length) done();
    else if (all) undone?.();
  }
  return (
    <Page
      label={`${w('Your own hands', 'As tuas mãos', 'Tus manos')} · ${so.length} / ${look.points.length}`}
      verdict={all ? 'right' : undefined}
      title={w(...look.ask)}
      copy={
        copy ??
        (look.later
          ? w(
              'A plan to keep. Tick what you have read.',
              'Um plano para guardar. Marca o que leste.',
              'Un plan para guardar. Marca lo que has leído.',
            )
          : w(
              'Tick each one once it is so.',
              'Marca cada ponto quando for assim.',
              'Marca cada punto cuando sea así.',
            ))
      }
      stage={
        <div className="ft-checks" data-call={!all || undefined}>
          {look.points.map((point, i) => (
            <button
              key={point[0]}
              role="checkbox"
              aria-checked={so.includes(i)}
              data-done={so.includes(i) || undefined}
              onClick={() => tick(i)}
            >
              <b aria-hidden="true">{so.includes(i) ? '✓' : ''}</b>
              <span>{w(...point)}</span>
            </button>
          ))}
          {look.aside && <p>{w(...look.aside)}</p>}
        </div>
      }
    >
      <Drawing name={look.picture} />
    </Page>
  );
}
