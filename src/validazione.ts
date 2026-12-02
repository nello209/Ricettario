import { z } from 'zod';
import { CategorieSchema, RicettaSchema, type Categoria, type Ricetta } from './schema.ts';

/** Logica condivisa da app (dati.ts) e script `npm run valida`. Niente API del browser qui. */

export interface ErroreFile {
  file: string;
  messaggi: string[];
}

export function leggiCategorie(raw: unknown): { categorie: Categoria[]; errori: ErroreFile[] } {
  const res = CategorieSchema.safeParse(raw);
  if (!res.success) {
    return { categorie: [], errori: [{ file: 'src/categorie.json', messaggi: messaggiZod(res.error) }] };
  }
  const errori: string[] = [];
  const visti = new Set<string>();
  for (const c of res.data) {
    if (visti.has(c.id)) errori.push(`id "${c.id}" ripetuto`);
    visti.add(c.id);
  }
  const categorie = [...res.data].sort((a, b) => a.ordine - b.ordine || a.nome.localeCompare(b.nome, 'it'));
  return { categorie, errori: errori.length ? [{ file: 'src/categorie.json', messaggi: errori }] : [] };
}

/**
 * Valida una ricetta letta da `percorso` (es. "src/ricette/primi/carbonara.json").
 * Controlla lo schema e la coerenza con cartella, nome file e categorie esistenti.
 */
export function leggiRicetta(
  percorso: string,
  raw: unknown,
  categorie: Categoria[],
): { ricetta?: Ricetta; errore?: ErroreFile } {
  const res = RicettaSchema.safeParse(raw);
  if (!res.success) return { errore: { file: percorso, messaggi: messaggiZod(res.error) } };

  const r = res.data;
  const parti = percorso.replace(/\\/g, '/').split('/');
  const nomeFile = parti.at(-1)!.replace(/\.json$/, '');
  const cartella = parti.at(-2)!;
  const messaggi: string[] = [];

  if (r.slug !== nomeFile) messaggi.push(`slug "${r.slug}" diverso dal nome del file "${nomeFile}.json"`);
  if (r.categoria !== cartella) messaggi.push(`categoria "${r.categoria}" ma il file è nella cartella "${cartella}"`);
  if (!categorie.some((c) => c.id === r.categoria)) {
    messaggi.push(`la categoria "${r.categoria}" non esiste in src/categorie.json`);
  }
  for (const [i, p] of r.procedimento.entries()) {
    if (p.timer !== undefined && p.timer > 60 * 60 * 12) messaggi.push(`passaggio ${i + 1}: timer oltre 12 ore`);
  }
  return messaggi.length ? { errore: { file: percorso, messaggi } } : { ricetta: r };
}

export function messaggiZod(err: z.ZodError): string[] {
  return err.issues.map((i) => {
    const dove = i.path.length ? i.path.map((p) => (typeof p === 'number' ? `[${p}]` : `.${String(p)}`)).join('').replace(/^\./, '') : '';
    return dove ? `${dove}: ${i.message}` : i.message;
  });
}

/** Tempo totale in minuti. Se tempi.cottura manca si usa la durata della cottura. */
export function tempoTotale(r: Ricetta): number {
  const cottura = r.tempi.cottura ?? r.cottura.durata ?? 0;
  return r.tempi.preparazione + cottura + (r.tempi.riposo ?? 0);
}
