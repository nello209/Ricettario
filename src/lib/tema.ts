import { icone } from './icone.ts';

export type Tema = 'auto' | 'chiaro' | 'scuro';
const CHIAVE = 'ricettario:tema';
const ORDINE: Tema[] = ['auto', 'chiaro', 'scuro'];
const scuroSistema = matchMedia('(prefers-color-scheme: dark)');

export function temaCorrente(): Tema {
  const t = document.documentElement.dataset.theme;
  return t === 'chiaro' || t === 'scuro' ? t : 'auto';
}

export function eScuro(): boolean {
  const t = temaCorrente();
  return t === 'scuro' || (t === 'auto' && scuroSistema.matches);
}

function aggiornaMeta() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', eScuro() ? '#1c1511' : '#f1e4d0');
}

export function impostaTema(t: Tema) {
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  try {
    if (t === 'auto') localStorage.removeItem(CHIAVE);
    else localStorage.setItem(CHIAVE, t);
  } catch {
    /* ignora */
  }
  aggiornaMeta();
  document.querySelectorAll<HTMLElement>('[data-azione="tema"]').forEach(aggiornaBottone);
}

export function prossimoTema() {
  const t = temaCorrente();
  impostaTema(ORDINE[(ORDINE.indexOf(t) + 1) % ORDINE.length]);
}

const ETICHETTE: Record<Tema, string> = {
  auto: 'Tema: automatico. Passa a chiaro',
  chiaro: 'Tema: chiaro. Passa a scuro',
  scuro: 'Tema: scuro. Passa ad automatico',
};

export function bottoneTema(): string {
  const t = temaCorrente();
  return `<button class="btn-icona" type="button" data-azione="tema" aria-label="${ETICHETTE[t]}" title="${ETICHETTE[t]}">${iconaTema(t)}</button>`;
}

function iconaTema(t: Tema) {
  return t === 'chiaro' ? icone.sole : t === 'scuro' ? icone.luna : icone.automatico;
}

function aggiornaBottone(b: HTMLElement) {
  const t = temaCorrente();
  b.innerHTML = iconaTema(t);
  b.setAttribute('aria-label', ETICHETTE[t]);
  b.title = ETICHETTE[t];
}

scuroSistema.addEventListener('change', aggiornaMeta);
aggiornaMeta();
