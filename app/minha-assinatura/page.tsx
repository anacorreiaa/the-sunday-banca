import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import AccountArea from '@/components/AccountArea';
import { COOKIE, readToken } from '@/lib/session';

export const metadata: Metadata = { title: 'Minha assinatura', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function MinhaAssinatura({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const email = readToken((await cookies()).get(COOKIE)?.value);
  return (
    <>
      <SiteNav home={false} />
      <AccountArea email={email} expired={q.expirou === '1'} />
      <SiteFooter />
    </>
  );
}
