import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Política de privacidade', alternates: { canonical: '/privacidade' } };

export default function Privacidade() {
  return (
    <LegalPage title="Política de privacidade" updated="14 de dezembro de 2026">
      <p>A The Sunday Magazine é feita por Ana Correia e Amanda Cardoso, em São Paulo. Aqui explicamos, de forma simples, quais dados pedimos, por que pedimos e o que fazemos com eles, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>

      <h2>Quais dados pedimos</h2>
      <ul>
        <li><strong>Para entregar a revista:</strong> nome, e-mail, WhatsApp e endereço com CEP.</li>
        <li><strong>Para o pagamento:</strong> CPF e dados do cartão, quando for o caso. Esses dados vão direto para o Mercado Pago, que processa o pagamento. Nós não vemos nem guardamos o número do seu cartão.</li>
        <li><strong>Para a newsletter:</strong> só o seu e-mail, cadastrado no Substack.</li>
      </ul>

      <h2>Para que usamos</h2>
      <ul>
        <li>Enviar a revista para a sua casa e avisar sobre o seu pedido.</li>
        <li>Cobrar a assinatura e mostrar a sua assinatura na área da assinante.</li>
        <li>Responder quando você fala com a gente.</li>
        <li>Mandar a newsletter, se você se inscreveu.</li>
      </ul>
      <p>Não vendemos nem alugamos os seus dados para ninguém.</p>

      <h2>Com quem compartilhamos</h2>
      <p>Só com os serviços que fazem o site funcionar:</p>
      <ul>
        <li><strong>Mercado Pago:</strong> pagamentos.</li>
        <li><strong>Notion:</strong> onde organizamos os pedidos e as entregas.</li>
        <li><strong>Resend:</strong> envio dos e-mails de confirmação e de acesso.</li>
        <li><strong>Substack:</strong> envio da newsletter.</li>
        <li><strong>Vercel:</strong> hospedagem do site e estatísticas de visitas, sem identificar quem você é.</li>
      </ul>
      <p>Também podemos compartilhar dados quando a lei exigir.</p>

      <h2>Cookies</h2>
      <p>Usamos um único cookie, que guarda o seu acesso à área da assinante depois que você entra pelo link do e-mail. As estatísticas de visitas não usam cookies.</p>

      <h2>Por quanto tempo guardamos</h2>
      <p>Enquanto a sua assinatura estiver ativa e pelo tempo que a lei pedir depois disso, por exemplo para fins fiscais. Fora isso, apagamos quando você pedir.</p>

      <h2>Os seus direitos</h2>
      <p>Você pode, a qualquer momento, pedir para ver, corrigir ou apagar os seus dados, saber com quem foram compartilhados ou retirar o seu consentimento. É só escrever para o nosso e-mail. Para sair da newsletter, use o link no fim de qualquer edição.</p>
    </LegalPage>
  );
}
