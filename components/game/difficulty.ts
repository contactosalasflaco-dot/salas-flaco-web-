/**
 * Curva de dificultad del jueguito de globos (RedBalloon.tsx). Todo depende de cuántos
 * globos llevás reventados (`score`) y sube MUY de a poco, para que
 * cada jugador llegue a su propio récord (alto o bajo).
 * Ajustar acá: velocidades, ritmo de aparición y cuándo aparece cada color.
 */

/** Toques que pide cada globo, según su color (índice = toques que faltan). */
export const BALLOON_COLORS = [
  "", // 0: no se usa
  "#ff4a3d", // 1 toque: rojo vivo (más claro que el fondo para que se distinga)
  "#fcc419", // 2 toques: amarillo
  "#3a86ff", // 3 toques: azul
  "#2a9d5c", // 4 toques: verde
  "#9b5de5", // 5 toques: violeta
  "#f77f00", // 6 toques: naranja
  "#2b2b2b", // 7 toques: negro
];
export const MAX_HP = BALLOON_COLORS.length - 1;

/** Con cuántos globos reventados aparece cada color (índice = toques). */
export const UNLOCK_AT = [0, 0, 12, 35, 70, 120, 190, 280];

/** Segundos que tarda un globo en cruzar la pantalla de abajo arriba. */
export function riseSeconds(score: number) {
  // arranca parecido a los globos tranquilos de la portada (~12 s)
  return 2.1 + 9.9 * Math.exp(-score / 95);
}

/** Segundos entre globo y globo. */
export function spawnEvery(score: number) {
  return 0.32 + 1.45 * Math.exp(-score / 75);
}

/** Cuántos toques pide el próximo globo. */
export function pickHp(score: number, rand = Math.random) {
  let hp = 1;
  for (let h = 2; h <= MAX_HP; h++) {
    if (score < UNLOCK_AT[h]) break;
    // recién desbloqueado aparece poco; con el tiempo, cada vez más
    const p = Math.min(0.55, 0.12 + (score - UNLOCK_AT[h]) / 220);
    if (rand() < p) hp = h;
    else break;
  }
  return hp;
}
