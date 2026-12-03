// Efectele "pe ritm" (ca la clipurile de pe TikTok): zoom, flash si tremurat pe bataile
// melodiei, plus un "look" de culori pentru tot clipul.

import { beatAt } from './beats';
import { musicTarget } from './audio';

// "every": la cate batai vine efectul (0 = oprit).
export const NO_FX = { zoomEvery: 0, flashEvery: 0, shakeEvery: 0, look: 'normal' };

export const EVERY = [
  [0, 'Oprit'],
  [1, 'La fiecare bătaie'],
  [2, 'La 2 bătăi'],
  [4, 'La 4 bătăi'],
];

export const LOOKS = [
  ['normal', 'Normal', ''],
  ['vii', '🌈 Vii', 'saturate(1.45) contrast(1.12)'],
  ['cald', '🌅 Apus', 'sepia(0.35) saturate(1.35) contrast(1.05)'],
  ['cinema', '🎬 Cinema', 'contrast(1.18) saturate(0.8) sepia(0.15)'],
  ['albnegru', '🖤 Alb-negru', 'grayscale(1) contrast(1.3)'],
  ['rece', '❄️ Rece', 'saturate(1.2) hue-rotate(-12deg) contrast(1.1)'],
];
const FILTERS = Object.fromEntries(LOOKS.map(([id, , f]) => [id, f]));

const ZOOM_LEN = 0.3, FLASH_LEN = 0.16, SHAKE_LEN = 0.25;

/**
 * Cum arata video-ul la momentul tf (secunde din clipul final):
 * { scale, flash, dx, dy, filter, bars } - toate "fara efect" daca nu e nimic pornit.
 */
export function frameFx(fx, music, songDuration, tf) {
  const out = { scale: 1, flash: 0, dx: 0, dy: 0, filter: FILTERS[fx?.look] || '', bars: fx?.look === 'cinema' };
  if (!fx || !music?.beat) return out;
  // unde e melodia acum (null = nu canta)
  const songT = musicTarget(music, tf, songDuration);
  if (songT === null) return out;
  const { since, index } = beatAt(music.beat, songT);
  const on = (every) => every > 0 && ((index % every) + every) % every === 0;
  if (on(fx.zoomEvery) && since < ZOOM_LEN) out.scale = 1 + 0.12 * (1 - since / ZOOM_LEN) ** 2;
  if (on(fx.flashEvery) && since < FLASH_LEN) out.flash = 0.55 * (1 - since / FLASH_LEN);
  if (on(fx.shakeEvery) && since < SHAKE_LEN) {
    const k = 1 - since / SHAKE_LEN;
    out.dx = Math.sin(since * 70) * 0.018 * k;
    out.dy = Math.cos(since * 55) * 0.012 * k;
  }
  return out;
}
