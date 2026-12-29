import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsRequest } from '../../state/settingsRequest.ts';
import { useAppStore, type ThemeMode, type NeckNutSide, type NeckTopString } from '../../state/store.ts';
import { SUPPORTED_LANGUAGES } from '../../i18n/index.ts';
import { toast } from '../../state/toastStore.ts';
import { applyBackup, backupSections } from '../../utils/backupHelpers.ts';
import { closeWelcome } from '../../state/welcomeGate.ts';
import { exportAndTell, importFailedText, NOTE_INK, readBackupFile, toastImportFailed, type ExportNote } from '../../utils/backupFile.ts';
import { reloadPage } from '../../utils/pageReload.ts';
import { placeFromSave } from '../../state/savedPlace';
import { onOldAddress } from '../../services/appAddress.ts';
import { AddressLink } from '../moved/AddressLink.tsx';
import { BUILD_DATE } from '../../buildInfo.ts';
import { useServiceWorkerActive } from '../../hooks/useServiceWorkerActive.ts';
import { Sheet } from '../ui/Sheet.tsx';
import { Segment } from '../ui/Segment.tsx';
import { ChipGroup, ChoiceChip } from '../ui/ChoiceChip.tsx';
import { Button } from '../ui/Button.tsx';
import { useLearnerProfile, setLearnerProfile, type LearnerProfile } from '../../state/learnerProfile.ts';
import { studio } from '../../studio/session';
import { dismissStartHint } from '../../state/startHint.ts';
import { solfegeLanguage } from '../../i18n/solfege.ts';
import { useCapoFret, setCapoFret } from '../../state/capo.ts';
import { SelectTrigger } from '../ui/SelectTrigger.tsx';
import { CapoOptions } from '../instruments/CapoControl.tsx';
import { CAPO_TERM } from '../instruments/capoView.ts';
import { WordsButton } from '../../glossary/Term.tsx';
import { useMidiStatus, midiSupported, turnMidiKeyboard } from '../../services/midi/midiStatus.ts';
// The MIDI keyboard row's words load with this chunk (wave 3, the `midiInput` namespace).
import '../../i18n/midiInput/index.ts';
// "This app has moved to fermatina.com …" under Your data, on the old address (the `moved` namespace).
import '../../i18n/moved/index.ts';

/**
 * The app's Settings (W11-A, opened from the top bar's "⋯" menu): language,
 * theme (Day / Night / Auto), the guitar neck (which side the nut is drawn
 * on, which string on top — brief D, 2026-11-10) and your data (export /
 * import — the W9 vetting: every section is checked by its own store before
 * anything is offered).
 * Everything that used to sit in the top bar (language select, theme menu,
 * backup menu) lives here now.
 */
const THEMES: { value: ThemeMode; key: string }[] = [
  { value: 'fermata', key: 'settings.themeDay' },
  { value: 'fermata-night', key: 'settings.themeNight' },
  { value: 'auto', key: 'settings.themeAuto' },
];
const NUT_SIDES: { value: NeckNutSide; key: string }[] = [
  { value: 'left', key: 'neckView.nutLeft' },
  { value: 'right', key: 'neckView.nutRight' },
];
const TOP_STRINGS: { value: NeckTopString; key: string }[] = [
  { value: 'high', key: 'neckView.thinTop' },
  { value: 'low', key: 'neckView.thickTop' },
];

const PROFILES: LearnerProfile[] = ['new', 'player', 'theory'];

/**
 * Settings → "How I use Fermatina" (wave 1): the start screen's question, to
 * change later. Never asked (null) reads as 'theory', which is how the app
 * treats it. A change here raises no start screen and no start hint; a hint
 * still owed for another profile goes.
 */
function chooseProfile(profile: LearnerProfile) {
  setLearnerProfile(profile);
  const owed = useAppStore.getState().startHint;
  if (owed !== null && owed !== profile) dismissStartHint();
}

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const profile = useLearnerProfile();
  const neckNutSide = useAppStore((s) => s.neckNutSide);
  const setNeckNutSide = useAppStore((s) => s.setNeckNutSide);
  const neckTopString = useAppStore((s) => s.neckTopString);
  const setNeckTopString = useAppStore((s) => s.setNeckTopString);
  const showSolfege = useAppStore((s) => s.showSolfege);
  const setShowSolfege = useAppStore((s) => s.setShowSolfege);
  const capoFret = useCapoFret();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLButtonElement>(null);
  // Asked for from the first screen: it opens at "Your data", with "Import" ready to press.
  const toData = useSettingsRequest((s) => s.data);
  useEffect(() => {
    if (!open || !toData) return;
    // Once the sheet has come up and taken the focus itself.
    const timer = setTimeout(() => {
      importRef.current?.scrollIntoView?.({ block: 'center' });
      importRef.current?.focus({ preventScroll: true });
      useSettingsRequest.setState({ data: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [open, toData]);
  const offline = useServiceWorkerActive();

  // What an export or import has to say, shown here too: an open sheet covers the toasts (A15 / A16; a whole export too, second fix pass).
  const [dataNotes, setDataNotes] = useState<ExportNote[]>([]);
  const notesRef = useRef<HTMLDivElement>(null);
  // The learner asked (Export / Import): the answer comes into view in the sheet.
  useEffect(() => {
    if (dataNotes.length > 0) notesRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [dataNotes]);
  // The file is checked by the importer's own check first; the line says what went into it (A16).
  const handleExport = () => {
    setDataNotes([]);
    void exportAndTell(localStorage).then(setDataNotes);
  };

  const handleImportFile = async (file: File) => {
    // Every section is vetted by its own store before anything is offered
    // (the same reading as the start screen's "I have a progress file").
    setDataNotes([]); // what an export said before is not about this file
    const result = await readBackupFile(file);
    if (!result.ok) {
      toast(t('backup.invalidFile'), 'error');
      setDataNotes([{ text: `${t('backup.invalidFile')}. ${t('backup.kept')}`, tone: 'error' }]);
      return;
    }
    const sections = backupSections(result.backup).map((s) => t(`backup.section.${s}`)).join(', ');
    if (!window.confirm(t('backup.confirmImport', { sections }))) return;
    // Every section or none (A15): a refused write puts every key back and says so; no reload.
    const applied = applyBackup(result.backup, localStorage);
    if (!applied.ok) {
      toastImportFailed(applied);
      setDataNotes([{ text: importFailedText(applied), tone: 'error' }]);
      return;
    }
    // Whoever brings their progress in is no newcomer: a new phone's first visit is settled, as the start screen's import does.
    closeWelcome();
    // Reload so every store rehydrates through its shape guards + migrations,
    // at the imported save's own view, not this tab's entry (state/savedPlace.ts).
    placeFromSave(localStorage);
    reloadPage();
  };

  const footer = [
    t('nav.musicTheory'),
    BUILD_DATE ? t('settings.build', { date: BUILD_DATE }) : null,
    offline ? t('settings.worksOffline') : null,
  ].filter(Boolean).join(' · ');

  return (
    <Sheet open={open} onClose={onClose} title={t('settings.title')} closeLabel={t('common.close')} testId="settings-sheet">
      <SettingRow label={t('settings.language')}>
        <Segment
          label={t('settings.language')}
          value={language}
          onChange={setLanguage}
          className="w-full"
          options={SUPPORTED_LANGUAGES.map((l) => ({ value: l.code as string, label: <span lang={l.code}>{l.label}</span> }))}
        />
        {/* Fixed-do names beside the letters: Portuguese and Spanish only (wave 1). */}
        {solfegeLanguage(language) && (
          <div className="flex flex-col items-start gap-1.5 pt-1" data-testid="solfege-setting">
            <ChoiceChip pressed={showSolfege} onClick={() => setShowSolfege(!showSolfege)} aria-describedby="solfege-hint">
              {t(studio ? 'solfege.studio' : 'solfege.setting')}
            </ChoiceChip>
            <p id="solfege-hint" className="text-ui" style={{ color: 'var(--text-dim)' }}>{t(studio ? 'solfege.studioHint' : 'solfege.hint')}</p>
          </div>
        )}
      </SettingRow>
      <SettingRow label={t('settings.theme')}>
        <Segment
          label={t('settings.theme')}
          value={themeMode}
          onChange={setThemeMode}
          className="w-full"
          options={THEMES.map((o) => ({ value: o.value, label: t(o.key) }))}
        />
      </SettingRow>
      {/* Asked at Classic's start; whoever was never asked is not told that they "know some theory". */}
      {(!studio || profile) && <SettingRow label={t('start.settingsLabel')}>
          <ChipGroup
            label={t('start.settingsLabel')}
            value={profile ?? 'theory'}
            onChange={chooseProfile}
            options={PROFILES.map((p) => ({ value: p, label: t(`start.profile.${p}`) }))}
          />
        </SettingRow>}
      {/* How the guitar neck is DRAWN on every guitar surface (never what is on it). */}
      <SettingRow label={t('neckView.heading')} meta={t('neckView.hint')} testId="neck-settings">
        <Segment
          label={t('neckView.nutSide')}
          value={neckNutSide}
          onChange={setNeckNutSide}
          className="neck-setting"
          options={NUT_SIDES.map((o) => ({ value: o.value, label: t(o.key) }))}
        />
        <Segment
          label={t('neckView.topString')}
          value={neckTopString}
          onChange={setNeckTopString}
          className="neck-setting"
          options={TOP_STRINGS.map((o) => ({ value: o.value, label: t(o.key) }))}
        />
        {/* The capo (wave 2): none, 1 … 9. Explore's guitar draws it. */}
        <div className="flex flex-col items-start gap-1.5 pt-1" data-testid="capo-setting">
          <div className="flex items-center gap-2 flex-wrap">
            <label className="flex items-center gap-2">
              <span className="text-ui" style={{ color: 'var(--text-muted)' }} data-term={CAPO_TERM}>{t('capo.setting')}</span>
              <SelectTrigger value={capoFret} onChange={(e) => setCapoFret(Number(e.target.value))} aria-describedby="capo-hint">
                <CapoOptions />
              </SelectTrigger>
            </label>
            {/* Integration (seam 5): the word "capo" sits inside the select's
                label, so it is explained from "Words on this screen", which
                lists the marked words in this sheet (as the practice sheet does). */}
            <WordsButton />
          </div>
          <p id="capo-hint" className="text-ui" style={{ color: 'var(--text-dim)' }}>{t(studio ? 'capo.settingHintStudio' : 'capo.settingHint')}</p>
        </div>
      </SettingRow>
      <MidiRow />
      <SettingRow label={t('settings.yourData')} meta={t(studio ? 'settings.yourDataMetaStudio' : 'settings.yourDataMeta')}>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={handleExport} aria-label={t('backup.export')}>
            {t('settings.export')}
          </Button>
          <Button ref={importRef} onClick={() => fileInputRef.current?.click()} aria-label={t('backup.import')}>
            {t('settings.import')}
          </Button>
        </div>
        {dataNotes.length > 0 && (
          <div ref={notesRef} className="flex flex-col gap-1.5">
            {dataNotes.map((note) => (
              <p key={note.text} role="alert" className="text-ui" style={{ color: NOTE_INK[note.tone] }} data-tone={note.tone} data-testid="data-note">
                {note.text}
              </p>
            ))}
          </div>
        )}
        {/* The old address only (2026-11-14), reminder stopped or not: the way out stays findable. */}
        {onOldAddress() && (
          <p className="text-ui" style={{ color: 'var(--text-muted)' }} data-testid="settings-moved">
            <AddressLink text={t('moved.settingsLine')} testId="settings-moved-link" />
          </p>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          data-testid="backup-file-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void handleImportFile(file);
          }}
        />
      </SettingRow>
      <SoundCredits />
      <p className="text-ui pt-3" style={{ color: 'var(--text-dim)' }} data-testid="settings-footer">
        {footer}
      </p>
    </Sheet>
  );
}

/** Whose sounds these are: two of the licences ask for the name, a link and that changes are said (public/samples/). */
const SOUNDS = [
  { key: 'soundsPiano', name: 'Salamander Grand Piano', url: 'https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html', by: 'Alexander Holm', licence: 'CC BY 3.0', terms: 'https://creativecommons.org/licenses/by/3.0/' },
  { key: 'soundsGuitar', name: 'University of Iowa Electronic Music Studios', url: 'https://theremin.music.uiowa.edu/MIS.html', by: 'Brian Penkrot' },
  { key: 'soundsMore', name: 'Meta Open Sound', url: 'https://github.com/facebookincubator/Meta-open-sound', by: 'Meta', licence: 'CC0', terms: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { key: 'soundsHall', name: 'Brahmssaal, Hochschule für Musik Detmold', url: 'https://zenodo.org/records/4007388', by: 'S. V. Amengual Gari, B. Sahin, D. Eddy, M. Kob', licence: 'CC BY 4.0', terms: 'https://creativecommons.org/licenses/by/4.0/' },
] as const;
function SoundCredits() {
  const { t } = useTranslation();
  const link = (href: string, text: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="address-link">{text}</a>
  );
  return (
    <SettingRow label={t('settings.sounds')} meta={t('settings.soundsMeta')} testId="sound-credits">
      {SOUNDS.map((s) => (
        <p key={s.key} className="text-ui" style={{ color: 'var(--text-muted)' }}>
          {t(`settings.${s.key}`)}: {link(s.url, s.name)}, {s.by}
          {'licence' in s && <>, {link(s.terms, s.licence)}</>}
        </p>
      ))}
    </SettingRow>
  );
}

/**
 * Settings → "MIDI keyboard" (wave 3, stream K): off by default; turning it
 * on asks the browser (services/midi/); the row then names the keyboards
 * heard or says none is connected. A browser without Web MIDI gets one
 * sentence and nothing to press.
 */
function MidiRow() {
  const { t } = useTranslation();
  const saved = useAppStore((s) => s.midiKeyboard === true);
  const state = useMidiStatus((s) => s.state);
  const devices = useMidiStatus((s) => s.devices);
  if (!midiSupported()) {
    return (
      <SettingRow label={t('midiInput.title')} testId="midi-setting">
        <p className="text-ui" style={{ color: 'var(--text-dim)' }} data-testid="midi-status">{t('midiInput.unsupported')}</p>
      </SettingRow>
    );
  }
  const on = saved || state === 'asking';
  const status =
    state === 'asking' ? t('midiInput.asking')
      : state === 'on' ? (devices.length > 0 ? t('midiInput.connected', { names: devices.join(', ') }) : t('midiInput.none'))
        : state === 'denied' ? t('midiInput.denied')
          : state === 'error' ? t('midiInput.error')
            : '';
  return (
    <SettingRow label={t('midiInput.title')} testId="midi-setting">
      <div className="flex flex-col items-start gap-1.5">
        <ChoiceChip pressed={on} onClick={() => void turnMidiKeyboard(!on)} aria-describedby="midi-status midi-hint">
          {t('midiInput.toggle')}
        </ChoiceChip>
        <p id="midi-status" className="text-ui" style={{ color: 'var(--text-muted)' }} aria-live="polite" data-testid="midi-status" hidden={!status}>
          {status}
        </p>
        {state !== 'on' && <p id="midi-hint" className="text-ui" style={{ color: 'var(--text-dim)' }}>{t('midiInput.ask')}</p>}
      </div>
    </SettingRow>
  );
}

function SettingRow({ label, meta, testId, children }: { label: string; meta?: string; testId?: string; children: ReactNode }) {
  return (
    <div className="py-3 flex flex-col gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }} data-testid={testId}>
      <div>
        <div className="text-body" style={{ color: 'var(--text)' }}>{label}</div>
        {meta && <div className="text-ui" style={{ color: 'var(--text-dim)' }}>{meta}</div>}
      </div>
      {children}
    </div>
  );
}
