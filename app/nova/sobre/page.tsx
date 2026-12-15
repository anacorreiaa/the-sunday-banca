import type { Metadata } from 'next';
import NovaShell from '@/components/NovaShell';

export const metadata: Metadata = { title: 'Sobre nós · The Sunday', robots: { index: false, follow: false } };

// The founders' letter, as written on the new home.
const LETTER = [
  'A The Sunday começou com uma pergunta: como cultivar a própria identidade em um mundo que parece caminhar para a uniformidade?',
  'Acreditamos que a autenticidade se constrói ampliando nosso repertório, desenvolvendo novas habilidades, experimentando diferentes interesses e compreendendo melhor o mundo à nossa volta.',
  'Ou seja, queremos inspirar novas formas de pensar, criar e viver. Afinal, há muito a descobrir sobre o mundo e sobre nós mesmos além daquilo que o algoritmo gentilmente selecionou para nós.',
  'Uma revista diferente num mundo igual :)',
];

export default function Sobre() {
  return (
    <NovaShell>
      <main className="nv-about">
        <section className="nv-ab-top">
          <img src="/assets/nova/anfitrias-carteirinhas-recorte.webp" alt="Carteirinhas de fundadora de Amanda Cardoso e Ana Correia" />
          <div>
            <p className="nv-k">Quem faz</p>
            <h1 className="nv-tt" data-tt="anfitrias" style={{ fontSize: 64 }}>As anfitriãs.</h1>
            {LETTER.map((t) => <p key={t} className="nv-ab-p">{t}</p>)}
            <span className="nv-tt" data-tt="assinatura" role="img" aria-label="Ana Correia e Amanda Cardoso" style={{ fontSize: 34, margin: '8px 0 0' }} />
          </div>
        </section>
        <section className="nv-ab-write" aria-labelledby="ab-w">
          <h2 id="ab-w" className="nv-tt ab-wtt" data-tt="escreve">O que a gente escreve</h2>
          <p className="ab-sub">Uma pergunta boa por semana.</p>
          <p className="ab-lead">Toda edição parte de uma curiosidade do dia a dia, daquelas que a gente nunca parou para pensar. A gente pesquisa a história, a ciência e o comportamento por trás dela e conta tudo de um jeito leve.</p>

          <div className="ab-formats">
            <article className="ab-format">
              <h3>As histórias de domingo</h3>
              <p>Textos que pegam um costume, um hábito ou uma situação comum e contam de onde aquilo veio e por que a gente age assim.</p>
              <ul className="ab-links">
                <li><a href="https://thesundaymagazine.substack.com/p/quando-comecamos-a-viajar-por-prazer" target="_blank" rel="noopener">Quando começamos a viajar por prazer? <span aria-hidden="true">→</span></a></li>
                <li><a href="https://thesundaymagazine.substack.com/p/a-desconhecida-a-mesa" target="_blank" rel="noopener">A desconhecida à mesa <span aria-hidden="true">→</span></a></li>
                <li><a href="https://thesundaymagazine.substack.com/p/quem-nos-ensinou-a-parar-de-perguntar" target="_blank" rel="noopener">Quem nos ensinou a parar de perguntar? <span aria-hidden="true">→</span></a></li>
              </ul>
            </article>
            <article className="ab-format">
              <h3>The Sunday Tips</h3>
              <p>Pequenos guias práticos, para usar na vida real: aquilo que todo mundo finge que sabe, explicado sem cerimônia.</p>
              <ul className="ab-links">
                <li><a href="https://thesundaymagazine.substack.com/p/um-guia-para-entender-os-talheres" target="_blank" rel="noopener">Um guia para entender os talheres à mesa <span aria-hidden="true">→</span></a></li>
                <li><a href="https://thesundaymagazine.substack.com/p/como-olhar-para-um-quadro-e-enxergar" target="_blank" rel="noopener">Como olhar para um quadro e enxergar mais do que uma pintura? <span aria-hidden="true">→</span></a></li>
              </ul>
            </article>
            <article className="ab-format">
              <h3>The Sunday Curiosities</h3>
              <p>O que a ciência e os números dizem sobre coisas que fazem parte da nossa rotina.</p>
              <ul className="ab-links">
                <li><a href="https://thesundaymagazine.substack.com/p/por-que-estamos-tao-obcecados-em" target="_blank" rel="noopener">Por que estamos tão obcecados em medir o próprio sono? <span aria-hidden="true">→</span></a></li>
              </ul>
            </article>
          </div>

          <h3 className="nv-tt ab-th" data-tt="temas">Os temas que mais aparecem</h3>
          <ul className="ab-topics">
            {['Ciência do dia a dia', 'Arte', 'Viagens', 'Mesa e etiqueta', 'Tecnologia', 'Comportamento e relações', 'Cultura', 'Wellness'].map((t) => <li key={t}>{t}</li>)}
          </ul>

          <div className="ab-two">
            <div>
              <h3>Como a gente escreve</h3>
              <p>Sem jargão e sem pressa. Textos curtos o bastante para caber num domingo e cuidadosos o bastante para você sair sabendo algo novo, e com vontade de contar para alguém.</p>
            </div>
            <div>
              <h3>Na newsletter e na revista</h3>
              <p>A newsletter chega todo domingo no seu e-mail. A revista impressa chega na sua casa com conteúdos exclusivos, jogos e uma surpresa por edição, para ler sem tela e colecionar.</p>
            </div>
          </div>

          
        </section>
        <p className="nv-ab-cta"><a className="nv-q2" href="/nova#planos">Assinar a revista →</a></p>
      </main>
    </NovaShell>
  );
}
