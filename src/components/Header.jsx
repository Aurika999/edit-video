import { useRef } from 'react';

export default function Header({ canExport, lastExport, onOpenVideo, onAddVideos, onExport }) {
  const fileRef = useRef(null);
  const addRef = useRef(null);
  return (
    <header>
      <h1>⚽ EDITOR RĂZVAN</h1>
      <button onClick={() => fileRef.current.click()}>📂 Deschide video</button>
      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        multiple
        hidden
        onChange={(e) => { if (e.target.files.length) onOpenVideo([...e.target.files]); e.target.value = ''; }}
      />
      {onAddVideos && (
        <>
          <button title="Lipește alt video la final" onClick={() => addRef.current.click()}>➕ Adaugă video</button>
          <input ref={addRef} type="file" accept="video/*" multiple hidden
            onChange={(e) => { if (e.target.files.length) onAddVideos([...e.target.files]); e.target.value = ''; }} />
        </>
      )}
      <div className="sp" />
      {lastExport && (
        <span className="hint">
          Salvat: <a className="dl" href={lastExport.url} download={lastExport.name}>{lastExport.name}</a>{' '}
          ({(lastExport.size / 1048576).toFixed(1)} MB)
        </span>
      )}
      <button className="primary" disabled={!canExport} onClick={onExport}>💾 Salvează video</button>
    </header>
  );
}
