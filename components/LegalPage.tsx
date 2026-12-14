// Shared frame for the privacy and terms pages.
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="bx">
      <header className="bx-head">
        <a href="/" aria-label="The Sunday, início"><img src="/assets/nova/logo-the-sunday.png" alt="The Sunday" /></a>
      </header>
      <main className="bx-main lg">
        <h1>{title}</h1>
        <p className="lg-up">Atualizado em {updated}</p>
        {children}
        <p className="lg-contact">Dúvidas? Escreva para <a href="mailto:thesundaymagazineac@gmail.com">thesundaymagazineac@gmail.com</a> ou chame no <a href="https://wa.me/5581992300380" target="_blank" rel="noopener">WhatsApp</a>.</p>
      </main>
    </div>
  );
}
