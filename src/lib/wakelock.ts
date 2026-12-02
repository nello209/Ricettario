/** Tiene lo schermo acceso in modalità cucina (Screen Wake Lock API). */

export type StatoSchermo = 'attivo' | 'non-supportato' | 'negato' | 'spento';

let sentinella: WakeLockSentinel | null = null;
let richiesto = false;
let ascoltatore: ((s: StatoSchermo) => void) | null = null;

export const wakeLockSupportato = () => 'wakeLock' in navigator;

async function richiedi(): Promise<StatoSchermo> {
  if (!wakeLockSupportato()) return 'non-supportato';
  try {
    sentinella = await navigator.wakeLock.request('screen');
    sentinella.addEventListener('release', () => {
      sentinella = null;
      if (richiesto) ascoltatore?.('spento');
    });
    return 'attivo';
  } catch {
    return 'negato';
  }
}

export async function tieniSchermoAcceso(onCambio: (s: StatoSchermo) => void) {
  richiesto = true;
  ascoltatore = onCambio;
  onCambio(await richiedi());
}

export function lasciaSpegnereSchermo() {
  richiesto = false;
  ascoltatore = null;
  void sentinella?.release();
  sentinella = null;
}

// Il wake lock si perde quando la pagina va in background: lo riprendiamo al ritorno.
document.addEventListener('visibilitychange', async () => {
  if (richiesto && document.visibilityState === 'visible' && !sentinella) {
    const s = await richiedi();
    ascoltatore?.(s);
  }
});
