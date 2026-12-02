const CHIAVE = 'ricettario:preferiti';

function leggi(): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) ?? '[]');
    return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

let preferiti = leggi();

export const elencoPreferiti = () => preferiti;
export const ePreferito = (slug: string) => preferiti.has(slug);

export function alternaPreferito(slug: string): boolean {
  if (preferiti.has(slug)) preferiti.delete(slug);
  else preferiti.add(slug);
  try {
    localStorage.setItem(CHIAVE, JSON.stringify([...preferiti]));
  } catch {
    /* storage non disponibile: resta in memoria */
  }
  return preferiti.has(slug);
}

// Sincronizza tra più schede/finestre aperte.
window.addEventListener('storage', (e) => {
  if (e.key === CHIAVE) preferiti = leggi();
});
