'use client';
// Photos of the subscription page: the photos chosen in the editor, the first one big, the others to switch it.
import { useEffect } from 'react';

export default function BuyGallery() {
  useEffect(() => {
    const gal = document.querySelector<HTMLElement>('.nv-buy-galw [data-gal]');
    const thumbs = Array.from(gal?.querySelectorAll<HTMLImageElement>('.nv-buy-thumbs img') || []);
    if (!gal || !thumbs.length || gal.querySelector('.nv-buy-main')) return;
    const main = document.createElement('img');
    main.className = 'nv-buy-main'; main.alt = thumbs[0].alt; main.src = thumbs[0].src;
    gal.prepend(main);
    const pick = (t: HTMLImageElement) => { main.src = t.src; thumbs.forEach((x) => x.classList.toggle('is-on', x === t)); };
    thumbs.forEach((t) => t.addEventListener('click', () => pick(t)));
    pick(thumbs[0]);
  }, []);
  return null;
}
