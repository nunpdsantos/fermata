import { lazy, Suspense, useState } from 'react';
import type { FretboardInputSpec, FretPlace } from '../../core/types/drill';
import { placeOf } from './placeKey';

const Fretboard = lazy(() => import('../instruments/Fretboard').then((m) => ({ default: m.Fretboard })));

export function ReadingInput({ spec, disabled, accepted, onAnswer, before }: {
  spec: FretboardInputSpec;
  disabled: boolean;
  accepted: FretPlace[];
  onAnswer: (place: FretPlace) => void;
  before?: string | null;
}) {
  const [picked, setPicked] = useState(() => placeOf(before));
  return (
    <Suspense fallback={<div className="reading-board" style={{ height: 310 }} aria-busy="true" />}>
      <Fretboard exercise={{ spec, disabled, accepted: disabled ? accepted : undefined, picked,
        onAnswer: (place) => { setPicked(place); onAnswer(place); } }} />
    </Suspense>
  );
}
