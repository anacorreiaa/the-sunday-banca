'use client';
// Photo slideshows on the new site: every block marked data-slideshow fades from one photo to the next.
import { useEffect } from 'react';

export default function NovaSlides() {
  useEffect(() => {
    if (document.getElementById('nova-edit')) return;
    const timers: number[] = [];
    document.querySelectorAll<HTMLElement>('.nova [data-slideshow]').forEach((box, b) => {
      const imgs = Array.from(box.querySelectorAll<HTMLImageElement>(':scope > img'));
      if (imgs.length < 2) return;
      let i = 0;
      box.classList.add('go');
      imgs[0].classList.add('on');
      const start = window.setTimeout(() => {
        timers.push(window.setInterval(() => {
          imgs[i].classList.remove('on');
          i = (i + 1) % imgs.length;
          imgs[i].classList.add('on');
        }, 5000));
      }, b * 1500);
      timers.push(start);
    });

    // Phone menu: three lines on the left that open a drawer with the menu links.
    document.querySelectorAll<HTMLElement>('.nova .nv-head').forEach((head) => {
      if (head.querySelector('.nv-burger')) return;
      const nav = head.querySelector('.nv-nav');
      if (!nav) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nv-burger';
      btn.setAttribute('aria-label', 'Abrir o menu');
      btn.innerHTML = '<i></i><i></i><i></i>';
      head.insertBefore(btn, head.firstChild);
      btn.addEventListener('click', () => {
        const d = document.createElement('div');
        d.className = 'nv-drawer';
        const links = Array.from(nav.querySelectorAll('a')).map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`).join('');
        d.innerHTML = `<div class="nv-drawer-in"><button type="button" class="nv-drawer-x" aria-label="Fechar o menu">×</button>${links}<a href="/nova/minha-assinatura">Minha assinatura</a></div>`;
        const close = () => { d.remove(); document.body.style.overflow = ''; };
        d.addEventListener('click', (e) => { const t = e.target as HTMLElement; if (t === d || t.closest('.nv-drawer-x') || t.closest('a')) close(); });
        document.body.appendChild(d);
        document.body.style.overflow = 'hidden';
      });
    });
    return () => timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  }, []);
  return null;
}
