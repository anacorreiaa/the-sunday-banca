// Monthly card subscriptions run by the site itself (instead of a Mercado Pago "preapproval"):
// the first month is a normal card payment with all the buyer's data and the bank's check (3D Secure),
// the card is saved in Mercado Pago, and every month the site charges it on its own ("card on file").
// What the site needs to charge again is kept in the order's "Cartão (sistema)" field in Notion.
import { randomUUID } from 'crypto';
import { addMonthsDay, extendOneMonth, getOrder, notionApi, ORDERS, type Order } from './orders';
import { sendRenewalFailedEmail } from './mail';
import { siteUrl } from './site';

export const MP = 'https://api.mercadopago.com';

/** Saved card: customer, card, brand, first payment, network ids, monthly amount, last paid cycle, cycle due date, failed tries. */
export type Card = { c: string; k: string; m: string; r: string; n?: string; l?: string; a: number; s: number; d: string; f?: number };

export const readCard = (o: Order): Card | null => { try { const c = JSON.parse(o.cartao || ''); return c?.c && c?.k ? c : null; } catch { return null; } };

const rt = (v: string) => ({ rich_text: v ? [{ type: 'text', text: { content: v.slice(0, 1900) } }] : [] });
const day = (iso: string | null) => ({ date: iso ? { start: iso } : null });
export const todaySP = () => new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);

export async function writeCard(orderId: string, card: Card | null, next: string | null, situacao: string | null) {
  return !!(await notionApi(`pages/${orderId}`, 'PATCH', { properties: {
    'Cartão (sistema)': rt(card ? JSON.stringify(card) : ''),
    'Próxima cobrança': day(next),
    'Cobrança': { select: situacao ? { name: situacao } : null },
  } }));
}

export const mp = async (path: string, method = 'GET', body?: unknown, extra: Record<string, string> = {}) => {
  const r = await fetch(`${MP}${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json', ...(method === 'GET' ? {} : { 'X-Idempotency-Key': randomUUID() }), ...extra },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });
  const text = await r.text();
  let j: any = {};
  try { j = JSON.parse(text); } catch {}
  return { ok: r.ok, status: r.status, j, text };
};

/** Finds or creates the Mercado Pago customer for this e-mail (no card data involved). */
export async function ensureCustomer(email: string, p: { first_name?: string; last_name?: string; identification?: { type: string; number: string }; phone?: { area_code: string; number: string }; address?: { zip_code: string; street_name: string; street_number: string } }) {
  const found = await mp(`/v1/customers/search?email=${encodeURIComponent(email)}`);
  const hit = found.j?.results?.[0]?.id;
  if (hit) return String(hit);
  let made = await mp('/v1/customers', 'POST', { email, ...p, phone: p.phone ? { area_code: p.phone.area_code, number: Number(p.phone.number) || p.phone.number } : undefined });
  if (!made.ok) made = await mp('/v1/customers', 'POST', { email });
  return made.ok && made.j?.id ? String(made.j.id) : '';
}

/** Saves the card used in the first payment on the customer. Returns the card id. */
export async function saveCard(customerId: string, token: string) {
  if (!customerId || !token) return '';
  const r = await mp(`/v1/customers/${customerId}/cards`, 'POST', { token });
  return r.ok && r.j?.id ? String(r.j.id) : '';
}

/**
 * After the first month is approved: keeps what is needed for the next charges
 * and schedules the next one for the same day next month.
 */
export async function startRecurring(orderId: string, paymentId: string, cardId: string, customerId: string) {
  const o = await getOrder(orderId);
  if (!o || readCard(o) || !cardId || !customerId) return false;
  const p = await mp(`/v1/payments/${paymentId}`, 'GET', undefined, { 'X-Expand-Response-Nodes': 'gateway.reference' });
  if (p.j?.status !== 'approved') return false;
  const ref = p.j?.expanded?.gateway?.reference || {};
  const today = todaySP();
  const card: Card = {
    c: customerId, k: cardId, m: String(p.j.payment_method_id || ''), r: String(paymentId),
    n: ref.network_transaction_id ? String(ref.network_transaction_id) : undefined,
    l: ref.network_transaction_link_id ? String(ref.network_transaction_link_id) : undefined,
    a: Number(p.j.transaction_amount) || 0, s: 1, d: today,
  };
  const next = addMonthsDay(today, 1);
  return writeCard(orderId, { ...card, d: next }, next, 'Em dia');
}

/** A month was paid (automatic charge or the link in the e-mail). Safe to call twice. */
export async function applyRenewal(orderId: string, seq: number) {
  const o = await getOrder(orderId);
  const card = o && readCard(o);
  if (!o || !card || seq <= card.s) return false;
  await extendOneMonth(o);
  const next = addMonthsDay(card.d, 1);
  const cancelled = o.status === 'Cancelada';
  return writeCard(orderId, { ...card, s: seq, d: next, f: 0 }, cancelled ? null : next, cancelled ? null : 'Em dia');
}

/** A Mercado Pago page where she can pay this month by Pix or another card. */
export async function payLink(o: Order, card: Card, seq: number) {
  const r = await mp('/checkout/preferences', 'POST', {
    items: [{ id: 'mensal', title: 'The Sunday Magazine · Assinatura mensal', quantity: 1, unit_price: card.a, currency_id: 'BRL' }],
    payer: { email: o.email },
    external_reference: `renov:${o.id}:${seq}`,
    notification_url: `${siteUrl}/api/pagamento/aviso`,
    back_urls: { success: `${siteUrl}/minha-assinatura`, failure: `${siteUrl}/minha-assinatura`, pending: `${siteUrl}/minha-assinatura` },
    auto_return: 'approved',
    statement_descriptor: 'THESUNDAY',
  });
  return r.ok ? String(r.j?.init_point || '') : '';
}

/** Charges one due order. Retries in 3 days, twice; after the first failure she gets an e-mail with a link to pay. */
export async function chargeOne(o: Order) {
  const card = readCard(o);
  if (!card || o.status !== 'Ativa') return 'skip';
  const seq = card.s + 1;
  const tries = card.f || 0;
  const tok = await mp('/v1/card_tokens', 'POST', { card_id: card.k });
  let approved = false;
  let paymentId = '';
  if (tok.ok && tok.j?.id) {
    const base = {
      transaction_amount: card.a, token: tok.j.id, installments: 1, payment_method_id: card.m,
      description: 'The Sunday Magazine · Assinatura mensal', statement_descriptor: 'THESUNDAY',
      external_reference: `renov:${o.id}:${seq}`, notification_url: `${siteUrl}/api/pagamento/aviso`,
      payer: { type: 'customer', id: card.c },
    };
    const txn = {
      first_transaction: false, storage: 'stored', transaction_initiator: 'merchant',
      subscription_id: o.id.replace(/-/g, ''), subscription_sequence: { number: seq }, invoice_period: { period: 1, type: 'monthly' }, billing_date: card.d,
    };
    const network = card.n ? { network_data: { transaction_id: card.n, ...(card.l ? { transaction_link_id: card.l } : {}) } } : {};
    const key = { 'X-Idempotency-Key': `ts-${o.id}-${seq}-${tries}` };
    let r = await mp('/v1/payments', 'POST', { ...base, point_of_interaction: { type: 'CREDENTIAL_ON_FILE', sub_type: 'recurring', transaction_data: { ...txn, ...network, reference: { id: card.r } } } }, key);
    if (r.status === 400) r = await mp('/v1/payments', 'POST', { ...base, point_of_interaction: { type: 'CREDENTIAL_ON_FILE', sub_type: 'recurring', transaction_data: txn } }, { 'X-Idempotency-Key': `ts-${o.id}-${seq}-${tries}-b` });
    if (r.status === 400) r = await mp('/v1/payments', 'POST', base, { 'X-Idempotency-Key': `ts-${o.id}-${seq}-${tries}-c` });
    approved = r.j?.status === 'approved';
    paymentId = String(r.j?.id || '');
  }
  if (approved) { await applyRenewal(o.id, seq); return `paid ${paymentId}`; }

  const f = tries + 1;
  if (f === 1) {
    const link = await payLink(o, card, seq);
    await sendRenewalFailedEmail(o, link || `${siteUrl}/minha-assinatura`).catch(() => false);
  }
  const giveUp = f >= 3;
  const retry = addMonthsDay(todaySP(), 0, 3);
  await writeCard(o.id, { ...card, f }, giveUp ? null : retry, giveUp ? 'Falhou - e-mail enviado' : 'Tentando de novo');
  return giveUp ? 'failed' : 'retry';
}

/** Orders whose next charge is today or earlier. */
export async function dueOrders() {
  const j = await notionApi(`data_sources/${ORDERS}/query`, 'POST', {
    filter: { and: [{ property: 'Próxima cobrança', date: { on_or_before: todaySP() } }, { property: 'Status', status: { equals: 'Ativa' } }] },
    page_size: 100,
  });
  const ids = ((j?.results || []) as any[]).map((p) => String(p.id));
  return (await Promise.all(ids.map((id) => getOrder(id)))).filter(Boolean) as Order[];
}
