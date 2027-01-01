# Sincronização do portal existente — Firebase Spark

Não substituir o portal arcanedeck.com.br. Não ativar Blaze nem Pix real. Este adaptador é exclusivamente de leitura; o jogo continua gravando o save atual, sem mudança de versão do cliente, regra de segurança, sessão ativa ou migração de dados.

## Aplicar no editor do portal existente

Copiar portal-sync.mjs para os arquivos locais do site (não depender de GitHub público ou CDN). Preservar todas as páginas, estilos, idioma e o login Google atual. Usar a mesma instância Firebase do projeto **arcaedeck**, nunca o projeto de teste Pix. Substituir a leitura única de perfil e dados fictícios por esta inscrição:

```js
import { watchPlayer } from './portal-sync.mjs';
// auth e db: instâncias já inicializadas pelo portal.
// onAuthStateChanged, onSnapshot e doc: funções do SDK modular Firebase.
const unsubscribe = watchPlayer({auth,db,onAuthStateChanged,onSnapshot,doc},
 ({status,profile}) => {
   // Atualize os componentes existentes: nome, gold, trophies,
   // arena.number/name, collection.unique/total/finishes/cards,
   // decks/trainingDecks, activeRogueDeck/activeTrainingDeck,
   // cardBacks, deckBoxes, revision, updatedAt.
   // Use textContent / escaping do framework, nunca HTML bruto.
   // Sem perfil, limpar imediatamente os dados anteriores.
   // Só status synced significa confirmação da nuvem;
   // cached/pending devem indicar que o dado não está confirmado.
   // no-profile: orientar a abrir o jogo e criar o perfil.
   // Não criar ou editar players pelo portal.
 });
 // chamar unsubscribe quando a página desmontar.
```

Não compartilhar token via URL, postMessage ou iframe. O mesmo UID Google é o vínculo de identidade; sessões Auth de domínios diferentes são independentes e podem exigir novo login. Não usar e-mail/apelido como ID. Não criar novo perfil ao abrir o site. Não modificar activeSession, payload, revision ou saldo a partir do portal. Os dados do save são legados e não são prova de saldo autoritativo; compras reais continuam bloqueadas.

## Testes

```sh
node --test tests/portal-sync.test.mjs
```

Teste real indispensável: login Google da mesma conta no jogo e site, confirmar o mesmo UID, nome e saldo; manter perfil aberto e ganhar/gastar moedas fictícias no jogo, adquirir carta/cosmético e editar deck, confirmar revisão/valores no site depois do save; testar logout/troca de conta, perda de rede, reconexão, nome alterado e reset somente em conta descartável. Verificar que abrir o site não expulsa a sessão do jogo. Verificar que outro UID não lê o documento. Nunca apagar dados reais para testar.

Spark tem limites de leitura; escutar apenas enquanto o perfil está aberto e cancelar no fechamento. Não habilitar persistência de Firestore no portal sem política de privacidade e limpeza do cache. Não implantar este branch no Firebase de produção como se fosse o site; o portal é hospedado separadamente.
