import type { Cottura, Ingrediente, MetodoCottura, Unita } from '../schema.ts';

/** Escape per inserire testo dentro template HTML. */
export function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const numIt = (n: number, dec = 2) =>
  n.toLocaleString('it-IT', { maximumFractionDigits: dec, minimumFractionDigits: 0 });

/** Minuti (anche decimali) → "5 min 30 s", "45 s", "1 h 20 min". */
export function durata(minuti: number): string {
  const sec = Math.round(minuti * 60);
  if (sec < 60) return `${sec} s`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h) return m ? `${h} h ${m} min` : `${h} h`;
  if (s && m < 10) return `${m} min ${s} s`;
  return `${Math.round(sec / 60)} min`;
}

/** Durata della cottura, anche come intervallo: "60–90 s", "25–30 min". */
export function durataCottura(c: Cottura): string | undefined {
  if (c.durata === undefined) return undefined;
  if (c.durataMax === undefined || c.durataMax === c.durata) return durata(c.durata);
  if (c.durataMax <= 3) return `${Math.round(c.durata * 60)}–${Math.round(c.durataMax * 60)} s`;
  if (c.durataMax < 60) return `${numIt(c.durata, 1)}–${numIt(c.durataMax, 1)} min`;
  return `${durata(c.durata)} – ${durata(c.durataMax)}`;
}

/** Secondi → "1:15" oppure "1:02:05". */
export function orologio(secondi: number): string {
  const s = Math.max(0, Math.ceil(secondi));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

export const NOMI_METODO: Record<MetodoCottura, string> = {
  'forno statico': 'Forno statico',
  'forno ventilato': 'Forno ventilato',
  microonde: 'Microonde',
  fornello: 'Fornello',
  'friggitrice ad aria': 'Friggitrice ad aria',
  nessuna: 'Senza cottura',
};

/** Il valore "forte" della cottura: temperatura o potenza. */
export function valoreCottura(c: Cottura): { numero: string; unita: string } | undefined {
  if (c.potenza !== undefined) return { numero: String(c.potenza), unita: 'W' };
  if (c.temperatura !== undefined) return { numero: String(c.temperatura), unita: '°C' };
  return undefined;
}

// ——— Quantità ———

const SINGOLARE: Partial<Record<Unita, string>> = { pezzi: 'pezzo' };
const PLURALE: Partial<Record<Unita, string>> = {
  cucchiaio: 'cucchiai',
  cucchiaino: 'cucchiaini',
  tazza: 'tazze',
  pizzico: 'pizzichi',
  spicchio: 'spicchi',
  foglia: 'foglie',
  fetta: 'fette',
};

const FRAZIONI: [number, string][] = [
  [0, ''],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [1, ''],
];

function frazione(x: number, soloMezzi: boolean): string {
  if (x >= 10) return String(Math.round(x));
  const tabella = soloMezzi ? FRAZIONI.filter(([v]) => v === 0 || v === 0.5 || v === 1) : FRAZIONI;
  let intero = Math.floor(x);
  const resto = x - intero;
  let migliore = tabella[0];
  for (const f of tabella) if (Math.abs(f[0] - resto) < Math.abs(migliore[0] - resto)) migliore = f;
  if (migliore[0] === 1) intero += 1;
  if (intero === 0 && migliore[1] === '') return soloMezzi ? '½' : '¼';
  return intero ? `${intero}${migliore[1]}` : migliore[1];
}

function arrotondaMetrico(q: number): number {
  if (q >= 100) return Math.round(q / 5) * 5;
  if (q >= 10) return Math.round(q);
  return Math.round(q * 2) / 2 || 0.5;
}

export interface QuantitaFormattata {
  numero: string;
  unita: string;
}

/** Quantità già moltiplicata per il fattore porzioni, pronta da mostrare. */
export function formattaQuantita(ing: Ingrediente, fattore: number): QuantitaFormattata {
  if (ing.quantita === undefined || ing.unita === 'q.b.') return { numero: '', unita: 'q.b.' };
  let q = ing.quantita * fattore;
  let u: Unita | undefined = ing.unita;

  if (u === 'g' && q >= 1000) [q, u] = [q / 1000, 'kg'];
  if (u === 'ml' && q >= 1000) [q, u] = [q / 1000, 'l'];

  let numero: string;
  if (u === 'kg' || u === 'l') numero = numIt(Math.round(q * 100) / 100);
  else if (u === 'g' || u === 'ml') numero = numIt(arrotondaMetrico(q), 1);
  else if (u === 'pizzico') numero = String(Math.max(1, Math.round(q)));
  else numero = frazione(q, u === undefined || u === 'pezzi');

  const valore = u === 'pizzico' ? Math.max(1, Math.round(q)) : q;
  let etichetta = '';
  if (u) {
    if (valore > 1.01) etichetta = PLURALE[u] ?? u;
    else etichetta = SINGOLARE[u] ?? u;
  }
  return { numero, unita: etichetta };
}

export function plurale(n: number, uno: string, tanti: string): string {
  return `${n} ${n === 1 ? uno : tanti}`;
}

export function dataLunga(iso: string): string {
  const [a, m, g] = iso.split('-').map(Number);
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}
