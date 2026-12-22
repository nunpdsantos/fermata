import { lazy, Suspense, useEffect } from 'react';
import { receiveSelection } from './actions';
import { useLesson } from './lesson/place';
import { useStudio } from './session';
import Studio from './Studio';

const KeyLesson = lazy(() => import('./lesson/KeyLesson'));

/** Studio's screen: its own lesson while one is open in Learn, else the instrument. */
export default function StudioView() {
  const lesson = useLesson((s) => s.open);
  const learning = useStudio((s) => s.path === 'learn');
  useEffect(() => receiveSelection(), []);
  return lesson && learning ? (
    <Suspense fallback={null}>
      <KeyLesson />
    </Suspense>
  ) : (
    <Studio />
  );
}
