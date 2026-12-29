# Arcane Deck Web · Beta 6.6.11

- Seleção de cartas em uma faixa horizontal, elegíveis primeiro, com roda do mouse, arrastar e toque. Confirmação fora da faixa, preservando seleção e posição ao redesenhar. Painel de ações compacto; inspeção ampliada permanece disponível. Mantidas as revelações limitadas em ordem de topo. Validar visual e gestos em partida real.
- Indicadores verdes pulsantes para ações disponíveis no turno (mão, Rei, habilidades de criaturas e Cenários), com botão Passar turno destacado quando não há outras ações desse tipo. O árbitro online transmite apenas os indicadores do próprio jogador, não o conteúdo do deck. Passe gratuito reduzido a cinco cartas especiais garantidas (três Full Arts e duas Douradas), preservando níveis, premium e resgates anteriores. Validar comportamento e visual em partidas completas.
- Buscas completas mostram todas as cópias do deck, com acabamento individual e opções inválidas em preto e branco, bloqueadas. Efeitos que revelam apenas o topo continuam limitados. Passe gratuito com três Full Arts garantidas; demais Full Arts substituídas por pacotes ou moedas. Premium e resgates anteriores preservados.
- Animação do descarte para Magias, Itens, Armadilhas ativadas e Cenários substituídos, mantendo a variante da carta e o topo anterior até a chegada. Destaques verdes respeitam os limites de anexação de Energia e uso de Magia. Validar visual em dispositivos e online.
- Variantes por cópia durante batalha, em vez de um acabamento por ID; escolhas e inspeção privada de cartas próprias viradas para baixo. Protocolo envia somente variantes da própria mão, descarte público e cartas reveladas. Validar partidas completas e efeitos de anexos.
- Armadilhas opcionais: decisão junto à carta virada para baixo, contorno verde e botões Usar/Negar; mesma interface local e online, sem mudar as armadilhas automáticas. Validar visual em partidas reais.
- Redemoinho em etapas: devolver a mão, embaralhar, comprar separadamente e só então descartar a Magia. Cenários jogados diretamente no espaço da mesa, substituindo o anterior. Validar animações em dispositivos e online.
- Ajuste de telas baixas em paisagem no index.html. Conferir no Safari físico após atualizar a versão.
- Prévia acompanha a variante exibida. Corte das Marés com ritual na loja, quatro decks de IA e defesa do cais na prévia da Fortaleza. Evento fechado. Testes de composição e variantes em simulação.
- 15 artes da Corte das Marés atualizadas, inclusive Hrim. Enquadramentos em index.html e full-art-framing.js. Restam as duas armadilhas e a ficha Tempestade com atlas provisório.
- Nove classificações da Corte das Marés corrigidas em mares.js. Elemental Água registrado em index.html. Elemento Mares preservado.
- Duas armadilhas automáticas em mares.js, index.html e archetypes.js. Tempestade é ficha exclusiva, sem pacote, criação ou deck. 23 cartas na Corte das Marés. IA de Maressa níveis 3 e 4 em mares-ai.js.
- 71 verificações isoladas e 1.000 sorteios. Validar online e substituir artes provisórias das duas armadilhas e da ficha. Tempestade no Mar reage à entrada em coluna livre por efeito de criatura, não à anexação de energia.

- Corte das Marés com 21 cartas. Novas regras em mares.js, mares-ai.js, archetypes.js, encantos-selva.js e index.html. Quatro decks adversários de Maressa. Sem migração de saves.
- Testes isolados de combate, custos, seleção, IA e catálogo passaram. 1.000 sorteios. Próximo passo: validar interação online e toque. 14 artes provisórias usam o atlas.
- Decisões de balanceamento: buscas ativas uma vez por turno, Pesca por rodada com energia do deck, Fúria do Oceano causa 4 por alvo. Hrim conta Maressa, criaturas, energias anexadas e campo Mares controlado.

- Loja com dez pacotes individuais e garantias por chave original em archetypes.js. Atlas DEV mostra o catálogo por região. Baía e ilhas compartilham Mares. Testes isolados com 142 IDs únicos, 1.000 sorteios e 10 garantias.
- Atlas bloqueia arraste nativo. Arrastar 6 px sobre um ponto move o mapa. Validar em dispositivo real.
- Mar do atlas gerado uma vez com amostras suaves de quatro trechos de água, sem espelhamento ou repetição em grade.
- Crônicas ocupa toda a janela no computador e no celular. O atlas mantém a proporção original.
- Atlas de Crônicas em lore.js, lore.css e atlas.jpg. 11 regiões da referência com enquadramento fixo de 45% no eixo menor, arraste e navegação por foco e 14 capítulos, acesso DEV. Testar em conta real no celular.
- Crônicas restrito à conta proprietária com artDeveloper no cliente (account.js, arena.js, lore.js). Menu e abertura direta testados com sessões simuladas. Validar login real e troca de conta em DEV. O conteúdo de lore.js continua público.
- Seleção de capa em index.html, arena.css e gamepad.js com 20 emblemas, caixas e cartas. Testes simulados de seleção, bloqueio de caixas e falha ao salvar passaram.
- Editor usa a variante exibida no clique, arraste e A. X respeita a seleção manual. Estoque e controle simulados com variantes misturadas. Teste físico pendente.
- Eventos em events.js, special.css e event-server/calendar.mjs. Vidas sobre o mapa e prévia dos prêmios das oito casas. Revelação final e retorno validados em simulação e guards.test.mjs. Entrega econômica por casa pendente de integração no evento oficial.
- Bots por ranque, apenas com 1 a 4 perfis online confirmados pelo diretório da versão. Com 5 ou mais, somente PvP. Testes em tests/ranked-bots.js simulam entradas, saídas, duplicatas, pareamento e limites. Falta validar com cinco dispositivos reais.
- Ranqueada em beta.js e account.js com teto de 5.000 troféus. Testadas as promoções, o limite, o piso, partidas repetidas e o progresso do menu.
- Criação em index.html e card-finishes.js limitada à variante exibida. Reserva por variante na Run. Testes Node de montagem, desmontagem e estoque passaram nas quatro versões.
- Xbox em gamepad.js, gamepad.css e index.html. B volta, Menu abre ajustes, Y ou Menu gerencia o deck, A/X alteram cópias, Y+A passa o turno. Testes de direção, seleção, ativação, cópias e retorno com controle simulado. Validar no Xbox físico e em partida online real.
- Entrada em index.html, account.js e entrar.html. Verificação de atualização antes do login, convidado com nome automático e troca de conta após erro. Cache em sw.js e versão em beta.js. Simulação de recusa do Firestore, criação, retomada local e bloqueio DEV passou. Próximo passo é validar regras publicadas, login Google e Xbox físico.

- Desafio das Ressonâncias com oito símbolos e continuação do epílogo. A vitória no Santuário apresenta a Guerra das Ressonâncias. A prévia não altera o mundo compartilhado.
- Conta DEV usa ouro e essências ilimitados na interface. Compras e montagens entram no save normal sem débito. O saldo permanece finito. Validação local de 132 cartas, pacotes, decks e elixir. A economia legada permanece no cliente.
- Eventos usa uma tela própria em retrato e paisagem. Voltar e Escape retornam ao menu.
- Editor, atalhos da loja e apresentações de evolução e ritual integrados. A opção de animações é local. Versão e cache atualizados.
- O evento público segue fechado. Eventos oferece uma prévia local para a conta com canFrameArt(). Todas as etapas são livres para repetir, sem espera ou entrega de prêmios. As vitórias de teste ficam no navegador por UID e podem ser reiniciadas no mapa. O mapa, a trilha, as etapas e o motor do desafio estão em validação. Nenhuma Ressonância foi definida ou liberada.
- Arquivos principais incluem index.html, summons.js, special.css, events.js, beta.js, duel.js, sw.js e event-server/.
- O servidor usa uma instância com armazenamento SQLite persistente fora da raiz pública. O motor roda uma página isolada por partida. Usa decks emprestados e ignora o inventário do save legado, que aceita gravações do cliente. O inventário exclusivo fica no servidor.
- Testes locais em Chromium cobriram criação, cancelamento, filtros, rolagem, ritual, evolução, preferência, espelhamento do árbitro e pontos do mapa. O emulador do Firestore negou gravações protegidas. Execute npm test em event-server com Node 24, dependências e Chromium do Playwright.
- Antes de abrir, validar login real, duas sessões em rede, perdas de conexão e de processo, carga e memória, desempenho e áudio em celulares físicos. Medir custo e obter autorização para hospedagem. Falha de processo anula partidas pendentes. Ainda falta homologar a integração de inventário e implementar a regra aprovada da primeira carta.
- Administração por publicação restrita do calendário em event-server/calendar.mjs. Usar IDs únicos, intervalos UTC em milissegundos de sete dias sem sobreposição e estado scheduled, active ou closed. A regra precisa estar registrada. Manter o endpoint nulo e o servidor desabilitado até aprovação. O serviço exige Firebase Admin do projeto, EVENT_DB, EVENTS_APPROVED=yes e proxy HTTPS em /events com limite de requisições. Nunca incluir credenciais ou banco no repositório.
