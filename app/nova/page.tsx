import type { Metadata } from 'next';
import NovaPage from '@/components/NovaPage';

// Preview of the new home (Versão C). Not indexed until it replaces "/".
export const metadata: Metadata = {
  title: { absolute: 'The Sunday Magazine · Uma revista para mulheres curiosas' },
  robots: { index: false, follow: false },
};
export const revalidate = 60;

export default function NovaHome() {
  return <NovaPage page="home" />;
}
