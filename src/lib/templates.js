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
    id: 'legenda', name: 'Legendă', icon: '👑', desc: 'Epic, culori aurii, flash pe ritm',
    moods: ['🔥 epic', '🎺 imn'],
    fx: { zoomEvery: 4, flashEvery: 4, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'text', text: 'LEGENDĂ', at: 0.3, len: 3, x: 0.5, y: 0.5, size: 0.16, color: '#ffd600', stroke: '#5a3200', anim: 'fade' },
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
  /* ---------- sabloane noi (folosesc si stickerele cu mesaje) ---------- */
  {
    id: 'asteapta', name: 'Așteaptă finalul', icon: '⏳', desc: 'Te ține până la gol: flash mare la final',
    moods: ['🔥 epic', '⚡ energic'],
    fx: { zoomEvery: 2, flashEvery: 2, shakeEvery: 0, look: 'vii' },
    items: [
      { kind: 'image', sticker: 'Urmărește până la final', at: 0, len: 3, x: 0.5, y: 0.22, size: 0.24, anim: 'pop' },
      { kind: 'emoji', text: '👀', at: '35%', len: 2, x: 0.85, y: 0.22, size: 0.16, anim: 'bounce' },
      { kind: 'image', sticker: 'Ce gol!', at: -3, len: 3, x: 0.5, y: 0.45, size: 0.4, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'dribling', name: 'Dribling de vis', icon: '🪄', desc: 'Pentru driblinguri: zoom și tremurat',
    moods: ['⚡ energic', '🥁 tobe'],
    fx: { zoomEvery: 2, flashEvery: 0, shakeEvery: 2, look: 'vii' },
    items: [
      { kind: 'image', sticker: 'Dribling de vis', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.22, anim: 'pop' },
      { kind: 'image', sticker: 'Nu se poate!', at: '50%', len: 2.5, x: 0.7, y: 0.3, size: 0.28, anim: 'pop' },
      { kind: 'emoji', text: '🔥', at: -2.5, len: 2.5, x: 0.15, y: 0.25, size: 0.16, anim: 'pulse' },
      LOGO,
    ],
  },
  {
    id: 'portar', name: 'Parada portarului', icon: '🧤', desc: 'Pentru portari: culori reci, flash pe ritm',
    moods: ['🎸 rock', '🥁 tobe'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'rece' },
    items: [
      { kind: 'text', text: 'PORTARUL 🧤', at: 0, len: 2.5, x: 0.5, y: 0.2, size: 0.12, color: '#00e5ff', stroke: '#0d2a40', anim: 'pop' },
      { kind: 'image', sticker: 'Ce paradă!', at: '50%', len: 2.5, x: 0.5, y: 0.45, size: 0.38, anim: 'pop' },
      { kind: 'emoji', text: '🧱', at: -3, len: 3, x: 0.85, y: 0.25, size: 0.16, anim: 'bounce' },
      LOGO,
    ],
  },
  {
    id: 'omul-meciului', name: 'Omul meciului', icon: '🏅', desc: 'Medalie la final, culori calde',
    moods: ['🏆 victorie', '💪 motivațional'],
    fx: { zoomEvery: 4, flashEvery: 0, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'image', sticker: 'Hai, echipa!', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.2, anim: 'pop' },
      { kind: 'emoji', text: '⭐', at: '45%', len: 2, x: 0.15, y: 0.25, size: 0.15, anim: 'pulse' },
      { kind: 'image', sticker: 'Omul meciului', at: -3.5, len: 3.5, x: 0.5, y: 0.45, size: 0.55, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'seara', name: 'Seară de meci', icon: '🏟️', desc: 'Imn de stadion, culori de apus',
    moods: ['🎺 imn', '🏆 victorie'],
    fx: { zoomEvery: 4, flashEvery: 0, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'text', text: 'SEARĂ DE MECI 🏟️', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.1, color: '#ffffff', stroke: '#5a1e00', anim: 'fade' },
      { kind: 'image', sticker: 'Gol de aur', at: '55%', len: 2.5, x: 0.5, y: 0.45, size: 0.4, anim: 'pop' },
      { kind: 'image', sticker: 'Like și distribuie', at: -3, len: 3, x: 0.5, y: 0.8, size: 0.13, anim: 'fade' },
      LOGO,
    ],
  },
  {
    id: 'partea2', name: 'Serial (Partea 2)', icon: '📺', desc: 'Pentru clipuri în mai multe părți',
    moods: ['⚽ sport', '🎸 rock'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'normal' },
    items: [
      { kind: 'image', sticker: 'Partea 2', at: 0, len: 3, x: 0.5, y: 0.18, size: 0.14, anim: 'pop' },
      { kind: 'emoji', text: '⚽', at: '50%', len: 2, x: 0.85, y: 0.25, size: 0.15, anim: 'bounce' },
      { kind: 'image', sticker: 'Abonează-te', at: -3, len: 3, x: 0.5, y: 0.2, size: 0.2, anim: 'pop' },
      LOGO,
    ],
  },
  /* în engleză */
  {
    id: 'wait-for-it', name: 'Wait for it…', icon: '😱', desc: 'English: „wait for it” și surpriza la final',
    lang: 'en', moods: ['🔥 epic', '🥁 tobe'],
    fx: { zoomEvery: 2, flashEvery: 2, shakeEvery: 4, look: 'vii' },
    items: [
      { kind: 'image', sticker: 'Wait for it…', at: 0, len: 3, x: 0.5, y: 0.22, size: 0.24, anim: 'pop' },
      { kind: 'image', sticker: 'No way!', at: -3, len: 3, x: 0.5, y: 0.4, size: 0.3, anim: 'pop' },
      { kind: 'emoji', text: '🤯', at: -3, len: 3, x: 0.15, y: 0.7, size: 0.18, anim: 'shake' },
      LOGO,
    ],
  },
  {
    id: 'top-bins', name: 'Top bins', icon: '🎯', desc: 'English: gol în vinclu, zoom și flash',
    lang: 'en', moods: ['🔥 epic', '⚡ energic'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'vii' },
    items: [
      { kind: 'image', sticker: 'Top bins!', at: '40%', len: 2.5, x: 0.5, y: 0.2, size: 0.2, anim: 'pop' },
      { kind: 'image', sticker: 'What a goal!', at: -3, len: 3, x: 0.5, y: 0.45, size: 0.42, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'hat-trick', name: 'Hat-trick', icon: '🎩', desc: 'English: trei goluri, stele și flash',
    lang: 'en', moods: ['🏆 victorie', '🔥 epic'],
    fx: { zoomEvery: 2, flashEvery: 4, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'text', text: '⚽ ⚽ ⚽', at: 0, len: 2.5, x: 0.5, y: 0.2, size: 0.13, color: '#ffffff', stroke: '#1a1a1a', anim: 'pop' },
      { kind: 'image', sticker: 'Hat-trick', at: '50%', len: 3, x: 0.5, y: 0.45, size: 0.38, anim: 'pop' },
      { kind: 'image', sticker: 'Man of the match', at: -3, len: 3, x: 0.82, y: 0.45, size: 0.5, anim: 'pop' },
      LOGO,
    ],
  },
  {
    id: 'game-day', name: 'Game day', icon: '📅', desc: 'English: ziua meciului, energie și tobe',
    lang: 'en', moods: ['⚽ sport', '🥁 tobe'],
    fx: { zoomEvery: 1, flashEvery: 4, shakeEvery: 0, look: 'vii' },
    items: [
      { kind: 'image', sticker: 'Game day', at: 0, len: 3, x: 0.5, y: 0.2, size: 0.2, anim: 'pop' },
      { kind: 'image', sticker: "Let's go!", at: '50%', len: 2, x: 0.8, y: 0.35, size: 0.32, anim: 'pop' },
      { kind: 'image', sticker: 'Subscribe', at: -3, len: 3, x: 0.5, y: 0.82, size: 0.14, anim: 'fade' },
      LOGO,
    ],
  },
  {
    id: 'skills-en', name: 'Show some skills', icon: '🌟', desc: 'English: skills cu tremurat pe ritm',
    lang: 'en', moods: ['⚡ energic', '🏃 alergare'],
    fx: { zoomEvery: 2, flashEvery: 0, shakeEvery: 2, look: 'rece' },
    items: [
      { kind: 'image', sticker: 'Show some skills', at: 0, len: 3, x: 0.5, y: 0.24, size: 0.3, anim: 'pop' },
      { kind: 'image', sticker: 'Nutmeg!', at: '50%', len: 2, x: 0.72, y: 0.3, size: 0.26, anim: 'pop' },
      { kind: 'image', sticker: 'Like & share', at: -3, len: 3, x: 0.5, y: 0.82, size: 0.13, anim: 'fade' },
      LOGO,
    ],
  },
  /* de Craciun */
  {
    id: 'christmas', name: 'Merry Christmas', icon: '🎄', desc: 'English: Crăciun fericit, muzică de Crăciun, culori calde',
    lang: 'en', moods: ['🎄 Crăciun'],
    fx: { zoomEvery: 4, flashEvery: 0, shakeEvery: 0, look: 'cald' },
    items: [
      { kind: 'text', text: 'MERRY CHRISTMAS 🎄', at: 0, len: 3, x: 0.5, y: 0.18, size: 0.1, color: '#ffffff', stroke: '#c62828', anim: 'pop' },
      { kind: 'emoji', text: '❄️', at: 0.5, len: 3, x: 0.12, y: 0.3, size: 0.12, anim: 'bounce' },
      { kind: 'image', sticker: 'Ho ho ho!', at: '30%', len: 2.5, x: 0.75, y: 0.3, size: 0.26, anim: 'pop' },
      { kind: 'image', sticker: 'Christmas goal', at: '55%', len: 2.5, x: 0.5, y: 0.45, size: 0.3, anim: 'pop' },
      { kind: 'image', sticker: 'Merry Christmas (brad)', at: -3.5, len: 3.5, x: 0.5, y: 0.45, size: 0.5, anim: 'pop' },
      { kind: 'emoji', text: '🎅', at: -3.5, len: 3.5, x: 0.15, y: 0.72, size: 0.16, anim: 'bounce' },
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
    const half = measure(ctx, o, H).w / W / 2;
    if (o.x === 'dreapta') o.x = 1 - half - 0.025;
    // sa nu iasa din imagine pe margini (de ex. la un video vertical)
    o.x = Math.min(Math.max(o.x, half + 0.02), 1 - half - 0.02);
    const a = Math.max(0, Math.min(timeOf(at, D), D - 0.5));
    const b = len === 'tot' ? D : Math.min(D, a + len);
    out.push({ ...o, rot: 0, start: toSource(a), end: toSource(b) });
  }
  return out;
}
