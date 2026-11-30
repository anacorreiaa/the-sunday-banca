import { NextResponse, type NextRequest } from 'next/server';
import { randomUUID } from 'crypto';
import { plansNow } from '@/lib/promo';
import { markPaid, isOrderId, setMpId } from '@/lib/orders';
import { trustedOrigin } from '../recommend/route';
import publication from '@/lib/publication.json';
import { ensureCustomer, saveCard, startRecurring } from '@/lib/recurring';
import { siteUrl } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const MP = 'https://api.mercadopago.com';
const s = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');


/**
 * Charges the order on our own page. The price always comes from our plans, never from the browser.
 * Monthly: card subscription on the plan's Mercado Pago subscription plan.
 * Six and twelve months: one order, card (up to 12x) or Pix.
 * Everything we know about the buyer goes with it, because that is what Mercado Pago's fraud check uses.
 */
export async function POST(req: NextRequest) {
  if (!trustedOrigin(req)) return json(403, { ok: false });
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return json(503, { ok: false });
  let b: { plan?: string; email?: string; order?: string; deviceId?: string; buyer?: Record<string, unknown>; formData?: Record<string, unknown> };
  try { b = await req.json(); } catch { return json(400, { ok: false }); }
  const plan = plansNow().find((p) => p.id === b.plan);
  const fd = b.formData || {};
  const payerIn = (fd.payer as Record<string, unknown>) || {};
  const email = s(payerIn.email, 160) || s(b.email, 160);
  if (!plan || !/^\S+@\S+\.\S+$/.test(email)) return json(400, { ok: false });

  const by = b.buyer || {};
  const [firstName, ...rest] = s(by.nome).split(/\s+/);
  const lastName = rest.join(' ');
  const phone = s(by.whatsapp, 30).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const zip = s(by.cep, 12).replace(/\D/g, '');
  const order = isOrderId(b.order) ? b.order : '';
  const deviceId = s(b.deviceId, 200);

  const headers: Record<string, string> = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': randomUUID() };
  if (deviceId) headers['X-meli-session-id'] = deviceId;

  try {
    const monthlyPix = plan.billing === 'monthly' && fd.payment_method_id === 'pix';
    if (plan.billing === 'monthly' && !monthlyPix) return await monthlyCard({ plan, fd, email, order, by, firstName, lastName, phone, zip, headers });

    // Six and twelve months: one order (Mercado Pago "Orders" API), card up to 12x or Pix.
    // Monthly by Pix pays one month (magazine + shipping); the others pay all their editions at once.
    const amount = (Math.round((monthlyPix ? plan.amount + publication.shipping.fixed : plan.amount * plan.cycles) * 100) / 100).toFixed(2);
    const title = monthlyPix ? 'The Sunday Magazine · Assinatura mensal (1 mês no Pix)' : `The Sunday Magazine · Assinatura ${plan.name.toLowerCase()}`;
    const ident = (payerIn.identification as Record<string, unknown>) || {};
    const address = { zip_code: zip, street_name: s(by.rua), street_number: s(by.numero, 20), neighborhood: s(by.bairro, 80), city: s(by.cidade, 80), state: s(by.uf, 2).toUpperCase(), complement: s(by.complemento, 80) || undefined };
    const pix = fd.payment_method_id === 'pix';
    if (!pix && !fd.token) return json(400, { ok: false });
    const body: Record<string, unknown> = {
      type: 'online',
      processing_mode: 'automatic',
      total_amount: amount,
      external_reference: order || `site-${Date.now()}`,
      description: title,
      payer: {
        email,
        first_name: firstName || undefined,
        last_name: lastName || undefined,
        identification: ident.number ? { type: s(ident.type, 10) || 'CPF', number: s(ident.number, 20).replace(/\D/g, '') } : undefined,
        phone: phone ? { area_code: phone.slice(0, 2), number: phone.slice(2) } : undefined,
        address,
      },
      shipment: { address },
      items: [{ title, description: monthlyPix ? '1 edição da revista impressa' : `${plan.cycles} edições da revista impressa`, category_id: 'others', quantity: 1, unit_price: amount, external_code: plan.id }],
      transactions: {
        payments: [{
          amount,
          payment_method: pix
            ? { id: 'pix', type: 'bank_transfer' }
            : { id: s(fd.payment_method_id, 30), type: s(fd.payment_type_id, 30) || 'credit_card', token: s(fd.token, 64), installments: Math.min(12, Math.max(1, Number(fd.installments) || 1)) },
        }],
      },
    };
    const r = await fetch(`${MP}/v1/orders`, { method: 'POST', headers, body: JSON.stringify(body) });
    const raw = await r.text();
    let j: Record<string, any> = {};
    try { j = JSON.parse(raw); } catch {}
    const pay = j?.transactions?.payments?.[0] || {};
    const reason = (raw.match(/(cc_rejected_[a-z_]+|rejected_[a-z_]+|high_risk|insufficient_amount)/) || [''])[0];
    if (!r.ok || pay.status === 'failed' || pay.status === 'rejected') return json(402, { ok: false, status: 'rejected', detail: reason || String(pay.status_detail || '') });
    const detail = String(j.status_detail || pay.status_detail || '');
    await setMpId(order, j.id).catch(() => false);
    if (j.status === 'processed' && detail === 'accredited') {
      await markPaid(order, j.id).catch(() => false);
      return json(200, { ok: true, kind: 'order', status: 'approved', id: j.id });
    }
    if (pix) {
      const pm = pay.payment_method || {};
      return json(200, { ok: true, kind: 'order', status: 'pending', id: j.id, pix: { code: String(pm.qr_code || ''), image: String(pm.qr_code_base64 || ''), url: String(pm.ticket_url || '') } });
    }
    return json(200, { ok: true, kind: 'order', status: 'in_process', detail, id: j.id });
  } catch {
    return json(502, { ok: false });
  }
}

/**
 * Monthly by card: the first month is a normal payment with everything we know about the buyer
 * and the bank's check (3D Secure) when Mercado Pago asks for it. Once approved, the card is saved
 * and the site charges it every month (see lib/recurring.ts).
 */
async function monthlyCard(a: {
  plan: ReturnType<typeof plansNow>[number]; fd: Record<string, unknown>; email: string; order: string; by: Record<string, unknown>;
  firstName: string; lastName: string; phone: string; zip: string; headers: Record<string, string>;
}) {
  const { plan, fd, email, order, by, firstName, lastName, phone, zip, headers } = a;
  if (!fd.token || !order) return json(400, { ok: false });
  const amount = Math.round((plan.amount + (plan.freeShipping ? 0 : publication.shipping.fixed)) * 100) / 100;
  const ident = ((fd.payer as Record<string, unknown>)?.identification as Record<string, unknown>) || {};
  const identification = ident.number ? { type: s(ident.type, 10) || 'CPF', number: s(ident.number, 20).replace(/\D/g, '') } : undefined;
  const phoneObj = phone ? { area_code: phone.slice(0, 2), number: phone.slice(2) } : undefined;
  const street = { zip_code: zip, street_name: s(by.rua), street_number: s(by.numero, 20) };
  const customerId = await ensureCustomer(email, { first_name: firstName || undefined, last_name: lastName || undefined, identification, phone: phoneObj, address: street }).catch(() => '');
  const title = 'The Sunday Magazine · Assinatura mensal';
  const today = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const payerPlain = { email, first_name: firstName || undefined, last_name: lastName || undefined, identification };
  const base: Record<string, unknown> = {
    transaction_amount: amount,
    token: s(fd.token, 64),
    installments: 1,
    payment_method_id: s(fd.payment_method_id, 30),
    issuer_id: fd.issuer_id ? Number(fd.issuer_id) || undefined : undefined,
    description: title,
    statement_descriptor: 'THESUNDAY',
    external_reference: order,
    notification_url: `${siteUrl}/api/pagamento/aviso`,
    three_d_secure_mode: 'optional',
    binary_mode: false,
    capture: true,
    metadata: { order_id: order, customer_id: customerId || undefined },
    additional_info: {
      items: [{ id: plan.id, title, description: '1 edição da revista impressa por mês', category_id: 'others', quantity: 1, unit_price: amount }],
      payer: { first_name: firstName || undefined, last_name: lastName || undefined, phone: phoneObj, address: street },
      shipments: { receiver_address: { ...street, city_name: s(by.cidade, 80), state_name: s(by.uf, 2).toUpperCase(), apartment: s(by.complemento, 80) || undefined } },
    },
  };
  const cof = {
    type: 'CREDENTIAL_ON_FILE', sub_type: 'recurring',
    transaction_data: { first_transaction: true, storage: 'store', transaction_initiator: 'customer', subscription_id: order.replace(/-/g, ''), subscription_sequence: { number: 1 }, invoice_period: { period: 1, type: 'monthly' }, billing_date: today },
  };
  const h = { ...headers, 'X-Expand-Response-Nodes': 'gateway.reference' };
  const post = (body: Record<string, unknown>, k: string) => fetch(`${MP}/v1/payments`, { method: 'POST', headers: { ...h, 'X-Idempotency-Key': `${headers['X-Idempotency-Key']}-${k}` }, body: JSON.stringify(body) });
  // Try the full version first; if Mercado Pago refuses the shape (400), fall back to simpler ones.
  const tries: [Record<string, unknown>, string][] = customerId
    ? [[{ ...base, payer: { type: 'customer', id: customerId, ...payerPlain }, point_of_interaction: cof }, 'a'], [{ ...base, payer: { type: 'customer', id: customerId }, point_of_interaction: cof }, 'b'], [{ ...base, payer: payerPlain }, 'c']]
    : [[{ ...base, payer: payerPlain }, 'c']];
  let r: Response | null = null;
  let raw = '';
  for (const [body, k] of tries) {
    r = await post(body, k);
    raw = await r.text();
    if (r.status !== 400) break;
  }
  let j: Record<string, any> = {};
  try { j = JSON.parse(raw); } catch {}
  if (!r || !r.ok) return json(402, { ok: false, status: 'rejected', detail: String(j?.cause?.[0]?.code || j?.message || '') });
  await setMpId(order, j.id).catch(() => false);
  if (j.status === 'approved') {
    const cardId = await saveCard(customerId, s(fd.token, 64)).catch(() => '');
    await markPaid(order, j.id).catch(() => false);
    await startRecurring(order, String(j.id), cardId, customerId).catch(() => false);
    return json(200, { ok: true, kind: 'payment', status: 'approved', id: j.id });
  }
  if (j.status === 'pending' && j.status_detail === 'pending_challenge' && j.three_ds_info?.external_resource_url) {
    return json(200, { ok: true, kind: 'payment', status: 'challenge', id: j.id, challenge: { url: String(j.three_ds_info.external_resource_url), creq: String(j.three_ds_info.creq || '') } });
  }
  if (j.status === 'rejected') return json(402, { ok: false, status: 'rejected', detail: String(j.status_detail || '') });
  return json(200, { ok: true, kind: 'payment', status: 'in_process', detail: String(j.status_detail || ''), id: j.id });
}
