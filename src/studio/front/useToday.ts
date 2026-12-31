import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../../state/store';
import { LESSONS, useLesson } from '../lesson/place';
import { ownId, PRACTICES, skillOf } from '../practice/skills';
import { useStepName } from '../practice/useSteps';
import { useWords } from '../words';
import { COURSE, FOR_PLAYERS, LEVELS, type SongId } from './course';
import { DUETS } from './duets';
import { beatIsNext, begin, learner, openPractice, openToday, showSong, useCourse, useFront } from './front';
import { ODE } from './ode';
import { dayOf, plan, rowsOf, type Row } from './dayPlan';
import { SONGS } from './tunes';

/** The day it is, looked at again whenever the app is come back to: left open overnight, it has another plan in the morning. */
function useDay() {
  const [day, setDay] = useState(() => dayOf());
  useEffect(() => {
    const look = () => setDay(dayOf());
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  return day;
}
/** Today's things for the grade on screen, as they stand: made and kept the first time they are asked for. */
export function useToday(): Row[] {
  const day = useDay();
  const { grade } = useCourse();
  const front = useFront();
  const places = useLesson((s) => s.at);
  const instrument = useAppStore((s) => s.instrument);
  const kept = front.today?.day === day ? front.today.of[grade] : undefined;
  useEffect(() => {
    if (!kept) openToday();
  }, [kept, grade, day]);
  return useMemo(() => {
    const now = learner();
    return rowsOf(kept ?? plan(now, day), now, day);
    // What `learner` reads: a change of any of it is another answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kept, day, front, places, instrument]);
}

/** What a thing is called, what kind it is, how far it was left, and the way into it. */
export function useThing() {
  const { w } = useWords();
  const stepName = useStepName();
  const left = useFront((s) => s.left);
  const guitar = useAppStore((s) => s.instrument !== 'piano');
  const songs = useFront((s) => s.places);
  const timed = useFront((s) => s.timed);
  const note = useFront((s) => s.note);
  const { places, part } = useCourse();
  const on = w('Carry on', 'Continuar', 'Continuar');
  const again = w('again', 'de novo', 'de nuevo');
  return ({ slot, id, kind }: Pick<Row, 'slot' | 'id' | 'kind'>) => {
    if (kind === 'song') {
      const { name } = [...SONGS, ...DUETS].find((s) => s.id === id)!;
      const what = w('Song', 'Canção', 'Canción');
      return {
        name: typeof name === 'string' ? name : w(...name),
        kind: what,
        over: slot === 'again' || timed.includes(id as SongId) ? `${what} · ${again}` : what,
        on: songs[id as SongId]
          ? on
          : beatIsNext(id as SongId) && w('Now with the beat', 'Agora com o tempo', 'Ahora con el pulso'),
        open: () => showSong(id as SongId),
      };
    }
    if (kind === 'practice') {
      const step = PRACTICES.find((s) => s.id === id)!;
      const skill = skillOf(step.id);
      const what = skill ? w(...(skill.short ?? skill.name)) : w('Review', 'Revisão', 'Repaso');
      return {
        name: stepName(step),
        kind: what,
        over:
          slot === 'warm' && !step.once
            ? w('To warm up', 'Para aquecer', 'Para calentar')
            : slot === 'again'
              ? `${what} · ${again}`
              : skill
                ? w(...skill.name)
                : w('To finish', 'Para terminar', 'Para terminar'),
        on: left[ownId(step.id, guitar)] && on,
        open: () => openPractice(step.id),
      };
    }
    const lesson = COURSE.find((l) => l.open === id)!;
    const [begun, whole] =
      lesson.open === 'tune' ? [note, ODE.length] : [places[lesson.open].step, LESSONS[lesson.open].length];
    const some = part(lesson);
    return {
      name: w(...lesson.name),
      kind: w('Lesson', 'Aula', 'Lección'),
      over: w(...LEVELS[lesson.level].name),
      on: begun && !some ? `${on} · ${lesson.open === 'tune' ? begun : begun + 1} / ${whole}` : undefined,
      open: () => begin(lesson),
    };
  };
}
/** What was just finished, by its name, and how much of it if not all: said once, over what comes next. */
export function useWon(): { name: string; some?: string } | undefined {
  const { w } = useWords();
  const stepName = useStepName();
  const filled = useFront((s) => s.filled);
  const { part, places } = useCourse();
  const over = [...COURSE, FOR_PLAYERS].find((l) => l.open === filled);
  const drilled = PRACTICES.find((s) => s.id === filled);
  if (!over) return drilled && { name: stepName(drilled) };
  // Some of its screens were gone past: it says how many were played.
  const some = over.open !== 'tune' && places[over.open].left && part(over);
  return {
    name: w(...over.name),
    ...(some && over.open !== 'tune' && { some: `${some} / ${LESSONS[over.open].length}` }),
  };
}
