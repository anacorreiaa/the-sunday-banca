// Top of the home page: the magazine in bed with a cup of tea, and the call for the next edition.
import publication from '@/lib/publication.json';

const month = publication.nextEdition.month;
const Month = month.charAt(0).toUpperCase() + month.slice(1);

export default function StoreHero() {
  return (
    <section className="store-hero store-hero--light" id="topo">
      <picture>
        <source media="(max-width: 760px)" srcSet="/assets/revista-topo-m.webp" />
        <img src="/assets/revista-topo.webp" alt="Café da manhã na cama com a revista aberta" fetchPriority="high" />
      </picture>
      <div className="store-hero-text">
        <p className="store-kick">Próxima edição · {Month}</p>
        <h1>Agora é a vez de<br /><span className="store-nat">{Month}</span></h1>
        <p>A edição de Natal esgotou. Quem assina agora recebe a revista de {month} em casa.</p>
        <a className="store-btn" href="#assinaturas">Assinar <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}
