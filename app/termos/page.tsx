import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Termos de uso', alternates: { canonical: '/termos' } };

export default function Termos() {
  return (
    <LegalPage title="Termos de uso" updated="14 de dezembro de 2026">
      <p>Estes termos valem para quem usa o site thesunday.com.br e para quem assina a revista impressa The Sunday Magazine, feita por Ana Correia e Amanda Cardoso.</p>

      <h2>A assinatura</h2>
      <ul>
        <li><strong>Mensal:</strong> uma edição por mês. No cartão, a cobrança se renova sozinha todo mês até você cancelar.</li>
        <li><strong>Semestral e anual:</strong> 6 ou 12 edições, uma por mês, pagas de uma vez, à vista no Pix ou parceladas no cartão. Não renovam sozinhas.</li>
        <li>Os preços, o frete e as formas de pagamento são os mostrados no site na hora da compra. Quem já assinou mantém o preço que pagou.</li>
      </ul>

      <h2>Pagamento</h2>
      <p>Os pagamentos são processados pelo Mercado Pago. A assinatura só começa depois que o pagamento é aprovado.</p>

      <h2 id="entrega">Entrega</h2>
      <p>A revista é enviada para o endereço informado na compra. Os prazos e as regiões de entrega aparecem no checkout. Se mudar de endereço, avise a gente antes do envio do mês. Se a revista não chegar ou chegar danificada, fale com a gente que resolvemos.</p>

      <h2 id="cancelamento">Cancelamento</h2>
      <p>O plano mensal pode ser cancelado a qualquer momento na área da assinante, sem multa. Você continua recebendo as edições que já foram pagas, e as próximas cobranças param.</p>

      <h2>Direito de arrependimento</h2>
      <p>Como a compra é feita pela internet, você pode desistir em até 7 dias depois da compra ou do recebimento da revista, como prevê o Código de Defesa do Consumidor (art. 49). Nesse caso, devolvemos o valor pago. É só falar com a gente pelo e-mail ou WhatsApp.</p>

      <h2>Conteúdo</h2>
      <p>Os textos, as imagens e o design da revista, da newsletter e do site são da The Sunday Magazine ou usados com permissão. Você pode compartilhar trechos citando a fonte, mas não reproduzir ou vender o conteúdo sem autorização.</p>

      <h2>Mudanças nestes termos</h2>
      <p>Podemos atualizar estes termos. A data no topo mostra a versão em vigor, e mudanças importantes serão avisadas por e-mail para quem assina. Estes termos seguem a lei brasileira.</p>
    </LegalPage>
  );
}
