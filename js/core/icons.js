/** Iconografía lineal (trazo 1.5) para UI y elementos culturales. */
const svg = (d, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

export const ICON = {
  lock: svg('<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  copy: svg('<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  cart: svg('<path d="M5 7h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 7z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  gift: svg('<rect x="3.5" y="9" width="17" height="11.5"/><path d="M2.5 6h19v3h-19zM12 6v14.5M12 6c-1.5-3-5.5-3.5-5.5-1S10 6 12 6zm0 0c1.5-3 5.5-3.5 5.5-1S14 6 12 6z"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  truck: svg('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/>'),
  // Elementos culturales
  pesebre: svg('<path d="M3 20h18M5 20V11l7-6 7 6v9"/><path d="M12 2.5v2M10.8 3.4h2.4"/><path d="M9 20v-4.5a3 3 0 0 1 6 0V20"/>'),
  estrella: svg('<path d="M12 2.5l1.6 6.6 6.9-.2-5.6 4 2.2 6.6L12 15.4 6.9 19.5l2.2-6.6-5.6-4 6.9.2z"/>'),
  bunuelos: svg('<circle cx="8" cy="13" r="4.5"/><circle cx="16" cy="11" r="4.5"/><path d="M3 19.5h18"/>'),
  velitas: svg('<path d="M7 21V11h3v10M14 21V9h3v12"/><path d="M8.5 11c-1.2-1.2-1-3 0-4.5 1 1.5 1.2 3.3 0 4.5zM15.5 9c-1.2-1.2-1-3 0-4.5 1 1.5 1.2 3.3 0 4.5z"/><path d="M4 21h16"/>'),
  carta: svg('<rect x="3" y="5.5" width="18" height="13"/><path d="M3 6l9 7 9-7"/>'),
  pandereta: svg('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="3.6" r="1"/><circle cx="20.4" cy="12" r="1"/><circle cx="12" cy="20.4" r="1"/><circle cx="3.6" cy="12" r="1"/>'),
  familia: svg('<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="12" cy="11" r="2"/><path d="M2.5 20c.5-4 2.3-6.5 4.5-6.5S11 16 11.5 20M12.5 20c.5-4 2.3-6.5 4.5-6.5s4 2.5 4.5 6.5M9.5 20c.3-2.5 1.3-4 2.5-4s2.2 1.5 2.5 4"/>'),
  aguinaldos: svg('<rect x="4" y="10" width="16" height="10"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3.5 1 5 1zm0 0c1.5-3 5-3 5-1s-3.5 1-5 1z"/>'),
  nochebuena: svg('<path d="M15.5 3.5A8.5 8.5 0 1 0 20.5 15 7 7 0 0 1 15.5 3.5z"/><path d="M19 3v3M17.5 4.5h3"/>'),
};
