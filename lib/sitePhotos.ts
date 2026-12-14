// Which photo goes in each image slot of the new home. Kept as JSON in a code block on a Notion page,
// so changes made in the editor (/nova/editar) show on the site without a new deploy.
import { notionApi } from './orders';
import { PHOTOS } from './photoLibrary';

const PAGE = '4364e3cc-c201-818d-89b0-e0f95f7d06d6';
export const EDITORS = ['analuizacorreiasc@gmail.com', 'thesundaymagazineac@gmail.com'];
export const isEditor = (email: string | null | undefined) => !!email && EDITORS.includes(email.trim().toLowerCase());

export type PhotoMap = Record<string, string>;
import { frameCss, lookCss, type Frame, type Look } from './frame';
export type { Frame, Look };
export type SiteContent = { photos: PhotoMap; texts: Record<string, string>; frames: Record<string, Frame>; looks: Record<string, Look> };

async function codeBlock() {
  const j = await notionApi(`blocks/${PAGE}/children?page_size=50`, 'GET');
  return ((j?.results || []) as any[]).find((b) => b.type === 'code') || null;
}

const clean = (raw: any): SiteContent => {
  // Old format: only photos, keyed by slot number.
  const photosRaw = raw && typeof raw === 'object' && (raw.photos || raw.texts || raw.frames || raw.looks) ? raw.photos || {} : raw || {};
  const textsRaw = raw?.texts || {};
  const photos: PhotoMap = {};
  const texts: Record<string, string> = {};
  const frames: Record<string, Frame> = {};
  const looks: Record<string, Look> = {};
  const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n * 100) / 100)) : d; };
  for (const [k, v] of Object.entries(raw?.frames || {})) if (/^\d{1,3}$/.test(k) && v && typeof v === 'object') {
    const f = v as Record<string, unknown>;
    frames[k] = { x: num(f.x, 0, 100, 50), y: num(f.y, 0, 100, 50), z: num(f.z, 1, 4, 1) };
  }
  for (const [k, v] of Object.entries(raw?.looks || {})) if ((/^\d{1,4}$/.test(k) || /^tt-[a-z0-9]{1,20}$/.test(k)) && v && typeof v === 'object') {
    const l = v as Record<string, unknown>;
    const look = { s: num(l.s, 0.3, 4, 1), x: num(l.x, -1200, 1200, 0), y: num(l.y, -1200, 1200, 0) };
    if (look.s !== 1 || look.x || look.y) looks[k] = look;
  }
  for (const [k, v] of Object.entries(photosRaw)) if (/^\d{1,3}$/.test(k) && PHOTOS.includes(String(v))) photos[k] = String(v);
  for (const [k, v] of Object.entries(textsRaw)) if (/^\d{1,4}$/.test(k) && typeof v === 'string' && v.length <= 3000) texts[k] = v;
  return { photos, texts, frames, looks };
};
export const cleanContent = clean;

export const PAGE_KEYS = ['home', 'amostra', 'edicao-01', 'edicao-00', 'edicao-02', 'assinar-anual', 'assinar-semestral', 'assinar-mensal'] as const;
export const PAGE_PATH: Record<string, string> = { home: '/nova', amostra: '/nova/amostra', 'edicao-01': '/nova/edicao/01', 'edicao-00': '/nova/edicao/00', 'edicao-02': '/nova/edicao/02', 'assinar-anual': '/nova/assinar', 'assinar-semestral': '/nova/assinar', 'assinar-mensal': '/nova/assinar' };
const empty = (): SiteContent => ({ photos: {}, texts: {}, frames: {}, looks: {} });

async function readAll(): Promise<Record<string, SiteContent>> {
  try {
    const b = await codeBlock();
    const raw = JSON.parse((b?.code?.rich_text || []).map((t: any) => t.plain_text || '').join('') || '{}');
    const pages = raw?.pages && typeof raw.pages === 'object' ? raw.pages : { home: raw };
    const out: Record<string, SiteContent> = {};
    for (const k of PAGE_KEYS) out[k] = pages[k] ? clean(pages[k]) : empty();
    return out;
  } catch {
    return Object.fromEntries(PAGE_KEYS.map((k) => [k, empty()]));
  }
}

export async function readContent(page = 'home'): Promise<SiteContent> {
  return (await readAll())[page] || empty();
}

/** Saves one page's edits, keeping the other pages as they are. */
export async function writeContent(page: string, content: SiteContent) {
  if (!(PAGE_KEYS as readonly string[]).includes(page)) return false;
  const b = await codeBlock();
  if (!b) return false;
  const all = await readAll();
  all[page] = content;
  const text = JSON.stringify({ pages: all });
  const chunks = text.match(/[\s\S]{1,1900}/g) || ['{}'];
  const r = await notionApi(`blocks/${b.id}`, 'PATCH', { code: { language: 'json', rich_text: chunks.map((x) => ({ type: 'text', text: { content: x } })) } });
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
export function applyTexts(html: string, texts: Record<string, string>, looks: Record<string, Look> = {}) {
  let n = 0;
  return html.replace(/>([^<]*[^\s<][^<]*)</g, (m, t: string) => {
    const k = String(n++);
    // An emptied text keeps an invisible character, so the numbering of the texts after it stays the same.
    const edited = texts[k];
    // Line breaks typed in the editor stay as paragraphs.
    const body = edited !== undefined ? (edited ? (edited.includes('\n') ? `<span class="nv-pre">${esc(edited)}</span>` : esc(edited)) : '<span data-empty="">\u200b</span>') : t;
    const l = looks[k];
    return l ? `><span data-lk="${l.s},${l.x},${l.y}" style="display: inline-block; max-width: 100%; ${lookCss(l)}">${body}</span><` : `>${body}<`;
  });
}

/** Size and place of the titles (images in the new letter), keyed "tt-<name>". */
export function applyTitleLooks(html: string, looks: Record<string, Look> = {}) {
  return html.replace(/<(\w+) data-tt="([a-z0-9]+)"([^>]*)>/g, (m, tag: string, key: string, rest: string) => {
    const l = looks[`tt-${key}`];
    if (!l) return m;
    const extra = lookCss(l);
    const attrs = /style="/.test(rest) ? rest.replace(/style="([^"]*)"/, (_s, st: string) => `style="${st.replace(/;?\s*$/, ';')} ${extra}"`) : `${rest} style="${extra}"`;
    return `<${tag} data-tt="${key}" data-lk="${l.s},${l.x},${l.y}"${attrs}>`;
  });
}

export const renderNova = (html: string, c: SiteContent) => applyPhotos(applyTitleLooks(applyTexts(html, c.texts, c.looks), c.looks), c.photos, c.frames);
