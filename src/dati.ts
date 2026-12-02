import categorieRaw from './categorie.json';
import type { Categoria, Difficolta, Ricetta } from './schema.ts';
import { leggiCategorie, leggiRicetta, tempoTotale, type ErroreFile } from './validazione.ts';

/** Ricetta validata e arricchita con i campi calcolati usati dall'interfaccia. */
export interface RicettaPronta extends Ricetta {
  totale: number;
  cat: Categoria;
  /** Testi normalizzati per la ricerca. */
  cerca: { titolo: string; ingredienti: string[]; tag: string[]; descrizione: string };
}

// Aggiungere una ricetta = aggiungere un file: Vite li trova tutti qui.
const moduli = import.meta.glob<unknown>('./ricette/*/*.json', { eager: true, import: 'default' });

const lettura = leggiCategorie(categorieRaw);
export const categorie: Categoria[] = lettura.categorie;
export const errori: ErroreFile[] = [...lettura.errori];

const perSlug = new Map<string, RicettaPronta>();
for (const [percorso, raw] of Object.entries(moduli)) {
  const file = 'src/' + percorso.replace(/^\.\//, '');
  const { ricetta, errore } = leggiRicetta(file, raw, categorie);
  if (errore || !ricetta) {
    if (errore) errori.push(errore);
    continue;
  }
  if (perSlug.has(ricetta.slug)) {
    errori.push({ file, messaggi: [`slug "${ricetta.slug}" già usato da un'altra ricetta`] });
    continue;
  }
  perSlug.set(ricetta.slug, {
    ...ricetta,
    totale: tempoTotale(ricetta),
    cat: categorie.find((c) => c.id === ricetta.categoria)!,
    cerca: {
      titolo: normalizza(ricetta.titolo),
      ingredienti: ricetta.ingredienti.map((i) => normalizza(i.nome)),
      tag: ricetta.tag.map(normalizza),
      descrizione: normalizza(ricetta.descrizione),
    },
  });
}

if (errori.length) {
  console.warn('[Ricettario] file non validi:', errori);
}

export const ricette: RicettaPronta[] = [...perSlug.values()].sort((a, b) =>
  a.titolo.localeCompare(b.titolo, 'it'),
);

export const ricettaDaSlug = (slug: string) => perSlug.get(slug);
export const categoriaDaId = (id: string) => categorie.find((c) => c.id === id);
export const ricetteDi = (id: string) => ricette.filter((r) => r.categoria === id);

export function normalizza(s: string): string {
  return s
    .toLocaleLowerCase('it')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface Filtri {
  testo: string;
  categoria?: string;
  tempoMax?: number;
  difficolta: Set<Difficolta>;
  soloPreferiti?: Set<string>;
}

export interface Risultato {
  ricetta: RicettaPronta;
  punteggio: number;
  /** Ingredienti che hanno fatto trovare la ricetta, se il titolo non bastava. */
  ingredientiTrovati: string[];
}

/** Ricerca istantanea: ogni parola deve comparire in titolo, ingredienti, tag o descrizione. */
export function cerca(f: Filtri): Risultato[] {
  const parole = normalizza(f.testo).split(' ').filter(Boolean);
  const out: Risultato[] = [];

  for (const r of ricette) {
    if (f.categoria && r.categoria !== f.categoria) continue;
    if (f.tempoMax !== undefined && r.totale > f.tempoMax) continue;
    if (f.difficolta.size && !f.difficolta.has(r.difficolta)) continue;
    if (f.soloPreferiti && !f.soloPreferiti.has(r.slug)) continue;

    let punteggio = 0;
    const trovati = new Set<string>();
    let ok = true;
    for (const p of parole) {
      let preso = false;
      if (r.cerca.titolo.includes(p)) {
        punteggio += r.cerca.titolo.startsWith(p) ? 6 : 4;
        preso = true;
      }
      r.cerca.ingredienti.forEach((ing, i) => {
        if (ing.includes(p)) {
          punteggio += 3;
          preso = true;
          if (!r.cerca.titolo.includes(p)) trovati.add(r.ingredienti[i].nome);
        }
      });
      if (r.cerca.tag.some((t) => t.includes(p))) {
        punteggio += 2;
        preso = true;
      }
      if (!preso && r.cerca.descrizione.includes(p)) {
        punteggio += 1;
        preso = true;
      }
      if (!preso) {
        ok = false;
        break;
      }
    }
    if (ok) out.push({ ricetta: r, punteggio, ingredientiTrovati: [...trovati] });
  }

  if (parole.length) out.sort((a, b) => b.punteggio - a.punteggio || a.ricetta.titolo.localeCompare(b.ricetta.titolo, 'it'));
  return out;
}
