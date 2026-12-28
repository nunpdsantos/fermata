import { useEffect, useState } from 'react';
import { micOff } from '../../services/microphone/micSwitch';
import { usePlayer } from '../lesson/usePlayer';
import { useWords } from '../words';
import { Practice, type Screens } from './Practice';
import {
  coreIn,
  isAnswer,
  SKILLS,
  type BuildStep,
  type EarStep,
  type Grade,
  type HandStep,
  type ReadStep,
  type RhythmStep,
  type SingStep,
} from './skills';
import { useBuilding } from './useBuilding';
import { useEar } from './useEar';
import { useHands } from './useHands';
import { useRhythm } from './useRhythm';
import { useSinging } from './useSinging';
import { useRead } from './useTwoParts';

/** What a step ends with: the screen that puts it all together. */
const end = (screens: Screens) => Object.values(screens).filter(Boolean).at(-1)!;

/** Of the hands, the last thing that is played: a review asks nobody what their own look like. */
const last = (screens: Screens) =>
  Object.entries(screens)
    .filter(([id]) => /time/i.test(id))
    .at(-1)![1];

/** The end of a grade: one thing to read, to tap, to tell by ear, to sing, to build and to play by the fingers, each from any step of it. */
export default function Review({ grade }: { grade: Grade }) {
  const { w } = useWords();
  const player = usePlayer();
  useEffect(() => micOff, []);
  const [[read, rhythm, ear, sing, build, hand]] = useState(() =>
    SKILLS.map((skill) => {
      // Not what is only read, nor what is done once, nor an answer: nobody can say that one was right.
      const steps = coreIn(skill, grade)
        .filter((s) => !s.once)
        .map((s) => s.id.split('.')[1])
        .filter((s) => !isAnswer(s));
      return steps[Math.floor(Math.random() * steps.length)];
    }),
  );
  const screens = {
    read: end(useRead(read as ReadStep, player)),
    rhythm: end(useRhythm(rhythm as RhythmStep, player)),
    ear: end(useEar(ear as EarStep, player)),
    sing: end(useSinging(sing as SingStep)),
    build: end(useBuilding(build as BuildStep, player)),
    hand: last(useHands(hand as HandStep, player)),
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
