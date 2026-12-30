# Segurança e economia — roteiro de migração

## Estado atual: piloto isolado, não publicado no Firebase

O jogo 6.7.32 continua usando o save legado `players/{uid}.payload`, escrito pelo cliente. Login, sincronização e revisão de save não tornam o saldo ou os resultados desse save autoritativos. Nenhuma compra pública foi redirecionada ao piloto. Não habilitar vendas com dinheiro real, trocas ou recompensas competitivas de valor enquanto a economia e o inventário confiáveis não forem integrados.

O novo módulo `economy-server/` é uma Cloud Function callable de segunda geração, região southamerica-east1, com Firebase Authentication (Google verificado) e App Check obrigatório. As regras novas bloqueiam escritas de clientes nos documentos da economia segura. Não há fallback para o saldo do payload legado.

## Modelo de dados do piloto

| Caminho | Finalidade | Escrita |
|---|---|---|
| economyConfig/v1 | purchasePilotEnabled (ausente ou false = bloqueado) | administrador |
| shopCatalog/{productId} | itemId, kind, currency, price, active, name | administrador |
| secureEconomy/{uid} | schema=1, status=pilot, gold, revision, cardBacks | servidor |
| secureEconomy/{uid}/receipts/{requestId} | recibo imutável, valor debitado, saldo após compra, revisão | servidor |

O catálogo de exemplo contém os cinco versos pagos e seus preços atuais. O verso gratuito arcane já integra a carteira inicial. Nenhum documento é criado automaticamente no Firebase. Não copiar saldos ou inventários legados sem validação e decisão de migração.

A callable purchaseCosmetic aceita somente productId e requestId (UUID v4 reutilizado em retries). A identidade vem do token. O preço vem do catálogo dentro da transação; valida disponibilidade, saldo, tipo e posse prévia. A transação atualiza saldo, propriedade e recibo em conjunto. Um retry com o mesmo UUID retorna o recibo original, não o saldo atual. A UI futura deve ler a revisão e o saldo mais recentes e evitar regredir o estado. A UI futura também deverá mostrar e confirmar o preço atual antes de comprar, com proteção contra alterações de preço entre cotação e confirmação. Não aceitar preço ou quantidade de moedas definidos pelo cliente. Compras gratuitas de DEV não existem nesse piloto.

## Testes e publicação controlada

1. Instalar Node.js 22 e dependências em economy-server. Gerar e versionar lockfile antes de produção. Executar npm test na pasta. As verificações iniciais foram realizadas com um simulador de transação serializado; não substituem Firebase Emulator Suite.
2. Em um projeto de testes, executar o Emulator Suite com Auth, Firestore e Functions. Criar carteiras fictícias e importar o catálogo de exemplo usando ferramentas administrativas. Habilitar a configuração somente nesse ambiente. Verificar pedidos sem autenticação/App Check, acesso de outra conta, tentativa de escrita direta, alteração de preço/catálogo, saldo insuficiente, compra simultânea, retry após resposta perdida, bloqueio e recibos. Testar regras do save legado e efeitos de reset. Testar concorrência real no emulador e depois em staging.
3. Configurar App Check no cliente de staging e IAM restrito para a identidade de serviço. Manter a flag desabilitada na produção. Cloud Functions requer plano Blaze para implantação; configurar alertas de orçamento, limites e monitoramento. Não confundir alertas com teto de gastos. Avaliar rate limiting por UID e proteção contra abuso; maxInstances limita escala, não é proteção completa.
4. Administrador autorizado publica as regras revisadas e a função somente depois da validação: `firebase deploy --only firestore:rules,functions:purchaseCosmetic --project <projeto-de-testes>`. Nunca usar o projeto de produção no primeiro teste. Não compartilhar credenciais administrativas com o cliente. A publicação no GitHub não executa esse comando.
5. Integrar a UI do catálogo e compras em staging. Não usar o piloto como uma segunda moeda em produção. Só migrar depois que todas as fontes de ganhos, despesas e inventário relevantes forem processadas pelo servidor, com política de migração auditada, backup, revisão e bloqueio de gravações legadas desses dados.

## Próximas fases

- Economia: pacotes, crafting, recompensas, passe, bônus DEV exclusivamente autorizados no servidor, estornos e auditoria de concessões. Catálogo, sorteios e relógio controlados no servidor; inventário por tipo de item.
- Sincronização: manter configurações locais e dados de interface separados dos dados autoritativos. Snapshot de leitura, revisões e reconciliação após reconexão. Offline apenas treino local sem ganhos competitivos/econômicos. Reset autenticado e coordenado com a carteira, inventário e recibos; o reset legado não apaga os documentos do piloto.
- Partidas: motor de regras autoritativo no servidor, embaralhamento/aleatoriedade do servidor, validação de posse de deck, ações e turnos, ocultação de informações privadas do adversário, controle de sequência e resultados únicos. Não confiar em vitória ou pontuação declarada pelo browser. O serviço de eventos existente é um ponto de partida, não um servidor competitivo já publicado.
- Eventos: disponibilidade e calendário no servidor, tentativas, premiação única e registro de resultados. Eliminar confiança em relógio e save do cliente.
- Pagamentos reais: provedor de pagamento e confirmação do servidor por webhook verificado, idempotência, estornos, controle de fraude e requisitos de plataforma/privacidade. Nunca conceder moedas a partir de um clique ou recibo fornecido pelo cliente.
- Operação: administração com papéis separados, privilégio mínimo, logs, limites de requisições, monitoramento, banimentos revisáveis, backups e recuperação. App Check é defesa adicional, não substitui regras de negócio nem elimina trapaças. Nenhum sistema garante ausência de cheats.

## Critérios de ativação

Nenhum saldo negativo, nenhuma concessão sem débito autorizado, nenhuma compra duplicada em concorrência/retry, nenhuma escrita direta do cliente em dados de autoridade, nenhum acesso entre jogadores, nenhum ganho offline sincronizado como válido. Verificar sincronização em dois dispositivos, regressão de login/reset, preservação de dados e restauração antes de liberar para jogadores reais.
