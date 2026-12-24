import { useEffect, useState } from 'react';
import { MODULE_INDEX } from '../../data/moduleIndex';
import { getModuleTitle, loadModuleIndex } from '../../data/moduleIndexI18n';
import { isFresh, useLearnSessionStore } from '../../state/learnSessionStore';
import { useWords } from '../words';

/** The theory lesson left open, by its name in the learner's language; undefined when there is none to go back to. */
export function useOlderLesson(): string | undefined {
  const { lang } = useWords();
  const last = useLearnSessionStore((s) => s.screen);
  const id = last && isFresh(last.at) ? last.moduleId : undefined;
  const [, ready] = useState('');
  useEffect(() => {
    if (id)
      void loadModuleIndex(lang)
        .then(() => ready(lang))
        .catch(() => undefined);
  }, [id, lang]);
  return id && (getModuleTitle(id, lang) ?? MODULE_INDEX.find((m) => m.id === id)?.title);
}
