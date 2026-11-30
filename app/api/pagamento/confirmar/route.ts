import { NextResponse, type NextRequest } from 'next/server';
import { trustedOrigin } from '../../recommend/route';
import { isOrderId, markPaid } from '@/lib/orders';
import { mp, saveCard, startRecurring } from '@/lib/recurring';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * After the bank's check (3D Secure) on the first monthly payment: asks Mercado Pago how it ended.
 * If approved, saves the card for the next months and marks the order paid.
 */
export async function POST(req: NextRequest) {
  if (!trustedOrigin(req) || !process.env.MP_ACCESS_TOKEN) return json(403, { ok: false });
  let b: { id?: unknown; token?: unknown; order?: unknown } = {};
  try { b = await req.json(); } catch {}
  const id = String(b.id || '');
  if (!/^\d{6,20}$/.test(id) || !isOrderId(b.order)) return json(400, { ok: false });
  const p = await mp(`/v1/payments/${id}`);
  const meta = p.j?.metadata || {};
  if (String(meta.order_id || p.j?.external_reference || '') !== b.order) return json(400, { ok: false });
  const status = String(p.j?.status || '');
  if (status === 'approved') {
    const customerId = String(meta.customer_id || '');
    const cardId = typeof b.token === 'string' ? await saveCard(customerId, b.token.slice(0, 64)).catch(() => '') : '';
    await markPaid(b.order, id).catch(() => false);
    await startRecurring(b.order, id, cardId, customerId).catch(() => false);
    return json(200, { ok: true, status: 'approved' });
  }
  if (status === 'rejected' || status === 'cancelled') return json(200, { ok: false, status: 'rejected', detail: String(p.j?.status_detail || '') });
  return json(200, { ok: true, status: 'pending' });
}
