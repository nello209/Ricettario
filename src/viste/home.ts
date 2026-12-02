import { categoriaDaId, categorie, cerca, errori, ricette, ricetteDi, type Filtri, type Risultato } from '../dati.ts';
import type { Categoria, Difficolta } from '../schema.ts';
import { durata, esc, plurale, valoreCottura } from '../lib/formato.ts';
import { iconaMetodo, icone, illustrazioni, tacche } from '../lib/icone.ts';
import { ePreferito, elencoPreferiti } from '../lib/preferiti.ts';
import { bottoneTema } from '../lib/tema.ts';

export interface OpzioniHome {
  categoria?: string;
  preferiti?: boolean;
}

// Lo stato dei filtri sopravvive alla navigazione (torni indietro e ritrovi la ricerca).
const stato = {
  testo: '',
  tempoMax: undefined as number | undefined,
  difficolta: new Set<Difficolta>(),
};

const TEMPI: { valore?: number; etichetta: string }[] = [
  { etichetta: 'Qualsiasi' },
  { valore: 15, etichetta: '15 min' },
  { valore: 30, etichetta: '30 min' },
  { valore: 60, etichetta: '1 ora' },
];

const DIFFICOLTA: Difficolta[] = ['facile', 'media', 'impegnativa'];

export function vistaHome(app: HTMLElement, opz: OpzioniHome) {
  const cat = opz.categoria ? categoriaDaId(opz.categoria) : undefined;

  app.innerHTML = `
    <div class="pagina home">
      <header class="testata">
        <a class="marchio" href="#/">Ricettario</a>
        <div class="testata-azioni">
          <a class="btn-icona ${opz.preferiti ? 'attivo' : ''}" href="#/preferiti" aria-label="Preferiti" title="Preferiti">${icone.cuore}</a>
          ${bottoneTema()}
        </div>
      </header>

      <div class="layout-home">
        <aside class="pannello-filtri vetro">
          <label class="ricerca">
            ${icone.cerca}
            <span class="sr">Cerca</span>
            <input type="search" id="ricerca" placeholder="Ricetta, ingrediente, tag" autocomplete="off" enterkeyhint="search" value="${esc(stato.testo)}" />
            <kbd class="solo-desktop" aria-hidden="true">/</kbd>
          </label>

          <nav class="categorie" aria-label="Categorie">
            ${chipCategoria(undefined, !cat && !opz.preferiti)}
            ${categorie.map((c) => chipCategoria(c, cat?.id === c.id)).join('')}
          </nav>

          <div class="filtri">
            <fieldset class="filtro">
              <legend>Tempo totale, al massimo</legend>
              <div class="segmenti">
                ${TEMPI.map(
                  (t, i) => `
                  <label class="segmento">
                    <input type="radio" name="tempo" value="${t.valore ?? ''}" ${stato.tempoMax === t.valore ? 'checked' : ''} data-i="${i}" />
                    <span>${t.etichetta}</span>
                  </label>`,
                ).join('')}
              </div>
            </fieldset>
            <fieldset class="filtro">
              <legend>Difficoltà</legend>
              <div class="segmenti">
                ${DIFFICOLTA.map(
                  (d) => `
                  <label class="segmento">
                    <input type="checkbox" name="difficolta" value="${d}" ${stato.difficolta.has(d) ? 'checked' : ''} />
                    <span>${tacche(d)}${d}</span>
                  </label>`,
                ).join('')}
              </div>
            </fieldset>
          </div>
        </aside>

        <main class="risultati" id="risultati" aria-live="polite"></main>
      </div>
    </div>`;

  const risultati = app.querySelector<HTMLElement>('#risultati')!;
  const input = app.querySelector<HTMLInputElement>('#ricerca')!;
  const aggiorna = () => (risultati.innerHTML = risultatiHtml(opz, cat));

  input.addEventListener('input', () => {
    stato.testo = input.value;
    aggiorna();
  });
  app.querySelectorAll<HTMLInputElement>('input[name="tempo"]').forEach((r) =>
    r.addEventListener('change', () => {
      stato.tempoMax = r.value ? Number(r.value) : undefined;
      aggiorna();
    }),
  );
  app.querySelectorAll<HTMLInputElement>('input[name="difficolta"]').forEach((c) =>
    c.addEventListener('change', () => {
      const d = c.value as Difficolta;
      if (c.checked) stato.difficolta.add(d);
      else stato.difficolta.delete(d);
      aggiorna();
    }),
  );
  risultati.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-azione]');
    if (!b) return;
    const a = b.dataset.azione;
    if (a === 'svuota-ricerca') {
      stato.testo = input.value = '';
      aggiorna();
      input.focus();
    } else if (a === 'togli-filtri') {
      stato.tempoMax = undefined;
      stato.difficolta.clear();
      app.querySelectorAll<HTMLInputElement>('input[name="difficolta"]').forEach((c) => (c.checked = false));
      app.querySelector<HTMLInputElement>('input[name="tempo"][data-i="0"]')!.checked = true;
      aggiorna();
    }
  });

  aggiorna();

  // Sul telefono le categorie scorrono in orizzontale: porta in vista quella attiva.
  const attiva = app.querySelector<HTMLElement>('.chip-categoria[aria-current]');
  const nav = attiva?.parentElement;
  if (attiva && nav && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = attiva.offsetLeft - (nav.clientWidth - attiva.offsetWidth) / 2;
  }
}

/** Tasto "/" per andare alla ricerca (desktop). */
export function focusRicerca() {
  const i = document.querySelector<HTMLInputElement>('#ricerca');
  if (i) {
    i.focus();
    i.select();
    return true;
  }
  return false;
}

function chipCategoria(c: Categoria | undefined, attiva: boolean): string {
  const n = c ? ricetteDi(c.id).length : ricette.length;
  return `<a class="chip-categoria ${n ? '' : 'vuota'}" href="${c ? `#/categoria/${c.id}` : '#/'}" ${attiva ? 'aria-current="page"' : ''} style="--c:${c?.colore ?? 'var(--testo-tenue)'}">
    <span class="pallino"></span><span class="nome">${esc(c?.nome ?? 'Tutte')}</span><span class="conta">${n}</span>
  </a>`;
}

function risultatiHtml(opz: OpzioniHome, cat: Categoria | undefined): string {
  const filtri: Filtri = {
    testo: stato.testo,
    categoria: cat?.id,
    tempoMax: stato.tempoMax,
    difficolta: stato.difficolta,
    soloPreferiti: opz.preferiti ? elencoPreferiti() : undefined,
  };
  const ris = cerca(filtri);
  const ricercaAttiva = stato.testo.trim() !== '';
  const filtriAttivi = stato.tempoMax !== undefined || stato.difficolta.size > 0;

  let html = avvisoErrori();

  if (opz.categoria && !cat) {
    return (
      html +
      statoVuoto(
        illustrazioni.piatto,
        'Questa categoria non esiste',
        `Non trovo «${esc(opz.categoria)}» in <code>src/categorie.json</code>.`,
        `<a class="btn" href="#/">Vedi tutte le ricette</a>`,
      )
    );
  }

  // Intestazione
  if (opz.preferiti) {
    html += intestazione('Preferiti', undefined, ris.length);
  } else if (cat) {
    html += intestazione(cat.nome, cat.descrizione, ris.length, cat.colore);
  } else {
    html += intestazione(ricercaAttiva || filtriAttivi ? 'Risultati' : 'Tutte le ricette', undefined, ris.length);
  }

  if (!ris.length) return html + vuoto(opz, cat, ricercaAttiva, filtriAttivi);

  if (!cat && !opz.preferiti && !ricercaAttiva && !filtriAttivi) {
    // Vista d'insieme: ricette raggruppate per categoria, come l'indice di un ricettario.
    const vuote: Categoria[] = [];
    for (const c of categorie) {
      const gruppo = ris.filter((r) => r.ricetta.categoria === c.id);
      if (!gruppo.length) {
        vuote.push(c);
        continue;
      }
      html += `
        <section class="gruppo" style="--c:${c.colore}">
          <h2 class="gruppo-titolo"><a href="#/categoria/${c.id}"><span class="pallino"></span>${esc(c.nome)}</a><span class="conta">${gruppo.length}</span></h2>
          ${elenco(gruppo, false)}
        </section>`;
    }
    if (vuote.length) {
      html += `<p class="ancora-vuote">Ancora vuote: ${vuote
        .map((c) => `<a href="#/categoria/${c.id}" style="--c:${c.colore}">${esc(c.nome)}</a>`)
        .join(', ')}.</p>`;
    }
    return html;
  }

  return html + elenco(ris, !cat);
}

function intestazione(titolo: string, sotto: string | undefined, n: number, colore?: string) {
  return `
    <header class="intestazione-elenco" ${colore ? `style="--c:${colore}"` : ''}>
      <h1>${esc(titolo)}</h1>
      ${sotto ? `<p>${esc(sotto)}</p>` : ''}
      <p class="conta-risultati">${plurale(n, 'ricetta', 'ricette')}</p>
    </header>`;
}

function elenco(ris: Risultato[], mostraCategoria: boolean): string {
  return `<ul class="elenco vetro">${ris.map((r) => riga(r, mostraCategoria)).join('')}</ul>`;
}

function riga({ ricetta: r, ingredientiTrovati }: Risultato, mostraCategoria: boolean): string {
  const v = valoreCottura(r.cottura);
  const pref = ePreferito(r.slug);
  return `
    <li class="riga" style="--c:${r.cat.colore}">
      <a class="riga-link" href="#/ricetta/${r.slug}">
        <div class="riga-testo">
          ${mostraCategoria ? `<span class="riga-categoria">${esc(r.cat.nome)}</span>` : ''}
          <h3 class="riga-titolo">${esc(r.titolo)}</h3>
          <p class="riga-descrizione">${esc(r.descrizione)}</p>
          ${
            ingredientiTrovati.length
              ? `<p class="riga-trovati">con ${ingredientiTrovati.map((i) => `<mark>${esc(i.toLowerCase())}</mark>`).join(', ')}</p>`
              : ''
          }
          <p class="riga-meta">
            <span>${icone.orologio}${durata(r.totale)}</span>
            <span>${iconaMetodo(r.cottura.metodo)}${v ? `${v.numero} ${v.unita}` : 'senza cottura'}</span>
            <span class="difficolta">${tacche(r.difficolta)}${r.difficolta}</span>
          </p>
        </div>
        ${r.foto ? `<img class="riga-foto" src="${import.meta.env.BASE_URL}foto/${esc(r.foto)}" alt="" loading="lazy" />` : ''}
      </a>
      <button type="button" class="btn-icona cuore" data-azione="preferito" data-slug="${r.slug}" aria-pressed="${pref}" aria-label="${pref ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${icone.cuore}</button>
    </li>`;
}

function vuoto(opz: OpzioniHome, cat: Categoria | undefined, ricercaAttiva: boolean, filtriAttivi: boolean): string {
  if (!ricette.length) {
    return statoVuoto(
      illustrazioni.piatto,
      'Il ricettario è ancora vuoto',
      'Aggiungi il primo file in <code>src/ricette/&lt;categoria&gt;/</code>: trovi un esempio completo in <code>AGGIUNGI_RICETTA.md</code>.',
    );
  }
  if (opz.preferiti && !elencoPreferiti().size) {
    return statoVuoto(
      illustrazioni.cuore,
      'Nessun preferito, per ora',
      'Tocca il cuore accanto a una ricetta e la ritroverai qui, anche offline.',
      `<a class="btn" href="#/">Sfoglia le ricette</a>`,
    );
  }
  if (cat && !ricetteDi(cat.id).length) {
    return statoVuoto(
      illustrazioni.piatto,
      `Ancora niente tra ${esc(cat.nome.toLowerCase())}`,
      `Le ricette compariranno qui appena aggiungi un file in <code>src/ricette/${esc(cat.id)}/</code>. L'esempio è in <code>AGGIUNGI_RICETTA.md</code>.`,
      `<a class="btn" href="#/">Torna a tutte le ricette</a>`,
    );
  }

  // Filtri o ricerca troppo stretti.
  const azioni: string[] = [];
  if (cat || opz.preferiti) {
    const altrove = cerca({ testo: stato.testo, tempoMax: stato.tempoMax, difficolta: stato.difficolta }).length;
    if (altrove) azioni.push(`<a class="btn primario" href="#/">Cerca in tutte le ricette (${altrove})</a>`);
  }
  if (filtriAttivi) azioni.push(`<button type="button" class="btn" data-azione="togli-filtri">Togli i filtri di tempo e difficoltà</button>`);
  if (ricercaAttiva) azioni.push(`<button type="button" class="btn" data-azione="svuota-ricerca">Svuota la ricerca</button>`);

  const titolo = ricercaAttiva ? `Niente per «${esc(stato.testo.trim())}»` : 'Nessuna ricetta con questi filtri';
  const testo = ricercaAttiva
    ? 'Cerco in titoli, ingredienti e tag. Prova con un solo ingrediente, per esempio «cacao».'
    : 'Allarga il tempo massimo o scegli un’altra difficoltà.';
  return statoVuoto(illustrazioni.lente, titolo, testo, azioni.join(''));
}

function statoVuoto(illustrazione: string, titolo: string, testo: string, azioni = ''): string {
  return `
    <div class="stato-vuoto vetro">
      ${illustrazione}
      <h2>${titolo}</h2>
      <p>${testo}</p>
      ${azioni ? `<div class="stato-vuoto-azioni">${azioni}</div>` : ''}
    </div>`;
}

function avvisoErrori(): string {
  if (!errori.length) return '';
  return `
    <details class="avviso-errori vetro">
      <summary>${icone.avviso}<span>${plurale(errori.length, 'file non caricato', 'file non caricati')}: c'è un errore da correggere</span></summary>
      <ul>
        ${errori
          .map(
            (e) => `<li><code>${esc(e.file)}</code><ul>${e.messaggi.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></li>`,
          )
          .join('')}
      </ul>
      <p>Esegui <code>npm run valida</code> per controllare tutti i file.</p>
    </details>`;
}
