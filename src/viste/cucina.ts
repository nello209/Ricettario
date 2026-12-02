import type { RicettaPronta } from '../dati.ts';
import { durataCottura, esc, NOMI_METODO, valoreCottura } from '../lib/formato.ts';
import { iconaMetodo, icone } from '../lib/icone.ts';
import { alternaSpunta, porzioniScelte, spunteDi } from '../lib/statoRicetta.ts';
import { riquadroTimer, sincronizzaRiquadri } from '../lib/timer.ts';
import { lasciaSpegnereSchermo, tieniSchermoAcceso, type StatoSchermo } from '../lib/wakelock.ts';
import { impostaTimerNascosto } from './dock.ts';
import { defTimer, listaIngredienti, paragrafi } from './ricetta.ts';

const TESTI_SCHERMO: Record<StatoSchermo, string> = {
  attivo: 'Lo schermo resta acceso',
  'non-supportato': 'Questo browser non può tenere acceso lo schermo',
  negato: 'Non è stato possibile tenere acceso lo schermo',
  spento: 'Lo schermo può spegnersi',
};

/** Modalità cucina. Ritorna una funzione di pulizia da chiamare all'uscita. */
export function vistaCucina(app: HTMLElement, r: RicettaPronta, passoIniziale: number): () => void {
  const n = r.procedimento.length;
  let passo = Math.min(Math.max(0, passoIniziale), n - 1);
  const c = r.cottura;
  const v = valoreCottura(c);
  const d = durataCottura(c);
  const porzioni = porzioniScelte(r.slug, r.porzioni);

  document.body.classList.add('in-cucina');
  app.innerHTML = `
    <div class="cucina">
      <header class="cucina-testa">
        <a class="btn-icona" href="#/ricetta/${r.slug}" aria-label="Esci dalla modalità cucina" title="Esci (Esc)">${icone.chiudi}</a>
        <div class="cucina-info">
          <p class="cucina-ricetta">${esc(r.titolo)}</p>
          <p class="cucina-cottura">${iconaMetodo(c.metodo)}<span>${NOMI_METODO[c.metodo]}${v ? ` · <b>${v.numero} ${v.unita}</b>` : ''}${d ? ` · ${d}` : ''}</span></p>
        </div>
        <button type="button" class="btn" data-azione="ingredienti" aria-expanded="false" aria-controls="cassetto">${icone.lista}<span>Ingredienti</span></button>
      </header>

      <div class="progresso" role="progressbar" aria-label="Avanzamento" aria-valuemin="1" aria-valuemax="${n}">
        ${r.procedimento.map(() => '<i></i>').join('')}
      </div>

      <main class="cucina-passo" id="passo" aria-live="polite"></main>

      <footer class="cucina-nav">
        <button type="button" class="btn grande" data-azione="prec">${icone.indietro}<span>Indietro</span></button>
        <p class="stato-schermo" id="stato-schermo"></p>
        <button type="button" class="btn primario grande" data-azione="succ"></button>
      </footer>

      <aside class="cassetto vetro" id="cassetto" hidden>
        <header>
          <h2>Ingredienti</h2>
          <p>per ${porzioni} ${porzioni === 1 ? 'porzione' : 'porzioni'}</p>
          <button type="button" class="btn-icona" data-azione="ingredienti" aria-label="Chiudi ingredienti">${icone.chiudi}</button>
        </header>
        <div id="cassetto-lista"></div>
      </aside>
    </div>`;

  const radice = app.querySelector<HTMLElement>('.cucina')!;
  const contenuto = radice.querySelector<HTMLElement>('#passo')!;
  const barra = radice.querySelector<HTMLElement>('.progresso')!;
  const succ = radice.querySelector<HTMLElement>('[data-azione="succ"]')!;
  const prec = radice.querySelector<HTMLButtonElement>('[data-azione="prec"]')!;
  const cassetto = radice.querySelector<HTMLElement>('#cassetto')!;
  const listaCassetto = radice.querySelector<HTMLElement>('#cassetto-lista')!;
  const statoSchermo = radice.querySelector<HTMLElement>('#stato-schermo')!;

  const disegnaCassetto = () => (listaCassetto.innerHTML = listaIngredienti(r, porzioni));

  function mostra(i: number) {
    passo = Math.min(Math.max(0, i), n - 1);
    const p = r.procedimento[passo];
    contenuto.innerHTML = `
      <p class="cucina-conta">Passaggio ${passo + 1} di ${n}</p>
      <h1>${esc(p.titolo)}</h1>
      <div class="cucina-testo">${paragrafi(p.testo)}</div>
      ${p.timer ? riquadroTimer(defTimer(r, passo), 'grande') : ''}`;
    barra.querySelectorAll('i').forEach((el, k) => el.classList.toggle('fatto', k <= passo));
    barra.setAttribute('aria-valuenow', String(passo + 1));
    barra.setAttribute('aria-valuetext', `Passaggio ${passo + 1} di ${n}`);
    prec.disabled = passo === 0;
    succ.innerHTML = passo === n - 1 ? `${icone.spunta}<span>Ho finito</span>` : `<span>Avanti</span>${icone.avanti}`;
    history.replaceState(null, '', `#/ricetta/${r.slug}/cucina/${passo + 1}`);
    impostaTimerNascosto(p.timer ? defTimer(r, passo).id : null);
    sincronizzaRiquadri();
  }

  const avanti = () => {
    if (passo === n - 1) location.hash = `#/ricetta/${r.slug}`;
    else mostra(passo + 1);
  };
  const indietro = () => mostra(passo - 1);

  const apriChiudiCassetto = (apri = cassetto.hidden) => {
    cassetto.hidden = !apri;
    radice.querySelectorAll('[aria-controls="cassetto"]').forEach((b) => b.setAttribute('aria-expanded', String(apri)));
    if (apri) disegnaCassetto();
  };

  radice.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-azione]');
    const a = b?.dataset.azione;
    if (a === 'succ') avanti();
    else if (a === 'prec') indietro();
    else if (a === 'ingredienti') apriChiudiCassetto();
    else if (a === 'azzera-spunte') {
      spunteDi(r.slug).clear();
      disegnaCassetto();
    }
  });
  listaCassetto.addEventListener('change', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.dataset.i === undefined) return;
    alternaSpunta(r.slug, Number(c.dataset.i));
    disegnaCassetto();
    listaCassetto.querySelector<HTMLInputElement>(`input[data-i="${c.dataset.i}"]`)?.focus();
  });

  // Tastiera: frecce per muoversi, Esc per chiudere il cassetto o uscire.
  const tasti = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches('input, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') avanti();
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') indietro();
    else if (e.key === 'Escape') {
      if (!cassetto.hidden) apriChiudiCassetto(false);
      else if (!document.fullscreenElement) location.hash = `#/ricetta/${r.slug}`;
    } else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', tasti);

  // Scorrimento orizzontale col dito per cambiare passaggio.
  let x0 = 0;
  let y0 = 0;
  contenuto.addEventListener('touchstart', (e) => ([x0, y0] = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
  contenuto.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * 0.6) (dx < 0 ? avanti : indietro)();
    },
    { passive: true },
  );

  const mostraStatoSchermo = (s: StatoSchermo) => {
    statoSchermo.dataset.stato = s;
    statoSchermo.innerHTML = `<i></i>${TESTI_SCHERMO[s]}`;
    // Alcuni browser concedono il wake lock solo dopo un gesto: riproviamo al primo tocco.
    if (s === 'negato' || s === 'spento') {
      radice.addEventListener('pointerdown', () => void tieniSchermoAcceso(mostraStatoSchermo), { once: true });
    }
  };
  void tieniSchermoAcceso(mostraStatoSchermo);

  mostra(passo);

  return () => {
    document.removeEventListener('keydown', tasti);
    document.body.classList.remove('in-cucina');
    lasciaSpegnereSchermo();
    impostaTimerNascosto(null);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };
}
