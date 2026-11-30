import { NextResponse, type NextRequest } from 'next/server';
import { chargeOne, dueOrders } from '@/lib/recurring';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Runs once a day (Vercel Cron, see vercel.json): charges the monthly subscriptions that are due.
 * Calling it more than once is harmless: each month's charge has a fixed idempotency key,
 * and a paid order moves its next charge to next month.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  if (!process.env.MP_ACCESS_TOKEN || !process.env.NOTION_API_TOKEN) return NextResponse.json({ ok: false });
  const due = await dueOrders();
  let paid = 0, failed = 0;
  for (const o of due) {
    const r = await chargeOne(o).catch(() => 'error');
    if (r.startsWith('paid')) paid++; else if (r !== 'skip') failed++;
  }
  return NextResponse.json({ ok: true, due: due.length, paid, failed }, { headers: { 'Cache-Control': 'no-store' } });
}
