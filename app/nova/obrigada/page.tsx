import type { Metadata } from 'next';
import NovaShell from '@/components/NovaShell';
import publication from '@/lib/publication.json';

export const metadata: Metadata = { title: 'Obrigada! · The Sunday', robots: { index: false, follow: false } };

export default async function Obrigada({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  return (
    <NovaShell>
      <main className="nv-doc nv-thanks">
        {q.teste === '1' && <p className="nv-k">Teste · nada foi cobrado</p>}
        <p className="nv-k">Pedido confirmado ✓</p>
        <h1>Que alegria ter você na nossa mesa!</h1>
        <p>A edição de <b>{publication.nextEdition.month}</b> chega na sua casa em breve. Enviamos os detalhes para o seu e-mail.</p>
        {(q.plano || q.total) && (
          <dl className="nv-lines">
            {q.plano && <div><dt>Plano</dt><dd>{q.plano}</dd></div>}
            {q.total && <div><dt>Total</dt><dd><b>{q.total}</b></dd></div>}
          </dl>
        )}
        <p className="nv-acts"><a className="nv-q2" href="/nova">Voltar para a The Sunday →</a><a className="nv-q2" href="https://thesundaymagazine.substack.com" target="_blank" rel="noopener">Ler a newsletter →</a></p>
        <p className="nv-up">Para acompanhar a entrega, entre na <a href="/nova/minha-assinatura">sua assinatura</a>.</p>
      </main>
    </NovaShell>
  );
}
