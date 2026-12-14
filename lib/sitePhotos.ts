// Which photo goes in each image slot of the new home. Kept as JSON in a code block on a Notion page,
// so changes made in the editor (/nova/editar) show on the site without a new deploy.
import { notionApi } from './orders';
import { PHOTOS } from './photoLibrary';

const PAGE = '4364e3cc-c201-818d-89b0-e0f95f7d06d6';
export const EDITORS = ['analuizacorreiasc@gmail.com', 'thesundaymagazineac@gmail.com'];
export const isEditor = (email: string | null | undefined) => !!email && EDITORS.includes(email.trim().toLowerCase());

export type PhotoMap = Record<string, string>;

async function codeBlock() {
  const j = await notionApi(`blocks/${PAGE}/children?page_size=50`, 'GET');
  return ((j?.results || []) as any[]).find((b) => b.type === 'code') || null;
}

export async function readPhotos(): Promise<PhotoMap> {
  try {
    const b = await codeBlock();
    const text = (b?.code?.rich_text || []).map((t: any) => t.plain_text || '').join('');
    const raw = JSON.parse(text || '{}');
    const out: PhotoMap = {};
    for (const [k, v] of Object.entries(raw)) if (/^\d{1,3}$/.test(k) && PHOTOS.includes(String(v))) out[k] = String(v);
    return out;
  } catch {
    return {};
  }
}

export async function writePhotos(map: PhotoMap) {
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
