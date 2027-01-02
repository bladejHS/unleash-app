/* Line icons drawn for this app, 24 × 24, and the mark: three claw slashes. */
const svg = (inner: string, view = '0 0 24 24') => `<svg viewBox="${view}" aria-hidden="true">${inner}</svg>`;

export const ICON = {
  today: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
  plan: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>'),
  fight: svg('<path d="M7.5 11.5V8a4 4 0 0 1 4-4h2.6A4.4 4.4 0 0 1 18.5 8.4V13a6 6 0 0 1-6 6h-1.4a3.6 3.6 0 0 1-3.6-3.6z"/><path d="M7.5 11.5h5.2a2.1 2.1 0 0 0 0-4.2H10"/><path d="M9 19v2.2h7.5V18.4"/>'),
  mind: svg('<path d="M12 21.2c-3.9 0-6.6-2.6-6.6-6.3 0-3.6 2.6-5.6 4-8.9.7 2 1.7 3.1 2.9 3.7.4-2.5 1.5-4.6 3.2-5.7-.2 2.7.9 4.3 1.9 5.9.9 1.4 1.6 3 1.6 5 0 3.7-3.1 6.3-7 6.3z"/><path d="M12 21.2c-1.6 0-2.8-1.1-2.8-2.7 0-1.5 1.1-2.4 1.8-3.8.5 1 1 1.5 1.7 1.8.3-1 .7-1.7 1.3-2.2.5 1.3 1 2.2 1 3.4 0 2.1-1.3 3.5-3 3.5z"/>'),
  progress: svg('<path d="M5 19.5v-7M12 19.5V5M19 19.5v-10.5M3 19.5h18"/>'),
  gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.5M12 18.7v2.5M2.8 12h2.5M18.7 12h2.5M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/><circle cx="12" cy="12" r="6.6"/>'),
  play: svg('<path class="solid" d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z"/>'),
  pause: svg('<path class="solid" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  left: svg('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
  right: svg('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
  down: svg('<path d="M6 9.5l6 6 6-6"/>'),
  skip: svg('<path class="solid" d="M5 6.2v11.6a.9.9 0 0 0 1.4.75l8.3-5.8a.9.9 0 0 0 0-1.5L6.4 5.45A.9.9 0 0 0 5 6.2z"/><path d="M18.5 5.5v13" stroke-width="2.4"/>'),
  voice: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2"/>'),
  star: svg('<path d="M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>'),
  lock: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  bell: svg('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  trash: svg('<path d="M4.5 7h15M10 3.5h4M6.5 7l.9 12.2A1.5 1.5 0 0 0 8.9 20.6h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/>'),
  out: svg('<path d="M12 15V3.8M7.5 8.2 12 3.8l4.5 4.4M5 13.5v5.2A1.8 1.8 0 0 0 6.8 20.5h10.4a1.8 1.8 0 0 0 1.8-1.8v-5.2"/>'),
  in: svg('<path d="M12 3.8V15M7.5 10.6 12 15l4.5-4.4M5 13.5v5.2A1.8 1.8 0 0 0 6.8 20.5h10.4a1.8 1.8 0 0 0 1.8-1.8v-5.2"/>'),
  knee: svg('<path d="M9 3v6.5c0 1.4.6 2.6 1.6 3.4L12 14l-1.6 2.3A4 4 0 0 0 9.7 18.6V21"/><path d="M14.5 3v5.5a5 5 0 0 1-1.2 3.3"/><path d="M13.6 15.4a4 4 0 0 1 1.2 2.8V21"/>'),
  timer: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.5h5M18.5 6.5l1.5-1.5"/>'),
  bag: svg('<path d="M12 2.5v3"/><rect x="7" y="5.5" width="10" height="16" rx="5"/><path d="M7 10h10M7 17h10"/>'),
  shadow: svg('<circle cx="9" cy="4.8" r="2"/><path d="M8.2 8.2 6 13l3 2-1.4 6M9.6 8.6l5.3 1.8 5.1-3M7.4 15l-3.3 2.6"/><path d="M13.6 14.5l1.6 6.5" stroke-dasharray="1.6 2.2"/>'),
  react: svg('<path d="M13 2.5 5.5 13.5H12L10.5 21.5 18.5 10H12z"/>'),
  feet: svg('<path d="M7 3.5c1.7 0 2.7 1.6 2.6 4.2-.1 2.4-.9 3.8-2.4 3.8S5 10 5 7.6C5 5.3 5.6 3.5 7 3.5zM6 14h3l-.3 2.3a1.5 1.5 0 0 1-3 0z"/><path d="M17 8.5c1.7 0 2.7 1.6 2.6 4.2-.1 2.4-.9 3.8-2.4 3.8S15 15 15 12.6c0-2.3.6-4.1 2-4.1zM16 19h3l-.3 1.3a1.5 1.5 0 0 1-3 0z"/>'),
  rope: svg('<path d="M6 4v5M18 4v5"/><path d="M6 9c0 7.5 3 11.5 6 11.5s6-4 6-11.5"/>'),
  breath: svg('<path d="M3.5 9h10a2.8 2.8 0 1 0-2.8-2.8M3.5 13h14.5a2.8 2.8 0 1 1-2.8 2.8M3.5 17h6"/>'),
  medit: svg('<circle cx="12" cy="5.2" r="2.2"/><path d="M12 9v5.5M7 11.5l5 1 5-1M4.5 19.5c2.5-1.8 4.8-2.6 7.5-2.6s5 .8 7.5 2.6M8 15.5l4 2 4-2"/>'),
  cold: svg('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2"/>'),
  stretch: svg('<circle cx="15.5" cy="4.6" r="2"/><path d="M4 20.5h16M5.5 20.5l4.4-5.5h4.6l2.5 5.5M10 15l2.4-6.4 6.8-1.6M12.4 8.6 9 6.2"/>'),
  count: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h6M12 9v6M9 15h6" stroke-width="1.9"/>'),
  more: svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>'),
  link: svg('<path d="M9.5 14.5 14.5 9.5M10.8 6.8l1.3-1.3a3.8 3.8 0 0 1 5.4 5.4l-1.3 1.3M13.2 17.2l-1.3 1.3a3.8 3.8 0 0 1-5.4-5.4l1.3-1.3"/>'),
  back: svg('<path d="M9.5 6.5 4 12l5.5 5.5M4.5 12H20"/>'),
};

const CLAW_PATHS = 'M7.81 26.56Q9.25 14.62 17.12 4.69Q14.12 16.25 7.81 26.56ZM13.62 27.69Q14.94 15.62 22.56 5.5Q20 17.12 13.62 27.69ZM19.62 26.06Q20.5 17.5 26.31 9.94Q24.88 18.5 19.62 26.06Z';
/** Three claw slashes, the mark of the app. */
export const MARK = svg(`<path class="claw" d="${CLAW_PATHS}"/>`, '0 0 32 32');
/** The same slashes torn through the card of the day. */
export const RIP = `<svg class="rip" viewBox="0 0 32 32" aria-hidden="true"><path d="${CLAW_PATHS}"/></svg>`;
