import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE } from '@/lib/session';

export async function POST(req: NextRequest) {
  const nova = new URL(req.url).searchParams.get('para') === 'nova';
  const res = NextResponse.redirect(new URL(nova ? '/nova/minha-assinatura' : '/minha-assinatura', req.url), 303);
  res.cookies.delete(COOKIE);
  return res;
}
