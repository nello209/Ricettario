import type { RicettaPronta } from '../dati.ts';
import { dataLunga, durata, durataCottura, esc, formattaQuantita, NOMI_METODO, valoreCottura } from '../lib/formato.ts';
import { iconaMetodo, icone, tacche } from '../lib/icone.ts';
import { ePreferito } from '../lib/preferiti.ts';
import { alternaSpunta, impostaPorzioni, porzioniScelte, spunteDi } from '../lib/statoRicetta.ts';
import { bottoneTema } from '../lib/tema.ts';
import { riquadroTimer, sincronizzaRiquadri, type DefTimer } from '../lib/timer.ts';

export function vistaRicetta(app: HTMLElement, r: RicettaPronta) {
  const pref = ePreferito(r.slug);

  app.innerHTML = `
    <article class="pagina ricetta">
      <nav class="barra-ricetta">
        <a class="indietro" href="#/categoria/${r.cat.id}">${icone.indietro}<span>${esc(r.cat.nome)}</span></a>
        <div class="testata-azioni">
          <button type="button" class="btn-icona cuore" data-azione="preferito" data-slug="${r.slug}" aria-pressed="${pref}" aria-label="${pref ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${icone.cuore}</button>
          ${bottoneTema()}
        </div>
      </nav>

      <header class="intestazione-ricetta">
        ${r.foto ? `<figure class="foto-ricetta"><img src="${import.meta.env.BASE_URL}foto/${esc(r.foto)}" alt="${esc(r.titolo)}" /></figure>` : ''}
        <h1>${esc(r.titolo)}</h1>
        <p class="descrizione">${esc(r.descrizione)}</p>
        ${r.tag.length ? `<p class="tag">${r.tag.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
      </header>

      ${schedaCottura(r)}

      <a class="btn primario grande vai-cucina" href="#/ricetta/${r.slug}/cucina" data-azione="cucina">
        ${icone.cucina}<span>Modalità cucina</span><small>un passaggio alla volta, schermo sempre acceso</small>
      </a>

      <div class="corpo-ricetta">
        <section class="ingredienti vetro" aria-labelledby="t-ingr">
          <header class="ingredienti-testa">
            <h2 id="t-ingr">Ingredienti</h2>
            <div class="porzioni" role="group" aria-label="Porzioni">
              <button type="button" class="btn-icona piccolo" data-azione="porzioni-meno" aria-label="Una porzione in meno">${icone.meno}</button>
              <output id="n-porzioni" aria-live="polite"></output>
              <button type="button" class="btn-icona piccolo" data-azione="porzioni-piu" aria-label="Una porzione in più">${icone.piu}</button>
            </div>
          </header>
          <div id="lista-ingredienti"></div>
        </section>

        <section class="procedimento vetro" aria-labelledby="t-proc">
          <h2 id="t-proc">Procedimento</h2>
          <ol class="passi">
            ${r.procedimento
              .map(
                (p, i) => `
              <li class="passo">
                <span class="passo-num" aria-hidden="true">${i + 1}</span>
                <div class="passo-corpo">
                  <h3>${esc(p.titolo)}</h3>
                  ${paragrafi(p.testo)}
                  ${p.timer ? riquadroTimer(defTimer(r, i), 'chip') : ''}
                </div>
              </li>`,
              )
              .join('')}
          </ol>
        </section>
      </div>

      ${extra(r)}

      <p class="aggiunta">Nel ricettario dal ${dataLunga(r.aggiunta)}</p>
    </article>`;

  const lista = app.querySelector<HTMLElement>('#lista-ingredienti')!;
  const out = app.querySelector<HTMLOutputElement>('#n-porzioni')!;
  const disegna = () => {
    const n = porzioniScelte(r.slug, r.porzioni);
    out.innerHTML = `<span class="num">${n}</span> ${n === 1 ? 'porzione' : 'porzioni'}`;
    lista.innerHTML = listaIngredienti(r, n);
  };

  // Ascoltatori sull'articolo (ricreato a ogni visita), non su #app che resta sempre lo stesso.
  app.querySelector<HTMLElement>('.pagina')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-azione]');
    if (!b) return;
    const n = porzioniScelte(r.slug, r.porzioni);
    if (b.dataset.azione === 'porzioni-meno') impostaPorzioni(r.slug, n - 1);
    else if (b.dataset.azione === 'porzioni-piu') impostaPorzioni(r.slug, n + 1);
    else if (b.dataset.azione === 'azzera-spunte') spunteDi(r.slug).clear();
    else return;
    disegna();
  });
  lista.addEventListener('change', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.dataset.i === undefined) return;
    alternaSpunta(r.slug, Number(c.dataset.i));
    disegna();
    lista.querySelector<HTMLInputElement>(`input[data-i="${c.dataset.i}"]`)?.focus();
  });

  disegna();
  sincronizzaRiquadri();
}

export function defTimer(r: RicettaPronta, i: number): DefTimer {
  const p = r.procedimento[i];
  return { id: `${r.slug}#${i}`, etichetta: p.titolo, ricetta: r.titolo, slug: r.slug, passo: i, durata: p.timer ?? 0 };
}

export function paragrafi(testo: string): string {
  return testo
    .split(/\n\s*\n/)
    .map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function schedaCottura(r: RicettaPronta): string {
  const c = r.cottura;
  const v = valoreCottura(c);
  const d = durataCottura(c);
  const tempi: [string, number | undefined][] = [
    ['Preparazione', r.tempi.preparazione],
    ['Cottura', r.tempi.cottura ?? c.durata],
    ['Riposo', r.tempi.riposo],
  ];
  return `
    <section class="scheda-cottura vetro" aria-label="Cottura e tempi">
      <div class="cottura-principale">
        <p class="cottura-metodo">${iconaMetodo(c.metodo)}<span>${NOMI_METODO[c.metodo]}</span></p>
        ${
          v
            ? `<p class="cottura-valore"><span class="num">${v.numero}</span><span class="unita">${v.unita}</span></p>`
            : `<p class="cottura-valore senza">nessuna cottura</p>`
        }
        ${d ? `<p class="cottura-durata">per ${d}</p>` : ''}
      </div>
      <dl class="tempi">
        ${tempi
          .filter(([, m]) => m)
          .map(([n, m]) => `<div><dt>${n}</dt><dd>${durata(m!)}</dd></div>`)
          .join('')}
        <div class="totale"><dt>Totale</dt><dd>${durata(r.totale)}</dd></div>
        <div class="livello"><dt>Difficoltà</dt><dd>${tacche(r.difficolta)}${r.difficolta}</dd></div>
      </dl>
    </section>`;
}

/** Elenco ingredienti ricalcolato sulle porzioni, con gruppi e spunte. Usato anche in modalità cucina. */
export function listaIngredienti(r: RicettaPronta, porzioni: number): string {
  const fattore = porzioni / r.porzioni;
  const spunte = spunteDi(r.slug);
  const gruppi = new Map<string, number[]>();
  r.ingredienti.forEach((ing, i) => {
    const g = ing.gruppo ?? '';
    gruppi.set(g, [...(gruppi.get(g) ?? []), i]);
  });

  let html = '<div class="ingr-griglia">';
  for (const [gruppo, indici] of gruppi) {
    if (gruppo) html += `<h3 class="ingr-gruppo">${esc(gruppo)}</h3>`;
    html += '<ul class="ingr-lista" role="list">';
    for (const i of indici) {
      const ing = r.ingredienti[i];
      const q = formattaQuantita(ing, fattore);
      const fatto = spunte.has(i);
      html += `
        <li class="ingrediente ${fatto ? 'fatto' : ''}">
          <label>
            <input type="checkbox" data-i="${i}" ${fatto ? 'checked' : ''} />
            <span class="casella" aria-hidden="true">${icone.spunta}</span>
            <span class="ingr-nome">${esc(ing.nome)}${ing.nota ? ` <small>${esc(ing.nota)}</small>` : ''}</span>
            <span class="guida" aria-hidden="true"></span>
            <span class="ingr-num">${esc(q.numero)}</span>
            <span class="ingr-unita">${esc(q.unita)}</span>
          </label>
        </li>`;
    }
    html += '</ul>';
  }
  html += '</div>';
  if (spunte.size) {
    html += `<button type="button" class="link-azione" data-azione="azzera-spunte">${icone.azzera}Togli tutte le spunte</button>`;
  }
  return html;
}

function extra(r: RicettaPronta): string {
  const blocchi: string[] = [];
  if (r.note?.length) blocchi.push(`<section><h2>Note</h2><ul>${r.note.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>`);
  if (r.varianti?.length)
    blocchi.push(`<section><h2>Varianti</h2><ul>${r.varianti.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>`);
  if (r.conservazione) blocchi.push(`<section><h2>Conservazione</h2>${paragrafi(r.conservazione)}</section>`);
  return blocchi.length ? `<div class="extra vetro">${blocchi.join('')}</div>` : '';
}
