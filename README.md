# Arcane Deck · Beta

[Jogar no navegador](https://leonardosantosmartins.github.io/ArcaneDeck-/)

Em **Jogar → Online → Casual Privado**, crie uma sala e compartilhe o código de seis caracteres. O convidado entra pelo mesmo menu. Cada um escolhe seu deck Livre e marca **Pronto**. O anfitrião inicia a partida. Fechar a aba do anfitrião encerra a sessão.

O canal de dados usa WebRTC com o PeerJS 1.5.5 distribuído com o jogo (licença em peerjs-LICENSE.txt), sinalização pública e a configuração ICE padrão da biblioteca. A disponibilidade do serviço de retransmissão público pode variar. Redes restritivas podem impedir a conexão. Não há servidor TURN próprio. Use apenas com pessoas de confiança. O anfitrião recebe os dois decks, processa as regras e envia ao convidado apenas a perspectiva dele. O modo privado não concede recompensas.

Use **Configurações → Instalar Arcane Deck** em um navegador compatível. No iPhone, use Compartilhar no Safari e Adicionar à Tela de Início. Aguarde o carregamento inicial com internet para o cache dos modos locais. O progresso depende do armazenamento deste navegador, perfil e origem. O aplicativo instalado pode ter armazenamento separado. Não limpe os dados do site se quiser conservar o progresso.

## Manutenção

- Antes de publicar mudanças, incremente a versão do cache em sw.js e a versão do protocolo em beta.js. Inclua novos recursos locais no cache.
- Para testar localmente, sirva o diretório pai por HTTP, abra o jogo em localhost e defina ARCANE_URL com o endereço completo, incluindo a barra final.
- Com Playwright para Python e Chromium instalados, execute `python tests/smoke.py` na raiz. Para incluir duas sessões com o serviço real de sinalização, defina ARCANE_WEBRTC=1. Os testes usam perfis descartáveis.

# Arcane Deck — Coleção, Run e loja

Extraia a pasta inteira e abra **index.html** no Chrome ou no Edge. O jogo funciona offline. Mantenha juntas as pastas de arte, estilos e scripts.

## Como começar

1. Contas novas recebem duas cópias de 10 monstros diferentes sorteados entre os 14. Os dois Reis estão disponíveis e as seis energias são ilimitadas. O deck começa vazio. Se você já tem um deck salvo, pode continuar a usá-lo.
2. Em **Coleção e deck**, escolha o Rei. Clique nas cartas para montar um deck de 40 a 60 cartas. O Rei fica fora da contagem. Para começar, você pode escolher os 20 monstros recebidos e 20 energias compatíveis com os ataques deles.
3. O número **1/2** indica uma cópia disponível de duas. Clique em uma carta do deck para retirar uma cópia. Quando todas estiverem equipadas, a carta escurece no inventário e o clique abre a inspeção. Cada carta admite até quatro cópias no deck, exceto energias.
4. **Partida livre** é um treino contra uma cópia do seu deck. Não concede ouro nem cartas e mantém a Run pausada. Não há distribuição automática de conjuntos após vitórias.

## Run e recompensas

O mapa permite escolher eventos e inspecionar as recompensas. Em **Editar deck**, equipe manualmente as cartas obtidas. Essa edição vale só para a Run. O botão **Menu** no mapa pausa o progresso. Use **Continuar Run** para voltar.

As três batalhas concedem 10, 30 e 50 moedas. Fenrir, o único chefe, concede 200. Antes de conversões, uma Run completa rende 290 moedas. O saldo da Run é temporário.

| Encerramento | O que fica |
|---|---|
| Abandono confirmado ou substituição da Run | A coleção e a carteira permanentes anteriores. Todas as recompensas temporárias se perdem. |
| Derrota | Até três cartas escolhidas, inclusive cópias repetidas. A seleção fica salva até a confirmação. O ouro da Run se perde. |
| Vitória sobre o chefe | Todas as cartas e moedas da Run, inclusive as conversões. O deck principal continua como estava. |

## Loja e pacotes

O **Pacote do Uivar** custa 50 moedas e o **Pacote dos Guardiões Selvagens** custa 80. Clique em **Ver as cartas** para consultar cada grupo e quantas cópias possui. A loja usa o saldo permanente. No mapa, os mesmos pacotes são recompensas do evento.

Cada pacote entrega três sorteios independentes. Cada posição tem 80% de chance de Comum, 18% de Raro e 2% de Ultra Raro. As cartas de uma mesma raridade têm chances iguais dentro do pacote e podem se repetir.

Cada carta recebida soma uma cópia. A partir da quinta, cada excedente rende 5 moedas. A tela de abertura identifica as conversões. Durante a Run contam também as cópias temporárias. Se uma compra preencher uma vaga ocupada por uma carta temporária, o excedente temporário vira 5 moedas da própria Run.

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

Use o mesmo navegador, perfil e origem da versão antiga. A disponibilidade de dados em arquivos locais depende das permissões do navegador. Um endereço web e o arquivo local usam armazenamentos separados. Use **Exportar save** e **Importar save** para transferir o progresso entre instalações desta versão. A importação pedirá confirmação e manterá uma cópia local da versão anterior.

Consulte [arquivos e testes](documentacao/ENTREGA.md) para detalhes técnicos.
