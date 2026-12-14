import type { Metadata } from 'next';
import NovaPage from '@/components/NovaPage';

export const metadata: Metadata = { title: 'Leia uma amostra', robots: { index: false, follow: false } };
export const revalidate = 60;

export default function Amostra() {
  return <NovaPage page="amostra" />;
}
