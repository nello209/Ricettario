/** Stato temporaneo per ricetta (porzioni scelte, ingredienti spuntati), condiviso tra pagina e modalità cucina. */

const porzioni = new Map<string, number>();
const spunte = new Map<string, Set<number>>();

export const porzioniScelte = (slug: string, base: number) => porzioni.get(slug) ?? base;

export function impostaPorzioni(slug: string, n: number) {
  porzioni.set(slug, Math.min(50, Math.max(1, Math.round(n))));
}

export function spunteDi(slug: string): Set<number> {
  let s = spunte.get(slug);
  if (!s) spunte.set(slug, (s = new Set()));
  return s;
}

export function alternaSpunta(slug: string, i: number): boolean {
  const s = spunteDi(slug);
  if (s.has(i)) s.delete(i);
  else s.add(i);
  return s.has(i);
}
