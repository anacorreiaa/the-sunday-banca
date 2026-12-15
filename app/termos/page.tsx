import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';
import TermosBody, { TITLE, UPDATED } from '@/components/legal/TermosBody';

export const metadata: Metadata = { title: 'Termos de uso', alternates: { canonical: '/termos' } };

export default function Termos() {
  return (
    <LegalPage title={TITLE} updated={UPDATED}>
      <TermosBody />
    </LegalPage>
  );
}
