import { lazy, Suspense, useEffect } from 'react';
import { receiveSelection } from './actions';
import { useLesson } from './lesson/place';
import { useStudio } from './session';
import Studio from './Studio';

const KeyLesson = lazy(() => import('./lesson/KeyLesson'));
const HighLesson = lazy(() => import('./lesson/HighLesson'));

/** Studio's screen: one of its own lessons while it is open in Learn, else the instrument. */
export default function StudioView() {
  const open = useLesson((s) => s.open);
  const learning = useStudio((s) => s.path === 'learn');
  useEffect(() => receiveSelection(), []);
  return open && learning ? (
    <Suspense fallback={null}>{open === 'key' ? <KeyLesson /> : <HighLesson />}</Suspense>
  ) : (
    <Studio />
  );
}
