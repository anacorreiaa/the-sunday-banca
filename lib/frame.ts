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


/** Size and place of a text or title: s = size (1 = as designed), x/y = shift in px. */
export type Look = { s: number; x: number; y: number };
export function lookCss(l: Look | undefined) {
  if (!l) return '';
  const r = (n: number) => Math.round(n * 100) / 100;
  return `zoom: ${l.s}; position: relative; left: ${r(l.x / l.s)}px; top: ${r(l.y / l.s)}px;`;
}
