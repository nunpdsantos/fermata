import { one, seeded } from './make';
import { coreIn, isAnswer, SKILLS, type Grade, type SkillId } from './skills';

/** What a grade is for, where that is not the last thing its skill comes to. */
const GOALS: Partial<Record<Grade, Partial<Record<SkillId, string>>>> = {
  2: { read: 'both', hand: 'both' },
};
/**
 * Which step of each skill is asked for: the first time what the grade was for,
 * then any of them; and the same ones until the review is done, however often it is left.
 */
export function picksFor(grade: Grade, times: number) {
  const rnd = seeded(grade * 1000 + times);
  return SKILLS.map((skill) => {
    // Not what is only read, nor what is done once, nor an answer: nobody can say that one was right.
    const steps = coreIn(skill, grade)
      .filter((s) => !s.once)
      .map((s) => s.id.split('.')[1])
      .filter((s) => !isAnswer(s));
    return times ? one(steps, rnd) : (GOALS[grade]?.[skill.id] ?? steps.at(-1)!);
  });
}
