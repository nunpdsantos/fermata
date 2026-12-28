import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import { isAnswer, type AnswerStep, type EarStep } from './skills';
import { useAnswers } from './useAnswers';
import { useEar } from './useEar';

function Heard({ step }: { step: EarStep }) {
  const player = usePlayer();
  return <Practice id={`ear.${step}`} player={player} screens={useEar(step, player)} />;
}
function Answered({ step }: { step: AnswerStep }) {
  const player = usePlayer();
  return <Practice id={`ear.${step}`} player={player} screens={useAnswers(step)} />;
}
/** A step of "Ear": something to tell, or something to answer. */
export default function EarPractice({ step }: { step: EarStep | AnswerStep }) {
  return isAnswer(step) ? <Answered step={step} /> : <Heard step={step} />;
}
