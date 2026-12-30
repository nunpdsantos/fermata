import { useTranslation } from 'react-i18next';
import { Button } from '../../ui/Button';

interface ReadMoreProps {
  /** What it goes on about, for whoever hears the button's name and does not see where it stands. */
  about: string;
  /** The paragraph it opens. */
  controls: string;
  open: boolean;
  onToggle: () => void;
}

/** The rest of an explanation, for whoever wants it: one tap, and it stays open. On paper it is all there. */
export function ReadMore({ about, controls, open, onToggle }: ReadMoreProps) {
  const { t } = useTranslation();
  const label = t(open ? 'lesson.readLess' : 'lesson.readMore');
  return (
    <Button variant="link" className="-ml-1.5" aria-expanded={open} aria-controls={controls} aria-label={`${label}: ${about}`} onClick={onToggle}>
      {label} <span aria-hidden="true">{open ? '⌃' : '⌄'}</span>
    </Button>
  );
}
