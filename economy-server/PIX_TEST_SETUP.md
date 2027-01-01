# Piloto Pix isolado — Arcane Deck

**Não implantar em arcaedeck. Não usar credenciais de produção nem pagar o QR com dinheiro real.**
A carteira pixTestWallets é fictícia e separada tanto de players/{uid}.payload quanto de secureEconomy.
Nenhuma venda real foi liberada. O portal comercial não está neste branch; a página pix-test.html é um protótipo de homologação.

## Configuração administrativa (somente se decidir habilitar Blaze)
1. Crie um projeto Firebase separado com ID iniciado por arcane-pix-test- e registre um app Web. Ative Authentication Google, Firestore, Hosting e App Check (reCAPTCHA Enterprise). Autorize o domínio de Hosting no login e no reCAPTCHA. Ative Blaze com alertas de orçamento (não são um teto de gastos). Não reutilize o banco da produção.
2. Entre uma vez com a conta Google do testador e copie o UID em Authentication. No Firestore do projeto de teste crie economyConfig/pixTest com enabled (boolean, inicialmente false), collectorId (string, ID do vendedor de teste da aplicação Mercado Pago), testPayerEmail (string, e-mail do comprador de teste), testerUids (array de strings, UIDs autorizados).
3. No Mercado Pago selecione credenciais **de teste** e configuração de Webhooks de teste; se necessário crie comprador/vendedor de teste brasileiros. Nunca copie o token para um chat, HTML, commit ou arquivo de configuração. Revogue a credencial previamente exposta. O endpoint /users/me deve corresponder ao collectorId configurado.

## Comandos em Google Cloud Shell (ou terminal Node.js 22)
Substitua ID_DO_PROJETO pelo ID isolado criado no passo 1. Não use a produção.

```sh
git clone --branch pix-sandbox-integration https://github.com/LeonardoSantosMartins/ArcaneDeck-.git arcane-pix
cd arcane-pix
node --version
(cd economy-server && npm install && npm test && node --test pix-core.test.cjs)
node --check economy-server/pix-test.cjs
mkdir -p pix-test-public
cp pix-test.html pix-test-public/index.html
npx firebase-tools login --no-localhost
npx firebase-tools functions:secrets:set MP_TEST_ACCESS_TOKEN --project ID_DO_PROJETO
npx firebase-tools functions:secrets:set MP_TEST_WEBHOOK_SECRET --project ID_DO_PROJETO
npx firebase-tools deploy --config firebase.pix-test.json --project ID_DO_PROJETO --only firestore:rules,functions:pixTestCatalog,functions:pixTestCreate,functions:pixTestStatus,functions:pixTestWebhook,hosting
```

Insira os segredos somente no prompt da CLI. Se o Firebase CLI solicitar confirmação, confira se o projeto é o de testes e se não há exclusão de funções. Configure a URL publicada de pixTestWebhook no painel de Webhooks de teste do Mercado Pago, evento Pagamentos. Use a chave de assinatura desse ambiente. Abra o Hosting isolado, informe a chave **pública** reCAPTCHA Enterprise e faça login Google. Depois de conferir credenciais e isolamento, mude enabled para true no documento de configuração.

## Validação antes de qualquer venda
- Simular os cinco pacotes; conferir preço em centavos, moeda BRL, vendedor e referência. O provedor deve confirmar live_mode=false; caso contrário o piloto recusa o resultado. Alguns cenários Pix de teste retornam aprovação direta, sem QR Code. Não tente completar com dinheiro real.
- Repetir a mesma operação e o webhook simultaneamente; o saldo fictício deve mudar uma única vez. Testar perda de resposta, assinatura inválida, UID diferente, alteração de preço, App Check ausente, reembolso, e desligamento da flag. Testar emulador e ambiente real de homologação. Os testes unitários cobrem apenas helpers, não substituem estes testes.
- A página permite consultar a confirmação e repetir a criação com o mesmo identificador. A sessão conserva um pedido pendente por usuário, sem armazenar token Mercado Pago. Em caso de interrupção permanente, consultar o registro administrativo do pedido antes de gerar outro.
- Não habilitar vendas comerciais até concluir a migração autoritativa da economia inteira (ganhos, despesas, inventário, reset, sincronização) e testar estornos, reconciliação, concorrência, rate limiting, App Check, orçamento e privacidade. A produção não pode consumir a carteira de testes. Requisitos de loja móvel e regras de pagamento também precisam ser avaliados.
- Antes de tornar o GitHub privado, migrar o link do jogo para Hosting que permaneça acessível, validar app/site e verificar o impacto sobre GitHub Pages. Não há proteção absoluta contra inspeção de JavaScript entregue ao navegador.

Referências oficiais: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-payments/integration-configuration/integrate-pix ; https://firebase.google.com/docs/functions/config-env ; https://firebase.google.com/docs/functions .
