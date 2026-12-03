import { useRef } from 'react';
import { fmt } from '../lib/format';

// Lista video-urilor lipite unul dupa altul: adaugi, schimbi ordinea, scoti.
export default function ClipList({ clips, loading, hasCuts, onAddVideos, onMoveClip, onRemoveClip, onSeek }) {
  const fileRef = useRef(null);
  const confirmReset = () => !hasCuts || confirm('Tăieturile făcute se vor anula (pentru că se schimbă ordinea clipurilor). Continui?');

  let offset = 0;
  return (
    <div className="clips">
      <h2>Lipește video-uri</h2>
      {clips.length > 0 && (
        <ol className="cuts">
          {clips.map((c, i) => {
            const at = offset;
            offset += c.duration;
            return (
              <li key={c.id}>
                <span title={c.name}><b>{i + 1}.</b> {c.name} <small className="hint">({fmt(c.duration)})</small></span>
                <button title="Du-te la acest clip" onClick={() => onSeek(at)}>👀</button>
                <button title="Mută mai sus" disabled={i === 0} onClick={() => confirmReset() && onMoveClip(c.id, -1)}>⬆️</button>
                <button title="Mută mai jos" disabled={i === clips.length - 1} onClick={() => confirmReset() && onMoveClip(c.id, 1)}>⬇️</button>
                <button title="Scoate acest clip" disabled={clips.length === 1}
                  onClick={() => confirmReset() && onRemoveClip(c.id)}>🗑️</button>
              </li>
            );
          })}
        </ol>
      )}
      <div className="btns">
        <button className="primary-soft" disabled={loading} onClick={() => fileRef.current.click()}>
          {loading ? '⏳ Se deschide…' : clips.length ? '➕ Adaugă alt video la final' : '📂 Deschide video'}
        </button>
      </div>
      <input ref={fileRef} type="file" accept="video/*" multiple hidden
        onChange={(e) => { if (e.target.files.length) onAddVideos([...e.target.files]); e.target.value = ''; }} />
      <p className="hint">
        Video-urile se pun unul după altul și se salvează ca un singur clip. Poți alege mai multe deodată.
        {clips.length > 1 && ' Locul unde se lipesc se vede ca o linie albă pe bara de timp.'}
      </p>
    </div>
  );
}
