// Which photo goes in each image slot of the new home. Kept as JSON in a code block on a Notion page,
// so changes made in the editor (/nova/editar) show on the site without a new deploy.
import { notionApi } from './orders';
import { PHOTOS } from './photoLibrary';

const PAGE = '4364e3cc-c201-818d-89b0-e0f95f7d06d6';
export const EDITORS = ['analuizacorreiasc@gmail.com', 'thesundaymagazineac@gmail.com'];
export const isEditor = (email: string | null | undefined) => !!email && EDITORS.includes(email.trim().toLowerCase());

export type PhotoMap = Record<string, string>;
import { frameCss, type Frame } from './frame';
export type { Frame };
export type SiteContent = { photos: PhotoMap; texts: Record<string, string>; frames: Record<string, Frame> };

async function codeBlock() {
  const j = await notionApi(`blocks/${PAGE}/children?page_size=50`, 'GET');
  return ((j?.results || []) as any[]).find((b) => b.type === 'code') || null;
}

const clean = (raw: any): SiteContent => {
  // Old format: only photos, keyed by slot number.
  const photosRaw = raw && typeof raw === 'object' && (raw.photos || raw.texts || raw.frames) ? raw.photos || {} : raw || {};
  const textsRaw = raw?.texts || {};
  const photos: PhotoMap = {};
  const texts: Record<string, string> = {};
  const frames: Record<string, Frame> = {};
  const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n * 100) / 100)) : d; };
  for (const [k, v] of Object.entries(raw?.frames || {})) if (/^\d{1,3}$/.test(k) && v && typeof v === 'object') {
    const f = v as Record<string, unknown>;
    frames[k] = { x: num(f.x, 0, 100, 50), y: num(f.y, 0, 100, 50), z: num(f.z, 1, 4, 1) };
  }
  for (const [k, v] of Object.entries(photosRaw)) if (/^\d{1,3}$/.test(k) && PHOTOS.includes(String(v))) photos[k] = String(v);
  for (const [k, v] of Object.entries(textsRaw)) if (/^\d{1,4}$/.test(k) && typeof v === 'string' && v.length <= 3000) texts[k] = v;
  return { photos, texts, frames };
};
export const cleanContent = clean;

export async function readContent(): Promise<SiteContent> {
  try {
    const b = await codeBlock();
    const text = (b?.code?.rich_text || []).map((t: any) => t.plain_text || '').join('');
    return clean(JSON.parse(text || '{}'));
  } catch {
    return { photos: {}, texts: {}, frames: {} };
  }
}

export async function writeContent(map: SiteContent) {
  const b = await codeBlock();
  if (!b) return false;
  const text = JSON.stringify(map);
  const chunks = text.match(/[\s\S]{1,1900}/g) || ['{}'];
  const r = await notionApi(`blocks/${b.id}`, 'PATCH', { code: { language: 'json', rich_text: chunks.map((c) => ({ type: 'text', text: { content: c } })) } });
  return !!r;
}

/** Numbers every photo in the page (data-slot), swaps in the chosen ones and applies their framing. */
export function applyPhotos(html: string, map: PhotoMap, frames: Record<string, Frame> = {}) {
  let n = 0;
  return html.replace(/<img src="([^"]+\.webp)"([^>]*)>/g, (_m, src: string, rest: string) => {
    const slot = String(n++);
    const chosen = map[slot] || src;
    const extra = frameCss(frames[slot]);
    const attrs = extra ? (/style="/.test(rest) ? rest.replace(/style="([^"]*)"/, (_s, st: string) => `style="${st.replace(/;?\s*$/, ';')} ${extra}"`) : `${rest} style="${extra}"`) : rest;
    const f = frames[slot];
    return `<img data-slot="${slot}" data-original="${src}"${f ? ` data-frame="${f.x},${f.y},${f.z}"` : ''} src="${chosen}"${attrs}>`;
  });
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Numbers every piece of text in the page (same order the browser sees) and swaps in the edited ones. */
export function applyTexts(html: string, texts: Record<string, string>) {
  let n = 0;
  return html.replace(/>([^<]*[^\s<][^<]*)</g, (m) => {
    const k = String(n++);
    return texts[k] !== undefined ? `>${esc(texts[k])}<` : m;
  });
}

export const renderNova = (html: string, c: SiteContent) => applyPhotos(applyTexts(html, c.texts), c.photos, c.frames);
