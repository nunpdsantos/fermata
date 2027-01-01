import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button.tsx';
import { ICONS } from './icons.tsx';
import { startMetronome, stopMetronome, useMetronome, useMetronomeSettings } from '../../services/metronome/metronome.ts';

/**
 * The metronome while a sheet lies over its bar (release 60): under the
 * sheet's title, in the sheet's own room for it (`Sheet`, `data-sheet-beat`),
 * so that what sounds can always be stopped. The count, the tempo and ■, and
 * no more: the bar is there again once the sheet is closed. Stopped here, it
 * stays with ▶ until then, so that nothing in the sheet moves under the
 * finger. In the tuner it says that the clicks wait (`metronome.ts`).
 */
export function MetronomeStrip() {
  const { t } = useTranslation();
  const { bpm, beats } = useMetronomeSettings();
  const running = useMetronome((s) => s.running);
  const waiting = useMetronome((s) => s.waiting);
  const beat = useMetronome((s) => s.beat);
  const on = running || waiting;
  return (
    <div
      role="group"
      aria-label={t('metronomeTool.region')}
      className="metro-strip"
      data-testid="metronome-strip"
      data-running={running || undefined}
      data-waiting={waiting || undefined}
    >
      {waiting ? (
        <p className="metro-strip-note" role="status">{t('metronomeTool.waits')}</p>
      ) : (
        <>
          <span className="metro-count" aria-hidden="true">
            {Array.from({ length: beats }, (_, i) => (
              <span key={i} className="metro-beat" data-current={beat === i + 1 || undefined}>{i + 1}</span>
            ))}
          </span>
          <span className="metro-tempo-text" aria-label={t('metronomeTool.tempoNow', { bpm })} role="img">{bpm}</span>
        </>
      )}
      <Button
        variant="secondary"
        className="metro-strip-stop"
        aria-label={on ? t('metronomeTool.stop') : t('metronomeTool.start')}
        startIcon={on ? ICONS.stop : ICONS.play}
        onClick={() => (on ? stopMetronome('user') : startMetronome())}
        data-testid="metronome-strip-play"
      >
        {on ? t('metronomeTool.stopWord') : t('metronomeTool.startWord')}
      </Button>
    </div>
  );
}
