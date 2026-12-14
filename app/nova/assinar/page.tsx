import type { Metadata } from 'next';
import { CSS, PAGES } from '@/app/nova/design';
import Checkout from '@/components/Checkout';
import BuyGallery from '@/components/BuyGallery';
import NovaSlides from '@/components/NovaSlides';
import publication from '@/lib/publication.json';
import { plansNow } from '@/lib/promo';

export const metadata: Metadata = { title: 'Assinar · The Sunday', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

// The same header and footer as the new home, with links that work from this page.
const home = PAGES.home;
const fix = (h: string) => h.replace(/href="#/g, 'href="/nova#');
const HEAD = fix(home.slice(0, home.indexOf('</header>') + 9)) + '</div>';
const FOOT = '<div style="background: #F5EDD8; color: #1B2741; font-family: \'DM Sans\', sans-serif; font-size: 16px; line-height: 1.6">' + fix(home.slice(home.indexOf('<footer')));

const LINES: Record<string, [string, string]> = {
  anual: ['Chega todo mês na sua casa, com frete incluso.', 'R$ 598,80 em até 12x · 28% de desconto'],
  semestral: ['Chega todo mês na sua casa, com frete incluso.', 'R$ 359,40 em até 12x'],
  mensal: ['Chega todo mês na sua casa.', 'Cancele quando quiser.'],
};
const PHOTOS: Record<string, string[]> = {
  anual: ['ed-capas-lencol', 'ed-tres-capas-2', 'ed-capas-mesa-1', 'ed-banco-leitura', 'ed-capa-cafe'],
  semestral: ['ed-capas-mesa-3', 'ed-tres-capas-1', 'ed-capas-mesa-2', 'ed-amigas-vitrine', 'ed-capa-cafe'],
  mensal: ['ed-sobretudo', 'ed-capa-janeiro', 'ed-capas-mesa-2', 'ed-carrinho', 'ed-bolsa-marrom'],
};
const ORDER = ['anual', 'semestral', 'mensal'];

export default async function Assinar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const plans = plansNow();
  const id = ORDER.includes(q.plano || '') ? q.plano! : 'anual';
  const plan = plans.find((p) => p.id === id)!;
  const [l1, l2] = LINES[id];
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: HEAD }} />
      <div className="nova nv-buy-wrap">
        <main className="nv-buy">
          <section className="nv-buy-top">
            <BuyGallery photos={PHOTOS[id].map((p) => `/assets/nova/${p}.webp`)} />
            <div className="nv-buy-info">
              <p className="nv-buy-k">Assinatura The Sunday</p>
              <h1 data-tt={id}>{plan.name}</h1>
              <p className="nv-buy-price"><b>{plan.price}</b> /edição</p>
              <p className="nv-buy-l1">{l1}</p>
              <p className="nv-buy-l2">{l2}</p>
              <nav className="nv-buy-plans" aria-label="Escolha o plano">
                {ORDER.map((p) => (
                  <a key={p} href={`/nova/assinar?plano=${p}`} aria-current={p === id ? 'page' : undefined}>{plans.find((x) => x.id === p)?.name}</a>
                ))}
              </nav>
              <a className="nv-buy-go" href="#dados">Assinar {plan.name.toLowerCase()} →</a>
              <p className="nv-buy-note">Quem assina agora recebe a edição de {publication.nextEdition.month}.</p>
            </div>
          </section>
          <section id="dados" className="nv-co">
            <Checkout plan={plan} fixedFrete={publication.shipping.fixed} changeHref="/nova#planos" />
          </section>
        </main>
      </div>
      <div className="nova" dangerouslySetInnerHTML={{ __html: FOOT }} />
      <NovaSlides />
    </>
  );
}
