import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import ToolPanel from './components/ToolPanel';
import Stage from './components/Stage';
import Timeline from './components/Timeline';
import Inspector from './components/Inspector';
import ExportDialog, { DoneDialog } from './components/ExportDialog';
import { BUILTIN_STICKERS } from './lib/stickers';
import { AudioEngine, syncMusic } from './lib/audio';
import { loadImage, renderFrame } from './lib/render';
import { canShareFile, deviceKind, downloadBlob, exportVideo, shareFile } from './lib/exportVideo';
import { isAudioFile, isImageFile, isVideoFile } from './lib/format';
import { Player, closeClip, openClip, outputSize } from './lib/player';
import { emptyEdit, finalDuration, fromFinalTime, nextKept, removedAt, removedRanges, toFinalTime } from './lib/cuts';
import { detectBeats } from './lib/beats';
import { NO_FX, frameFx } from './lib/effects';
import { buildItems, tracksFor } from './lib/templates';
import { downloadTrack } from './lib/musicFetch';
import './App.css';

let nextId = 1;

export default function App() {
  // "video" = unul sau mai multe clipuri lipite, care se poarta ca un singur video.
  // Elementele video/audio nu se vad in pagina; video-ul se vede doar prin canvas.
  const [video] = useState(() => new Player());
  const [musicEl] = useState(() => Object.assign(document.createElement('audio'), { preload: 'auto' }));
  const engine = useMemo(() => new AudioEngine(musicEl), [musicEl]);
  const canvasRef = useRef(null);

  const [videoInfo, setVideoInfo] = useState(null); // { name, W, H, duration }
  const [clips, setClips] = useState([]); // [{ id, el, name, duration, w, h }] in ordinea lipirii
  const [loading, setLoading] = useState(false);
  const [overlays, setOverlays] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [library, setLibrary] = useState(BUILTIN_STICKERS);
  const [music, setMusic] = useState(null); // { name, duration, at, from, volume, loop, fadeIn, fadeOut }
  const [videoVolume, setVideoVolume] = useState(1);
  const [fx, setFx] = useState(NO_FX); // efectele pe ritm si culorile
  const [template, setTemplate] = useState(null); // { id, trackIndex } sablonul pus acum
  const [applying, setApplying] = useState(null); // id-ul sablonului care se pune
  const [edit, setEdit] = useState(null); // taieri: { start, end, cuts: [{ a, b }] }
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [exporting, setExporting] = useState(null); // { progress, control }
  const [lastExport, setLastExport] = useState(null); // { url, name, size, type, blob }
  const [showDone, setShowDone] = useState(false);

  const duration = videoInfo?.duration || 10;
  const selected = overlays.find((o) => o.id === selectedId) ?? null;
  const removed = useMemo(() => removedRanges(edit, duration), [edit, duration]);
  const finalDur = useMemo(() => finalDuration(edit, duration), [edit, duration]);

  // Bucla de desenare citeste mereu starea cea mai noua din acest ref.
  const live = useRef({});
  live.current = { overlays, selectedId, music, videoInfo, exporting: !!exporting, removed, finalDur, fx };

  useEffect(() => {
    let raf, lastT = -1;
    const loop = () => {
      const c = canvasRef.current, L = live.current;
      if (c && L.videoInfo) {
        let t = video.currentTime;
        // La redare sarim peste bucatile taiate (la salvare se ocupa exportVideo de asta).
        if (!video.paused && !L.exporting && L.removed.length && removedAt(L.removed, t)) {
          const next = nextKept(L.removed, t, L.videoInfo.duration);
          if (next === null) video.pause();
          else { video.currentTime = next; t = next; }
        }
        const sel = L.exporting ? null : L.overlays.find((o) => o.id === L.selectedId);
        // Muzica (si efectele pe ritm) merg dupa timpul din clipul FINAL, ca sa nu sara la taieturi.
        const m = L.music && { ...L.music, at: toFinalTime(L.removed, L.music.at) };
        const tf = toFinalTime(L.removed, t);
        renderFrame(c.getContext('2d'), {
          video: video.frameEl, overlays: L.overlays, selected: sel, W: c.width, H: c.height, t,
          animate: !video.paused || L.exporting, fx: frameFx(L.fx, m, musicEl.duration, tf),
        });
        const inCut = L.removed.length > 0 && !!removedAt(L.removed, t);
        syncMusic(engine, musicEl, m, tf, !video.paused && !video.ended && !inCut, L.finalDur);
        if (Math.abs(t - lastT) > 0.03) { lastT = t; setTime(t); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [video, musicEl, engine]);

  useEffect(() => {
    const on = () => setPlaying(!video.paused && !video.ended);
    const evs = ['play', 'pause', 'ended'];
    evs.forEach((e) => video.addEventListener(e, on));
    return () => evs.forEach((e) => video.removeEventListener(e, on));
  }, [video]);

  useEffect(() => engine.setVideoVolume(videoVolume), [engine, videoVolume]);
  // Toate clipurile se redau in acelasi <video>, deci sunetul lui intra o singura data in amestec.
  useEffect(() => engine.addVideo(video.media), [engine, video]);

  /* ---------- fisiere / clipuri ---------- */
  const clipsRef = useRef([]);

  // Pune clipurile in player si potriveste restul (durata, taieturi, elemente).
  // cuts: 'reset' = taieturile se sterg, 'extend' = raman (clipurile noi s-au pus la final).
  const applyClips = useCallback((next, cuts) => {
    const oldD = clipsRef.current.reduce((s, c) => s + c.duration, 0);
    clipsRef.current = next;
    setClips(next);
    video.setClips(next);
    if (!next.length) { setVideoInfo(null); setEdit(null); return; }
    const d = video.duration;
    const name = next.length === 1 ? next[0].name : `${next.length} clipuri`;
    setVideoInfo({ name, ...outputSize(next), duration: d });
    setEdit((prev) => {
      if (cuts !== 'extend' || !prev) return emptyEdit(d);
      return { ...prev, end: prev.end >= oldD - 0.001 ? d : prev.end };
    });
    setOverlays((prev) => prev.map((o) => ({ ...o, end: Math.min(o.end, d), start: Math.min(o.start, Math.max(0, d - 0.1)) })));
  }, [video, engine]);

  const openFiles = async (files) => {
    const out = [];
    for (const f of files) {
      try { out.push(await openClip(f)); } catch (e) { alert(e.message); }
    }
    return out;
  };

  /** Deschide video (unul sau mai multe, lipite in ordinea alegerii) in locul celor de acum. */
  const loadVideo = useCallback(async (fileOrFiles) => {
    const files = [].concat(fileOrFiles);
    try { engine.ensure(); } catch { /* porneste la primul Play */ }
    setLoading(true);
    const fresh = await openFiles(files);
    setLoading(false);
    if (!fresh.length) return;
    const old = clipsRef.current;
    applyClips(fresh, 'reset');
    old.forEach(closeClip);
    video.currentTime = 0;
  }, [video, engine, applyClips]);

  /** Lipeste alte video-uri la finalul celor de acum. */
  const addVideos = useCallback(async (files) => {
    if (!clipsRef.current.length) return loadVideo(files);
    try { engine.ensure(); } catch { /* porneste la primul Play */ }
    setLoading(true);
    const fresh = await openFiles(files);
    setLoading(false);
    if (fresh.length) applyClips([...clipsRef.current, ...fresh], 'extend');
  }, [engine, applyClips, loadVideo]);

  const moveClip = (id, dir) => {
    const list = [...clipsRef.current], i = list.findIndex((c) => c.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    applyClips(list, 'reset');
  };

  const removeClip = (id) => {
    const c = clipsRef.current.find((x) => x.id === id);
    if (!c) return;
    applyClips(clipsRef.current.filter((x) => x !== c), 'reset');
    closeClip(c);
  };

  // opts = setari impuse (de ex. de un sablon); opts.beat = ritmul, daca e deja gasit.
  const musicLoad = useRef(0);
  const loadMusic = useCallback((file, credit = null, opts = {}) => {
    if (musicEl.src) URL.revokeObjectURL(musicEl.src);
    const token = ++musicLoad.current;
    musicEl.onloadedmetadata = () => {
      setMusic((prev) => ({
        name: file.name, duration: musicEl.duration, credit, beat: null,
        at: 0, from: 0, volume: 0.7, loop: true, fadeIn: true, fadeOut: true,
        ...(prev ? { at: prev.at, volume: prev.volume, loop: prev.loop, fadeIn: prev.fadeIn, fadeOut: prev.fadeOut } : {}),
        ...opts,
      }));
      // Ritmul melodiei, pentru efectele pe ritm (dureaza o secunda-doua).
      if (!opts.beat) {
        detectBeats(file).then((beat) => {
          if (musicLoad.current === token) setMusic((m) => m && { ...m, beat: beat || false });
        });
      }
    };
    musicEl.onerror = () => alert('Nu pot deschide acest fișier audio. Încearcă un MP3.');
    musicEl.src = URL.createObjectURL(file);
    try { engine.ensure(); } catch { /* porneste la primul Play */ }
  }, [musicEl, engine]);

  const removeMusic = useCallback(() => {
    musicEl.pause();
    if (musicEl.src) URL.revokeObjectURL(musicEl.src);
    musicEl.removeAttribute('src');
    musicEl.load();
    setMusic(null);
  }, [musicEl]);

  /* ---------- sabloane ---------- */
  // musicOnly = doar schimbam melodia (butonul "Alta melodie"), restul ramane.
  const applyTemplate = async (tpl, trackIndex = 0, musicOnly = false) => {
    const L = live.current;
    if (!L.videoInfo || applying) return;
    setApplying(tpl.id);
    try {
      const tracks = tracksFor(tpl);
      const r = tracks[trackIndex % tracks.length];
      const { file, credit } = await downloadTrack(r);
      const beat = (await detectBeats(file)) || false;
      // Melodia porneste direct de unde "da tare", fara intrare lina, ca pe TikTok.
      loadMusic(file, credit, { at: 0, from: beat ? beat.drop : 0, volume: 0.8, loop: true, fadeIn: false, fadeOut: true, beat });
      if (!musicOnly) {
        setVideoVolume(0.3);
        setFx(tpl.fx);
        const { removed: R, finalDur: D, videoInfo: vi } = live.current;
        const items = await buildItems(tpl, { D, W: vi.W, H: vi.H, toSource: (tf) => fromFinalTime(R, vi.duration, tf) });
        setOverlays((prev) => [...prev.filter((o) => !o.tpl), ...items.map((o) => ({ ...o, id: nextId++, tpl: true }))]);
        setSelectedId(null);
        seek(nextKept(R, 0, vi.duration) ?? 0);
      }
      setTemplate({ id: tpl.id, trackIndex });
    } catch {
      alert('Nu am putut descărca melodia. Verifică internetul și încearcă din nou.');
    } finally {
      setApplying(null);
    }
  };

  const removeTemplate = () => {
    setOverlays((prev) => prev.filter((o) => !o.tpl));
    setSelectedId(null);
    removeMusic();
    setFx(NO_FX);
    setVideoVolume(1);
    setTemplate(null);
  };

  /* ---------- elemente ---------- */
  const addOverlay = useCallback((partial) => {
    const t = video.currentTime || 0, d = live.current.videoInfo?.duration || 10;
    let start = t, end = Math.min(d, t + 3);
    if (end - start < 1) { start = Math.max(0, d - 3); end = d; }
    // Elementele noi se aseaza putin decalat, ca sa nu cada unul peste altul.
    const k = nextId % 5;
    const o = { id: nextId++, x: 0.38 + k * 0.06, y: 0.38 + k * 0.06, rot: 0, start, end, anim: 'pop', ...partial };
    setOverlays((prev) => [...prev, o]);
    setSelectedId(o.id);
  }, [video]);

  const addEmoji = (text) => addOverlay({ kind: 'emoji', text, size: 0.2 });
  const addText = (text) => addOverlay({ kind: 'text', text, size: 0.12, color: '#ffd600', stroke: '#1a1a1a' });
  const addSticker = async (st) => {
    const img = await loadImage(st.src);
    addOverlay({ kind: 'image', src: st.src, name: st.name, size: img.naturalWidth / img.naturalHeight > 2.5 ? 0.16 : 0.3 });
  };
  const addStickerFiles = (files) => {
    files.filter(isImageFile).forEach((f) => {
      const st = { name: f.name.replace(/\.[^.]+$/, ''), src: URL.createObjectURL(f) };
      setLibrary((prev) => [...prev, st]);
      addSticker(st);
    });
  };

  const updateOverlay = useCallback((id, patch) =>
    setOverlays((prev) => prev.map((o) => (o.id === id ? { ...o, ...(typeof patch === 'function' ? patch(o) : patch) } : o))), []);
  const removeOverlay = useCallback((id) => { setOverlays((prev) => prev.filter((o) => o.id !== id)); setSelectedId(null); }, []);
  const duplicateOverlay = (id) => {
    const o = overlays.find((x) => x.id === id);
    if (!o) return;
    const c = { ...o, id: nextId++, x: Math.min(1, o.x + 0.05), y: Math.min(1, o.y + 0.05) };
    setOverlays((prev) => [...prev, c]);
    setSelectedId(c.id);
  };

  const onDropFiles = (files) => {
    const vids = files.filter(isVideoFile);
    if (vids.length) (clipsRef.current.length ? addVideos(vids) : loadVideo(vids));
    const a = files.find(isAudioFile);
    if (a) loadMusic(a);
    addStickerFiles(files);
  };

  /* ---------- play / timp ---------- */
  const togglePlay = useCallback(() => {
    if (!live.current.videoInfo || live.current.exporting) return;
    engine.ensure();
    if (video.paused) {
      const L = live.current, D = L.videoInfo.duration;
      let t = video.ended ? 0 : video.currentTime;
      // Daca esti intr-o bucata taiata (sau dupa final), pornim de la urmatoarea bucata pastrata.
      let next = nextKept(L.removed, t, D);
      if (next === null) next = nextKept(L.removed, 0, D) ?? 0;
      video.unlock(); // pe iPhone: toate clipurile pot porni dupa aceasta atingere
      if (next !== video.currentTime) video.currentTime = next;
      video.play().catch(() => {});
    } else video.pause();
  }, [video, engine]);

  const seek = useCallback((t) => { video.currentTime = t; setTime(t); }, [video]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.matches('input, select, textarea')) return;
      const L = live.current;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      if ((e.key === 'Delete' || e.key === 'Backspace') && L.selectedId) { e.preventDefault(); removeOverlay(L.selectedId); }
      if (L.videoInfo && e.key === 'ArrowLeft') seek(Math.max(0, video.currentTime - (e.shiftKey ? 1 : 0.1)));
      if (L.videoInfo && e.key === 'ArrowRight') seek(Math.min(L.videoInfo.duration, video.currentTime + (e.shiftKey ? 1 : 0.1)));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [togglePlay, removeOverlay, seek, video]);

  /* ---------- salvare ---------- */
  const startExport = async () => {
    if (!videoInfo || exporting) return;
    const control = { cancelled: false, cancel: null };
    setExporting({ progress: 0, control });
    try {
      const res = await exportVideo({
        canvas: canvasRef.current, video, engine, control, removed,
        onProgress: (p) => setExporting((e) => e && { ...e, progress: p }),
      });
      if (res) {
        if (lastExport) URL.revokeObjectURL(lastExport.url);
        // Pe calculator si pe Android se descarca singur (pe Android apare direct in Galerie, in albumul Download).
        // Pe iPhone in Poze se poate salva doar din meniul de distribuire, asa ca acolo aratam un buton.
        const device = deviceKind();
        const auto = device === 'desktop' || device === 'android';
        const url = auto ? downloadBlob(res.blob, res.name) : URL.createObjectURL(res.blob);
        setLastExport({ url, name: res.name, size: res.blob.size, type: res.blob.type, blob: res.blob, device, auto });
        setShowDone(true);
      }
    } catch (e) {
      alert('Salvarea nu a reușit: ' + e.message);
    } finally {
      setExporting(null);
    }
  };

  // Doar pentru testare in modul de dezvoltare (npm run dev).
  if (import.meta.env.DEV) {
    window.__editor = { applyTemplate, removeTemplate, loadVideo, addVideos, moveClip, removeClip, clips: clipsRef, loadMusic, addEmoji, addText, addSticker, library, video, musicEl, live, startExport, lastExport };
  }

  return (
    <div className="app">
      <Header
        canExport={!!videoInfo && !exporting}
        lastExport={lastExport}
        onOpenVideo={loadVideo}
        onAddVideos={videoInfo ? addVideos : null}
        onExport={startExport}
      />
      <main>
        <ToolPanel
          library={library}
          music={music}
          videoVolume={videoVolume}
          time={time}
          duration={duration}
          onAddEmoji={addEmoji}
          onAddSticker={addSticker}
          onAddStickerFiles={addStickerFiles}
          onAddText={addText}
          onLoadMusic={loadMusic}
          onRemoveMusic={removeMusic}
          onMusicChange={(patch) => setMusic((m) => m && { ...m, ...patch })}
          onVideoVolume={setVideoVolume}
          hasVideo={!!videoInfo}
          edit={edit}
          finalDuration={finalDur}
          onEditChange={setEdit}
          onSeek={seek}
          fx={fx}
          onFxChange={(patch) => setFx((f) => ({ ...f, ...patch }))}
          template={template}
          applying={applying}
          onApplyTemplate={applyTemplate}
          onRemoveTemplate={removeTemplate}
          clips={clips}
          loading={loading}
          onAddVideos={addVideos}
          onMoveClip={moveClip}
          onRemoveClip={removeClip}
        />
        <section className="center">
          <Stage
            canvasRef={canvasRef}
            videoInfo={videoInfo}
            overlays={overlays}
            selected={selected}
            exporting={!!exporting}
            getTime={() => video.currentTime}
            onSelect={setSelectedId}
            onUpdate={updateOverlay}
            onOpenVideo={loadVideo}
            onDropFiles={onDropFiles}
          />
          <Timeline
            hasVideo={!!videoInfo}
            playing={playing}
            time={time}
            duration={duration}
            overlays={overlays}
            selectedId={selectedId}
            music={music}
            removed={removed}
            bounds={clips.length > 1 ? video.clips.slice(1).map((c) => c.offset) : []}
            finalDuration={finalDur}
            onTogglePlay={togglePlay}
            onSeek={seek}
            onSelect={(o) => { setSelectedId(o.id); seek(Math.min(o.end, o.start + 0.4)); }}
          />
        </section>
        <Inspector
          overlay={selected}
          time={time}
          duration={duration}
          onUpdate={updateOverlay}
          onRemove={removeOverlay}
          onDuplicate={duplicateOverlay}
        />
      </main>
      {showDone && lastExport && !exporting && (
        <DoneDialog
          result={lastExport}
          canShare={lastExport.device !== 'desktop' && canShareFile(lastExport.blob, lastExport.name)}
          onShare={() => shareFile(lastExport.blob, lastExport.name).catch((e) => alert('Nu am putut trimite: ' + e.message))}
          onClose={() => setShowDone(false)}
        />
      )}
      {exporting && <ExportDialog progress={exporting.progress} onCancel={() => exporting.control.cancel?.()} />}
    </div>
  );
}
