import type { Metadata } from 'next';
import { loadArchive } from '@/lib/substack';

export const metadata: Metadata = { title: 'Buscar', robots: { index: false, follow: true } };
export const revalidate = 3600;

// Pages of the site, with the words people might type to find them.
const PAGES = [
  { title: 'Assinar a revista', href: '/assinatura', desc: 'Planos mensal, semestral e anual. Pix ou cartão em até 12x.', words: 'assinatura assinar revista impressa plano planos mensal semestral anual preço frete entrega pix cartão parcelar comprar avulsa edição' },
  { title: 'Minha assinatura', href: '/minha-assinatura', desc: 'Veja seu plano, entrega e cancele quando quiser.', words: 'minha conta entrar login cancelar cancelamento pedido entrega endereço' },
  { title: 'Newsletter', href: '/newsletter', desc: 'Grátis, todo domingo no seu e-mail.', words: 'newsletter email e-mail grátis domingo substack edições textos' },
  { title: 'Sala de jogos', href: '/jogos', desc: 'Palavras cruzadas e sudoku de domingo.', words: 'jogos jogo palavras cruzadas sudoku passatempo games' },
  { title: 'Sobre nós', href: '/sobre', desc: 'Quem faz a The Sunday e o que a gente escreve.', words: 'sobre nós quem somos ana amanda anfitriãs contato história' },
  { title: 'Dar de presente', href: '/#presente', desc: 'Uma assinatura entregue na casa de quem você ama.', words: 'presente presentear dar natal aniversário amiga mãe' },
  { title: 'Política de privacidade', href: '/privacidade', desc: 'Como cuidamos dos seus dados.', words: 'privacidade dados lgpd cookies' },
  { title: 'Termos de uso', href: '/termos', desc: 'Regras de compra, entrega, cancelamento e trocas.', words: 'termos uso regras troca trocas devolução arrependimento reembolso cancelamento entrega' },
];

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default async function Busca({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q || '').trim().slice(0, 80);
  const terms = norm(q).split(/\s+/).filter((t) => t.length > 1);
  const hit = (text: string) => terms.length > 0 && terms.every((t) => norm(text).includes(t));
  const pages = PAGES.filter((p) => hit(`${p.title} ${p.desc} ${p.words}`));
  const { articles } = q ? await loadArchive() : { articles: [] };
  const posts = articles.filter((a) => hit(`${a.title} ${a.subtitle || ''}`)).slice(0, 30);
  const none = q && pages.length === 0 && posts.length === 0;

  return (
    <div className="bx">
      <header className="bx-head">
        <a href="/" aria-label="The Sunday, início"><img src="/assets/nova/logo-the-sunday.png" alt="The Sunday" /></a>
      </header>
      <main className="bx-main">
        <h1>Buscar</h1>
        <form action="/busca" method="get" role="search" className="bx-form">
          <label htmlFor="bx-q" className="bx-sr">O que você procura?</label>
          <input id="bx-q" name="q" type="search" defaultValue={q} placeholder="Ex.: talheres, viagem, assinatura" autoFocus />
          <button type="submit">Buscar</button>
        </form>
        {none && <p className="bx-none">Nada encontrado para “{q}”. Tente outra palavra.</p>}
        {pages.length > 0 && (
          <section>
            <h2>No site</h2>
            <ul>{pages.map((p) => <li key={p.href}><a href={p.href}><strong>{p.title}</strong><span>{p.desc}</span></a></li>)}</ul>
          </section>
        )}
        {posts.length > 0 && (
          <section>
            <h2>Na newsletter</h2>
            <ul>{posts.map((a) => <li key={a.id}><a href={a.url} target="_blank" rel="noopener"><strong>{a.title}</strong>{a.subtitle && <span>{a.subtitle}</span>}</a></li>)}</ul>
          </section>
        )}
      </main>
    </div>
  );
}
