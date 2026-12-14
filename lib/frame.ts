// Framing of a photo (used by the site and by the editor in the browser).
export type Frame = { x: number; y: number; z: number };

/** CSS that frames a photo: which part shows (x, y in %) and how close (zoom). Same rules in the editor. */
export function frameCss(f: Frame | undefined) {
  if (!f) return '';
  let css = `object-position: ${f.x}% ${f.y}%;`;
  if (f.z > 1) {
    const k = (1 - 1 / f.z) * 100;
    const r = (n: number) => Math.round(n * 100) / 100;
    css += ` transform: scale(${f.z}); transform-origin: ${f.x}% ${f.y}%; clip-path: inset(${r((f.y / 100) * k)}% ${r((1 - f.x / 100) * k)}% ${r((1 - f.y / 100) * k)}% ${r((f.x / 100) * k)}%);`;
  }
  return css;
}

