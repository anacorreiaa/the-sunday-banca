import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { COOKIE, readToken } from '@/lib/session';
import { isEditor, writePhotos, type PhotoMap } from '@/lib/sitePhotos';
import { PHOTOS } from '@/lib/photoLibrary';
import { trustedOrigin } from '../recommend/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Saves the photo chosen for each slot of the new home. Only Ana and Amanda (signed in) can do it. */
export async function POST(req: NextRequest) {
  if (!trustedOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  if (!isEditor(readToken(req.cookies.get(COOKIE)?.value))) return NextResponse.json({ ok: false }, { status: 401 });
  let raw: Record<string, unknown> = {};
  try { raw = (await req.json())?.map || {}; } catch {}
  const map: PhotoMap = {};
  for (const [k, v] of Object.entries(raw)) if (/^\d{1,3}$/.test(k) && PHOTOS.includes(String(v))) map[k] = String(v);
  const ok = await writePhotos(map);
  if (ok) revalidatePath('/nova');
  return NextResponse.json({ ok }, { status: ok ? 200 : 500 });
}
