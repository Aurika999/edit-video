import { useState } from 'react';
import { TEMPLATES, tracksFor } from '../lib/templates';
import { EVERY, LOOKS } from '../lib/effects';

// Sabloanele (muzica + texte + stickere + efecte pe ritm) si efectele puse de mana.
export default function TemplatePanel({ hasVideo, music, fx, template, applying, onApplyTemplate, onRemoveTemplate, onFxChange }) {
  const active = TEMPLATES.find((t) => t.id === template?.id);
  const [lang, setLang] = useState(null); // null = toate
  const shown = TEMPLATES.filter((t) => !lang || (t.lang ?? 'ro') === lang);
  const beatHint = !music
    ? 'Efectele merg pe ritmul melodiei: alege un șablon sau o melodie din 🎵 Muzică.'
    : music.beat === null
      ? '⏳ Caut ritmul melodiei…'
      : music.beat
        ? `🥁 Ritmul melodiei: ${music.beat.bpm} bătăi pe minut.`
        : 'Nu am găsit ritmul acestei melodii, așa că zoom-ul, flash-ul și tremuratul nu merg cu ea. Culorile merg.';

  const fxRow = (label, key) => (
    <div className="row">
      <label>{label}</label>
      <select value={fx[key]} onChange={(e) => onFxChange({ [key]: +e.target.value })}>
        {EVERY.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
      </select>
    </div>
  );

  return (
    <div className="templates">
      <h2>✨ Șabloane cu muzică de fotbal</h2>
      <p className="hint">
        Alegi un șablon și se pun singure: muzica, textele, stickerele și efectele pe ritmul melodiei.
        După aceea le poți schimba cum vrei.
      </p>
      {!hasVideo && <p className="hint"><b>Deschide întâi un video.</b></p>}

      <div className="chips">
        {[[null, `Toate (${TEMPLATES.length})`], ['ro', '🇷🇴 Română'], ['en', '🇬🇧 English']].map(([l, label]) => (
          <button key={label} className={lang === l ? 'active' : ''} onClick={() => setLang(l)}>{label}</button>
        ))}
      </div>
      <div className="tpl-grid">
        {shown.map((t) => (
          <button key={t.id} className={`tpl look-${t.fx.look} ${template?.id === t.id ? 'active' : ''}`}
            disabled={!hasVideo || !!applying} onClick={() => onApplyTemplate(t)}>
            <span className="tpl-icon">{applying === t.id ? '⏳' : t.icon}</span>
            <b>{t.name}</b>
            <small>{t.desc}</small>
          </button>
        ))}
      </div>

      {active && (
        <div className="tpl-active">
          <div>Șablon: <b>{active.icon} {active.name}</b></div>
          {music && <div className="hint" title={music.name}>🎵 {music.name}</div>}
          <div className="btns">
            <button disabled={!!applying}
              onClick={() => onApplyTemplate(active, (template.trackIndex + 1) % tracksFor(active).length, true)}>
              {applying ? '⏳' : '🔀'} Altă melodie
            </button>
            <button disabled={!!applying} onClick={onRemoveTemplate}>❌ Scoate șablonul</button>
          </div>
        </div>
      )}

      <h2>Efecte pe ritm</h2>
      <p className="hint">{beatHint}</p>
      {fxRow('🔍 Zoom', 'zoomEvery')}
      {fxRow('⚡ Flash', 'flashEvery')}
      {fxRow('📳 Tremurat', 'shakeEvery')}

      <h2>Culori</h2>
      <div className="chips">
        {LOOKS.map(([id, name]) => (
          <button key={id} className={fx.look === id ? 'active' : ''} onClick={() => onFxChange({ look: id })}>{name}</button>
        ))}
      </div>
    </div>
  );
}
