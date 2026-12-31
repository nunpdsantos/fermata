import { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { SPRING_MICRO } from '../../design/tokens/motion';

interface ChoiceChipsProps {
  choices: string[];
  disabled: boolean;
  /** The choice the user tapped (drives wrong-answer styling during feedback). */
  selected: string | null;
  /** The tapped choice is the right sound, wrong spelling — amber, not red. */
  selectedNearMiss?: boolean;
  /** The canonical correct choice — only shown (success-styled) during feedback. */
  correctChoice: string | null;
  /**
   * How a choice reads on its chip (translated degree/function/cadence/key
   * names). Defaults to the choice itself; onSelect always gets the raw value.
   */
  labelFor?: (choice: string) => string;
  onSelect: (choice: string) => void;
}

/** Long labels (full key/chord spellings) get a single column for readability. */
const LONG_LABEL = 24;

export function ChoiceChips({
  choices,
  disabled,
  selected,
  selectedNearMiss = false,
  correctChoice,
  labelFor = (choice) => choice,
  onSelect,
}: ChoiceChipsProps) {
  const { t } = useTranslation();
  // First-tap guard: once a tap fires we lock locally and ignore the rest.
  // This stops a fast double-tap from double-submitting BEFORE React re-renders
  // with `disabled` — the #1 competitor complaint. The runner guards again.
  const locked = useRef(false);

  // Re-arm the guard whenever the group becomes interactive again (next
  // question). Done in an effect — never mutate a ref during render.
  useEffect(() => {
    if (!disabled) locked.current = false;
  }, [disabled]);

  const oneColumn = choices.some((c) => labelFor(c).length > LONG_LABEL);

  const handleSelect = (choice: string) => {
    if (disabled || locked.current) return;
    locked.current = true;
    onSelect(choice);
  };

  return (
    <div
      role="group"
      aria-label={t('drill.a11y.choices')}
      className={`grid gap-2 ${oneColumn ? 'grid-cols-1' : 'grid-cols-2'}`}
    >
      {choices.map((choice) => {
        const isSelected = selected === choice;
        const showCorrect = disabled && correctChoice === choice;
        const showWrong = disabled && isSelected && correctChoice !== choice;
        const showAmber = showWrong && selectedNearMiss;

        let stateClass = '';
        if (showCorrect) {
          stateClass = 'bg-emerald-500/15 border-emerald-500/40 text-success';
        } else if (showAmber) {
          stateClass = 'bg-amber-500/15 border-amber-500/40 text-warning';
        } else if (showWrong) {
          stateClass = 'bg-red-500/15 border-red-500/40 text-danger';
        }

        const neutral = !showCorrect && !showWrong;

        return (
          <m.button
            key={choice}
            type="button"
            whileTap={!disabled ? { scale: 0.97, transition: SPRING_MICRO } : undefined}
            onClick={() => handleSelect(choice)}
            disabled={disabled}
            aria-disabled={disabled}
            // The red alone tells nobody who cannot see it which one was theirs.
            aria-label={showWrong ? t('lesson.yourAnswer', { answer: labelFor(choice) }) : undefined}
            className={`min-h-[max(var(--tap),52px)] max-sm:min-h-[60px] px-3 py-2.5 rounded-xl text-body font-medium border transition-all duration-150 ${stateClass} ${
              disabled ? 'cursor-default' : 'cursor-pointer'
            }`}
            style={
              neutral
                ? {
                    backgroundColor: 'color-mix(in srgb, var(--card) 60%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--border) 50%, transparent)',
                    color: 'var(--text-muted)',
                  }
                : undefined
            }
          >
            {labelFor(choice)}
          </m.button>
        );
      })}
    </div>
  );
}
