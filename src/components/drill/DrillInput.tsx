/**
 * DrillInput — routes a DrillItem to its tap-only answer component by
 * input.format and wires per-format feedback highlighting from the canonical
 * answer. Shared by the normal session (DrillView) and the timed Sprint, so
 * both render identical inputs and grading.
 *
 * The input is disabled during feedback; answer payloads carry display strings
 * (grading normalizes display → ASCII).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DrillItem } from '../../core/types/drill';
import { isEnharmonicNoteChoice, type AnswerPayload } from './grading';
import { choiceLabel, toContentLanguage } from './drillText';
import '../../i18n/drillTerms'; // the Drill's terms load with the Drill (A12)
import { useNoteNames } from './noteNames';
import { ReadingInput } from './ReadingInput';
import { ChoiceChips } from './ChoiceChips';
import { NoteChips } from './NoteChips';
import { AccidentalSlots } from './AccidentalSlots';
import { RootQualityChips } from './RootQualityChips';

interface DrillInputProps {
  item: DrillItem;
  phase: 'answering' | 'feedback';
  onAnswer: (payload: AnswerPayload) => void;
  /** What was chosen before the page was opened again on its verdict. */
  picked?: string | null;
}

export function DrillInput({ item, phase, onAnswer, picked: before = null }: DrillInputProps) {
  const disabled = phase === 'feedback';
  // The choice the learner tapped, so feedback can mark it (audit W7-07).
  // The parent keys this component per presentation, so it starts empty for
  // every new question.
  const [picked, setPicked] = useState<string | null>(before);
  const { t, i18n } = useTranslation();
  const lang = toContentLanguage(i18n.language);
  const names = useNoteNames();

  switch (item.input.format) {
    case 'fretboard':
      return <ReadingInput spec={item.input} disabled={disabled} before={before}
        accepted={item.answer.kind === 'fretPitch' ? item.answer.accepted : []}
        onAnswer={(place) => onAnswer({ format: 'fretboard', ...place })} />;

    case 'choice': {
      const correct = item.answer.kind === 'choice' ? item.answer.correct : null;
      return (
        <ChoiceChips
          choices={item.input.choices}
          disabled={disabled}
          selected={disabled ? picked : null}
          selectedNearMiss={disabled && picked !== null && isEnharmonicNoteChoice(picked, correct)}
          correctChoice={disabled ? correct : null}
          labelFor={(choice) => choiceLabel(item, choice, t, lang, names)}
          onSelect={(choice) => {
            setPicked(choice);
            onAnswer({ format: 'choice', choice });
          }}
        />
      );
    }
    case 'noteChips': {
      const correctNotes = item.answer.kind === 'notes' ? item.answer.notes : [];
      return (
        <NoteChips
          chips={item.input.chips}
          labelFor={names?.note}
          expectedCount={item.input.expectedCount}
          disabled={disabled}
          onAnswer={(notes) => onAnswer({ format: 'noteChips', notes })}
          feedback={disabled ? { correctNotes } : undefined}
        />
      );
    }
    case 'accidentalSlots': {
      const correctSpelled = item.answer.kind === 'accidentals' ? item.answer.spelled : [];
      return (
        <AccidentalSlots
          letters={item.input.letters}
          labelFor={names?.note}
          disabled={disabled}
          onAnswer={(spelled) => onAnswer({ format: 'accidentalSlots', spelled })}
          feedback={disabled ? { correctSpelled } : undefined}
        />
      );
    }
    case 'rootQuality': {
      const rq = item.answer.kind === 'rootQuality' ? item.answer : null;
      return (
        <RootQualityChips
          roots={item.input.roots}
          labelFor={names?.note}
          qualities={item.input.qualities}
          disabled={disabled}
          onAnswer={({ root, quality }) => onAnswer({ format: 'rootQuality', root, quality })}
          feedback={disabled && rq ? { correctRoot: rq.root, correctQuality: rq.quality } : undefined}
        />
      );
    }
  }
}
