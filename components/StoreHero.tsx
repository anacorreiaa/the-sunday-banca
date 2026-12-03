// Top of the home page: the Christmas photo and the call for the next edition.
// Photo: Fabien Maurin on Unsplash (Unsplash License, free for commercial use).
import publication from '@/lib/publication.json';

const month = publication.nextEdition.month;
const Month = month.charAt(0).toUpperCase() + month.slice(1);

export default function StoreHero() {
  return (
    <section className="store-hero" id="topo">
      <picture>
        <source media="(max-width: 760px)" srcSet="/assets/topo-natal-m.webp" />
        <img src="/assets/topo-natal.webp" alt="Bolas de Natal vermelhas e uma estrela na árvore" fetchPriority="high" />
      </picture>
      <div className="store-hero-text">
        <p className="store-kick">Próxima edição · {Month}</p>
        <p>A edição de Natal esgotou. Quem assina agora recebe a revista de {month} em casa.</p>
        <a className="store-btn" href="#assinaturas">Assinar <span aria-hidden="true">→</span></a>
      </div>
      <a className="store-credit" href="https://unsplash.com/photos/a-christmas-tree-with-ornaments-gMQXz9iYJ64" target="_blank" rel="noopener">Foto: Fabien Maurin / Unsplash</a>
    </section>
  );
}
