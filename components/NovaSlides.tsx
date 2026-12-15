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
    // Endless strip: the photos are repeated until one copy is wider than the screen,
    // then that copy is doubled, so the loop never shows an empty gap.
    const strips: { track: HTMLElement; set: HTMLElement[] }[] = [];
    document.querySelectorAll<HTMLElement>('.nova .nv-pp').forEach((track) => {
      if (track.classList.contains('loop')) return;
      strips.push({ track, set: Array.from(track.children) as HTMLElement[] });
      track.classList.add('loop');
    });
    const fill = () => strips.forEach(({ track, set }) => {
      track.querySelectorAll('[data-clone]').forEach((c) => c.remove());
      track.style.animationName = 'none';
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const one = set.reduce((w, el) => w + el.offsetWidth + gap, 0);
      const screen = (track.parentElement?.clientWidth || window.innerWidth);
      if (one <= 0) return;
      const reps = Math.max(1, Math.ceil(screen / one));
      const add = (n: number) => { for (let r = 0; r < n; r++) set.forEach((el) => { const k = el.cloneNode(true) as HTMLElement; k.setAttribute('aria-hidden', 'true'); k.setAttribute('data-clone', ''); track.appendChild(k); }); };
      add(reps * 2 - 1);
      const shift = one * reps;
      track.style.setProperty('--nvshift', `-${shift}px`);
      track.style.animationDuration = `${Math.round(shift / 48)}s`;
      track.style.animationName = '';
    });
    const imgs = strips.flatMap((s) => s.set.filter((e) => e.tagName === 'IMG') as HTMLImageElement[]);
    Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = () => r(null); })))).then(fill);
    fill();
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(fill, 200); };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); };
  }, []);
  return null;
}
