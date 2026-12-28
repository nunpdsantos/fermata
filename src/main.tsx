// First of all: a browser that keeps nothing gets a stand-in for this visit, before anything reads or writes.
import { lasting } from './state/storageBoot.ts'
// Then the welcome's "nothing saved yet?" check, which reads storage before any
// store module loads (and writes). Keep these two on top, in this order.
import './state/welcomeBoot.ts'
import { setStudio, studio } from './studio/session'
import { useWelcomeStore } from './state/welcomeGate'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n/index.ts'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { registerInstrumentVoices } from './services/instrumentVoices.ts'
import { registerDrillWorkInProgress } from './state/drillWork.ts'
import { registerLearnWorkInProgress } from './state/learnWork.ts'
import { applyShareLinkRule, startLinkPending } from './state/startGate.ts'
import { noteBootAddress } from './state/shareParams.ts'

// A shared link wins over the start screen on this visit (state/startGate.ts):
// one answer, read off the address as it arrived, before the first render.
noteBootAddress(window.location.search, window.location.hash);
applyShareLinkRule();
if (studio) {
  document.documentElement.classList.add('ft-studio');
  void import('./studio/studio.css');
  // Studio opens on a chord to play, not on Classic's start screen: a first
  // visit is welcomed there (src/studio/Welcome.tsx). The saved flag is left as
  // it is, so a visitor who took neither way in is still owed it next time.
  if (!new URLSearchParams(location.search).has('start')) {
    setStudio({ welcome: useWelcomeStore.getState().open });
    useWelcomeStore.setState({ open: false, shownThisPage: false });
  }
} else if (new URLSearchParams(location.search).get('studio') === '0' || new URLSearchParams(location.search).get('classic') === '1') {
  useWelcomeStore.setState({open:false,shownThisPage:false});
}

// One-time eviction of the persisted stores for the removed gamification +
// concept-tracking features. After the first load the keys are gone and
// removeItem is a harmless no-op.
['music-theory-gamification', 'music-theory-concept-tracking'].forEach((k) => localStorage.removeItem(k));

// The active instrument voice (the recorded piano or the recorded
// guitar: services/sound/) follows the selected instrument; a synthesized one
// stands in while its recordings load.
registerInstrumentVoices();

// A waiting app update never applies itself while a Drill session or Sprint
// is under way (W9b, services/workInProgress.ts). Registered at boot, before
// the Drill view's code loads, so it holds from the first moment of a launch.
registerDrillWorkInProgress();
// Protect a saved check before the lazy Learn view/store or an update decision.
registerLearnWorkInProgress();

const render = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
// A door chosen on a public page (`?start=`), or a view asked for while the
// start screen is owed (audit 2026-11-18, A19 and Q13): its lazy module runs
// before the first render, so a linked door's start screen never shows.
// In Studio "I already play" is the same door as the button of that name: home,
// with the lesson for players offered.
if (startLinkPending(window.location.search))
  import('./state/startLink.ts')
    .then(async (m) => {
      if (m.applyStartLink() === 'player' && studio) (await import('./studio/front/front.ts')).skipTune()
    })
    .catch(() => undefined)
    .finally(render)
else render()
if (!lasting) void import('./state/storageNotice.ts').then((m) => m.sayNothingIsKept()).catch(() => undefined)
