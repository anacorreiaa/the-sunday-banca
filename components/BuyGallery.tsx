'use client';
// Photos of the subscription page: one big photo and small ones to switch it.
import { useState } from 'react';

export default function BuyGallery({ photos }: { photos: string[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="nv-buy-gal">
      <img className="nv-buy-main" src={photos[i]} alt="Edições da The Sunday" />
      <div className="nv-buy-thumbs">
        {photos.map((p, k) => (
          <button key={p} type="button" onClick={() => setI(k)} aria-label={`Foto ${k + 1}`} aria-pressed={k === i}>
            <img src={p} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
