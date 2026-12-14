'use client';
// Editor for the new home: tap a photo, pick another from the library, save. The site updates in about a minute.
import { useEffect, useState } from 'react';

const SANS = "'DM Sans', sans-serif";
const label = (src: string) => src.split('/').pop()!.replace(/\.webp$/, '').replace(/^ed-/, '').replace(/-/g, ' ');

export default function PhotoEditor({ photos, initial }: { photos: string[]; initial: Record<string, string> }) {
  const [map, setMap] = useState<Record<string, string>>(initial);
  const [slot, setSlot] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const root = document.getElementById('nova-edit');
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img[data-slot]'));
    imgs.forEach((img) => { img.style.outline = '2px dashed rgba(176,54,47,.75)'; img.style.outlineOffset = '-6px'; img.style.cursor = 'pointer'; });
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      // Photos under a text overlay (like the top one) are found by position.
      const img = (t.closest('img[data-slot]') as HTMLImageElement | null)
        || (document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.matches?.('#nova-edit img[data-slot]')) as HTMLImageElement | undefined) || null;
      if (t.closest('a') || img) e.preventDefault();
      if (img) setSlot(img.dataset.slot || null);
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, []);

  const choose = (src: string | null) => {
    if (slot === null) return;
    const img = document.querySelector<HTMLImageElement>(`#nova-edit img[data-slot="${slot}"]`);
    const next = { ...map };
    if (src) next[slot] = src; else delete next[slot];
    if (img) img.src = src || img.dataset.original || img.src;
    setMap(next); setSlot(null); setDirty(true); setState('idle');
  };

  const save = async () => {
    setState('saving');
    const r = await fetch('/api/nova-fotos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ map }) }).catch(() => null);
    const ok = !!r && r.ok;
    setState(ok ? 'saved' : 'error'); if (ok) setDirty(false);
  };

  const btn: React.CSSProperties = { background: 'none', border: 0, borderBottom: '1px solid currentColor', color: '#F5EDD8', font: `500 12px ${SANS}`, letterSpacing: '.14em', textTransform: 'uppercase', padding: '0 0 5px', cursor: 'pointer' };

  return (
    <>
      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1000, background: '#1B2741', color: '#F5EDD8', padding: '14px 20px', display: 'flex', gap: 22, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', font: `400 14px ${SANS}`, boxShadow: '0 -6px 20px rgba(0,0,0,.15)' }}>
        <span>{state === 'saved' ? 'Salvo! Em até 1 minuto já aparece em thesunday.com.br/nova.' : state === 'error' ? 'Não consegui salvar. Tente de novo.' : 'Toque numa foto (as que têm borda tracejada) para trocar.'}</span>
        <span style={{ display: 'flex', gap: 22 }}>
          <a href="/nova" target="_blank" rel="noopener" style={{ ...btn, textDecoration: 'none' }}>Ver o site</a>
          <button onClick={save} disabled={state === 'saving' || !dirty} style={{ ...btn, opacity: dirty ? 1 : 0.5 }}>{state === 'saving' ? 'Salvando…' : 'Salvar no site →'}</button>
        </span>
      </div>
      {slot !== null && (
        <div onClick={() => setSlot(null)} style={{ position: 'fixed', inset: 0, zIndex: 1001, background: 'rgba(27,39,65,.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#F5EDD8', width: '100%', maxWidth: 1100, maxHeight: '82vh', overflowY: 'auto', borderRadius: '18px 18px 0 0', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <span style={{ font: "400 26px 'Cormorant Garamond', serif", color: '#1B2741' }}>Escolha a foto</span>
              <span style={{ display: 'flex', gap: 18 }}>
                <button onClick={() => choose(null)} style={{ ...btn, color: '#1B2741' }}>Voltar à original</button>
                <button onClick={() => setSlot(null)} style={{ ...btn, color: '#1B2741' }}>Fechar</button>
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
              {photos.map((p) => (
                <button key={p} onClick={() => choose(p)} style={{ background: 'none', border: map[slot] === p ? '2px solid #B0362F' : '1px solid rgba(27,39,65,.2)', padding: 4, cursor: 'pointer', textAlign: 'left' }}>
                  <img src={p} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} />
                  <span style={{ display: 'block', font: `400 11px ${SANS}`, color: '#1B2741', marginTop: 4 }}>{label(p)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div style={{ height: 70 }} />
    </>
  );
}
