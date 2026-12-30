import { Suspense, lazy, useEffect, useRef, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppStore, type ViewMode } from '../../state/store.ts';
import { CLASSIC_LIVE, studio, switchEdition, useStudio, openExplore, setStudio } from '../../studio/session';
import { Segment } from '../ui/Segment.tsx';
import { FermatinaMark } from '../ui/FermatinaMark';
import { Button } from '../ui/Button.tsx';
import { Menu } from '../ui/Menu.tsx';
import { toast } from '../../state/toastStore.ts';
import { useMediaQuery } from '../../hooks/useMediaQuery.ts';
import { usePwaUpdateStore, applyUpdateOrReload } from '../../hooks/usePWA.ts';
import { requestDemo, useDemoRequest } from '../../state/demoRequest.ts';
import { resumeAudio } from '../../core/services/audio.ts';
import { TunerHost } from '../tuner/TunerHost.tsx';
import { openTuner, useTunerRequest } from '../tuner/tunerRequest.ts';
import { useMetronomeRequest } from '../../state/metronomeRequest.ts';
import { useSettingsRequest } from '../../state/settingsRequest.ts';
import { deliverLink } from '../../services/deliverLink.ts';
import { useShareLinkLabel } from '../../hooks/useShareLinkLabel.ts';
import { MicSwitch } from '../tuner/MicSwitch.tsx';
import { micOff, tapMic, useMic } from '../../services/microphone/micSwitch.ts';
import { microphoneSupported } from '../../services/microphone/support.ts';
import { openReportForm, reportDetails, reportUrl } from '../../services/reportProblem.ts';

// Settings is a lazy chunk (wave 2 integration, for the entry file's budget):
// fetched the first time it is opened, then kept mounted (its close animation
// and focus return). A failed download says so once and leaves it closed; the
// NEXT open builds a fresh lazy() (React keeps a rejected one for good) and
// remounts it under a new key, so it really downloads again. (Building the
// fresh lazy() at once instead retried in the same open, and React then kept
// the failed fiber, so Settings never opened again: final review of wave 2.)
type SettingsProps = { open: boolean; onClose: () => void };
const loadSettings = () => lazy<ComponentType<SettingsProps>>(() =>
  import('./SettingsSheet.tsx').then((m) => ({ default: m.SettingsSheet })).catch(() => ({ default: SettingsUnavailable })));
let SettingsSheet = loadSettings();
let settingsFailed = false;
function SettingsUnavailable({ onClose }: SettingsProps) {
  const { t } = useTranslation();
  // Said once: this stays mounted until the next open, and a language change
  // (a new `t`) must not say it again (wave 3 final review).
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    settingsFailed = true;
    onClose();
    toast(t('settings.loadError'), 'error');
  }, [t, onClose]);
  return null;
}

// The metronome (wave 3, stream M) is a lazy chunk too: its bar, clock and
// words are fetched the first time "⋯" → "Metronome" is chosen, then kept
// mounted (a running metronome survives the bar's re-renders). A failed
// download says so once; the next choice builds a fresh lazy() under a new
// key, as Settings does.
type MetronomeProps = { open: boolean; onClose: () => void };
const loadMetronome = () => lazy<ComponentType<MetronomeProps>>(() =>
  import('../metronome/MetronomeHost.tsx').catch(() => ({ default: MetronomeUnavailable })));
let MetronomeHost = loadMetronome();
let metronomeFailed = false;
function MetronomeUnavailable({ onClose }: MetronomeProps) {
  const { t } = useTranslation();
  // Said once (as SettingsUnavailable): a language change does not repeat it.
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    metronomeFailed = true;
    onClose();
    toast(t('metronomeToolEntry.loadFailed'), 'error');
  }, [t, onClose]);
  return null;
}

const VIEWS: ViewMode[] = ['explore', 'learn', 'drill'];
const VIEW_KEYS: Record<ViewMode, string> = {
  explore: 'nav.explore',
  learn: 'nav.learn',
  drill: 'nav.drill',
};

/** Studio's two places in Learn, from anywhere in the app. */
const toPlace = (place: 'home' | 'lessons') =>
  import('../../studio/front/front').then((m) => (place === 'home' ? m.openHome() : m.openCourse()));

const SEARCH_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16" y2="16" />
  </svg>
);

/**
 * Top bar (W11-A, D-26/D-28): Fermatina · Explore / Learn / Drill · search · "⋯".
 * The tabs are a Segment in tabs mode: the selected tab paints its own
 * highlight, so it can never sit misaligned after a font load, a resize, an
 * orientation change or a language change (the old sliding indicator was
 * measured once per view change and drifted). Language, theme and backup
 * moved from here into Settings ("⋯" → Settings).
 */
export function TopBar() {
  const { t, i18n } = useTranslation();
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Mounted from the first open on (the sheet animates out and returns focus).
  const [settingsMounted, setSettingsMounted] = useState(false);
  // Bumped when a failed download is tried again: a new fiber for the fresh lazy().
  const [settingsAttempt, setSettingsAttempt] = useState(0);
  const openSettings = () => {
    if (settingsFailed) {
      settingsFailed = false;
      SettingsSheet = loadSettings();
      setSettingsAttempt((n) => n + 1);
    }
    setSettingsMounted(true);
    setSettingsOpen(true);
  };
  const [closeSettings] = useState(() => () => setSettingsOpen(false));
  // The first screen's "Bring your progress" asks for the same opening (state/settingsRequest.ts).
  const openSettingsRef = useRef(openSettings);
  useEffect(() => { openSettingsRef.current = openSettings; });
  useEffect(() => useSettingsRequest.subscribe((now, before) => {
    if (now.asked !== before.asked) openSettingsRef.current();
  }), []);
  const [metronomeOpen, setMetronomeOpen] = useState(false);
  // Mounted from the first open on (a running metronome lives in it).
  const [metronomeMounted, setMetronomeMounted] = useState(false);
  const [metronomeAttempt, setMetronomeAttempt] = useState(0);
  const openMetronome = () => {
    if (metronomeFailed) {
      metronomeFailed = false;
      MetronomeHost = loadMetronome();
      setMetronomeAttempt((n) => n + 1);
    }
    setMetronomeMounted(true);
    setMetronomeOpen(true);
    // Already open: back to its ▶.
    document.querySelector<HTMLElement>('[data-testid="metronome-play"]')?.focus({ preventScroll: true });
  };
  const [closeMetronome] = useState(() => () => setMetronomeOpen(false));
  // Quick Search's "Metronome" result asks for the same opening (state/metronomeRequest.ts).
  const openMetronomeRef = useRef(openMetronome);
  useEffect(() => { openMetronomeRef.current = openMetronome; });
  useEffect(() => useMetronomeRequest.subscribe((now, before) => {
    if (now.asked !== before.asked) openMetronomeRef.current();
  }), []);
  // Where its bar is never shown (Drill, the tour playing) the menu does not offer it.
  const tourPlaying = useDemoRequest() !== null;
  const offerMetronome = view !== 'drill' && !tourPlaying;
  // The tuner (a sheet, not tied to a view) is offered in Drill too, but not
  // while the tour plays: the tour drives the screen and sounds, and a modal
  // sheet listening to it would stand between the tour and what it shows
  // (wave 3 integration).
  const offerTuner = !tourPlaying;
  // The microphone switch (brief U): where a note played can be used — Explore,
  // and a check answered on the instrument — never while the tour plays (the
  // tour turns it off: nothing it shows can use a played note).
  const checkOpen = useMic((s) => s.check);
  const offerMic = !tourPlaying && (view === 'explore' || checkOpen);
  // Its sentences show under the bar only where no other switch carries them (inline in a check, at the tuner's top).
  const tunerOpen = useTunerRequest((s) => s.open);
  // The tabs never move between views (brief U2). The switch is offered only
  // where a played note can be used, so the bar keeps its place by width:
  // - below 360 px the three tabs need the room: search lives in "⋯" (as on
  //   main), and where the switch is not offered an empty slot of its width
  //   stands in its place;
  // - 360–639 px: where the switch is offered it takes the magnifier's place
  //   and Search is the first item of "⋯"; elsewhere the bar is main's;
  // - 640–1023 px: the slot again (the right column is full there, so the
  //   square moves the centred tabs: now it does so in every view alike);
  // - from 1024 px the right column has room: no slot (measured, nothing moves).
  // Where no microphone can work there is no switch, no slot and no swap.
  const [micWorks] = useState(microphoneSupported);
  const listening = useMic(s=>s.state.kind!=='off');
  const micShown = micWorks && offerMic;
  // Studio, on a folded phone's outer screen: the three places keep their names, the instrument is chosen from "⋯".
  const folded = useMediaQuery('(max-width: 319px)') && studio;
  const tiny = useMediaQuery('(max-width: 359px)');
  const phone = useMediaQuery('(max-width: 639px)');
  const tablet = useMediaQuery('(min-width: 640px) and (max-width: 1023px)');
  // Studio's phones show the switch only while it listens, or is being checked.
  const micHere = micShown && (!studio || !phone || checkOpen || listening);
  const narrow = tiny || (micHere && phone);
  // Always one of the three, on whatever screen: the Quiz and Theory are reached from Explore.
  const at = useStudio(s=>view!=='explore'?'explore':s.path==='learn'?s.at:'explore');
  const usedClassic = useStudio(s=>s.classic) && CLASSIC_LIVE;
  const instrument = useAppStore(s=>s.instrument);
  // Studio's lesson or song on screen: an address of its own, for a pupil or a friend.
  const link = useStudio(s=>view==='explore'&&s.path==='learn'?s.link:'');
  const linkLabel = useShareLinkLabel();
  const text = (en:string, pt:string, es:string) => i18n.language.startsWith('pt') ? pt : i18n.language.startsWith('es') ? es : en;
  const micSlot = micWorks && !offerMic && (tiny || tablet);
  const updateReady = usePwaUpdateStore((s) => s.needRefresh);
  // Put off with "Later": a dot on "⋯" says an update is waiting in there.
  const updateDeferred = usePwaUpdateStore((s) => s.needRefresh && s.updateDeferred);
  const openSearch = () => useAppStore.getState().setQuickSearchOpen(true);
  // The tour plays sound: resume the audio inside this tap, then ask for it.
  // The microphone goes off (nothing the tour shows can use a played note).
  const showMeAround = () => {
    micOff();
    void resumeAudio().catch(() => undefined);
    requestDemo('intro', 'menu');
  };
  // "Feedback or a problem" (2026-11-12, "Report a problem" until 2026-11-14): the form in the learner's language, in a
  // new tab, its details box saying where they were. Built at the tap; nothing
  // is sent before it. Not while the tour plays (the tour drives the screen).
  const offerReport = !tourPlaying;
  const reportProblem = () => {
    const language = i18n.language;
    openReportForm(reportUrl(language, reportDetails({ view, language })), t('report.offline'));
  };

  return (
    <header className="app-topbar" data-testid="app-topbar">
      <div className="flex items-center gap-2 min-w-0">
        {!folded && <FermatinaMark size={22} className="shrink-0 app-mark" />}
        {/* The word is drawn from 744 px (2026-11-14): narrower, "Fermatina" ran
            under the tab strip in PT / ES. Below that the mark stands alone, as
            on phones; the name stays for screen readers. Tailwind's max-[N] is
            "below N", so 744 here: drawn at 744, not at 743 (e2e/shell.spec.ts).
            Nor on a short screen (a phone on its side, 844×390): the metronome's
            compact bar goes into the empty stretch between the name and the tabs
            when the sheet is at Full (metronome/placement.ts), and with the longer
            word that stretch was too small under Linux's wider text, so the bar
            fell over the instrument (GitHub's run of design-metronome, 14 Nov). */}
        <span className="app-brand max-[744px]:sr-only [@media(max-height:500px)]:sr-only">{t('nav.musicTheory')}</span>
      </div>

      {studio ? (
        <nav className="ft-paths" aria-label={t('nav.appViews')}>
          <button id="tab-home" aria-current={at==='home'?'page':undefined} onClick={()=>void toPlace('home')}><FermatinaMark size={22} className="app-mark" />{text('Home','Início','Inicio')}</button>
          <button id="tab-lessons" aria-current={at==='lessons'?'page':undefined} onClick={()=>void toPlace('lessons')}>{text('Lessons','Aulas','Lecciones')}</button>
          <button id="tab-explore" aria-current={at==='explore'?'page':undefined} onClick={()=>openExplore()}>{t('nav.explore')}</button>
        </nav>
      ) : <Segment
        mode="tabs"
        label={t('nav.appViews')}
        value={view}
        onChange={setView}
        className="app-tabs"
        options={VIEWS.map((v) => ({
          value: v,
          label: t(VIEW_KEYS[v]),
          id: `tab-${v}`,
          controls: `${v}-panel`,
          data: { 'data-tab': v },
        }))}
      />}

      <div className="flex items-center gap-1 justify-end ft-tools">
        {studio && !folded && view==='explore' && <button className="ft-voice" aria-label={`${text('Instrument','Instrumento','Instrumento')}: ${instrument==='piano'?'Piano':text('Guitar','Guitarra','Guitarra')}`} onClick={()=>setStudio({panel:'instrument'})}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {instrument==='piano'?<path d="M2 5h20v14H2zM7 5v8M9 13v6M15 13v6M17 5v8M6 5h2v8H6zM16 5h2v8h-2z"/>:<><path d="M11.5 7a3.5 3.5 0 0 0-4 2.5Q7 11 5 11.6c-4.8 1.1-4.5 6-.8 8.6 2.8 2.1 6.5 1.8 7.4-1.9q.3-1.5 2-2.6 3.6-1.7 1-5.6L22 4l-2-2-6.7 6.5z"/><circle cx="10" cy="13" r="1.7"/></>}
          </svg><span>{instrument==='piano'?'Piano':text('Guitar','Guitarra','Guitarra')}</span>
        </button>}
        {micHere && <MicSwitch place="bar" note={!checkOpen && !tunerOpen} />}
        {/* The switch's place, kept where it is not offered: empty, inert, unseen by screen readers. */}
        {!studio && micSlot && <span className="mic-slot" aria-hidden="true" data-testid="mic-slot" />}
        {/* One search button: icon only (a --tap square) on phones. */}
        {!narrow && (
          <Button
            variant="quiet"
            className="max-sm:w-(--tap) max-sm:px-0"
            onClick={openSearch}
            aria-label={t('nav.quickSearchLabel')}
            startIcon={SEARCH_ICON}
          >
            <span className="max-sm:hidden">{t('nav.search')}</span>
            <kbd className="text-caption px-1 rounded max-sm:hidden" style={{ color: 'var(--text-dim)', backgroundColor: 'var(--bg-raised)', border: '1px solid var(--border-subtle)' }} aria-hidden="true">
              ⌘K
            </kbd>
          </Button>
        )}
        <Menu
          label={t('nav.more')}
          testId="app-menu"
          badge={updateDeferred}
          buttonLabel={updateDeferred ? t('nav.moreUpdateReady') : undefined}
          items={[
            ...(folded && view==='explore' ? [{ id: 'instrument', label: `${text('Instrument','Instrumento','Instrumento')}: ${instrument==='piano'?'Piano':text('Guitar','Guitarra','Guitarra')}`, onSelect: ()=>setStudio({panel:'instrument'}) }] : []),
            ...(narrow ? [{ id: 'search', label: t('nav.search'), onSelect: openSearch }] : []),
            // No room for the switch on an upright phone: it is turned on from here, and then stands in the bar.
            ...(micShown && !micHere ? [{ id: 'microphone', label: t('micSwitchEntry.label'), onSelect: tapMic }] : []),
            ...(link ? [{ id: 'ft-link', label: linkLabel, onSelect: () => void deliverLink(`${window.location.origin}/?${link}`) }] : []),
            { id: 'settings', label: t('settings.title'), onSelect: openSettings },
            ...(!tourPlaying && (!studio || usedClassic) ? [{id:'ft-switch',label:studio?text('Return to Classic','Voltar à versão clássica','Volver a la versión clásica'):text('Back to the new version','Voltar à versão nova','Volver a la versión nueva'),onSelect:()=>switchEdition(view)}] : []),
            ...(!studio ? [{ id: 'show-me', label: t('showMe.menuItem'), onSelect: showMeAround }] : [
              { id:'ft-course', label:text('Theory lessons','Aulas de teoria','Lecciones de teoría'), onSelect:()=>setView('learn') },
              { id:'ft-practice', label:'Quiz', onSelect:()=>setView('drill') },
            ]),
            ...(offerTuner ? [{ id: 'tuner', label: t('tunerEntry.menuItem'), onSelect: openTuner }] : []),
            ...(offerMetronome ? [{ id: 'metronome', label: t('metronomeToolEntry.menuItem'), onSelect: openMetronome }] : []),
            ...(offerReport ? [{ id: 'report', label: t('report.menuItem'), onSelect: reportProblem }] : []),
            // A waiting update stays one tap away after "Later" (until the reload).
            ...(updateReady ? [{ id: 'update', label: t('pwa.updateReady'), onSelect: () => void applyUpdateOrReload() }] : []),
          ]}
        />
      </div>
      <TunerHost />
      {settingsMounted && (
        <Suspense fallback={null}>
          <SettingsSheet key={settingsAttempt} open={settingsOpen} onClose={closeSettings} />
        </Suspense>
      )}
      {metronomeMounted && (
        <Suspense fallback={null}>
          <MetronomeHost key={metronomeAttempt} open={metronomeOpen} onClose={closeMetronome} />
        </Suspense>
      )}
    </header>
  );
}
