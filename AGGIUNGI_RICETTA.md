# Aggiungere una ricetta o una categoria

Aggiungere una ricetta significa aggiungere **un file JSON**. Non serve toccare il codice:
l'app trova da sola tutti i file in `src/ricette/`.

## In breve

1. Crea il file `src/ricette/<categoria>/<slug>.json`
   (es. `src/ricette/primi/pasta-al-pomodoro.json`).
2. Compila i campi seguendo l'esempio qui sotto.
3. Controlla con `npm run valida`.
4. Con `npm run dev` acceso la pagina si aggiorna da sola.
5. Per mandarla sul sito (https://nello209.github.io/Ricettario/) e quindi sul telefono:

   ```
   git add -A
   git commit -m "Aggiunta pasta al pomodoro"
   git push
   ```

   GitHub ricostruisce e pubblica l'app in circa un minuto. Se una ricetta non è valida la
   pubblicazione si ferma e il sito resta com'era: lo vedi nella scheda **Actions** del repository.
   L'app installata si aggiorna da sola la volta successiva che il telefono è online.

> **Regole che il validatore controlla**
> - `slug` = nome del file senza `.json` (solo minuscole, numeri e trattini).
> - `categoria` = nome della cartella = un `id` presente in `src/categorie.json`.
> - Forno e friggitrice ad aria vogliono `temperatura` (°C), il microonde vuole `potenza` (W).

## Esempio completo

```json
{
  "$schema": "../../../ricetta.schema.json",
  "titolo": "Pasta al pomodoro",
  "slug": "pasta-al-pomodoro",
  "categoria": "primi",
  "descrizione": "Il primo di tutti i giorni, con un sugo veloce e profumato.",
  "porzioni": 2,
  "tempi": { "preparazione": 10, "cottura": 15, "riposo": 0 },
  "difficolta": "facile",
  "cottura": { "metodo": "fornello", "durata": 15 },
  "ingredienti": [
    { "nome": "Spaghetti", "quantita": 180, "unita": "g" },
    { "nome": "Passata di pomodoro", "quantita": 300, "unita": "ml", "gruppo": "per il sugo" },
    { "nome": "Aglio", "quantita": 1, "unita": "spicchio", "gruppo": "per il sugo" },
    { "nome": "Olio extravergine", "quantita": 2, "unita": "cucchiaio", "gruppo": "per il sugo" },
    { "nome": "Basilico", "quantita": 4, "unita": "foglia", "gruppo": "per il sugo" },
    { "nome": "Sale", "unita": "q.b." }
  ],
  "procedimento": [
    {
      "titolo": "Il sugo",
      "testo": "Scalda l'olio con l'aglio schiacciato, aggiungi la passata e un pizzico di sale.\n\nCuoci a fuoco dolce.",
      "timer": 600
    },
    {
      "titolo": "La pasta",
      "testo": "Cuoci la pasta in acqua salata e scolala al dente.",
      "timer": 540
    },
    {
      "titolo": "Insieme",
      "testo": "Salta la pasta nel sugo, spegni e aggiungi il basilico spezzato a mano."
    }
  ],
  "note": ["Tieni da parte un mestolo di acqua di cottura per legare il sugo."],
  "varianti": ["Con un peperoncino nell'olio diventa all'arrabbiata, quasi."],
  "conservazione": "Il sugo si conserva in frigo 3 giorni, in un barattolo chiuso.",
  "tag": ["pomodoro", "veloce", "vegetariana"],
  "aggiunta": "2026-12-02",
  "foto": "pasta-al-pomodoro.webp"
}
```

La riga `"$schema"` attiva l'autocompletamento e i controlli in VS Code. Nelle sottocartelle di
`src/ricette/` il percorso è sempre `../../../ricetta.schema.json`.

## I campi

| Campo | Obbligatorio | Note |
|---|---|---|
| `titolo` | sì | |
| `slug` | sì | uguale al nome del file |
| `categoria` | sì | uguale alla cartella |
| `descrizione` | sì | una o due frasi (max 220 caratteri) |
| `porzioni` | sì | numero intero: le quantità sono riferite a queste porzioni |
| `tempi.preparazione` | sì | minuti |
| `tempi.cottura` | no | minuti; se manca si usa `cottura.durata` |
| `tempi.riposo` | no | minuti. Il **totale** viene calcolato da solo |
| `difficolta` | sì | `facile`, `media`, `impegnativa` |
| `cottura.metodo` | sì | `forno statico`, `forno ventilato`, `microonde`, `fornello`, `friggitrice ad aria`, `nessuna` |
| `cottura.temperatura` | per forno e friggitrice | °C |
| `cottura.potenza` | per il microonde | W |
| `cottura.durata` | sì (tranne `nessuna`) | minuti, anche decimali: `1.5` = 90 secondi |
| `cottura.durataMax` | no | per un intervallo: `durata: 1, durataMax: 1.5` → "60–90 s" |
| `ingredienti[]` | sì | `nome`; `quantita` e `unita` facoltative (senza quantità = "q.b.") |
| `ingredienti[].unita` | no | `g`, `kg`, `ml`, `l`, `cucchiaio`, `cucchiaino`, `tazza`, `pizzico`, `pezzi`, `spicchio`, `foglia`, `fetta`, `q.b.`. Senza unità mostra solo il numero (es. "2 Uova") |
| `ingredienti[].gruppo` | no | es. "per la base": gli ingredienti con lo stesso gruppo stanno insieme |
| `ingredienti[].nota` | no | es. "a temperatura ambiente" |
| `procedimento[]` | sì | `titolo`, `testo` (una riga vuota, cioè `\n\n`, va a capo), `timer` in **secondi** |
| `note`, `varianti` | no | elenchi di frasi |
| `conservazione` | no | testo |
| `tag` | no | parole per la ricerca |
| `aggiunta` | sì | data `AAAA-MM-GG` |
| `foto` | no | nome del file in `public/foto/` |

Scrivi le quantità come numeri: `0.25` per ¼, `0.5` per ½. Quando cambi le porzioni l'app
mostra frazioni per cucchiai, cucchiaini e pezzi e arrotonda grammi e millilitri.

## Foto

Metti l'immagine in `public/foto/` e scrivi solo il nome del file nel campo `foto`.
Usa possibilmente `.webp` o `.jpg` larghe circa 1200 px e sotto i 300 KB: le foto vengono salvate
nell'app per l'uso offline.

## Aggiungere una categoria

1. Aggiungi un oggetto in `src/categorie.json`:

   ```json
   {
     "id": "lievitati",
     "nome": "Lievitati",
     "ordine": 55,
     "colore": "#c9873f",
     "descrizione": "Pane, pizza, focacce."
   }
   ```

   - `id`: minuscole e trattini. È anche il nome della cartella.
   - `ordine`: posizione nell'elenco. I numeri a passi di 10 lasciano spazio per inserirne altre in mezzo.
   - `colore`: colore d'accento in esadecimale. Funzionano meglio i toni medi e caldi, non troppo
     chiari né troppo scuri: l'app li scurisce o schiarisce da sola per il testo.
2. Crea la cartella `src/ricette/lievitati/` e mettici le ricette. Finché è vuota, la categoria
   mostra un messaggio che spiega dove aggiungerle.

## Controllare tutto

```
npm run valida
```

Controlla categorie, ricette, foto mancanti e slug doppi. Se qualcosa non va, l'app continua a
funzionare: la ricetta sbagliata viene saltata e in home compare un avviso con il file e l'errore.
`npm run build` esegue la stessa verifica e si ferma se trova errori.
