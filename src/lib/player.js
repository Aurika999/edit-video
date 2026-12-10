// Mai multe video-uri puse unul dupa altul, care se poarta ca UN SINGUR video:
// are currentTime, duration, play(), pause(), paused, ended si evenimentele
// play / pause / ended / seeked. Restul aplicatiei lucreaza cu timpul "lipit".
//
// Toate clipurile se redau in ACELASI element <video>: la trecerea la clipul urmator
// ii schimbam fisierul. Telefoanele (mai ales Android) pot decoda doar cateva video-uri
// deodata; cu cate un <video> pentru fiecare clip, al doilea clip uneori nu mai pornea.

import { MAX_SIZE } from './constants';

let nextClipId = 1;

/** Deschide un fisier video si afla durata si marimea lui. */
export function openClip(file) {
  return new Promise((resolve, reject) => {
    const el = Object.assign(document.createElement('video'), { playsInline: true, preload: 'metadata', muted: true });
    el.setAttribute('playsinline', '');
    const url = URL.createObjectURL(file);
    const close = () => { el.removeAttribute('src'); el.load(); };
    const fail = () => {
      close();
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
      const info = { id: nextClipId++, url, name: file.name, duration: d, w: el.videoWidth || 1280, h: el.videoHeight || 720 };
      el.onerror = null;
      close(); // elementul asta a fost doar ca sa aflam durata; redarea se face in Player
      resolve(info);
    };
    el.src = url;
  });
}

export function closeClip(c) {
  URL.revokeObjectURL(c.url);
}

/** Marimea clipului salvat: dupa primul video, micsorata daca e prea mare (numere pare). */
export function outputSize(clips) {
  const { w, h } = clips[0];
  const k = Math.min(1, MAX_SIZE / Math.max(w, h));
  return { W: Math.round((w * k) / 2) * 2, H: Math.round((h * k) / 2) * 2 };
}

export class Player extends EventTarget {
  clips = []; // [{ id, url, name, duration, offset, ... }]
  i = 0; // clipul care se vede acum
  playing = false;
  _ended = false;

  #url = null; // fisierul pus acum in <video>
  #loading = false; // se incarca alt clip in <video>
  #loadStart = 0;
  #local = 0; // unde trebuie sa ajunga in clip dupa incarcare
  #hold = document.createElement('canvas'); // ultimul cadru, aratat cat se incarca clipul urmator
  #holdOk = false;
  #watch = 0;

  constructor() {
    super();
    const m = (this.media = Object.assign(document.createElement('video'), { playsInline: true, preload: 'auto' }));
    m.setAttribute('playsinline', '');
    // Pe iPhone, un video care nu e in pagina uneori nu-si mai arata cadrele: il punem in pagina, invizibil.
    Object.assign(m.style, { position: 'fixed', left: 0, top: 0, width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' });
    document.body.appendChild(m);
    m.addEventListener('loadedmetadata', () => { if (this.#loading) m.currentTime = this.#local; });
    m.addEventListener('seeked', () => {
      if (this.#loading) {
        this.#loading = false;
        if (this.playing) m.play().catch(() => {});
      }
      this.dispatchEvent(new Event('seeked'));
    });
    m.addEventListener('ended', () => { if (this.playing && !this.#loading) this.#next(); });
  }

  /** Elementul <video> in care se redau clipurile (sunetul lui intra in amestec). */
  get el() { return this.media; }
  get readyState() { return this.#loading ? 0 : this.media.readyState; }
  get duration() { return this.clips.reduce((s, c) => s + c.duration, 0); }
  get paused() { return !this.playing; }
  get ended() { return this._ended; }

  /**
   * Din ce se deseneaza cadrul: din <video>, iar cat se incarca clipul urmator
   * din ultimul cadru pastrat, ca sa nu se vada negru.
   */
  get frameEl() {
    if (!this.#loading && this.media.readyState >= 2) return this.media;
    return this.#holdOk ? this.#hold : this.media;
  }

  get currentTime() {
    const c = this.clips[this.i];
    if (!c) return 0;
    const local = this.#loading ? this.#local : this.media.currentTime;
    return c.offset + Math.min(local, c.duration);
  }

  set currentTime(t) {
    if (!this.clips.length) return;
    t = Math.max(0, Math.min(t, this.duration));
    let k = 0;
    while (k < this.clips.length - 1 && t >= this.clips[k + 1].offset) k++;
    const c = this.clips[k];
    const local = Math.min(t - c.offset, c.duration);
    this.i = k;
    this._ended = false;
    if (c.url !== this.#url) this.#load(c, local);
    else if (this.#loading) this.#local = local;
    else {
      this.media.currentTime = local;
      if (this.playing && this.media.paused) this.media.play().catch(() => {});
    }
  }

  // Pune alt clip in <video>; dupa incarcare sare la `local` (si porneste, daca redam).
  #load(c, local) {
    const m = this.media;
    if (!this.#loading && m.readyState >= 2 && m.videoWidth) {
      this.#hold.width = m.videoWidth;
      this.#hold.height = m.videoHeight;
      try { this.#hold.getContext('2d').drawImage(m, 0, 0); this.#holdOk = true; } catch { this.#holdOk = false; }
    }
    this.#loading = true;
    this.#loadStart = performance.now();
    this.#local = local;
    this.#url = c.url;
    m.src = c.url;
  }

  /** Pune lista noua de clipuri (in ordinea in care se lipesc). */
  setClips(clips) {
    const t = this.currentTime;
    this.media.pause();
    this.playing = false;
    this.#stopWatch();
    let offset = 0;
    this.clips = clips.map((c) => { const o = { ...c, offset }; offset += c.duration; return o; });
    this.i = 0;
    if (this.clips.length) this.currentTime = Math.min(t, this.duration);
    else {
      this.#url = null;
      this.#loading = false;
      this.#holdOk = false;
      this.media.removeAttribute('src');
      this.media.load();
    }
    this.dispatchEvent(new Event('pause'));
  }

  // Clipul curent s-a terminat: trecem la urmatorul sau ne oprim la final.
  #next() {
    if (this.i < this.clips.length - 1) {
      this.i++;
      this.#load(this.clips[this.i], 0);
      return;
    }
    this.#stopWatch();
    this.playing = false;
    this._ended = true;
    this.dispatchEvent(new Event('pause'));
    this.dispatchEvent(new Event('ended'));
  }

  // Cat timp merge redarea, verificam de cateva ori pe secunda ca nu s-a blocat nimic:
  // pe telefon evenimentul "ended" uneori nu vine, sau video-ul nu porneste din prima.
  #tick = () => {
    if (!this.playing) return;
    const m = this.media;
    if (this.#loading) {
      // incarcarea s-a blocat: mai incercam o data
      if (performance.now() - this.#loadStart > 4000) {
        const c = this.clips[this.i];
        this.#url = null;
        if (c) this.#load(c, this.#local);
      }
      return;
    }
    const c = this.clips[this.i];
    if (!c) return;
    if (m.ended || (m.paused && !m.seeking && m.currentTime >= c.duration - 0.06)) { this.#next(); return; }
    if (m.paused && !m.seeking) m.play().catch(() => {});
  };

  #startWatch() { if (!this.#watch) this.#watch = setInterval(this.#tick, 100); }
  #stopWatch() { clearInterval(this.#watch); this.#watch = 0; }

  play() {
    if (!this.clips.length) return Promise.resolve();
    if (this._ended) this.currentTime = 0;
    this.playing = true;
    this.#startWatch();
    this.dispatchEvent(new Event('play'));
    if (this.#loading) return Promise.resolve(); // porneste singur dupa incarcare
    return this.media.play().catch((e) => {
      this.playing = false;
      this.#stopWatch();
      this.dispatchEvent(new Event('pause'));
      throw e;
    });
  }

  pause() {
    this.playing = false;
    this.#stopWatch();
    this.media.pause();
    this.dispatchEvent(new Event('pause'));
  }

  /** Pe iPhone video-ul poate porni doar dupa o atingere: il "deblocam" acum. */
  unlock() {
    if (this.playing) return;
    this.media.play()?.catch(() => {});
    this.media.pause();
  }
}
