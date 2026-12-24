/** Two notes on a staff: what the map is made of. */
export const MapSign = () => (
  <svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true">
    <path d="M0 2.5h20M0 8h20M0 13.5h20" stroke="currentColor" strokeWidth="1.3" />
    <g fill="currentColor">
      <ellipse cx="5.5" cy="10.7" rx="3" ry="2.1" transform="rotate(-18 5.5 10.7)" />
      <ellipse cx="14.5" cy="5.3" rx="3" ry="2.1" transform="rotate(-18 14.5 5.3)" />
    </g>
  </svg>
);
