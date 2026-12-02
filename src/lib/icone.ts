import type { MetodoCottura } from '../schema.ts';

/* Icone SVG disegnate a tratto, 24×24, colore = currentColor. */

const tratto = (corpo: string, classe = '') =>
  `<svg class="icona ${classe}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${corpo}</svg>`;

export const icone = {
  cerca: tratto('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/>'),
  cuore: tratto(
    '<path d="M12 20.2s-7.5-4.4-7.5-10.1A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.7-7.5 10.1-7.5 10.1Z"/>',
    'i-cuore',
  ),
  orologio: tratto('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  timer: tratto('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5 15 10.5M10 2.8h4M12 2.8V6"/>'),
  indietro: tratto('<path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5"/>'),
  avanti: tratto('<path d="M5 12h13.5M13 5.5l6.5 6.5-6.5 6.5"/>'),
  chiudi: tratto('<path d="M6 6l12 12M18 6 6 18"/>'),
  meno: tratto('<path d="M6 12h12"/>'),
  piu: tratto('<path d="M12 6v12M6 12h12"/>'),
  play: tratto('<path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" stroke-width="1.2"/>'),
  pausa: tratto('<path d="M8.5 6v12M15.5 6v12" stroke-width="2.6"/>'),
  azzera: tratto('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>'),
  spunta: tratto('<path d="m5.5 12.5 4.2 4.2 8.8-9.4"/>'),
  sole: tratto(
    '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5"/>',
  ),
  luna: tratto('<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z"/>'),
  automatico: tratto('<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8v16.4a8.2 8.2 0 0 0 0-16.4Z" fill="currentColor" stroke="none"/>'),
  cucina: tratto(
    '<path d="M7 11.5a4 4 0 0 1-.6-7.9 5 5 0 0 1 9.2 0A4 4 0 0 1 17 11.5"/><path d="M7 11v8.5h10V11"/><path d="M7 16h10"/>',
  ),
  lista: tratto('<path d="M9.5 7h10M9.5 12h10M9.5 17h10"/><circle cx="5" cy="7" r=".9" fill="currentColor"/><circle cx="5" cy="12" r=".9" fill="currentColor"/><circle cx="5" cy="17" r=".9" fill="currentColor"/>'),
  campana: tratto('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5l1.5-2Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  avviso: tratto('<path d="M12 4 21 19.5H3L12 4Z"/><path d="M12 10v4.2"/><circle cx="12" cy="16.9" r=".6" fill="currentColor"/>'),
};

const METODI: Record<MetodoCottura, string> = {
  'forno statico': tratto(
    '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><path d="M3 8h18"/><circle cx="6.5" cy="5.8" r=".7" fill="currentColor"/><circle cx="9.5" cy="5.8" r=".7" fill="currentColor"/><rect x="6" y="10.5" width="12" height="7" rx="1.2"/><path d="M8 12.5h8M8 15.5h8" stroke-dasharray="1.6 1.4"/>',
  ),
  'forno ventilato': tratto(
    '<rect x="3" y="3.5" width="18" height="17" rx="2.5"/><path d="M3 8h18"/><circle cx="6.5" cy="5.8" r=".7" fill="currentColor"/><circle cx="9.5" cy="5.8" r=".7" fill="currentColor"/><circle cx="12" cy="14.2" r="1"/><path d="M12 13.2c-.3-1.6.4-2.6 1.6-2.4M13 14.6c1.5.6 1.8 1.8.8 2.6M11 14.6c-1.5.6-2.6 0-2.4-1.3"/>',
  ),
  microonde: tratto(
    '<rect x="2.5" y="5" width="19" height="14" rx="2.2"/><rect x="5" y="7.8" width="10" height="8.4" rx="1.2"/><path d="M18 8v.01M18 11v.01M18 14v2.2" stroke-width="2"/><path d="M7 19v1.5M17 19v1.5"/>',
  ),
  fornello: tratto(
    '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-2.6 1.6-4.2 2.8-5.8.3 1.4 1 2.3 2 2.7-.3-3.2 1.2-6 3.4-8.3.4 2.8 1.6 4.4 2.8 6 .9 1.3 1 2.4 1 3.6 0 4.4-2.4 7.4-6 7.4Z"/><path d="M12 21c-1.5 0-2.5-1-2.5-2.4 0-1.2.9-2.1 1.7-2.9.5 1.8 3.3 1.6 3.3 3.4 0 1.1-1 1.9-2.5 1.9Z"/>',
  ),
  'friggitrice ad aria': tratto(
    '<path d="M6.5 3.5h11a2.5 2.5 0 0 1 2.5 2.5v12.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2.5 2.5 0 0 1 2.5-2.5Z"/><path d="M4 12.5h16"/><path d="M9.5 16h5"/><path d="M8.5 6.8v.01M12 6.8v.01M15.5 6.8v.01" stroke-width="2"/>',
  ),
  nessuna: tratto('<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M14.5 8.2c.4-2.8 2.4-4.3 5-4.4-.2 2.6-1.8 4.4-4.4 4.9M14.5 8.2l1.8-1.8"/>'),
};

export const iconaMetodo = (m: MetodoCottura) => METODI[m];

/** Tacche di difficoltà: 1, 2 o 3 piene su 3. */
export function tacche(livello: 'facile' | 'media' | 'impegnativa'): string {
  const n = livello === 'facile' ? 1 : livello === 'media' ? 2 : 3;
  return `<span class="tacche" aria-hidden="true">${[1, 2, 3]
    .map((i) => `<i class="${i <= n ? 'piena' : ''}"></i>`)
    .join('')}</span>`;
}

/* Illustrazioni per gli stati vuoti, a tratto morbido. */
export const illustrazioni = {
  piatto: `<svg class="illustrazione" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <ellipse cx="80" cy="66" rx="50" ry="22"/>
    <ellipse cx="80" cy="63" rx="32" ry="12.5" opacity=".55"/>
    <path d="M16 40v34M12 40v10a4 4 0 0 0 8 0V40" />
    <path d="M144 40c-5 6-6 14-2 20l2 2v12"/>
    <path d="M72 30c2-4 6-5 9-3M88 24c1-3 4-4 6-3" opacity=".5"/>
  </svg>`,
  lente: `<svg class="illustrazione" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <path d="M30 62h84a42 22 0 0 1-84 0Z"/>
    <path d="M42 62c4-10 14-14 24-11M62 51c6-8 18-9 26-2" opacity=".5"/>
    <circle cx="112" cy="36" r="15"/>
    <path d="m123 47 13 13"/>
  </svg>`,
  cuore: `<svg class="illustrazione" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <path d="M80 88S48 70 48 46a16 16 0 0 1 32-6 16 16 0 0 1 32 6c0 24-32 42-32 42Z"/>
    <path d="M58 44a8 8 0 0 1 8-8" opacity=".5"/>
    <path d="M28 30l6 4M132 30l-6 4M30 70l7-2M130 70l-7-2" opacity=".5"/>
  </svg>`,
};
