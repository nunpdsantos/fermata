import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { ViewLoadingFallback } from '../components/ViewSlot';
import { micOff } from '../services/microphone/micSwitch';
import { useBackLayer } from '../state/appHistory';
import { useBareNeck } from '../state/capo';
import { useTunerRequest } from '../components/tuner/tunerRequest';
import { useProgressionRequest } from '../state/progressionRequest';
import { useAppStore } from '../state/store';
import { receiveSelection } from './actions';
import {
  backFromDetour,
  closePractice,
  showCourse,
  showDrills,
  showNames,
  showPlacing,
  showSkill,
  showSong,
  showTune,
  useFront,
} from './front/front';
import { COURSE, LEVELS } from './front/course';
import { APART } from './lesson/apart';
import { InCourse } from './lesson/neck';
import { closeLesson, useLesson, Where, type LessonId } from './lesson/place';
import {
  isTwo,
  PRACTICES,
  skillOf,
  type AnswerStep,
  type BuildStep,
  type EarStep,
  type Grade,
  type HandStep,
  type ReadStep,
  type RhythmStep,
  type SingStep,
} from './practice/skills';
import { comeBack, setStudio, showPath, toExplore, useStudio } from './session';
import Studio from './Studio';
import { useWords } from './words';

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
  bass: lazy(() => import('./lesson/BassLesson')),
  turns: lazy(() => import('./lesson/TurnsLesson')),
  both: lazy(() => import('./lesson/BothLesson')),
  walk: lazy(() => import('./lesson/WalkLesson')),
  waltz: lazy(() => import('./lesson/WaltzLesson')),
  piece: lazy(() => import('./lesson/PieceLesson')),
  lead: lazy(() => import('./lesson/LeadLesson')),
  dim: lazy(() => import('./lesson/DimLesson')),
  turn: lazy(() => import('./lesson/TurnLesson')),
  dusk: lazy(() => import('./lesson/DuskLesson')),
  swing: lazy(() => import('./lesson/SwingLesson')),
  circle: lazy(() => import('./lesson/CircleLesson')),
  melodic: lazy(() => import('./lesson/MelodicLesson')),
  tones: lazy(() => import('./lesson/TonesLesson')),
  aug: lazy(() => import('./lesson/AugLesson')),
  seventh: lazy(() => import('./lesson/SeventhLesson')),
  pulse: lazy(() => import('./lesson/PulseLesson')),
  ground: lazy(() => import('./lesson/GroundLesson')),
  dominant: lazy(() => import('./lesson/DominantLesson')),
  close: lazy(() => import('./lesson/CloseLesson')),
  modes: lazy(() => import('./lesson/ModesLesson')),
  travel: lazy(() => import('./lesson/TravelLesson')),
  ornament: lazy(() => import('./lesson/OrnamentLesson')),
  whole: lazy(() => import('./lesson/WholeLesson')),
  grand: lazy(() => import('./lesson/GrandLesson')),
  clefs: lazy(() => import('./lesson/ClefsLesson')),
  sixth: lazy(() => import('./lesson/SixthLesson')),
  gallop: lazy(() => import('./lesson/GallopLesson')),
  trio: lazy(() => import('./lesson/TrioLesson')),
  off: lazy(() => import('./lesson/OffLesson')),
  touch: lazy(() => import('./lesson/TouchLesson')),
  shift: lazy(() => import('./lesson/ShiftLesson')),
  broken: lazy(() => import('./lesson/BrokenLesson')),
  round: lazy(() => import('./lesson/RoundLesson')),
  penta: lazy(() => import('./lesson/PentaLesson')),
  blues: lazy(() => import('./lesson/BluesLesson')),
  soft: lazy(() => import('./lesson/SoftLesson')),
  away: lazy(() => import('./lesson/AwayLesson')),
  secondary: lazy(() => import('./lesson/SecondaryLesson')),
  odd: lazy(() => import('./lesson/OddLesson')),
  colours: lazy(() => import('./lesson/ColoursLesson')),
  form: lazy(() => import('./lesson/FormLesson')),
} satisfies Record<LessonId, unknown>;
const FirstTune = lazy(() => import('./front/FirstTune'));
const Songs = lazy(() => import('./front/Songs'));
const Names = lazy(() => import('./front/Names'));
const Home = lazy(() => import('./front/Home'));
const Path = lazy(() => import('./front/Path'));
const Exercises = lazy(() => import('./front/Exercises'));
const Placement = lazy(() => import('./front/Placement'));
const Skill = lazy(() => import('./front/Skill'));
const ReadPractice = lazy(() => import('./practice/ReadPractice'));
const RhythmPractice = lazy(() => import('./practice/RhythmPractice'));
const EarPractice = lazy(() => import('./practice/EarPractice'));
const SingPractice = lazy(() => import('./practice/SingPractice'));
const BuildPractice = lazy(() => import('./practice/BuildPractice'));
const HandPractice = lazy(() => import('./practice/HandPractice'));
const Review = lazy(() => import('./practice/Review'));
/** One step of a skill. */
function Practising() {
  const id = useFront((s) => s.practice);
  const instrument = useAppStore((s) => s.instrument);
  if (!id) return null;
  const [skill, step] = id.split('.');
  if (skill === 'review') return <Review key={id} grade={Number(step) as Grade} />;
  if (skill === 'ear') return <EarPractice key={id} step={step as EarStep | AnswerStep} />;
  if (skill === 'build') return <BuildPractice key={id} step={step as BuildStep} />;
  if (skill === 'sing') return <SingPractice key={id} step={step as SingStep} />;
  // Another instrument is another hand: it begins again.
  if (skill === 'hand') return <HandPractice key={id + instrument} step={step as HandStep} />;
  return skill === 'read' ? (
    <ReadPractice key={isTwo(step as ReadStep) ? id + instrument : id} step={step as ReadStep} />
  ) : (
    <RhythmPractice key={id} step={step as RhythmStep} />
  );
}
const Playground = lazy(() => import('./front/Playground'));
const Everything = lazy(() => import('./front/Everything'));

/** The button that led here is gone: the keyboard, and a screen reader, go on from the new screen's title. */
function Arrived() {
  useEffect(() => {
    if (navigator.userActivation?.hasBeenActive && document.activeElement === document.body)
      document.querySelector<HTMLElement>('.ft-lesson h1')?.focus({ preventScroll: true });
  }, []);
  return null;
}

/** Studio's screen: in Learn home and what it opens (the course, a skill, a lesson, a song), in Explore its first page and what that opens. */
export default function StudioView() {
  const instrument = useAppStore((s) => s.instrument);
  const open = useLesson((s) => s.open);
  const tune = useFront((s) => s.tune);
  const past = useFront((s) => s.past);
  const song = useFront((s) => s.song);
  const course = useFront((s) => s.course);
  const names = useFront((s) => s.names);
  const skill = useFront((s) => s.skill);
  const practice = useFront((s) => s.practice);
  const drills = useFront((s) => s.drills);
  const placing = useFront((s) => s.placing);
  const path = useStudio((s) => s.path);
  const tools = useStudio((s) => s.tools);
  const free = useStudio((s) => s.free);
  const kept = useStudio((s) => s.kept);
  const visit = useStudio((s) => s.visit);
  const away = useStudio((s) => s.away);
  const map = useStudio((s) => s.map);
  const over = useStudio((s) => !!s.over);
  useEffect(() => receiveSelection(), []);
  useEffect(() => {
    useBareNeck.setState({ bare: path === 'learn' });
    return () => useBareNeck.setState({ bare: false });
  }, [path]);
  // A phone's Back: the map of the course and the steps of a skill lie over home, the lessons by name over either.
  // It is all still there under Explore, when that was opened over it.
  const learn = path === 'learn' || map;
  useBackLayer(learn && course, () => showCourse(false));
  useBackLayer(learn && drills, () => showDrills(false));
  useBackLayer(learn && !!skill, () => showSkill(null));
  useBackLayer(learn && names, () => showNames(false));
  // What was opened from there goes back there; from another view, to that view.
  useBackLayer(learn && !!open && open !== away, closeLesson);
  useBackLayer(learn && !open && !!practice, closePractice);
  useBackLayer(learn && !open && tune && past, () => showTune(false));
  // "Find my level", back to the first tune or to home, wherever it was asked for.
  useBackLayer(learn && placing, () => showPlacing(false));
  // From a song to the list of them, and from the list home.
  useBackLayer(learn && !open && !!song, () => showSong(null));
  useBackLayer(learn && !open && !!song && song !== 'list', () => showSong('list'));
  // From Explore to what was on before it, from what it opens to its first page, and from a question to what it is about.
  useBackLayer(path !== 'learn' && map, () => showPath('learn'));
  useBackLayer(path !== 'learn' && !!free && !visit, toExplore);
  useBackLayer(path !== 'learn' && tools && !kept && !visit, toExplore);
  useBackLayer(path === 'try' && !over, () => showPath('explore'));
  useBackLayer(path !== 'learn' && over, comeBack);
  useEffect(() => {
    if (kept && !tools) setStudio({ kept: false });
  }, [kept, tools]);
  useEffect(() => {
    if (away && open !== away) setStudio({ away: null });
  }, [away, open]);
  const Screen =
    path === 'learn'
      ? open
        ? SCREENS[open]
        : practice
          ? Practising
          : placing
            ? Placement
            : tune
              ? FirstTune
              : song
                ? Songs
                : names
                  ? Names
                  : skill
                    ? Skill
                    : drills
                      ? Exercises
                      : course
                        ? Path
                        : Home
      : path === 'explore' && !tools
        ? free
          ? Playground
          : Everything
        : null;
  /** Something is played there: home, the lists and Explore's first page cannot use a note, and the microphone is on only for playing. */
  const playing =
    path === 'learn'
      ? !!open || !!practice || placing || tune || (!!song && song !== 'list')
      : Screen !== Everything;
  // The tuner hears over any of them, and leaves nothing listening behind it.
  const tuning = useTunerRequest((s) => s.open);
  useEffect(() => {
    if (!playing && !tuning) micOff();
  }, [playing, tuning]);
  // Chords searched for are shown by the full Explore, which takes the request once it is on screen.
  const asked = useProgressionRequest() !== null && !!Screen;
  useEffect(() => {
    if (asked) setStudio({ tools: true, path: 'explore' });
  }, [asked]);
  // What was found over something else has been left: that is on again, before home is seen.
  const home = Screen === Home;
  useLayoutEffect(() => {
    if (home) backFromDetour();
  }, [home]);
  const { w } = useWords();
  /** Songs, the exercises and their maps are reached from home; the first tune is the first lesson. */
  const at = open || Screen === Path || Screen === Names || Screen === FirstTune ? 'lessons' : 'home';
  useEffect(() => setStudio({ at }), [at]);
  /** What "Copy link" in the menu copies (TopBar.tsx): a lesson, or a song; both open for anybody (state/bootView.ts). */
  const link = open ? `try=${open}` : Screen === Songs && song !== 'list' ? `song=${song}` : '';
  useEffect(() => setStudio({ link }), [link]);
  const grade = (g: Grade) => w('Grade ', 'Grau ', 'Grado ') + g;
  const level = LEVELS[COURSE.find((l) => l.open === open)?.level ?? -1];
  const step = PRACTICES.find((p) => p.id === practice);
  const own = step && skillOf(step.id);
  // A name too long for the corner is left out: half of it would be untrue of half the exercises.
  const skillName = own && !own.short ? own.name : undefined;
  /** Where in the course this screen is, said in its corner. */
  const where =
    path !== 'learn'
      ? ''
      : open
        ? level
          ? `${grade(level.grade)} · ${w(...level.name)}`
          : ''
        : step
          ? grade(step.grade) + (skillName ? ` · ${w(...skillName)}` : '')
          : '';
  return Screen ? (
    <Suspense fallback={<ViewLoadingFallback quiet />}>
      <Where value={where}>
        <InCourse.Provider value={path === 'learn'}>
          <Screen key={open && APART.has(open) ? instrument : undefined} />
        </InCourse.Provider>
      </Where>
      <Arrived key={[path, open, practice, tune, song, names, skill, course, drills, placing].join()} />
    </Suspense>
  ) : (
    <Studio />
  );
}
