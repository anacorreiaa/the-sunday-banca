'use client';
// Editor for the new home: tap a photo to pick another, tap a text or title to rewrite it, resize it or move it, then save.
// The site updates in about a minute. Text pieces are numbered in page order, the same way the server does.
import { useEffect, useRef, useState } from 'react';
import { frameCss, lookCss, type Frame, type Look } from '@/lib/frame';

const SANS = "'DM Sans', sans-serif";
const label = (src: string) => src.split('/').pop()!.replace(/\.webp$/, '').replace(/^ed-/, '').replace(/-/g, ' ');
type Content = { photos: Record<string, string>; texts: Record<string, string>; frames: Record<string, Frame>; looks: Record<string, Look> };
const NORMAL: Look = { s: 1, x: 0, y: 0 };

export default function PhotoEditor({ page, photos, initial }: { page: string; photos: string[]; initial: Content }) {
  const [content, setContent] = useState<Content>({ ...initial, looks: initial.looks || {} });
  const [slot, setSlot] = useState<string | null>(null);
  const [textSlot, setTextSlot] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [dirty, setDirty] = useState(false);
  const loaded = useRef<Record<string, string>>({});
  const baseStyle = useRef<Record<string, string>>({});
  const [adjust, setAdjust] = useState<string | null>(null);
  // Size and place of a text ("12") or a title ("tt-hero").
  const [lookKey, setLookKey] = useState<string | null>(null);
  const [look, setLook] = useState<Look>(NORMAL);
  const lookBase = useRef<Record<string, string>>({});
  const lookEl = (k: string): HTMLElement | null => {
    if (k.startsWith('tt-')) return document.querySelector<HTMLElement>(`#nova-edit [data-tt="${k.slice(3)}"]`);
    const span = document.querySelector<HTMLElement>(`#nova-edit span[data-tx="${k}"]`);
    if (!span) return null;
    const parent = span.parentElement;
    if (parent?.matches('span[data-lk]') && parent.childNodes.length === 1) return parent;
    const wrap = document.createElement('span');
    wrap.dataset.lk = '1,0,0';
    span.parentNode?.insertBefore(wrap, span); wrap.appendChild(span);
    lookBase.current[k] = 'display: inline-block; max-width: 100%;';
    return wrap;
  };
  const paintLook = (k: string, l: Look) => {
    const el = lookEl(k); if (!el) return;
    if (lookBase.current[k] === undefined) {
      const saved = el.dataset.lk?.split(',').map(Number);
      const extra = saved && saved.length === 3 ? lookCss({ s: saved[0], x: saved[1], y: saved[2] }) : '';
      lookBase.current[k] = (el.getAttribute('style') || '').replace(extra, '');
    }
    el.setAttribute('style', `${lookBase.current[k]}; ${l.s === 1 && !l.x && !l.y ? '' : lookCss(l)}`);
  };
  const openLook = (k: string) => {
    setLookKey(k); setLook(content.looks[k] || NORMAL);
    // Bring it to the top of the screen, so it stays visible above the controls.
    const el = k.startsWith('tt-') ? lookEl(k) : document.querySelector<HTMLElement>(`#nova-edit span[data-tx="${k}"]`);
    if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 24, behavior: 'smooth' });
  };
  const moveLook = (l: Look) => { setLook(l); if (lookKey !== null) paintLook(lookKey, l); };
  const keepLook = (next: Content) => {
    if (lookKey === null) return next;
    const looks = { ...next.looks };
    if (look.s === 1 && !look.x && !look.y) delete looks[lookKey]; else looks[lookKey] = look;
    return { ...next, looks };
  };
  const [title, setTitle] = useState<string | null>(null);
  const [frame, setFrame] = useState<Frame>({ x: 50, y: 50, z: 1 });
  const imgOf = (k: string) => document.querySelector<HTMLImageElement>(`#nova-edit img[data-slot="${k}"]`);
  // Applies the framing on the page right away, starting from the photo's own style.
  const paint = (k: string, f: Frame | undefined) => {
    const img = imgOf(k); if (!img) return;
    img.setAttribute('style', `${baseStyle.current[k] || ''}; ${frameCss(f)}`);
    img.style.outline = '2px dashed rgba(176,54,47,.75)'; img.style.outlineOffset = '-6px'; img.style.cursor = 'pointer';
  };

  const openLookRef = useRef(openLook);
  openLookRef.current = openLook;
  useEffect(() => {
    const root = document.getElementById('nova-edit');
    if (!root) return;
    // Wrap every piece of text so it can be tapped.
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) { const t = walker.currentNode as Text; if (/\S/.test(t.data)) nodes.push(t); }
    nodes.forEach((t, i) => {
      const span = document.createElement('span');
      span.dataset.tx = String(i);
      span.style.cursor = 'text';
      span.style.borderBottom = '1px dotted rgba(176,54,47,.55)';
      t.parentNode?.insertBefore(span, t);
      span.appendChild(t);
      loaded.current[String(i)] = t.data;
    });
    root.querySelectorAll<HTMLImageElement>('img[data-slot]').forEach((img) => {
      // Keep the photo's style without the saved framing, so framing can be redone from scratch.
      const k = img.dataset.slot!;
      const saved = img.dataset.frame?.split(',').map(Number);
      const extra = saved && saved.length === 3 ? frameCss({ x: saved[0], y: saved[1], z: saved[2] }) : '';
      baseStyle.current[k] = (img.getAttribute('style') || '').replace(extra, '');
    });
    root.querySelectorAll<HTMLImageElement>('img[data-slot]').forEach((img) => { img.style.outline = '2px dashed rgba(176,54,47,.75)'; img.style.outlineOffset = '-6px'; img.style.cursor = 'pointer'; });
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('a, button, form')) e.preventDefault();
      const tt = t.closest('[data-tt]') as HTMLElement | null;
      if (tt) { e.preventDefault(); setTitle(tt.dataset.tt!); openLookRef.current(`tt-${tt.dataset.tt}`); return; }
      const tx = t.closest('span[data-tx]') as HTMLElement | null;
      if (tx) { setTextSlot(tx.dataset.tx!); setDraft(tx.textContent || ''); openLookRef.current(tx.dataset.tx!); return; }
      // Photos under a text overlay (like the top one) are found by position.
      const img = (t.closest('img[data-slot]') as HTMLImageElement | null)
        || (document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.matches?.('#nova-edit img[data-slot]')) as HTMLImageElement | undefined) || null;
      if (img) { e.preventDefault(); setSlot(img.dataset.slot || null); }
    };
    const stopSubmit = (e: Event) => e.preventDefault();
    root.addEventListener('click', onClick);
    root.addEventListener('submit', stopSubmit);
    return () => { root.removeEventListener('click', onClick); root.removeEventListener('submit', stopSubmit); };
  }, []);

  const choose = (src: string | null) => {
    if (slot === null) return;
    const img = document.querySelector<HTMLImageElement>(`#nova-edit img[data-slot="${slot}"]`);
    const next = { ...content.photos };
    if (src) next[slot] = src; else delete next[slot];
    if (img) img.src = src || img.dataset.original || img.src;
    const frames = { ...content.frames }; delete frames[slot]; paint(slot, undefined);
    setContent({ ...content, photos: next, frames }); setSlot(null); setDirty(true); setState('idle');
  };

  const startAdjust = () => {
    if (slot === null) return;
    const k = slot;
    setFrame(content.frames[k] || { x: 50, y: 50, z: 1 });
    setAdjust(k); setSlot(null);
    const img = imgOf(k);
    if (img) window.scrollTo({ top: window.scrollY + img.getBoundingClientRect().top - 16, behavior: 'smooth' });
  };
  const moveFrame = (f: Frame) => { setFrame(f); if (adjust !== null) paint(adjust, f); };
  const doneAdjust = () => {
    if (adjust === null) return;
    setContent({ ...content, frames: { ...content.frames, [adjust]: frame } });
    setAdjust(null); setDirty(true); setState('idle');
  };
  const resetAdjust = () => moveFrame({ x: 50, y: 50, z: 1 });

  const saveText = () => {
    if (textSlot === null) return;
    const span = document.querySelector<HTMLElement>(`#nova-edit span[data-tx="${textSlot}"]`);
    if (span) { span.textContent = draft; span.style.whiteSpace = draft.includes('\n') ? 'pre-line' : ''; }
    setContent(keepLook({ ...content, texts: { ...content.texts, [textSlot]: draft } }));
    setTextSlot(null); setLookKey(null); setDirty(true); setState('idle');
  };
  const closeText = () => { if (lookKey !== null) paintLook(lookKey, content.looks[lookKey] || NORMAL); setTextSlot(null); setTitle(null); setLookKey(null); };
  const saveTitle = () => {
    setContent(keepLook(content)); setTitle(null); setLookKey(null); setDirty(true); setState('idle');
  };

  const save = async () => {
    setState('saving');
    const r = await fetch('/api/nova-fotos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page, content }) }).catch(() => null);
    const ok = !!r && r.ok;
    setState(ok ? 'saved' : 'error'); if (ok) setDirty(false);
  };

  const lookSliders = (
    <div style={{ marginTop: 18 }}>
      {([['Tamanho', 's', 0.3, 3, 0.05], ['Para os lados', 'x', -400, 400, 2], ['Para cima e para baixo', 'y', -300, 300, 2]] as const).map(([name, key, min, max, step]) => (
        <label key={key} style={{ display: 'block', font: `500 11px ${SANS}`, letterSpacing: '.14em', textTransform: 'uppercase', color: '#1B2741', marginBottom: 10 }}>
          {name}{key === 's' ? ` · ${Math.round(look.s * 100)}%` : ''}
          <input type="range" min={min} max={max} step={step} value={look[key]} onChange={(e) => moveLook({ ...look, [key]: Number(e.target.value) })}
            style={{ display: 'block', width: '100%', marginTop: 6, accentColor: '#1B2741' }} />
        </label>
      ))}
      <button onClick={() => moveLook(NORMAL)} style={{ background: 'none', border: 0, borderBottom: '1px solid currentColor', color: '#1B2741', font: `500 12px ${SANS}`, letterSpacing: '.14em', textTransform: 'uppercase', padding: '0 0 5px', cursor: 'pointer' }}>Tamanho e lugar originais</button>
    </div>
  );
  const btn: React.CSSProperties = { background: 'none', border: 0, borderBottom: '1px solid currentColor', color: '#F5EDD8', font: `500 12px ${SANS}`, letterSpacing: '.14em', textTransform: 'uppercase', padding: '0 0 5px', cursor: 'pointer' };
  const dark = { ...btn, color: '#1B2741' };
  const sheet: React.CSSProperties = { background: '#F5EDD8', width: '100%', maxWidth: 1100, maxHeight: '82vh', overflowY: 'auto', borderRadius: '18px 18px 0 0', padding: 20 };
  const backdrop: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(27,39,65,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' };

  return (
    <>
      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1000, background: '#1B2741', color: '#F5EDD8', padding: '14px 20px', display: 'flex', gap: 22, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', font: `400 14px ${SANS}`, boxShadow: '0 -6px 20px rgba(0,0,0,.15)' }}>
        <span>{state === 'saved' ? 'Salvo! Em até 1 minuto já aparece no site.' : state === 'error' ? 'Não consegui salvar. Tente de novo.' : 'Toque numa foto, num texto ou num título para trocar, mudar o tamanho ou mover.'}</span>
        <span style={{ display: 'flex', gap: 22 }}>
          <a href={{ home: '/nova', amostra: '/nova/amostra' }[page] || (page.startsWith('assinar-') ? `/nova/assinar?plano=${page.slice(8)}` : `/nova/edicao/${page.replace('edicao-', '')}`)} target="_blank" rel="noopener" style={{ ...btn, textDecoration: 'none' }}>Ver o site</a>
          <button onClick={save} disabled={state === 'saving' || !dirty} style={{ ...btn, opacity: dirty ? 1 : 0.5 }}>{state === 'saving' ? 'Salvando…' : 'Salvar no site →'}</button>
        </span>
      </div>

      {slot !== null && (
        <div onClick={() => setSlot(null)} style={backdrop}>
          <div onClick={(e) => e.stopPropagation()} style={sheet}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14, gap: 12 }}>
              <span style={{ font: "400 26px 'Cormorant Garamond', serif", color: '#1B2741' }}>Escolha a foto</span>
              <span style={{ display: 'flex', gap: 18 }}>
                <button onClick={() => choose(null)} style={dark}>Voltar à original</button>
                <button onClick={() => setSlot(null)} style={dark}>Fechar</button>
              </span>
            </div>
            <button onClick={startAdjust} style={{ ...dark, display: 'block', marginBottom: 18 }}>Ajustar esta foto: zoom e posição →</button>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
              {photos.map((p) => (
                <button key={p} onClick={() => choose(p)} style={{ background: 'none', border: content.photos[slot] === p ? '2px solid #B0362F' : '1px solid rgba(27,39,65,.2)', padding: 4, cursor: 'pointer', textAlign: 'left' }}>
                  <img src={p} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} />
                  <span style={{ display: 'block', font: `400 11px ${SANS}`, color: '#1B2741', marginTop: 4 }}>{label(p)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {title !== null && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1002, display: 'flex', justifyContent: 'center' }}>
          <div style={{ ...sheet, maxWidth: 620, maxHeight: '48vh', padding: '14px 20px', boxShadow: '0 -8px 24px rgba(27,39,65,.2)' }}>
            <span style={{ font: "400 26px 'Cormorant Garamond', serif", color: '#1B2741' }}>Título</span>
            <p style={{ font: `400 13px ${SANS}`, color: '#3C5170', margin: '6px 0 0' }}>Mude o tamanho e o lugar. Para trocar as palavras deste título, peça ao Claude.</p>
            {lookSliders}
            <div style={{ display: 'flex', gap: 22, marginTop: 16 }}>
              <button onClick={saveTitle} style={dark}>Pronto →</button>
              <button onClick={closeText} style={dark}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {textSlot !== null && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1002, display: 'flex', justifyContent: 'center' }}>
          <div style={{ ...sheet, maxWidth: 680, maxHeight: '52vh', padding: '14px 20px', boxShadow: '0 -8px 24px rgba(27,39,65,.2)' }}>
            <span style={{ font: "400 26px 'Cormorant Garamond', serif", color: '#1B2741' }}>Editar o texto</span>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus rows={Math.min(6, Math.max(2, Math.ceil(draft.length / 45)))}
              style={{ display: 'block', width: '100%', marginTop: 14, padding: 12, border: '1px solid rgba(27,39,65,.3)', borderRadius: 6, background: '#fffdf7', font: `400 16px ${SANS}`, color: '#1B2741', lineHeight: 1.5, resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 22, marginTop: 16, flexWrap: 'wrap' }}>
              <button onClick={saveText} style={dark}>Usar este texto →</button>
              <button onClick={() => setDraft(loaded.current[textSlot] || '')} style={dark}>Desfazer</button>
              <button onClick={closeText} style={dark}>Fechar</button>
            </div>
            {lookSliders}
          </div>
        </div>
      )}
      {adjust !== null && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1002, background: '#F5EDD8', borderRadius: '18px 18px 0 0', padding: '16px 20px 20px', boxShadow: '0 -8px 24px rgba(27,39,65,.2)' }}>
          <div style={{ maxWidth: 620, margin: '0 auto' }}>
            {([['Zoom', 'z', 1, 3, 0.05], ['Para os lados', 'x', 0, 100, 1], ['Para cima e para baixo', 'y', 0, 100, 1]] as const).map(([name, key, min, max, step]) => (
              <label key={key} style={{ display: 'block', font: `500 11px ${SANS}`, letterSpacing: '.14em', textTransform: 'uppercase', color: '#1B2741', marginBottom: 10 }}>
                {name}
                <input type="range" min={min} max={max} step={step} value={frame[key]} onChange={(e) => moveFrame({ ...frame, [key]: Number(e.target.value) })}
                  style={{ display: 'block', width: '100%', marginTop: 6, accentColor: '#1B2741' }} />
              </label>
            ))}
            <div style={{ display: 'flex', gap: 22, marginTop: 6 }}>
              <button onClick={doneAdjust} style={dark}>Pronto →</button>
              <button onClick={resetAdjust} style={dark}>Voltar ao normal</button>
            </div>
          </div>
        </div>
      )}
      <div style={{ height: 70 }} />
    </>
  );
}
