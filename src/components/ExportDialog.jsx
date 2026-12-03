export default function ExportDialog({ progress, onCancel }) {
  const pct = Math.round(progress * 100);
  return (
    <div className="overlay-msg">
      <div className="box">
        <h3>Se salvează video-ul…</h3>
        <p className="hint">
          Video-ul rulează o dată de la început până la sfârșit, deci durează cât clipul.<br />
          <b>Nu schimba fereastra și nu minimiza</b> până se termină.
        </p>
        <div className="progress"><div style={{ width: `${pct}%` }} /></div>
        <div className="hint">{pct}%</div>
        <div className="btns"><button onClick={onCancel}>Anulează</button></div>
      </div>
    </div>
  );
}

/**
 * Dupa salvare. Un site nu poate scrie singur in Galerie, asa ca alegem drumul cel mai scurt:
 * Android - s-a descarcat deja singur si apare in Galerie (albumul Download);
 * iPhone  - un singur buton care deschide meniul telefonului, unde alegi „Salvează video”;
 * calculator - s-a descarcat deja in Descarcari.
 */
export function DoneDialog({ result, canShare, onShare, onClose }) {
  const size = result.size >= 1048576 ? `${(result.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(result.size / 1024))} KB`;
  const { device } = result;
  const again = <a className="button" href={result.url} download={result.name}>⬇️ Descarcă din nou</a>;
  const download = <a className="button primary" href={result.url} download={result.name}>⬇️ Descarcă</a>;
  const share = (label, primary) => canShare && <button className={primary ? 'primary' : ''} onClick={onShare}>{label}</button>;

  let body;
  if (device === 'android') {
    body = (
      <>
        <p className="done-big">📲 S-a salvat în telefon!</p>
        <p className="hint">
          Îl găsești în <b>Galerie</b>, în albumul <b>Download</b> (sau în Google Foto, la „Pe dispozitiv”).
          Dacă nu a pornit descărcarea, apasă „Descarcă din nou”.
        </p>
        <div className="btns col">
          {share('📤 Trimite (WhatsApp, TikTok, YouTube…)', true)}
          {again}
          <button onClick={onClose}>Închide</button>
        </div>
      </>
    );
  } else if (device === 'ios' && canShare) {
    body = (
      <>
        <div className="btns col">
          {share('📲 Salvează în Galerie', true)}
        </div>
        <ol className="steps">
          <li>Apasă <b>Salvează în Galerie</b>.</li>
          <li>În meniul care se deschide alege <b>Salvează video</b>.</li>
          <li>Gata: îl găsești în <b>Poze</b>. Din același meniu îl poți trimite și pe WhatsApp, TikTok…</li>
        </ol>
        <div className="btns col">
          <a className="button" href={result.url} download={result.name}>📁 Salvează în Fișiere</a>
          <button onClick={onClose}>Închide</button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        {result.auto && <p className="hint">S-a descărcat în folderul <b>Descărcări</b>.</p>}
        <div className="btns col">
          {result.auto ? again : download}
          {share('📤 Salvează în Galerie / Trimite', false)}
          <button onClick={onClose}>Închide</button>
        </div>
      </>
    );
  }

  return (
    <div className="overlay-msg">
      <div className="box">
        <h3>✅ Video-ul e gata!</h3>
        <p className="hint">{result.name} ({size})</p>
        {body}
      </div>
    </div>
  );
}
