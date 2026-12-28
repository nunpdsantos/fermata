import { useEffect, useState } from 'react';
import { micOff } from '../../services/microphone/micSwitch';
import { usePlayer } from '../lesson/usePlayer';
import { useWords } from '../words';
import { Practice, type Screens } from './Practice';
import {
  SKILLS,
  stepsIn,
  type BuildStep,
  type EarStep,
  type Grade,
  type ReadStep,
  type RhythmStep,
  type SingStep,
} from './skills';
import { useBuilding } from './useBuilding';
import { useEar } from './useEar';
import { useRhythm } from './useRhythm';
import { useSinging } from './useSinging';
import { useRead } from './useTwoParts';

/** What a step ends with: the screen that puts it all together. */
const end = (screens: Screens) => Object.values(screens).filter(Boolean).at(-1)!;

/** The end of a grade: one thing to read, to tap, to tell by ear, to sing and to build, each from any step of it. */
export default function Review({ grade }: { grade: Grade }) {
  const { w } = useWords();
  const player = usePlayer();
  useEffect(() => micOff, []);
  const [[read, rhythm, ear, sing, build]] = useState(() =>
    SKILLS.map((skill) => {
      const steps = stepsIn(skill, grade);
      return steps[Math.floor(Math.random() * steps.length)].id.split('.')[1];
    }),
  );
  const screens = {
    read: end(useRead(read as ReadStep, player)),
    rhythm: end(useRhythm(rhythm as RhythmStep, player)),
    ear: end(useEar(ear as EarStep, player)),
    sing: end(useSinging(sing as SingStep)),
    build: end(useBuilding(build as BuildStep, player)),
  };
  return (
    <Practice
      id={`review.${grade}`}
      player={player}
      screens={screens}
      parts={SKILLS.map((s) => w(...s.name))}
    />
  );
}
