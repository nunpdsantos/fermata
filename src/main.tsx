// First of all: a browser that keeps nothing gets a stand-in for this visit, before anything reads or writes.
import { lasting } from './state/storageBoot.ts'
// Then the welcome's "nothing saved yet?" check, which reads storage before any
// store module loads (and writes). Keep these two on top, in this order.
import './state/welcomeBoot.ts'
import { setStudio } from './studio/session'
import { useWelcomeStore } from './state/welcomeGate'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n/index.ts'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { registerInstrumentVoices } from './services/instrumentVoices.ts'
import { stayAwake } from './services/stayAwake.ts'
import { registerDrillWorkInProgress } from './state/drillWork.ts'
import { registerLearnWorkInProgress } from './state/learnWork.ts'
import { applyShareLinkRule, startLinkPending } from './state/startGate.ts'
import { noteBootAddress } from './state/shareParams.ts'
import { lost } from './state/lost.ts'
import { focusWhatIsPressed } from './components/ui/focus.ts'
import { keepUpWithTheWindow } from './components/layout/freshSize.ts'

// A shared link wins over the welcome on this visit (state/startGate.ts):
// one answer, read off the address as it arrived, before the first render.
noteBootAddress(window.location.search, window.location.hash);
applyShareLinkRule();
document.documentElement.classList.add('ft-studio');
void import('./studio/studio.css');
// A first visit is welcomed with a tune to play (src/studio/front/). The saved flag
// is left as it is until then, so a visitor who did not begin is still owed it next time.
const welcome = () => {
  setStudio({ welcome: useWelcomeStore.getState().open });
  useWelcomeStore.setState({ open: false, shownThisPage: false });
};
const byDoor = startLinkPending(window.location.search);
if (!byDoor) welcome();

// One-time eviction of the persisted stores for the removed gamification +
// concept-tracking features. After the first load the keys are gone and
// removeItem is a harmless no-op.
['music-theory-gamification', 'music-theory-concept-tracking'].forEach((k) => localStorage.removeItem(k));

// Before React hears of any click: Safari does not focus the button that is pressed.
focusWhatIsPressed();
// And Safari can miss that the window has another size.
keepUpWithTheWindow();
// Whoever plays a real instrument does not touch the screen: it stays on meanwhile.
stayAwake();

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
// A door chosen on a public page (`?start=`, audit 2026-11-18, A19): its lazy module
// runs before the first render. "I already play" is the same door as the button of
// that name: home, with the lesson for players offered. An address that names no
// door, or a module that did not load, is a first visit like any other.
if (byDoor)
  import('./state/startLink.ts')
    .then(async (m) => {
      if (m.applyStartLink() === 'player') (await import('./studio/front/front.ts')).skipTune()
    })
    .catch(() => undefined)
    .finally(() => {
      if (useWelcomeStore.getState().open) welcome();
      render();
    })
else render()
if (!lasting) lost()
