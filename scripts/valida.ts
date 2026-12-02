/**
 * npm run valida
 * - controlla src/categorie.json e tutte le ricette in src/ricette/<categoria>/<slug>.json
 * - verifica che le foto indicate esistano in public/foto
 * - rigenera ricetta.schema.json (usato dai file JSON per l'autocompletamento)
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { z } from 'zod';
import { CategorieSchema, RicettaSchema } from '../src/schema.ts';
import { leggiCategorie, leggiRicetta, type ErroreFile } from '../src/validazione.ts';

const radice = join(import.meta.dirname, '..');
const rel = (p: string) => relative(radice, p).replace(/\\/g, '/');
const errori: ErroreFile[] = [];

function leggiJson(percorso: string): unknown {
  try {
    return JSON.parse(readFileSync(percorso, 'utf8'));
  } catch (e) {
    errori.push({ file: rel(percorso), messaggi: [`JSON non valido: ${(e as Error).message}`] });
    return undefined;
  }
}

// 1. JSON Schema per l'editor
const jsonSchema = z.toJSONSchema(RicettaSchema, { io: 'input', unrepresentable: 'any' });
writeFileSync(join(radice, 'ricetta.schema.json'), JSON.stringify(jsonSchema, null, 2) + '\n');
const schemaCategorie = z.toJSONSchema(CategorieSchema, { io: 'input' });
writeFileSync(join(radice, 'categorie.schema.json'), JSON.stringify(schemaCategorie, null, 2) + '\n');

// 2. Categorie
const cat = leggiCategorie(leggiJson(join(radice, 'src/categorie.json')));
errori.push(...cat.errori);

// 3. Ricette
const dirRicette = join(radice, 'src/ricette');
const slugVisti = new Map<string, string>();
let contate = 0;
for (const cartella of existsSync(dirRicette) ? readdirSync(dirRicette) : []) {
  const dir = join(dirRicette, cartella);
  if (!statSync(dir).isDirectory()) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const percorso = join(dir, file);
    const raw = leggiJson(percorso);
    if (raw === undefined) continue;
    const { ricetta, errore } = leggiRicetta(rel(percorso), raw, cat.categorie);
    if (errore) {
      errori.push(errore);
      continue;
    }
    contate++;
    const doppione = slugVisti.get(ricetta!.slug);
    if (doppione) errori.push({ file: rel(percorso), messaggi: [`slug già usato da ${doppione}`] });
    slugVisti.set(ricetta!.slug, rel(percorso));
    if (ricetta!.foto && !existsSync(join(radice, 'public/foto', ricetta!.foto))) {
      errori.push({ file: rel(percorso), messaggi: [`foto "${ricetta!.foto}" non trovata in public/foto`] });
    }
  }
}

if (errori.length) {
  console.error(`\n✗ ${errori.length} file con problemi:\n`);
  for (const e of errori) {
    console.error(`  ${e.file}`);
    for (const m of e.messaggi) console.error(`    - ${m}`);
  }
  console.error('');
  process.exit(1);
}
const n = (k: number, uno: string, tanti: string) => `${k} ${k === 1 ? uno : tanti}`;
console.log(
  `✓ ${n(cat.categorie.length, 'categoria valida', 'categorie valide')}, ${n(contate, 'ricetta valida', 'ricette valide')}. Schemi JSON aggiornati.`,
);
