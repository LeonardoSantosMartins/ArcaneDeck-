# Comunidade · Arcane Deck

Página community.html, responsiva, PT-BR/EN (as cartas mantêm os textos do jogo). Catálogo sem fichas geradas em combate, todas as cartas jogáveis no acabamento normal, Rei separado, 40–60 cartas, máximo quatro cópias salvo energias básicas. Não concede cartas ou moedas. O PDF usa o mesmo DeckPDF.generate e cardHTML do jogo (A4, 9 por página, 63 × 88,2 mm). Prévia de cartas, filtros, edição e cópia de um deck publicado para o editor.

## Votos e ranking

Like Like +2, Like +1, Dislike −1. Um voto por UID Google verificado por deck, alterável, sem voto no próprio deck. Autor e deck são imutáveis. Os contadores são atualizados junto com o documento do voto em uma transação, e regras conferem a diferença de cada contador e a pontuação. Top 50 ordenado por pontuação, não por taxa de vitórias. Não é uma estatística competitiva oficial. O Firestore Spark permite esse fluxo sem Cloud Functions; cotas de uso continuam aplicáveis.

## Implantação (não realizada)

1. Revisar o PR e executar node --test tests/community.test.mjs.
2. Validar o editor e o PDF no navegador, e executar testes das regras no Firestore Emulator com dois UIDs, tentativas de alterar placar diretamente, voto sem transação, voto duplicado, auto-voto, alteração de autor, e payload adulterado. As regras atuais restringem formato/valores, mas não verificam integralmente IDs e legalidade de decks contra o catálogo; a interface filtra decks inválidos. Antes de abertura pública, completar validação autoritativa/moderação, proteção de spam e política de privacidade. UID do autor é visível nos documentos públicos, não email. Administrador pode remover conteúdo abusivo; remoção deve considerar votos órfãos. Não usar ranking como fonte de recompensas.
3. Após revisão, publicar arquivos no Hosting do jogo e publicar as regras de Firestore revisadas no projeto arcaedeck, preservando as demais regras. Não implantar Cloud Functions. Não ativar Blaze para esta feature.
4. No editor do portal oficial arcanedeck.com.br, adicionar aba Comunidade com link para a URL hospedada de community.html; propagar ?lang=en quando em inglês. O código do portal separado não está neste repositório. Login Google em origens diferentes pode exigir nova autenticação, mas a conta e o UID são os mesmos. O leitor de perfil não assume a sessão de jogo.
5. O snapshot community.html foi gerado do index.html atual para reaproveitar catálogo, renderizador e estilos sem iniciar a rotina account.js nem gravar progresso. Regenerar com o comando node scripts/build-community.mjs sempre que o catálogo ou renderer mudar. Testar no navegador antes de publicar. Esta branch não altera versão ou cache do cliente do jogo porque não altera o cliente publicado.

Teste manual: jogador A publica; jogador B dá Like Like, troca por Dislike, depois Like; placar muda +2 → −1 → +1. Jogador A não vota no próprio deck. PDF deve mostrar apenas normais. Verificar mobile, login, logout, ausência de alterações em players/{uid}, cotas e erros de conexão.
