'use client';
// Sign-in for the photo editor: a link by e-mail, only for Ana and Amanda.
import { useState } from 'react';

export default function EditorLogin() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/conta/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, para: '/nova/editar' }) }).catch(() => null);
    setSent(true);
  };
  return (
    <main style={{ minHeight: '100vh', background: '#F5EDD8', color: '#1B2741', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: "'Cormorant Garamond', serif" }}>
      <div style={{ maxWidth: 420, width: '100%' }}>
        <p style={{ font: "500 11px 'DM Sans', sans-serif", letterSpacing: '.2em', textTransform: 'uppercase', margin: 0 }}>Editor do site</p>
        <h1 style={{ fontWeight: 400, fontSize: 40, margin: '10px 0 14px' }}>Trocar as fotos <i>da home</i></h1>
        {sent ? (
          <p style={{ fontSize: 20 }}>Se este e-mail for de uma das editoras, o link de acesso chega em instantes. Abra pelo celular ou computador que for usar.</p>
        ) : (
          <form onSubmit={send}>
            <p style={{ fontSize: 19, margin: '0 0 18px' }}>Coloque o seu e-mail e a gente manda um link para entrar.</p>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com"
              style={{ width: '100%', border: 0, borderBottom: '1px solid #1B2741', background: 'transparent', padding: '10px 0', font: "400 16px 'DM Sans', sans-serif", outline: 'none' }} />
            <button type="submit" style={{ marginTop: 22, background: 'none', border: 0, borderBottom: '1px solid #1B2741', padding: '0 0 6px', font: "500 12px 'DM Sans', sans-serif", letterSpacing: '.16em', textTransform: 'uppercase', color: '#1B2741', cursor: 'pointer' }}>Receber o link →</button>
          </form>
        )}
      </div>
    </main>
  );
}
