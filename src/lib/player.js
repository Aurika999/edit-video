// Mai multe video-uri puse unul dupa altul, care se poarta ca UN SINGUR video:
// are currentTime, duration, play(), pause(), paused, ended si evenimentele
// play / pause / ended / seeked. Restul aplicatiei lucreaza cu timpul "lipit".
//
// Fiecare clip are elementul lui <video>; cand unul se termina porneste urmatorul.

import { MAX_SIZE } from './constants';

let nextClipId = 1;

/** Deschide un fisier video si afla durata si marimea lui. */
export function openClip(file) {
  return new Promise((resolve, reject) => {
    const el = Object.assign(document.createElement('video'), { playsInline: true, preload: 'auto' });
    el.setAttribute('playsinline', '');
    // Pe iPhone, un video care nu e in pagina uneori nu-si mai arata cadrele: il punem in pagina, invizibil.
    Object.assign(el.style, { position: 'fixed', left: 0, top: 0, width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' });
    document.body.appendChild(el);
    const url = URL.createObjectURL(file);
    const fail = () => {
      el.remove();
      URL.revokeObjectURL(url);
      reject(new Error(`Nu pot deschide „${file.name}”. Încearcă un fișier MP4 sau WEBM.`));
    };
    el.onerror = fail;
    el.onloadedmetadata = async () => {
      // Unele fisiere WEBM nu-si spun durata pana nu sari la final.
      if (!Number.isFinite(el.duration)) {
        el.currentTime = 1e9;
        await new Promise((ok) => {
          const done = () => { el.removeEventListener('durationchange', check); ok(); };
          const check = () => Number.isFinite(el.duration) && done();
          el.addEventListener('durationchange', check);
          setTimeout(done, 4000);
        });
      }
      const d = Number.isFinite(el.duration) ? el.duration : 0;
      if (d <= 0) { fail(); return; }
      el.currentTime = 0;
      el.onerror = null;
      resolve({ id: nextClipId++, el, url, name: file.name, duration: d, w: el.videoWidth || 1280, h: el.videoHeight || 720 });
    };
    el.src = url;
  });
}

export function closeClip(c) {
  c.el.pause();
  c.el.remove();
  URL.revokeObjectURL(c.url);
}

/** Marimea clipului salvat: dupa primul video, micsorata daca e prea mare (numere pare). */
export function outputSize(clips) {
  const { w, h } = clips[0];
  const k = Math.min(1, MAX_SIZE / Math.max(w, h));
  return { W: Math.round((w * k) / 2) * 2, H: Math.round((h * k) / 2) * 2 };
}

export class Player extends EventTarget {
  clips = []; // [{ id, el, name, duration, offset, ... }]
  i = 0; // clipul care se vede acum
  playing = false;
  _ended = false;
  #hooked = new WeakSet();
  #shown = null; // ultimul <video> care avea un cadru gata de aratat
  #primed = -1; // clipul urmator pe care l-am pregatit deja
  #watch = 0;

  /** Elementul <video> al clipului curent. */
  get el() { return this.clips[this.i]?.el ?? null; }

  /**
   * Elementul din care se deseneaza cadrul. Cand trecem la clipul urmator si acesta
   * nu are inca un cadru gata (pe telefon dureaza putin), aratam mai departe ultimul
   * cadru al clipului de dinainte, ca sa nu se vada negru.
   */
  get frameEl() {
    const el = this.el;
    if (!el || el.readyState >= 2) return (this.#shown = el);
    return this.#shown && this.clips.some((c) => c.el === this.#shown) ? this.#shown : el;
  }
  get readyState() { return this.el?.readyState ?? 0; }
  get duration() { return this.clips.reduce((s, c) => s + c.duration, 0); }
  get paused() { return !this.playing; }
  get ended() { return this._ended; }

  get currentTime() {
    const c = this.clips[this.i];
    return c ? c.offset + Math.min(c.el.currentTime, c.duration) : 0;
  }

  set currentTime(t) {
    if (!this.clips.length) return;
    t = Math.max(0, Math.min(t, this.duration));
    let k = 0;
    while (k < this.clips.length - 1 && t >= this.clips[k + 1].offset) k++;
    const c = this.clips[k];
    if (k !== this.i) { this.el?.pause(); this.i = k; this.#primed = -1; }
    this._ended = false;
    c.el.currentTime = Math.min(t - c.offset, c.duration);
    if (this.playing && c.el.paused) c.el.play().catch(() => {});
  }

  /** Pune lista noua de clipuri (in ordinea in care se lipesc). */
  setClips(clips) {
    const t = this.currentTime;
    this.el?.pause();
    let offset = 0;
    this.clips = clips.map((c) => { const o = { ...c, offset }; offset += c.duration; return o; });
    for (const c of this.clips) this.#hook(c.el);
    this.playing = false;
    this.#stopWatch();
    this.#primed = -1;
    this.i = 0;
    if (this.clips.length) this.currentTime = Math.min(t, this.duration);
    this.dispatchEvent(new Event('pause'));
  }

  #hook(el) {
    if (this.#hooked.has(el)) return;
    this.#hooked.add(el);
    el.addEventListener('seeked', () => { if (el === this.el) this.dispatchEvent(new Event('seeked')); });
    el.addEventListener('ended', () => { if (el === this.el) this.#next(); });
  }

  // Clipul curent s-a terminat: trecem la urmatorul sau ne oprim la final.
  #next() {
    if (this.i < this.clips.length - 1) {
      this.clips[this.i].el.pause();
      this.i++;
      this.#primed = -1;
      const el = this.el;
      if (el.currentTime > 0.001) el.currentTime = 0;
      if (this.playing) el.play().catch(() => {});
      return;
    }
    this.#stopWatch();
    this.playing = false;
    this._ended = true;
    this.dispatchEvent(new Event('pause'));
    this.dispatchEvent(new Event('ended'));
  }

  // Cat timp merge redarea, verificam de cateva ori pe secunda ca trecerea dintre clipuri
  // chiar se face: pe telefon evenimentul "ended" uneori nu vine, sau clipul urmator
  // nu porneste din prima.
  #tick = () => {
    if (!this.playing) return;
    const c = this.clips[this.i];
    if (!c) return;
    const el = c.el;
    if (el.ended || (el.paused && !el.seeking && el.currentTime >= c.duration - 0.06)) { this.#next(); return; }
    if (el.paused && !el.seeking) el.play().catch(() => {});
    // Cu ~2 s inainte de final pregatim clipul urmator (primul lui cadru), ca trecerea sa fie lina.
    const n = this.clips[this.i + 1];
    if (n && this.#primed !== this.i + 1 && c.duration - el.currentTime < 2) {
      this.#primed = this.i + 1;
      n.el.currentTime = 0;
    }
  };

  #startWatch() { if (!this.#watch) this.#watch = setInterval(this.#tick, 100); }
  #stopWatch() { clearInterval(this.#watch); this.#watch = 0; }

  play() {
    const el = this.el;
    if (!el) return Promise.resolve();
    if (this._ended) this.currentTime = 0;
    this.playing = true;
    this.#startWatch();
    this.dispatchEvent(new Event('play'));
    return this.el.play().catch((e) => {
      this.playing = false;
      this.#stopWatch();
      this.dispatchEvent(new Event('pause'));
      throw e;
    });
  }

  pause() {
    this.playing = false;
    this.#stopWatch();
    this.el?.pause();
    this.dispatchEvent(new Event('pause'));
  }

  /** Pe iPhone fiecare video poate porni doar dupa o atingere: le "deblocam" pe toate odata. */
  unlock() {
    for (const c of this.clips) {
      if (c.el === this.el && this.playing) continue;
      c.el.play()?.catch(() => {});
      c.el.pause();
    }
  }
}
