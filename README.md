# Arcane Deck · Beta

[Jogar no navegador](https://leonardosantosmartins.github.io/ArcaneDeck-/)

Em **Jogar → Online → Casual Privado**, crie uma sala e compartilhe o código de seis caracteres. O convidado entra pelo mesmo menu. Cada um escolhe seu deck Livre e marca **Pronto**. O anfitrião inicia a partida. Fechar a aba do anfitrião encerra a sessão.

O canal de dados usa WebRTC com o PeerJS 1.5.5 distribuído com o jogo (licença em peerjs-LICENSE.txt), sinalização pública e a configuração ICE padrão da biblioteca. A disponibilidade do serviço de retransmissão público pode variar. Redes restritivas podem impedir a conexão. Não há servidor TURN próprio. Use apenas com pessoas de confiança. O anfitrião recebe os dois decks, processa as regras e envia ao convidado apenas a perspectiva dele. O modo privado não concede recompensas.

Use **Configurações → Instalar Arcane Deck** em um navegador compatível. No iPhone, use Compartilhar no Safari e Adicionar à Tela de Início. Aguarde o carregamento inicial com internet para o cache dos modos locais. O progresso depende do armazenamento deste navegador, perfil e origem. O aplicativo instalado pode ter armazenamento separado. Não limpe os dados do site se quiser conservar o progresso.

## Modo Rogue · Beta 3.8.1

Entre em **Jogar → Modo Rogue** com o deck ativo. Escolha a próxima rota pelo mapa. Uma rota de batalha, fogueira ou Master leva direto ao duelo. Cartas e itens pedem uma escolha entre as opções apresentadas. Nas regiões comuns, há uma trilha em 60% das vezes e duas em 40%. Ao escolher um lado, siga por ele enquanto as trilhas estiverem separadas. O mapa mostra duas regiões à frente. Emboscadas, Chefes e Masters têm uma passagem obrigatória. Baús raros aparecem em 5% das bifurcações elegíveis e entregam três cartas distintas de uma expansão.

O HP do Rei e as alterações do deck persistem durante a run. Após vencer um Chefe ou Master, você pode encerrar a run e guardar as recompensas ou continuar pelo mapa. A derrota descarta o inventário, o ouro e as alterações desta run. **Nova run** começa no acampamento com vida cheia e o deck inicial.

## Manutenção

- Antes de publicar mudanças, incremente a versão do cache em sw.js e a versão do protocolo em beta.js. Inclua novos recursos locais no cache.
- Para testar localmente, sirva o diretório pai por HTTP, abra o jogo em localhost e defina ARCANE_URL com o endereço completo, incluindo a barra final.
- Com Playwright para Python e Chromium instalados, execute `python tests/smoke.py` na raiz. Para incluir duas sessões com o serviço real de sinalização, defina ARCANE_WEBRTC=1. Os testes usam perfis descartáveis.

## Coleção e decks

Contas novas recebem a Matilha da Lua Cheia pronta para jogar, com 40 cartas e o Rei Lobisomem. Monte decks de 40 a 60 cartas, além do Rei. A escolha da capa mostra só a arte e o nome. Os títulos continuam visíveis no combate.

Na campanha, procure os demais Reis entre as Ultra Raras dos respectivos pacotes. A primeira cópia é garantida em até 20 compras de Lua Cheia, 25 de Bosque Primordial, 30 de Guardiões Selvagens, 40 de Presas Venenosas ou 50 de Ascensão Dracônica. Pacotes da Run podem sortear Reis, mas não alteram a contagem da loja. Uma cópia repetida de Rei rende 50 moedas. Para as demais cartas colecionáveis, cada cópia além da quarta rende 5 moedas. Os decks livres e o Casual Privado dispensam desbloqueios.

## Run e recompensas

A primeira sequência passa por Júnior, Básico, Normal, Avançado, Boss de nível Elite e Master. Depois de Master, uma nova sequência começa em Normal. Use o menu para pausar. A Run continua disponível ao reabrir o jogo.

- Depois de vencer um Boss ou Master, você pode sair com todas as cartas e moedas ou arriscar as recompensas na próxima etapa.
- Se perder, escolha até três cartas para guardar. O ouro temporário se perde.
- A edição do deck durante a Run vale apenas para aquela campanha.

## Batalha

O guia no menu explica os quatro títulos. No tabuleiro, selecione uma carta e o espaço verde, ou arraste. Selecione a criatura no Ativo, o golpe e um alvo vermelho. Passar o mouse sobre as cartas mostra detalhes. Um turno de cada lado completa uma rodada. O primeiro turno da partida não admite ataques.

- **Astúcia** da Raposa do Mato revela até três cartas do topo, inclusive as inelegíveis. Escolha uma Fera Básica válida e confirme. Se não houver alvo, clique em **Concluir**. O deck é embaralhado nos dois casos.
- **Guardiã da Floresta** permite selecionar no deck uma Básica com Fera ou Mágica uma vez por rodada. Clique no seu Rei para ativar. A Raposa do Mato e o Cão Guardião entram nessa busca e conservam o comportamento antigo nas habilidades da Alcateia.
- Para evoluir, jogue **Cuca**, **Boto Rosa** ou **Rasga Mortal** sobre um Javali. Energias, ferramenta e dano anterior acompanham a evolução.
- **Cuca** causa 1 dano por carta na mão. Com 2 Mares anexadas, pode descartar uma carta depois do primeiro ataque e escolher outro alvo ou repetir o mesmo. O dano é recalculado. A Energia Incolor continua sendo coringa.
- **Boto Rosa** recua gratuitamente uma vez por rodada. Quando vai do campo para o descarte, permite recuperar de zero a duas energias Mares. A carta e o ícone azul identificam Mares.
- **Rasga Mortal** tem Voar e consegue atacar o Rei apesar de Defensor. O antigo Escudo do Cão Guardião aparece como Defensor.
- **Pulo** devolve a criatura e os anexos à mão de seu proprietário no fim da rodada. **Mergulhar** restringe ataques de criaturas, preservando os demais efeitos. Esses dois títulos estão implementados no motor e no guia, sem atribuição a cartas que não os especificam.

## Indicadores e descarte

Os indicadores ficam ao lado da criatura. **Atacou** registra ataque ou habilidade limitada já usada. Enquanto o segundo ataque da Cuca estiver disponível, a carta continua pronta. **Equipado** indica uma ferramenta. Clique no ícone para inspecioná-la. **Saúde** aparece somente acima do HP impresso e não concede vida extra.

Clique em qualquer uma das pilhas de descarte e selecione uma carta para ampliar. A inspeção é somente para consulta. Volte à pilha ou feche a janela para retomar o combate.

## Ritual de Boitatá

Com **Chamado da Selva**, **Boitatá** e **3 Javalis** na mão, mantenha um espaço livre no Banco para usar a magia. Selecione Chamado e clique em **Usar**. Escolha três Javalis, o destino e o sacrifício. A tela permite revisar as escolhas antes de confirmar. Um Javali usado para evolução não serve como tributo.

O Sopro é opcional. O sacrifício de 5, 10 ou 15 HP deve deixar pelo menos 1 HP no Rei. O número alaranjado no campo mostra o bônus das suas criaturas com Fera **e** Mágica ao mesmo tempo. Ao sair da batalha ou do campo, cada Boitatá encerra apenas seu próprio efeito.

## Progresso e saves

A Run mantém o HP entre batalhas. A fogueira cura até 10 HP e o chefe tem o dobro do HP máximo do seu Rei. Recarregar durante uma batalha reinicia essa batalha a partir do HP salvo, conforme a versão original. A oferta ou a recompensa já aceita é preservada. Após receber uma recompensa, use **Continuar** para iniciar o encontro. Se fechar o jogo antes, **Continuar Run** exibe a mesma recompensa, sem concedê-la novamente.

A versão atual grava em `arcane_deck_save_v4`. Na primeira abertura, procura primeiro `arcane_deck_save_v3` e depois `arcane_deck_save`, sem apagar essas chaves. O saldo inicial de saves sem carteira é zero. Coleções antigas com mais de quatro cópias preservam suas quantidades. Se o deck antigo exceder os limites, retire o excesso no editor antes de jogar. Créditos de eventos já recebidos em versões anteriores permanecem na coleção. Uma oferta antiga do Pacote Arcano ainda fechada passa a ser dos Guardiões Selvagens.

Um save ilegível bloqueia a gravação automática para preservar o original. Se outra aba modificar o progresso, recarregue a aba desatualizada antes de continuar.

Use o mesmo navegador, perfil e origem da versão antiga. A disponibilidade de dados em arquivos locais depende das permissões do navegador. Um endereço web e o arquivo local usam armazenamentos separados.


## Beta 3.2.4

No evento da mochila do Modo História, você pode virar as cartas e escolher uma enquanto a narração toca.


## Beta 3.2.5

Corrige um erro ao mostrar cartas em encontros, recompensas e batalhas do Modo História. Jornadas já salvas podem ser retomadas.


## Beta 3.2.6

A Mestre apresenta a coroa inimiga e criaturas do deck adversário antes do duelo. A Matilha Saqueadora serve ao Rei Lobisomem, e os servos das catacumbas lutam por Vespera.


## Beta 3.2.7

Criaturas com Mergulhar ficam viradas para baixo no turno adversário. Os golpes da coluna atingem o Rei. A carta reaparece no turno do dono.


## Beta 3.2.8

No Modo Livre, use seu deck ativo do Expandido e escolha o adversário entre os decks do Bestiário.


## Beta 3.3.0

A Temporada 1 começa em salas ranqueadas privadas por código. Vitória vale 25 pontos e derrota desconta até 15. A classificação fica no navegador, de Júnior até Master.


A Beta 3.3.1 identifica a Temporada 1 também no tabuleiro da partida ranqueada.


## Beta 3.4.0

A Ranqueada da Temporada 1 usa busca automática, a barra de progresso e o grimório da História com cópias conquistadas.

## Beta 3.4.1

A Ranqueada usa automaticamente o deck ativo salvo em Aventura · Meus decks, validado contra a coleção permanente. Não é necessário manter uma campanha em andamento. Decks do Expandido não são permitidos.

## Beta 3.4.2

A busca ranqueada utiliza o deck ativo de Aventura e tenta novamente em caso de falhas de conexão por até 60 segundos, com opção de cancelamento. O protocolo e o cache foram atualizados.

## Beta 3.4.3

Corrige IDs das salas ranqueadas: o PeerJS não aceita pontos. O protocolo continua usando a versão completa. A busca mostra o estágio da conexão e preserva o limite total de 60 segundos.

## Beta 3.4.4

Quem inicia a partida não pode evoluir criaturas nem realizar Rituais no primeiro turno. O segundo jogador pode fazer ambas as ações em seu primeiro turno, respeitando os demais requisitos. A regra vale em todos os modos de batalha.

## Beta 3.4.5

A ranqueada atribui 15–20 pontos por vitória, perde 5–20 por derrota (sem ficar abaixo de zero) e atribui 5–10 por empate, conforme o ranque do jogador e do adversário. Pontos não são mostrados na interface. A escala de ranques é preservada. O registro e a apresentação aceitam resultado de empate; nenhuma nova condição de empate foi introduzida na batalha.

O diretório de presença PeerJS conta outros perfis disponíveis na rede compatível com a versão atual, incluindo quem está no menu ou procurando partida e excluindo perfis ocupados. Um navegador coordena temporariamente o diretório, que não é um servidor autoritativo; após a saída do coordenador, uma nova eleição ocorre. O contador pode ficar temporariamente indisponível. A busca prioriza ranques iguais, depois amplia a distância permitida em um nível a cada cinco segundos, preferindo o inferior em caso de empate de distância. Se o diretório estiver indisponível, retorna à fila geral. O limite total permanece 60 segundos. A pontuação continua salva localmente, sem proteção contra adulteração.

## Beta 3.4.6

Interface ranqueada compacta, com sete brasões vetoriais exclusivos, barra de progresso sem pontos visíveis, contador de disponibilidade e deck de Aventura em tamanho discreto. Layout adaptado à orientação horizontal no celular. Regras de pontuação e busca preservadas.

## Beta 3.4.7

Corrige o arraste de cartas da mão nas partidas online: mouse e toque utilizam o mesmo gesto visual, com indicação de destino e validação da carta e do turno pelo árbitro da partida. O arraste nativo permanece disponível nos modos locais. Atualiza protocolo e cache; ambos os jogadores devem usar a mesma versão.

## Beta 3.4.8

Abandono de partida online: pausa de até 60 segundos com contagem regressiva, retorno voluntário ou reconexão automática. Após o prazo, o jogador identificado como ausente perde, e o outro vence; o histórico e a pontuação ranqueada são atualizados uma vez por partida. A saída antes da batalha não gera penalidade. Um registro local permite recuperar a penalidade após reabrir o aplicativo e tentar reconectar como convidado se o anfitrião continuar ativo. Como o árbitro está no navegador do anfitrião e não há servidor autoritativo, fechar/recarregar a aba do anfitrião impossibilita restaurar seu tabuleiro; falhas de rede simultâneas também podem causar resultados divergentes entre clientes. Testes reais entre dispositivos ainda são necessários.

## Beta 3.4.9

Nova expansão Nimbélia — Reino das Nuvens: Rainha sem habilidade e sete criaturas básicas com um golpe simples cada. Aprendiz de Silvavento pertence a Aelthar e Feiticeira das Marés a Maressa. As dez artes originais são armazenadas em ilustracoes/ e incluídas no cache offline. Novas criaturas disponíveis no Livre · Expandido e em recompensas de chefes da Aventura; Nimbélia segue o desbloqueio de Reis pela história. Sem habilidades, títulos ou efeitos individuais novos.


## Beta 3.4.10

Nira, Pequena Errante evolui para Nira, Guardiã do Desfiladeiro. Caçada Noturna é Magia e Condutor das Dunas é Ferramenta: ambos têm efeito pendente e não podem ser ativados até sua definição; foram retirados do deck da IA de Nimbélia, substituídos por Cavaleiro Lebre e Energia Terrestre. Nerissa, Druida das Marés mantém seu elemento Mares. Patrulheiros Élficos e Espinho, Guarda Élfico passam a Arcana, inclusive o custo elemental dos golpes. Energias dos três decks élficos ajustadas. IDs, artes, raridades, vida e dano das criaturas preservados.


## Beta 3.4.11

Três cartas de Nimbélia — Reino das Nuvens: Vila das Dunas (Local raro), Orbes Extraviados (Item comum) e Reprimenda da Capataz (Magia comum). Artes originais em WebP e cache offline atualizado. Efeitos pendentes: não podem ser ativadas e não integram o deck de batalha da IA até definição das mecânicas. Disponíveis no cadastro da expansão.


## Beta 3.4.12

Todas as cinco criaturas da expansão de Nimbélia — Reino das Nuvens são Terrestres e exigem exclusivamente Energias Terrestres nos golpes, preservando quantidade de energias, dano, HP, recuo, raridade e evolução. A Caravana das Nuvens usa 32 Energias Terrestres, mantendo 56 cartas. Cavaleiro Lebre permanece como apoio de outra expansão, com seu custo original Incolor pagável por Energia Terrestre. Nenhuma mudança nas cartas de suporte.


## Beta 3.4.13

Nove artes originais do usuário para a expansão Nagara — Presas Venenosas: sete substituições (Escamas Renovadas, Transfusão Tóxica, Serpente Venenosa, Serpente Coral, Serpente Alquimista, Mamba Negra e Nagara) e duas novas evoluções Arcanas: Guardiã das Presas, de Serpente Venenosa, e Górgona das Dunas, de Ovos de Serpente (alternativa à Mamba Negra). As novas evoluções têm apenas golpes de dano, sem habilidades adicionais; as cartas antigas mantêm suas mecânicas. Novas cartas no catálogo, cache offline e decks selecionados da IA. Versão online atualizada.
