// Sabloanele: cu o atingere pun muzica de fotbal, textele, stickerele si efectele pe ritm.
//
// La fiecare element:
//   at  = cand apare, in secunde de la inceputul clipului final; negativ = de la final (-3 = cu 3 s inainte de final);
//         un sir ca '50%' = la jumatatea clipului
//   len = cat sta (secunde) sau 'tot' = pana la final
//   x, y = pozitia (0..1), size = marimea (parte din inaltimea video-ului)
// Textele si stickerele prea late pentru video (de ex. la un video vertical) se micsoreaza singure.

import { FOOTBALL_TRACKS } from './footballMusic';
import { BUILTIN_STICKERS } from './stickers';
import { loadImage, measure } from './render';

const LOGO = { kind: 'image', sticker: 'Logo RĂZVAN', at: 0, len: 'tot', x: 'dreapta', y: 0.83, size: 0.15, anim: 'fade' };

export const TEMPLATES = [
  {
    id: 'gol', name: 'Golul săptămânii', icon: '🔥', desc: 'Zoom și flash pe ritm, culori vii',
    moods: ['🔥 epic', '⚡ energic'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'vii' },
    items: [
      { kind: 'text', text: 'GOLUL SĂPTĂMÂNII ⚽', at: 0, len: 2.5, x: 0.5, y: 0.2, size: 0.1, color: '#ffd600', stroke: '#1a1a1a', anim: 'pop' },
      { kind: 'image', sticker: 'GOOOL', at: '50%', len: 2, x: 0.5, y: 0.5, size: 0.35, anim: 'pop' },
      { kind: 'emoji', text: '🔥', at: -3, len: 3, x: 0.15, y: 0.22, size: 0.18, anim: 'pulse' },
      LOGO,
    ],
  },
  {
    id: 'skills', name: 'Skills & driblinguri', icon: '⚡', desc: 'Zoom pe ritm și tremurat, culori vii',
    moods: ['⚡ energic', '🥁 tobe'],
    fx: { zoomEvery: 2, flashEvery: 0, shakeEvery: 4, look: 'vii' },
    items: [
      { kind: 'text', text: 'SKILLS ⚡', at: 0, len: 2.5, x: 0.5, y: 0.2, size: 0.14, color: '#00e5ff', stroke: '#1a1a1a', anim: 'pop' },
      { kind: 'emoji', text: '😎', at: '40%', len: 2, x: 0.82, y: 0.25, size: 0.18, anim: 'bounce' },
      { kind: 'image', sticker: 'Abonează-te', at: -3, len: 3, x: 0.5, y: 0.2, size: 0.2, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'campion', name: 'Campionul', icon: '🏆', desc: 'Muzică de victorie, culori calde',
    moods: ['🏆 victorie', '🎺 imn'],
    fx: { zoomEvery: 4, flashEvery: 0, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'text', text: 'CAMPIONII! 🏆', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.12, color: '#ffd600', stroke: '#5a3200', anim: 'pop' },
      { kind: 'image', sticker: 'Bravo', at: '50%', len: 2.5, x: 0.5, y: 0.5, size: 0.3, anim: 'pop' },
      { kind: 'emoji', text: '🏆', at: -3, len: 3, x: 0.5, y: 0.45, size: 0.3, anim: 'pulse' },
      LOGO,
    ],
  },
  {
    id: 'antrenament', name: 'Antrenament', icon: '💪', desc: 'Muzică motivațională, look de film',
    moods: ['💪 motivațional', '🏃 alergare'],
    fx: { zoomEvery: 4, flashEvery: 0, shakeEvery: 0, look: 'cinema' },
    items: [
      { kind: 'image', sticker: 'Exercițiul zilei', at: 0, len: 3, x: 0.5, y: 0.22, size: 0.2, anim: 'pop' },
      { kind: 'text', text: 'MUNCĂ 💪', at: '40%', len: 2.5, x: 0.5, y: 0.78, size: 0.11, color: '#ffffff', stroke: '#1a1a1a', anim: 'fade' },
      { kind: 'image', sticker: 'Abonează-te', at: -3, len: 3, x: 0.5, y: 0.22, size: 0.2, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'meci', name: 'Rezumatul meciului', icon: '🎬', desc: 'Rock, zoom și flash, look de film',
    moods: ['🎸 rock', '⚽ sport'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'cinema' },
    items: [
      { kind: 'text', text: 'REZUMATUL MECIULUI', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.09, color: '#ffffff', stroke: '#1a1a1a', anim: 'fade' },
      { kind: 'image', sticker: 'Bara cu nume', at: 0.5, len: 4, x: 0.5, y: 0.8, size: 0.14, anim: 'fade' },
      { kind: 'emoji', text: '⚽', at: '50%', len: 2, x: 0.15, y: 0.25, size: 0.15, anim: 'bounce' },
      LOGO,
    ],
  },
  {
    id: 'legenda', name: 'Legendă', icon: '🖤', desc: 'Alb-negru, epic, flash pe ritm',
    moods: ['🔥 epic', '🎺 imn'],
    fx: { zoomEvery: 4, flashEvery: 4, shakeEvery: 0, look: 'albnegru' },
    items: [
      { kind: 'text', text: 'LEGENDĂ', at: 0.3, len: 3, x: 0.5, y: 0.5, size: 0.16, color: '#ffffff', stroke: '#000000', anim: 'fade' },
      { kind: 'emoji', text: '👑', at: -3, len: 3, x: 0.5, y: 0.3, size: 0.2, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'tobe', name: 'Pe ritm de tobe', icon: '🥁', desc: 'Zoom pe fiecare bătaie, tremurat și flash',
    moods: ['🥁 tobe', '⚡ energic'],
    fx: { zoomEvery: 1, flashEvery: 4, shakeEvery: 2, look: 'vii' },
    items: [
      { kind: 'text', text: '⚽ HAI! 🔥', at: 0, len: 2, x: 0.5, y: 0.2, size: 0.13, color: '#ff5252', stroke: '#1a1a1a', anim: 'pulse' },
      { kind: 'emoji', text: '💥', at: '50%', len: 1.5, x: 0.5, y: 0.5, size: 0.3, anim: 'pop' },
      LOGO,
    ],
  },
];

/** Melodiile potrivite pentru un sablon, in ordine (prima e cea aleasa la inceput). */
export function tracksFor(tpl) {
  return tpl.moods.flatMap((m) => FOOTBALL_TRACKS.filter((t) => t.mood === m));
}

const timeOf = (at, D) => {
  if (typeof at === 'string') return (parseFloat(at) / 100) * D;
  return at < 0 ? D + at : at;
};

/**
 * Elementele sablonului pentru un video: D = durata clipului final, W/H = marimea video-ului,
 * toSource = transforma timpul din clipul final in timpul din video-ul original (din cauza taieturilor).
 */
export async function buildItems(tpl, { D, W, H, toSource }) {
  const ctx = document.createElement('canvas').getContext('2d');
  const out = [];
  for (const it of tpl.items) {
    const { sticker, at, len, ...o } = it;
    if (sticker) {
      const st = BUILTIN_STICKERS.find((s) => s.name === sticker);
      if (!st) continue;
      await loadImage(st.src).catch(() => {});
      Object.assign(o, { src: st.src, name: st.name });
    }
    // incape in latime (cu putin loc pe margini)
    const w = measure(ctx, o, H).w;
    if (w > W * 0.9) o.size *= (W * 0.9) / w;
    if (o.x === 'dreapta') o.x = 1 - measure(ctx, o, H).w / W / 2 - 0.025;
    const a = Math.max(0, Math.min(timeOf(at, D), D - 0.5));
    const b = len === 'tot' ? D : Math.min(D, a + len);
    out.push({ ...o, rot: 0, start: toSource(a), end: toSource(b) });
  }
  return out;
}
