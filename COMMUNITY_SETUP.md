# Módulos exclusivos do portal oficial (arcanedeck.com.br)

**Não publicar no jogo, não acrescentar menu ao aplicativo nem alterar index.html do jogo.** Esta branch é apenas área de preparação dos arquivos que serão transferidos ao editor do site separado, ChatGPT Sites. O portal deve conservar as páginas e estilos existentes e incluir duas abas: Comunidade e Sugestões.

## Comunidade

Editor com catálogo normal clonado do jogo, não lê nem escreve players/{uid}, progresso, moedas ou coleção particular. O login Google do portal autoriza publicações e votos, mesmo sem perfil criado no jogo. O autor escolhe apelido público, sem vínculo com o apelido do jogo. A conta Google verificada permite um voto alterável por deck, sem voto próprio. Like Like +2, Like +1, Dislike −1. Top 50 pela soma de votos, não pela taxa de vitórias. PDF A4 com o mesmo exportador do jogo.

## Gerar distribuição independente para o site

No checkout de desenvolvimento desta branch, com Node e Playwright:
```sh
npm install --no-save playwright
npx playwright install chromium
node --test tests/community.test.mjs
node scripts/build-community.mjs
node scripts/export-portal-community.mjs
```
O último script usa o catálogo e renderizador originais somente durante a geração, e cria portal-dist com faces estáticas, estilos, imagens, editor, exportador PDF e sugestões. **Somente a saída portal-dist deve ir ao portal**, não community.html da raiz (fonte de geração), nem a pasta do jogo. Revisar avisos de recursos e testar o resultado antes de publicar. Regerar quando o catálogo mudar. O exportador ainda não foi executado em navegador neste chat.

Copiar a saída para o site oficial, adaptar aos estilos e navegação existentes, e linkar community.html e suggestions.html, preservando ?lang=en para inglês. Usar o Firebase Auth já configurado no portal (configuração do projeto arcaedeck), autorizar o domínio do site e publicar apenas as novas regras da comunidade após revisão no Emulator, sem substituir regras atuais de outras funcionalidades. Não há necessidade de Cloud Functions nem Blaze. A mesma infraestrutura Firebase não significa que exista compartilhamento de progresso; os documentos communityDecks e votes ficam isolados.

## Sugestões

Formulário PT-BR/EN: apelido opcional, categoria, título, descrição, botão para abrir mensagem no aplicativo de e-mail e copiar mensagem. Destino: Mobspawngames@gmail.com. O visitante confirma o envio no próprio cliente de e-mail. Não há entrega automática no backend, nem coleta das mensagens no Firestore. Para envio direto sem aplicativo de e-mail, integrar um serviço de formulário com verificação de destinatário, proteção anti-spam e política de privacidade em etapa posterior.

## Testes e segurança pendentes

Validar o PDF, catálogo completo e aparência em desktop e celular. Testar regras no Emulator: criação, autor falso, voto duplicado, troca de voto, concorrência, placar adulterado, auto-voto e isolamento de players. Regras restringem estrutura e transições de votos, mas não validam integralmente a legalidade de todos os IDs/quantidades dos decks; a interface filtra os inválidos. Antes de abrir ao público, completar a validação, moderação e proteção de spam. UID e apelido público do autor aparecem nos documentos públicos, não o e-mail. Não usar placar para recompensas.

O editor do ChatGPT Sites não está acessível por meio do conector GitHub. A publicação final deve ser feita no projeto original do site. Nenhuma alteração foi implantada no jogo nem no portal.
