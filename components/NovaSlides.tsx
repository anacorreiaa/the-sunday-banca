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
    // Endless strip: the photos are repeated once so the loop has no jump.
    document.querySelectorAll<HTMLElement>('.nova .nv-pp').forEach((track) => {
      if (track.classList.contains('loop')) return;
      Array.from(track.children).forEach((c) => { const k = c.cloneNode(true) as HTMLElement; k.setAttribute('aria-hidden', 'true'); track.appendChild(k); });
      track.classList.add('loop');
    });
    return () => timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  }, []);
  return null;
}
