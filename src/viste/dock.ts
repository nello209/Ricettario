import { esc } from '../lib/formato.ts';
import { riquadroTimer, sottoscriviTimer, tuttiITimer } from '../lib/timer.ts';

/** Barretta in basso con i timer in corso, visibile su ogni pagina. */

let nascosto: string | null = null;
const dock = document.getElementById('dock-timer')!;

export function impostaTimerNascosto(id: string | null) {
  nascosto = id;
  disegna();
}

function disegna() {
  const lista = tuttiITimer().filter((t) => t.id !== nascosto);
  document.body.classList.toggle('con-dock', lista.length > 0);
  if (!lista.length) {
    dock.innerHTML = '';
    document.documentElement.style.setProperty('--dock-h', '0px');
    return;
  }
  dock.innerHTML = `
    <div class="dock vetro">
      ${lista
        .map(
          (t) => `
        <div class="dock-voce" data-stato="${t.stato}">
          <a class="dock-testo" href="#/ricetta/${esc(t.slug)}/cucina/${t.passo + 1}">
            <span class="dock-passo">${esc(t.etichetta)}</span>
            <span class="dock-ricetta">${t.stato === 'finito' ? 'Tempo scaduto · ' : ''}${esc(t.ricetta)}</span>
          </a>
          ${riquadroTimer({ id: t.id, etichetta: t.etichetta, ricetta: t.ricetta, slug: t.slug, passo: t.passo, durata: t.durata }, 'chip')}
        </div>`,
        )
        .join('')}
    </div>`;
  // Le pagine lasciano spazio in fondo per non finire sotto la barra dei timer.
  document.documentElement.style.setProperty('--dock-h', `${dock.offsetHeight}px`);
}

sottoscriviTimer(disegna);
