import { lazy, Suspense, useEffect } from 'react';
import { useBackLayer } from '../state/appHistory';
import { useProgressionRequest } from '../state/progressionRequest';
import { receiveSelection } from './actions';
import { openMap, showNames, showSong, showTune, useFront } from './front/front';
import { closeLesson, Leave, useLesson, type LessonId } from './lesson/place';
import { setStudio, useStudio } from './session';
import Studio from './Studio';

const SCREENS = {
  key: lazy(() => import('./lesson/KeyLesson')),
  high: lazy(() => import('./lesson/HighLesson')),
  beat: lazy(() => import('./lesson/BeatLesson')),
  long: lazy(() => import('./lesson/LongLesson')),
  names: lazy(() => import('./lesson/NamesLesson')),
  ear: lazy(() => import('./lesson/EarLesson')),
  staff: lazy(() => import('./lesson/StaffLesson')),
  guide: lazy(() => import('./lesson/GuideLesson')),
  five: lazy(() => import('./lesson/FiveLesson')),
  skip: lazy(() => import('./lesson/SkipLesson')),
  time: lazy(() => import('./lesson/TimeLesson')),
  page: lazy(() => import('./lesson/PageLesson')),
  eighth: lazy(() => import('./lesson/EighthLesson')),
  rest: lazy(() => import('./lesson/RestLesson')),
  three: lazy(() => import('./lesson/ThreeLesson')),
  dot: lazy(() => import('./lesson/DotLesson')),
  copy: lazy(() => import('./lesson/CopyLesson')),
  dance: lazy(() => import('./lesson/DanceLesson')),
  more: lazy(() => import('./lesson/MoreLesson')),
  half: lazy(() => import('./lesson/HalfLesson')),
  black: lazy(() => import('./lesson/BlackLesson')),
  scale: lazy(() => import('./lesson/ScaleLesson')),
  minor: lazy(() => import('./lesson/MinorLesson')),
  sign: lazy(() => import('./lesson/SignLesson')),
  count: lazy(() => import('./lesson/CountLesson')),
  third: lazy(() => import('./lesson/ThirdLesson')),
  fifth: lazy(() => import('./lesson/FifthLesson')),
  wide: lazy(() => import('./lesson/WideLesson')),
  guess: lazy(() => import('./lesson/GuessLesson')),
  work: lazy(() => import('./lesson/WorkLesson')),
  triad: lazy(() => import('./lesson/TriadLesson')),
  mood: lazy(() => import('./lesson/MoodLesson')),
  home: lazy(() => import('./lesson/HomeLesson')),
  change: lazy(() => import('./lesson/ChangeLesson')),
  under: lazy(() => import('./lesson/UnderLesson')),
  song: lazy(() => import('./lesson/SongLesson')),
} satisfies Record<LessonId, unknown>;
const FirstTune = lazy(() => import('./front/FirstTune'));
const Songs = lazy(() => import('./front/Songs'));
const Names = lazy(() => import('./front/Names'));
const Path = lazy(() => import('./front/Path'));
const Playground = lazy(() => import('./front/Playground'));

/** The button that led here is gone: the keyboard, and a screen reader, go on from the new screen's title. */
function Arrived() {
  useEffect(() => {
    if (navigator.userActivation?.hasBeenActive && document.activeElement === document.body)
      document.querySelector<HTMLElement>('.ft-lesson h1')?.focus({ preventScroll: true });
  }, []);
  return null;
}

/** Studio's screen: in Learn the course (its map, a lesson, a song), in Explore something to play, or every tool. */
export default function StudioView() {
  const open = useLesson((s) => s.open);
  const tune = useFront((s) => s.tune);
  const past = useFront((s) => s.past);
  const song = useFront((s) => s.song);
  const names = useFront((s) => s.names);
  const path = useStudio((s) => s.path);
  const tools = useStudio((s) => s.tools);
  const kept = useStudio((s) => s.kept);
  const map = useStudio((s) => s.map);
  useEffect(() => receiveSelection(), []);
  // The lessons by name: Back goes to the map, and from a lesson opened there to the list.
  useBackLayer(path === 'learn' && names, () => showNames(false));
  // A phone's Back: from a lesson to the map, from every tool to the simple Explore, or to the map that opened it.
  useBackLayer(path === 'learn' && !!open, closeLesson);
  useBackLayer(path === 'learn' && !open && tune && past, () => showTune(false));
  // From a song to the list of them, and from the list to the map.
  useBackLayer(path === 'learn' && !open && !!song, () => showSong(null));
  useBackLayer(path === 'learn' && !open && !!song && song !== 'list', () => showSong('list'));
  useBackLayer(path !== 'learn' && map, openMap);
  useBackLayer(path !== 'learn' && tools && !kept, () => setStudio({ tools: false, path: 'explore' }));
  useEffect(() => {
    if (kept && !tools) setStudio({ kept: false });
  }, [kept, tools]);
  const Screen =
    path === 'learn'
      ? open
        ? SCREENS[open]
        : tune
          ? FirstTune
          : song
            ? Songs
            : names
              ? Names
              : Path
      : path === 'explore' && !tools
        ? Playground
        : null;
  // Chords searched for are shown by the full Explore, which takes the request once it is on screen.
  const asked = useProgressionRequest() !== null && !!Screen;
  useEffect(() => {
    if (asked) setStudio({ tools: true, path: 'explore' });
  }, [asked]);
  return Screen ? (
    <Suspense fallback={null}>
      <Leave value={openMap}>
        <Screen />
      </Leave>
      <Arrived key={[path, open, tune, song, names].join()} />
    </Suspense>
  ) : (
    <Studio />
  );
}
