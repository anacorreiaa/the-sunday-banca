import type { Metadata } from 'next';
import NovaPage from '@/components/NovaPage';

// Home: the new site (Versão C). Indexing follows LAUNCH_READY in app/layout.tsx.
export const metadata: Metadata = { alternates: { canonical: '/' } };

export const revalidate = 60;

export default function Home() {
  return <NovaPage page="home" />;
}
