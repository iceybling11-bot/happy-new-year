import React, { useEffect, useRef, useState } from 'react';
import { resolve, upload, shrink } from './store.js';

export function useSrc(ref) {
  const [src, set] = useState(null);
  useEffect(() => { let live = true; set(null); if (ref) resolve(ref).then((u) => live && set(u)); return () => { live = false; }; }, [ref]);
  return src;
}
export const Img = ({ refx, ...p }) => { const s = useSrc(refx); return s ? <img src={s} {...p} /> : <div className="ph" />; };

export function Modal({ children, onClose }) {
  return <div className="modal" role="dialog" aria-modal="true"><div className="sheet">
    <button className="x" onClick={onClose}>✕ Close</button>{children}</div></div>;
}

export function FileButton({ accept, label, onFile, className = 'btn' }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return <>
    <label className={className + (busy ? ' busy' : '')}>
      {busy ? 'Saving our memory…' : label}
      <input type="file" accept={accept} disabled={busy} onChange={async (e) => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        setBusy(true); setErr('');
        try { await onFile(f); } catch (x) { setErr(x.message || 'Something went wrong. Please try again.'); }
        setBusy(false);
      }} />
    </label>
    {err && <p className="err">{err}</p>}
  </>;
}

export function Painter({ saved, onSave }) {
  const ref = useRef(), last = useRef(null), dirty = useRef(false);
  const [color, setColor] = useState('#6b4226'), [size, setSize] = useState(12), [eraser, setEraser] = useState(false), [msg, setMsg] = useState('');
  const src = useSrc(saved);
  const paper = () => { const x = ref.current.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 800, 800); };
  useEffect(paper, []);
  useEffect(() => {
    if (!src || dirty.current) return;
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => !dirty.current && ref.current.getContext('2d').drawImage(img, 0, 0, 800, 800);
    img.src = src;
  }, [src]);
  const pos = (e) => { const b = ref.current.getBoundingClientRect(); return [(e.clientX - b.left) * 800 / b.width, (e.clientY - b.top) * 800 / b.height]; };
  const line = (a, b) => {
    const x = ref.current.getContext('2d');
    x.strokeStyle = eraser ? '#fffaf0' : color; x.lineWidth = size * 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + .1, b[1]); x.stroke(); dirty.current = true; setMsg('');
  };
  return <div className="painter">
    <canvas ref={ref} width="800" height="800"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = pos(e); line(last.current, last.current); }}
      onPointerMove={(e) => { if (!last.current) return; const p = pos(e); line(last.current, p); last.current = p; }}
      onPointerUp={() => (last.current = null)} onPointerCancel={() => (last.current = null)} />
    <div className="tools">
      {['#6b4226', '#2f7d4a', '#8ccf6a', '#e85d6c', '#ffb3c1', '#f2b632', '#3d6fd1', '#14142b'].map((c) =>
        <button key={c} className={'dot' + (!eraser && c === color ? ' sel' : '')} style={{ background: c }} aria-label={'color ' + c} onClick={() => { setColor(c); setEraser(false); }} />)}
      <input type="color" value={color} aria-label="custom color" onChange={(e) => { setColor(e.target.value); setEraser(false); }} />
    </div>
    <label className="range">Brush size <input type="range" min="2" max="40" value={size} onChange={(e) => setSize(+e.target.value)} /></label>
    <div className="row">
      <button className={'btn ghost' + (eraser ? ' sel' : '')} onClick={() => setEraser(!eraser)}>🧽 Eraser</button>
      <button className="btn ghost" onClick={() => { if (confirm('Clear the whole painting?')) { paper(); dirty.current = true; } }}>Clear</button>
      <button className="btn" onClick={() => ref.current.toBlob(async (b) => {
        setMsg('Saving…');
        try { await onSave(await upload(b, 'tree.png')); setMsg('Our tree is saved 🌳'); } catch (e) { setMsg(e.message); }
      })}>Save our tree</button>
    </div>
    <p role="status">{msg}</p>
  </div>;
}

export function Letter() {
  const [text, set] = useState(() => localStorage.getItem('letter') || '');
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'to-our-future-selves.txt'; a.click();
  };
  return <details><summary>✍️ Write our secret message (optional)</summary>
    <textarea rows="8" value={text} placeholder="Dear future us…" onChange={(e) => { set(e.target.value); localStorage.setItem('letter', e.target.value); }} />
    <p className="small">Private: this stays on this device only and is never uploaded.</p>
    <div className="row"><button className="btn ghost" onClick={download}>Save as file</button>
      <button className="btn ghost" onClick={() => window.print()}>Print</button></div>
    <pre className="printme">{text}</pre>
  </details>;
}

export { shrink, upload };
