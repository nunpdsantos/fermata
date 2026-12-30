import { backOut } from '../state/appHistory';
import { openExplore, setStudio, showPath, useStudio } from './session';

/** Out of Explore: to what was on in Learn, or to the theory lesson or the question it was opened from. */
export function leaveExplore() {
  if (useStudio.getState().map || !backOut()) showPath('learn');
}
/** Out of the theory lessons or the Quiz: to what was on before, or to Explore, where their doors are. */
export function leaveView() {
  if (backOut()) return;
  openExplore();
  // The app opened here: from Explore, Back is home and not here again.
  setStudio({ map: true });
}
