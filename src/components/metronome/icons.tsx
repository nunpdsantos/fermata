const svg = (d: React.ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
/** What the metronome's bar and its strip over a sheet draw on their buttons. */
export const ICONS = {
  play: svg(<polygon points="7 5 19 12 7 19 7 5" fill="currentColor" />),
  stop: svg(<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" />),
  close: svg(<><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></>),
};
