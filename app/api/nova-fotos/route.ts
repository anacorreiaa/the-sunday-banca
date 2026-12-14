import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { COOKIE, readToken } from '@/lib/session';
import { cleanContent, isEditor, writeContent } from '@/lib/sitePhotos';
import { trustedOrigin } from '../recommend/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Saves the photos and texts edited on the new home. Only Ana and Amanda (signed in) can do it. */
export async function POST(req: NextRequest) {
  if (!trustedOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  if (!isEditor(readToken(req.cookies.get(COOKIE)?.value))) return NextResponse.json({ ok: false }, { status: 401 });
  let raw: unknown = {};
  try { raw = (await req.json())?.content || {}; } catch {}
  const ok = await writeContent(cleanContent(raw));
  if (ok) revalidatePath('/nova');
  return NextResponse.json({ ok }, { status: ok ? 200 : 500 });
}
