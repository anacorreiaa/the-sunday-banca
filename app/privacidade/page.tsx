import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';
import PrivacidadeBody, { TITLE, UPDATED } from '@/components/legal/PrivacidadeBody';

export const metadata: Metadata = { title: 'Política de privacidade', alternates: { canonical: '/privacidade' } };

export default function Privacidade() {
  return (
    <LegalPage title={TITLE} updated={UPDATED}>
      <PrivacidadeBody />
    </LegalPage>
  );
}
