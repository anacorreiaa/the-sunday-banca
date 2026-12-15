import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import NovaShell from '@/components/NovaShell';
import AccountArea from '@/components/AccountArea';
import { COOKIE, readToken } from '@/lib/session';

export const metadata: Metadata = { title: 'Minha assinatura · The Sunday', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const email = readToken((await cookies()).get(COOKIE)?.value);
  return (
    <NovaShell>
      <AccountArea email={email} expired={q.expirou === '1'} nova />
    </NovaShell>
  );
}
