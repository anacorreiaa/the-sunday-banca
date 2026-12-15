import type { Metadata } from 'next';
import NovaShell from '@/components/NovaShell';
import PrivacidadeBody, { TITLE, UPDATED } from '@/components/legal/PrivacidadeBody';

export const metadata: Metadata = { title: `${TITLE} · The Sunday`, robots: { index: false, follow: false } };

export default function Page() {
  return (
    <NovaShell>
      <main className="nv-doc">
        <p className="nv-k">The Sunday Magazine</p>
        <h1>{TITLE}</h1>
        <p className="nv-up">Atualizado em {UPDATED}</p>
        <PrivacidadeBody />
        <p className="nv-up">Dúvidas? Escreva para <a href="mailto:thesundaymagazineac@gmail.com">thesundaymagazineac@gmail.com</a> ou chame no <a href="https://wa.me/5581992300380" target="_blank" rel="noopener">WhatsApp</a>.</p>
      </main>
    </NovaShell>
  );
}
