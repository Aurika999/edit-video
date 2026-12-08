import { useState } from 'react';
import { EMOJIS } from '../lib/constants';
import { STICKER_GROUPS } from '../lib/stickers';
import MusicPanel from './MusicPanel';
import CutPanel from './CutPanel';
import ClipList from './ClipList';
import TemplatePanel from './TemplatePanel';

const TABS = [
  ['sabloane', '✨ Șabloane'],
  ['emoji', '😀 Emoji'],
  ['stickere', '🖼️ Stickere'],
  ['text', '🔤 Text'],
  ['muzica', '🎵 Muzică'],
  ['montaj', '🎬 Montaj'],
];

export default function ToolPanel(props) {
  const { library, onAddEmoji, onAddSticker, onAddStickerFiles, onAddText } = props;
  const [tab, setTab] = useState('sabloane');
  const [text, setText] = useState('GOOOL! ⚽');
  const [group, setGroup] = useState(null); // ce stickere se vad (null = toate)
  const shown = library.filter((st) => !group || (group === 'training' ? st.training : (st.lang ?? 'mine') === group));

  const submitText = () => { if (text.trim()) onAddText(text.trim()); };

  return (
    <aside className="left">
      <div className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'emoji' && (
        <>
          <div className="emojis emoji-font">
            {EMOJIS.map((e) => <button key={e} title={`Adaugă ${e}`} onClick={() => onAddEmoji(e)}>{e}</button>)}
          </div>
          <p className="hint">Mergi la momentul dorit din video, apoi apasă pe un emoji.</p>
        </>
      )}

      {tab === 'stickere' && (
        <>
          <div className="chips">
            {STICKER_GROUPS.filter(([g]) => g !== 'mine' || library.some((st) => !st.lang)).map(([g, label]) => (
              <button key={label} className={group === g ? 'active' : ''} onClick={() => setGroup(g)}>{label}</button>
            ))}
          </div>
          <div className="stickers">
            {shown.map((st) => (
              <button key={st.src} title={`Adaugă ${st.name}`} onClick={() => onAddSticker(st)}>
                <img src={st.src} alt={st.name} />
              </button>
            ))}
          </div>
          <label className="filebtn">
            ➕ Sticker propriu (PNG)
            <input type="file" accept="image/*" multiple hidden
              onChange={(e) => { onAddStickerFiles([...e.target.files]); e.target.value = ''; }} />
          </label>
        </>
      )}

      {tab === 'text' && (
        <>
          <input type="text" value={text} maxLength={60} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitText()} />
          <div className="btns"><button onClick={submitText}>➕ Adaugă text</button></div>
          <p className="hint">Poți pune și emoji în text, de exemplu „Super șut! 🔥”. Culoarea o alegi din dreapta.</p>
        </>
      )}

      {tab === 'sabloane' && (
        <TemplatePanel hasVideo={props.hasVideo} music={props.music} fx={props.fx} template={props.template}
          applying={props.applying} onApplyTemplate={props.onApplyTemplate} onRemoveTemplate={props.onRemoveTemplate}
          onFxChange={props.onFxChange} />
      )}

      {tab === 'muzica' && <MusicPanel {...props} />}

      {tab === 'montaj' && (
        <ClipList clips={props.clips} loading={props.loading} onAddVideos={props.onAddVideos} onMoveClip={props.onMoveClip}
          onRemoveClip={props.onRemoveClip} onSeek={props.onSeek}
          hasCuts={!!props.edit && (props.edit.cuts.length > 0 || props.edit.start > 0 || props.edit.end < props.duration)} />
      )}
      {tab === 'montaj' && (
        <CutPanel hasVideo={props.hasVideo} edit={props.edit} duration={props.duration} finalDuration={props.finalDuration}
          time={props.time} onEditChange={props.onEditChange} onSeek={props.onSeek} />
      )}

      <h2>Cum se folosește</h2>
      <p className="hint">
        1. Deschide un video.<br />
        2. Alege un <b>✨ Șablon</b> (muzică de fotbal + texte + efecte pe ritm) sau pune tu ce vrei: mergi la momentul dorit și adaugă emoji, sticker, text sau muzică. Din <b>🎬 Montaj</b> lipești mai multe video-uri și scoți bucățile care nu-ți plac.<br />
        3. Trage elementele cu degetul sau cu mouse-ul. Colțul galben le mărește.
        Pe telefon le mărești și le rotești cu două degete; pe calculator, cu rotița mouse-ului.<br />
        4. La „Element selectat” alegi cât timp apar și animația.<br />
        5. Apasă <b>Salvează video</b>.
      </p>
    </aside>
  );
}
