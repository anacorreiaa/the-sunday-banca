// Which photo goes in each image slot of the new home. Kept as JSON in a code block on a Notion page,
// so changes made in the editor (/nova/editar) show on the site without a new deploy.
import { notionApi } from './orders';
import { PHOTOS } from './photoLibrary';

const PAGE = '4364e3cc-c201-818d-89b0-e0f95f7d06d6';
export const EDITORS = ['analuizacorreiasc@gmail.com', 'thesundaymagazineac@gmail.com'];
export const isEditor = (email: string | null | undefined) => !!email && EDITORS.includes(email.trim().toLowerCase());

export type PhotoMap = Record<string, string>;
export type SiteContent = { photos: PhotoMap; texts: Record<string, string> };

async function codeBlock() {
  const j = await notionApi(`blocks/${PAGE}/children?page_size=50`, 'GET');
  return ((j?.results || []) as any[]).find((b) => b.type === 'code') || null;
}

const clean = (raw: any): SiteContent => {
  // Old format: only photos, keyed by slot number.
  const photosRaw = raw && typeof raw === 'object' && (raw.photos || raw.texts) ? raw.photos || {} : raw || {};
  const textsRaw = raw?.texts || {};
  const photos: PhotoMap = {};
  const texts: Record<string, string> = {};
  for (const [k, v] of Object.entries(photosRaw)) if (/^\d{1,3}$/.test(k) && PHOTOS.includes(String(v))) photos[k] = String(v);
  for (const [k, v] of Object.entries(textsRaw)) if (/^\d{1,4}$/.test(k) && typeof v === 'string' && v.length <= 3000) texts[k] = v;
  return { photos, texts };
};
export const cleanContent = clean;

export async function readContent(): Promise<SiteContent> {
  try {
    const b = await codeBlock();
    const text = (b?.code?.rich_text || []).map((t: any) => t.plain_text || '').join('');
    return clean(JSON.parse(text || '{}'));
  } catch {
    return { photos: {}, texts: {} };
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

/** Numbers every photo in the page (data-slot) and swaps in the chosen ones. */
export function applyPhotos(html: string, map: PhotoMap) {
  let n = 0;
  return html.replace(/<img src="([^"]+\.webp)"/g, (_m, src: string) => {
    const slot = String(n++);
    const chosen = map[slot] || src;
    return `<img data-slot="${slot}" data-original="${src}" src="${chosen}"`;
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

export const renderNova = (html: string, c: SiteContent) => applyPhotos(applyTexts(html, c.texts), c.photos);
