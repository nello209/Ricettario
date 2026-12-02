import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/instrument-sans';
import './stile/base.css';
import './stile/vetro.css';
import './stile/viste.css';

import { registerSW } from 'virtual:pwa-register';
import { categoriaDaId, ricettaDaSlug } from './dati.ts';
import { alternaPreferito } from './lib/preferiti.ts';
import { prossimoTema } from './lib/tema.ts';
import { gestisciClickTimer } from './lib/timer.ts';
import { vistaCucina } from './viste/cucina.ts';
import './viste/dock.ts';
import { focusRicerca, vistaHome } from './viste/home.ts';
import { vistaRicetta } from './viste/ricetta.ts';

registerSW({ immediate: true });

const app = document.getElementById('app')!;
const sfondo = document.querySelector<HTMLElement>('.sfondo')!;
const ACCENTO_BASE = '#c98a3a';

type Rotta =
  | { nome: 'home'; categoria?: string; preferiti?: boolean }
  | { nome: 'ricetta'; slug: string }
  | { nome: 'cucina'; slug: string; passo: number };

function leggiRotta(): Rotta {
  const parti = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parti[0] === 'categoria' && parti[1]) return { nome: 'home', categoria: parti[1] };
  if (parti[0] === 'preferiti') return { nome: 'home', preferiti: true };
  if (parti[0] === 'ricetta' && parti[1]) {
    if (parti[2] === 'cucina') return { nome: 'cucina', slug: parti[1], passo: Math.max(0, Number(parti[3] ?? 1) - 1 || 0) };
    return { nome: 'ricetta', slug: parti[1] };
  }
  return { nome: 'home' };
}

/** L'unica animazione dell'app: lo sfondo vira verso il colore della categoria. */
function tingi(colore?: string) {
  document.documentElement.style.setProperty('--accento', colore ?? ACCENTO_BASE);
  sfondo.dataset.tinta = colore ? 'categoria' : '';
}

const scroll = new Map<string, number>();
let chiaveCorrente = '';
let pulizia: (() => void) | undefined;

function disegna() {
  if (chiaveCorrente) scroll.set(chiaveCorrente, window.scrollY);
  pulizia?.();
  pulizia = undefined;

  const rotta = leggiRotta();
  chiaveCorrente = rotta.nome === 'cucina' ? '' : location.hash;

  if (rotta.nome === 'home') {
    const cat = rotta.categoria ? categoriaDaId(rotta.categoria) : undefined;
    tingi(cat?.colore);
    document.title = cat ? `${cat.nome} · Ricettario` : rotta.preferiti ? 'Preferiti · Ricettario' : 'Ricettario';
    vistaHome(app, rotta);
  } else {
    const r = ricettaDaSlug(rotta.slug);
    if (!r) {
      location.replace('#/');
      return;
    }
    tingi(r.cat.colore);
    document.title = `${r.titolo} · Ricettario`;
    if (rotta.nome === 'cucina') pulizia = vistaCucina(app, r, rotta.passo);
    else vistaRicetta(app, r);
  }

  window.scrollTo(0, scroll.get(chiaveCorrente) ?? 0);
}

// Azioni comuni a tutte le pagine.
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-azione]');
  if (!el) return;
  if (gestisciClickTimer(el)) return;
  switch (el.dataset.azione) {
    case 'tema':
      prossimoTema();
      break;
    case 'preferito': {
      const ora = alternaPreferito(el.dataset.slug!);
      el.setAttribute('aria-pressed', String(ora));
      el.setAttribute('aria-label', ora ? 'Togli dai preferiti' : 'Aggiungi ai preferiti');
      if (!ora && leggiRotta().nome === 'home' && location.hash === '#/preferiti') disegna();
      break;
    }
    case 'cucina':
      // Lo schermo intero va chiesto durante il click dell'utente.
      if (matchMedia('(pointer: coarse)').matches) {
        void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
      }
      break;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !(e.target as HTMLElement).matches('input, textarea')) {
    if (focusRicerca()) e.preventDefault();
  }
});

window.addEventListener('hashchange', disegna);
history.scrollRestoration = 'manual';
disegna();
