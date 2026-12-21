/**
 * Sonido de cascabel sintetizado con Web Audio (sin archivos de audio).
 * Un cascabel real son varias bolitas golpeando: acá son 3-4 "tintines"
 * muy cortos y agudos, con armónicos inarmónicos y un poco de azar.
 *
 * Arranca APAGADO. Se prende con el botón de sonido (SoundToggle) y
 * la preferencia queda guardada en el navegador.
 */
const KEY = "salas-sonido";
const EVENT = "salas-sonido-cambio";

let ctx: AudioContext | null = null;

export function isSoundOn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function setSoundOn(on: boolean) {
  window.localStorage.setItem(KEY, on ? "1" : "0");
  if (on) getCtx(); // se crea dentro del click del usuario (requisito de los navegadores)
  window.dispatchEvent(new Event(EVENT));
}

export function onSoundChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Un tintín: golpe metálico corto. */
function ting(ac: AudioContext, at: number, base: number, gain: number) {
  const out = ac.createGain();
  out.gain.setValueAtTime(0, at);
  out.gain.linearRampToValueAtTime(gain, at + 0.004);
  out.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
  out.connect(ac.destination);

  // armónicos inarmónicos típicos de una esfera metálica
  for (const [ratio, amp] of [
    [1, 1],
    [2.76, 0.45],
    [5.4, 0.2],
  ] as const) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.value = base * ratio;
    g.gain.value = amp;
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + 0.4);
  }
}

/** Sacudida de cascabel. `pitch` 1 = normal; mayor = más agudo (cascabel más chico). */
export function jingle(pitch = 1, volume = 0.08) {
  if (!isSoundOn()) return;
  const ac = getCtx();
  const now = ac.currentTime;
  const hits = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < hits; i++) {
    const at = now + i * (0.045 + Math.random() * 0.05);
    const base = 2100 * pitch * (0.96 + Math.random() * 0.08);
    ting(ac, at, base, volume * (1 - i * 0.18));
  }
}
