# Google login and cloud save
Firebase project arcaedeck; Google provider enabled; authorized origin leonardosantosmartins.github.io; default Firestore in southamerica-east1. Rules in firestore.rules match the console configuration. The browser Firebase config is public, not an admin credential.

The account gate starts before gameplay and loads beta.js only after a valid Google session and server-confirmed save. On a first account without a cloud save, the user may explicitly import the old browser save once; original legacy keys remain unchanged. Cloud saves are revisioned in players/{uid}; a local per-account outbox retains unconfirmed changes and avoids silently overwriting another device. Sign-out flushes outstanding writes. Network access is required at startup. In-session connectivity failures retain the outbox. Conflict copies are preserved in localStorage under arcane.account.conflict.<uid>.<timestamp>. No automatic merge. Cloud document size is capped at 900000 UTF-8 bytes; larger saves require later sharding.

Rank, online profile, nickname, history, coins, collection, decks, run, pass and boosters travel with the save. Match journals remain device-local. The owner-only Firestore rules isolate users but do not provide authoritative economy or anti-cheat. Existing peer-to-peer games are still client-authoritative. Do not trust balances for real-money purchases.

Manual acceptance: sign in with Google in regular Chrome (not an embedded webview), verify players/{uid} is created; migrate a local save; buy a pack and wait for sync; open another browser with the same account; verify cards/coins/decks/rank; test another account isolation, logout, connection loss, concurrent devices, and old service worker update. Never publish real player data or Firebase admin keys. No live Firebase sign-in or browser test was performed by the code agent.

## Xbox / redirect login (Firebase Hosting)

The existing GitHub Pages site runs on leonardosantosmartins.github.io; Firebase Auth uses arcaedeck.firebaseapp.com. A browser that blocks third-party storage can return from Google with no authenticated session. Popup and redirect attempts on GitHub Pages cannot guarantee compatibility. Firebase recommends using the same origin for the site and auth helper: https://firebase.google.com/docs/auth/web/redirect-best-practices.

The repository now includes a hosting-only firebase.json for the existing project. It retains event-server/calendar.mjs (the only public event module), excludes server implementation/tests and rules, and does not change authentication providers, Firestore rules, account UID or save path. Existing GitHub Pages deployment is unchanged.

From an up-to-date local checkout, with Node/npm and Git installed, authenticate using an account authorized to deploy Hosting for the arcaedeck project:

```powershell
git pull origin main
npx firebase-tools login
npx firebase-tools deploy --only hosting --project arcaedeck
````

If the CLI reports that Hosting is not set up, enable Hosting in the Firebase console for the existing arcaedeck project; do not create a new project or overwrite the committed configuration with firebase init. Verify the default site ID and the authorized domain arcaedeck.firebaseapp.com. Open https://arcaedeck.firebaseapp.com/ (not the web.app alias) and test Entrar sem pop-up on Xbox. The authDomain already matches this address; Google uses the existing Firebase handler. Keep the current GitHub URL working for other players. The same Google account should load the same cloud save. Sync pending progress on the previous device first. A new origin has separate local settings and outbox; no automatic transfer of unconfirmed local progress.

Hosting is not deployed by the GitHub commit. The owner must complete the CLI deployment. Do not post tokens, credentials, or login links in chat. Check Hosting usage limits in the Firebase console. Repeat Hosting deploy for future versions used on the Xbox. Manual verification of Google login and gameplay on the console is pending.

## Beta 6.2.14: convidados e recuperação
Convidado usa arcane.guest.save.v1 no navegador, sem autenticação Firebase; jogo local e treinamento disponíveis. Online exige conta Google. Vinculação pelo menu Meu progresso; importa somente para perfil inexistente confirmado pelo servidor, com consentimento. Perfil existente e cópias locais são preservados. Criar outra conta permite escolher um e-mail diferente; não redefine perfil existente nem contorna regras. Se um perfil previamente usado não existir, oferece criação de novo após confirmação. Erro de permissão não significa ausência: mantém a conta e oferece convidado. DEV exige UID Google autorizado e artDeveloper no servidor; regras inalteradas. Teste Xbox/Firebase real pendente.

## Reiniciar progresso (Beta 6.7.6)
A transação substitui o save, gira sessão e escritor, remove permanentName e exclui somente a reserva de nome do mesmo UID. Preserva a conta Google e campos de servidor protegidos (eventos, inventário exclusivo e permissões DEV). O jogador escolhe nome novamente e recebe o tutorial. Convidados removem apenas seu save local.

O responsável pelo Firebase deve publicar as regras antes do reset Google funcionar:
```powershell
git pull origin main
npx firebase-tools deploy --only firestore:rules --project arcaedeck
```
Até lá as regras antigas recusam a transação inteira. Testar em conta descartável, incluindo outra aba antiga, reserva do nome liberado por outra conta e tentativas de excluir reservas de terceiros. Não apagar documentos manualmente. A implementação não foi testada no Firebase real.

## Beta 6.7.10 — exclusão integral dos dados de jogo
A nova transação substitui o documento players/{uid}, remove todos os campos antigos de jogo (inclusive eventos e ressonâncias nele armazenados) e libera o nome. Mantém apenas metadados de sincronização, permissão administrativa artDeveloper se existente e o login Google. Remove outbox, backups e journals locais identificados como pertencentes ao duelista; não apaga saves de outras contas.
**É obrigatório publicar novamente firestore.rules** com `npx firebase-tools deploy --only firestore:rules --project arcaedeck`. Se as regras antigas estiverem ativas, a exclusão é recusada atomicamente. O servidor SQLite de eventos ainda está desativado no cliente (endpoint=null); foi adicionado resetProgress autenticado para purgar registros por UID, mas a integração coordenada com a exclusão Google e o deploy do serviço são requisitos antes de ativá-lo. Não anunciar exclusão global do inventário separado até validar a integração. Não há acesso administrativo ao Firebase neste agente.

## Beta 6.7.10 — alterar nome sem perder progresso
Em Configurações > Dados da conta, Alterar nome troca a reserva do nome antigo pela do novo na mesma transação Firestore, mantendo coleção, UID, perfil de jogo, troféus e demais campos. Nomes ocupados são rejeitados sem liberar o antigo. Mudança apenas de maiúsculas conserva a reserva existente. Convidados alteram o nome local. O responsável deve publicar as regras atualizadas com `npx firebase-tools deploy --only firestore:rules --project arcaedeck`. Validar no emulador/servidor com dois UIDs, nome ocupado, nome liberado, troca de caixa, sessão concorrente e reset. A publicação das regras e testes reais não foram realizados pelo agente.

### Beta 6.7.17 — reset integral

O novo payload não mescla o anterior: pontos/resgates/bônus do Passe de Batalha, variantes, troféus, histórico, essências, caixas e demais recompensas reiniciam. Deck inicial normal e 60 moedas são recursos de um novo jogador. Campos de eventos no documento do jogador são removidos pela substituição integral. O endpoint oficial de eventos continua nulo; o banco externo não pode ser limpo pelo cliente atual. Antes de ativar eventos, integrar a purga autenticada e testar a remoção remota. Executar `node tests/reset-progress.js` e testar Google com regras publicadas e convidado. Preferências de áudio/controles/qualidade são do dispositivo.


## Beta 6.7.29 — segunda conta DEV
A identidade original por hash de UID permanece autorizada. A segunda identidade exige e-mail Google verificado, correspondente ao e-mail do provedor Google autenticado e ao hash permitido no cliente. Para qualquer uma delas, um administrador do Firebase deve definir `artDeveloper` como booleano `true` em `players/{uid}`. O campo não pertence ao JSON `payload`; as regras atuais impedem que o próprio jogador o altere. A revogação é feita alterando o campo para `false`. Essa autorização é apenas para recursos DEV no jogo; não concede acesso IAM, console Firebase ou GitHub. Não foram feitas alterações no Firestore nem nas regras.
