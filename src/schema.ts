import { z } from 'zod';

/*
 * Unica fonte di verità per il formato dei dati.
 * - I tipi TypeScript sono derivati con z.infer.
 * - `npm run valida` genera da qui ricetta.schema.json (autocompletamento nei file JSON).
 */

export const METODI_COTTURA = [
  'forno statico',
  'forno ventilato',
  'microonde',
  'fornello',
  'friggitrice ad aria',
  'nessuna',
] as const;

export const UNITA = [
  'g',
  'kg',
  'ml',
  'l',
  'cucchiaio',
  'cucchiaino',
  'tazza',
  'pizzico',
  'pezzi',
  'spicchio',
  'foglia',
  'fetta',
  'q.b.',
] as const;

export const DIFFICOLTA = ['facile', 'media', 'impegnativa'] as const;

const minuti = z.number().min(0).max(60 * 48);

export const CategoriaSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'usa solo minuscole, numeri e trattini (es. "dolci-al-microonde")')
    .describe('Identificativo: è anche il nome della cartella in src/ricette/'),
  nome: z.string().min(1),
  ordine: z.number().int().describe('Posizione nella lista: numeri più piccoli vengono prima'),
  colore: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'colore esadecimale a 6 cifre, es. "#b8432f"')
    .describe("Colore d'accento della categoria"),
  descrizione: z.string().optional(),
});

export const CategorieSchema = z.array(CategoriaSchema);

export const IngredienteSchema = z.strictObject({
  nome: z.string().min(1),
  quantita: z.number().positive().optional().describe('Assente = quanto basta'),
  unita: z.enum(UNITA).optional().describe('Assente = numero di pezzi senza unità'),
  gruppo: z.string().optional().describe('Es. "per la base", "per la crema"'),
  nota: z.string().optional().describe('Es. "a temperatura ambiente"'),
});

export const PassaggioSchema = z.strictObject({
  titolo: z.string().min(1),
  testo: z.string().min(1),
  timer: z.number().int().positive().optional().describe('Durata del timer in secondi'),
});

export const CotturaSchema = z
  .strictObject({
    metodo: z.enum(METODI_COTTURA),
    temperatura: z.number().min(30).max(300).optional().describe('In °C (forno, friggitrice ad aria)'),
    potenza: z.number().min(100).max(1500).optional().describe('In W (microonde)'),
    durata: minuti.optional().describe('Durata della cottura in minuti (anche decimali: 1.5 = 90 s)'),
    durataMax: minuti.optional().describe('Se la durata è un intervallo, il valore massimo in minuti'),
  })
  .superRefine((c, ctx) => {
    const forno = c.metodo === 'forno statico' || c.metodo === 'forno ventilato' || c.metodo === 'friggitrice ad aria';
    if (forno && c.temperatura === undefined) {
      ctx.addIssue({ code: 'custom', path: ['temperatura'], message: `per "${c.metodo}" serve la temperatura in °C` });
    }
    if (c.metodo === 'microonde' && c.potenza === undefined) {
      ctx.addIssue({ code: 'custom', path: ['potenza'], message: 'per il microonde serve la potenza in W' });
    }
    if (c.metodo !== 'nessuna' && c.durata === undefined) {
      ctx.addIssue({ code: 'custom', path: ['durata'], message: 'indica la durata della cottura in minuti' });
    }
    if (c.durata !== undefined && c.durataMax !== undefined && c.durataMax < c.durata) {
      ctx.addIssue({ code: 'custom', path: ['durataMax'], message: 'durataMax deve essere maggiore di durata' });
    }
  });

export const RicettaSchema = z.strictObject({
  $schema: z.string().optional(),
  titolo: z.string().min(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'usa solo minuscole, numeri e trattini')
    .describe('Deve coincidere con il nome del file, senza .json'),
  categoria: z.string().min(1).describe('Id della categoria: deve coincidere con la cartella'),
  descrizione: z.string().min(1).max(220).describe('Una o due frasi'),
  porzioni: z.number().int().min(1).max(50),
  tempi: z.strictObject({
    preparazione: minuti,
    cottura: minuti.optional().describe('Se assente si usa la durata della cottura'),
    riposo: minuti.optional(),
  }),
  difficolta: z.enum(DIFFICOLTA),
  cottura: CotturaSchema,
  ingredienti: z.array(IngredienteSchema).min(1),
  procedimento: z.array(PassaggioSchema).min(1),
  note: z.array(z.string()).optional(),
  varianti: z.array(z.string()).optional(),
  conservazione: z.string().optional(),
  tag: z.array(z.string()).default([]),
  aggiunta: z.iso.date().describe('Data di aggiunta, AAAA-MM-GG'),
  foto: z.string().optional().describe('Nome del file in public/foto, es. "mug-cake.webp"'),
});

export type Categoria = z.infer<typeof CategoriaSchema>;
export type Ingrediente = z.infer<typeof IngredienteSchema>;
export type Passaggio = z.infer<typeof PassaggioSchema>;
export type Cottura = z.infer<typeof CotturaSchema>;
export type MetodoCottura = (typeof METODI_COTTURA)[number];
export type Unita = (typeof UNITA)[number];
export type Difficolta = (typeof DIFFICOLTA)[number];
export type Ricetta = z.infer<typeof RicettaSchema>;
