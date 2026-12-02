import { durata, esc, orologio } from './formato.ts';
import { icone } from './icone.ts';

/*
 * Timer globali: continuano a girare cambiando pagina o passaggio.
 * Il tempo è calcolato da un istante di fine (non decrementando un contatore),
 * così resta preciso anche se il browser rallenta i timer in background.
 */

export type StatoTimer = 'attivo' | 'pausa' | 'finito';

export interface DefTimer {
  id: string;
  /** Titolo del passaggio. */
  etichetta: string;
  /** Titolo della ricetta. */
  ricetta: string;
  slug: string;
  passo: number;
  durata: number; // secondi
}

export interface Timer extends DefTimer {
  stato: StatoTimer;
  fine: number | null;
  restanti: number;
}

const timers = new Map<string, Timer>();
const ascoltatori = new Set<() => void>();
let intervallo: number | undefined;

export const tuttiITimer = () => [...timers.values()];
export const statoTimer = (id: string) => timers.get(id);

export function sottoscriviTimer(fn: () => void) {
  ascoltatori.add(fn);
  return () => ascoltatori.delete(fn);
}

export function secondiRestanti(t: Timer): number {
  return t.stato === 'attivo' && t.fine ? Math.max(0, (t.fine - Date.now()) / 1000) : t.restanti;
}

function emetti() {
  aggiornaRiquadri();
  ascoltatori.forEach((f) => f());
}

export function avviaTimer(def: DefTimer) {
  sbloccaAudio();
  let t = timers.get(def.id);
  if (!t || t.stato === 'finito') {
    t = { ...def, stato: 'pausa', fine: null, restanti: def.durata };
    timers.set(def.id, t);
  }
  t.fine = Date.now() + t.restanti * 1000;
  t.stato = 'attivo';
  avviaTick();
  emetti();
}

export function pausaTimer(id: string) {
  const t = timers.get(id);
  if (!t || t.stato !== 'attivo') return;
  t.restanti = secondiRestanti(t);
  t.fine = null;
  t.stato = 'pausa';
  emetti();
}

/** Azzera o conferma un timer scaduto: in entrambi i casi sparisce. */
export function chiudiTimer(id: string) {
  timers.delete(id);
  if (![...timers.values()].some((t) => t.stato === 'finito')) fermaAllarme();
  emetti();
}

function avviaTick() {
  if (intervallo !== undefined) return;
  intervallo = window.setInterval(tick, 250);
}

function tick() {
  let cambiato = false;
  let attivi = 0;
  for (const t of timers.values()) {
    if (t.stato !== 'attivo') continue;
    const r = secondiRestanti(t);
    if (r <= 0) {
      t.stato = 'finito';
      t.restanti = 0;
      t.fine = null;
      cambiato = true;
      avviaAllarme();
    } else attivi++;
    document.querySelectorAll(`[data-timer-tempo="${CSS.escape(t.id)}"]`).forEach((el) => {
      el.textContent = orologio(r);
    });
  }
  if (!attivi) {
    clearInterval(intervallo);
    intervallo = undefined;
  }
  if (cambiato) emetti();
}

// ——— Suono ———

let audio: AudioContext | null = null;
let allarme: number | undefined;
let finisceAllarme = 0;

function sbloccaAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch {
    audio = null;
  }
}

/** Tre note a campana (La, Do#, Mi), morbide ma udibili da un'altra stanza. */
function rintocco() {
  if (!audio) return;
  const t0 = audio.currentTime + 0.02;
  [880, 1108.73, 1318.51].forEach((f, i) => {
    for (const [mult, vol] of [
      [1, 0.32],
      [2.01, 0.07],
    ] as const) {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = 'sine';
      o.frequency.value = f * mult;
      const t = t0 + i * 0.26;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g).connect(audio!.destination);
      o.start(t);
      o.stop(t + 1.2);
    }
  });
  navigator.vibrate?.([280, 120, 280, 120, 280]);
}

function avviaAllarme() {
  finisceAllarme = Date.now() + 90_000;
  if (allarme !== undefined) return;
  rintocco();
  allarme = window.setInterval(() => {
    if (Date.now() > finisceAllarme) return fermaAllarme();
    rintocco();
  }, 2200);
}

function fermaAllarme() {
  clearInterval(allarme);
  allarme = undefined;
}

// ——— Riquadri di controllo (riusati in pagina ricetta, modalità cucina e dock) ———

export type Variante = 'chip' | 'grande';

/** Contenitore che si aggiorna da solo quando lo stato del timer cambia. */
export function riquadroTimer(def: DefTimer, variante: Variante): string {
  const attr = Object.entries(def)
    .map(([k, v]) => `data-${k}="${esc(v)}"`)
    .join(' ');
  const stato = timers.get(def.id)?.stato ?? 'pronto';
  return `<div class="timer timer-${variante}" data-timer-box data-stato="${stato}" data-variante="${variante}" ${attr}>${contenuto(def, variante)}</div>`;
}

function contenuto(def: DefTimer, variante: Variante): string {
  const t = timers.get(def.id);
  const id = esc(def.id);
  const tempo = (s: number) => `<span class="timer-tempo" data-timer-tempo="${id}">${orologio(s)}</span>`;
  const btn = (azione: string, icona: string, testo: string, extra = '') =>
    variante === 'grande'
      ? `<button type="button" class="btn ${extra}" data-azione="${azione}">${icona}<span>${testo}</span></button>`
      : `<button type="button" class="btn-icona piccolo ${extra}" data-azione="${azione}" aria-label="${testo}" title="${testo}">${icona}</button>`;

  if (!t) {
    if (variante === 'grande') {
      return `${tempo(def.durata)}<div class="timer-azioni">${btn('timer-avvia', icone.play, 'Avvia il timer', 'primario')}</div>`;
    }
    return `<button type="button" class="timer-avvio" data-azione="timer-avvia">${icone.timer}<span>Timer ${durata(def.durata / 60)}</span></button>`;
  }
  if (t.stato === 'finito') {
    return `<span class="timer-scaduto">${icone.campana}<span>Tempo scaduto</span></span><div class="timer-azioni">${btn('timer-chiudi', icone.spunta, 'Fatto', 'primario')}</div>`;
  }
  const r = secondiRestanti(t);
  const principale =
    t.stato === 'attivo' ? btn('timer-pausa', icone.pausa, 'Pausa') : btn('timer-avvia', icone.play, 'Riprendi', 'primario');
  return `${variante === 'chip' ? icone.timer : ''}${tempo(r)}<div class="timer-azioni">${principale}${btn('timer-chiudi', icone.azzera, 'Azzera')}</div>`;
}

function defDa(el: HTMLElement): DefTimer {
  const d = el.dataset;
  return {
    id: d.id!,
    etichetta: d.etichetta!,
    ricetta: d.ricetta!,
    slug: d.slug!,
    passo: Number(d.passo),
    durata: Number(d.durata),
  };
}

function aggiornaRiquadri() {
  document.querySelectorAll<HTMLElement>('[data-timer-box]').forEach((el) => {
    const def = defDa(el);
    const t = timers.get(def.id);
    el.dataset.stato = t?.stato ?? 'pronto';
    el.innerHTML = contenuto(def, el.dataset.variante as Variante);
  });
}

/** Da chiamare dopo aver inserito nuovo HTML con riquadri timer. */
export const sincronizzaRiquadri = aggiornaRiquadri;

/** Gestione centralizzata dei click sui bottoni dei timer. Ritorna true se gestito. */
export function gestisciClickTimer(bottone: HTMLElement): boolean {
  const azione = bottone.dataset.azione;
  if (!azione?.startsWith('timer-')) return false;
  const box = bottone.closest<HTMLElement>('[data-timer-box]');
  const id = box?.dataset.id ?? bottone.dataset.id;
  if (!id) return false;
  if (azione === 'timer-avvia') {
    const def = box ? defDa(box) : timers.get(id);
    if (def) avviaTimer(def);
  } else if (azione === 'timer-pausa') pausaTimer(id);
  else if (azione === 'timer-chiudi') chiudiTimer(id);
  return true;
}
