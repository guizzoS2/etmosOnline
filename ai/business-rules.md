# Business Rules — Etmos Online

Fonte: código em `src/`, `firestore.rules`, serviços Firestore. Atualizado na auditoria do repositório.

---

## 1. Domínio e papéis

| Papel | Identificação | Acesso |
|-------|---------------|--------|
| **Visitante** | Sem `auth` | `/`, `/login`, `/register`, `/forgot-password` |
| **Usuário** | Doc em `users/{uid}`; **não** existe em `admins/{uid}` | Rotas `RegularUserRoute` |
| **Admin** | Doc em `admins/{uid}` → flag runtime `user.isAdmin` | Rotas `/admin/*` apenas |

- Login **unificado** em `/login`. Pós-login: admin → `/admin/overview`; user → `/dashboard`.
- Admin **não** acessa dashboard/campanhas de jogador (`RegularUserRoute` redireciona).
- Usuário **não** acessa `/admin` (`AdminOnlyRoute`).

---

## 2. Autenticação e sessão

### 2.1 Registro (`signUp`)
1. Email deve estar na `whitelist` com `isActive === true`.
2. Cria Auth (Firebase) + doc `users/{uid}` + doc `userLimits/{uid}` com defaults de `systemConfig/limits` (fallback 5 personagens / 3 campanhas).
3. `displayName` inicial = parte local do email (register) ou informado.

### 2.2 Login (`signIn`)
1. Se existe `admins/{uid}` → sessão admin (`isAdmin: true`); **sem** checagem de whitelist.
2. Senão: whitelist ativa obrigatória; senão `signOut` + erro.
3. Lê `users/{uid}`: se `isActive === false` → `signOut` + erro “conta desativada”.
4. Merge `lastLoginAt` / `updatedAt` no doc do usuário.

### 2.3 Sessão (AuthContext)
- Inatividade: **1h**; aviso **5 min** antes (`SessionWarningModal`).
- Limite absoluto: **24h** → logout forçado.
- `extendSession` / dismiss warning reinicia timers.

### 2.4 Recuperação de senha
- `sendPasswordResetEmail` (cliente Firebase). Usado também no painel admin (“Resetar Senha”).

---

## 3. Whitelist

- Coleção: `whitelist/{id}` — `{ email, addedBy, addedAt, isActive }`.
- Gate de **registro e login** de usuários comuns.
- Soft-remove no admin: `isActive: false` (e/ou remove da UI local).
- Duplicata de email: bloqueada na UI do admin antes do `setDoc`.
- Leitura Firestore: **pública** (`allow read: if true`) para validar pré-auth.

---

## 4. Limites de uso

| Fonte | Campos |
|-------|--------|
| `systemConfig/limits` | `defaultCharacterLimit`, `defaultCampaignLimit` |
| `userLimits/{userId}` | `characterLimit`, `campaignLimit` (+ metadados admin) |

- Ao criar conta: copia defaults do sistema para `userLimits`.
- Dashboard bloqueia create se `count >= limit` (personagens / campanhas como GM).
- Fallback hardcoded: **5** / **3** se docs ausentes.
- Admin pode alterar defaults globais e (historicamente) limites por usuário; KPIs admin usam esses valores.

---

## 5. Entidades principais — ciclo de vida

### 5.1 User (`users`)
- Criado no register.
- Campos usados: `email`, `displayName`, `photoURL?`, `createdAt`, `updatedAt`, `isActive?`, `lastLoginAt?`.
- Desativação admin: `isActive: false` (não desabilita Auth Admin SDK — soft gate app-side).

### 5.2 Character (`characters`)
- Owner: `userId`. Opcional `campaignId`, `isNPC`.
- Create/update/delete via `characterService`.
- Limite: contagem por `userId` vs `userLimits.characterLimit`.
- Ficha: atributos Alma/Corpo/Mente, fadiga/ferimentos, marcos, conceito, habilidades, `selectedCards` / `activeCards` (sistema de magia).

### 5.3 Campaign (`campaigns`)
- `gmId` = dono; `playerIds[]`; opcional `npcIds`, `creatureIds`, `status` (`planning|active|completed|paused`).
- Campos de mural: `isPublic`, `maxPlayers`, `currentPlayersCount`, `requirements` (+ `description`/`imgUrl`).
- Solicitações: coleção `campaign_requests` (`pending|accepted|rejected`); aceite via `runTransaction` (vagas).
- Chat DM: `chats` + `chats/{id}/messages` (limit 50); tipos `text|campaign_invite|character_share|creature_share`.
- Create: qualquer auth (rules); UI exige limite de campanhas do GM.
- Chat de mesa: subcoleção `campaigns/{id}/messages` (rules) **e** também `chat_messages` top-level no service (legado).
- Magia de mesa: `gmCards`, `magicCardBoards`.

### 5.4 Creature / Bestiário (`creatures`)
- CRUD + votos (`upvotes`/`downvotes`, arrays `upvotedBy`/`downvotedBy`) via `creatureService` + `runTransaction`.
- Privacidade: `isPrivate`; favoritos: `favoritedBy`.
- **Gap crítico:** `firestore.rules` **não** define `creatures` → cai no deny default.

### 5.5 Enemy (`enemies`)
- Service existe; ligado a `campaignId`.
- **Gap:** sem match em `firestore.rules`.

### 5.6 Admin (`admins`)
- Doc `{ id, email, role: 'admin', createdAt, updatedAt }`.
- Criação: `createAdminAccount` (app Firebase secundário), feita por um admin no painel. O primeiro admin é criado à mão no console do Firebase (documento `admins/{uid}`).
- Rules: só o próprio `adminId` lê/escreve o próprio doc (criação de **outro** admin pode falhar nas rules se quem escreve não for o uid do doc — operação atual escreve `admins/{newUid}` autenticado como secondary user → OK no momento da create).

---

## 6. Firebase — regras e consultas

### 6.1 Coleções cobertas em `firestore.rules`
`users`, `campaigns`, `characters`, `campaigns/{id}/messages`, `campaign_requests`, `chats`, `chats/{id}/messages`, `whitelist`, `admins`, `userLimits`, `systemConfig`.

### 6.2 Gaps de rules (default deny)
- `creatures`
- `enemies`
- `chat_messages` (top-level usado em `chatService`)
- Storage: **não há** `storage.rules` no repo; `firebase.json` só declara Firestore + Hosting.

### 6.3 Índices
- `firestore.indexes.json`: **vazio** (`indexes: []`).
- Queries com `where('email', '!=', ...)` (admin users) e compostos podem exigir índices compostos em produção.

### 6.4 Padrão de queries (services)
- `characterService` / `campaignService`: `where('userId'|'gmId'|'playerIds', ...)` + `getDocs` / listeners.
- Admin `useAdminData`: carrega **coleções inteiras** (`users`, `characters`, `campaigns`, `userLimits`, `admins`) em paralelo após `systemConfig/limits` (evita race de defaults).
- Creature votes: `runTransaction`.

### 6.5 Hosting
- SPA rewrite `**` → `/index.html` (`firebase.json`).

---

## 7. KPIs / métricas (Admin Overview)

Calculados client-side em `OverviewDashboard` / `useAdminData`:

| KPI | Cálculo |
|-----|---------|
| Usuários | `users.length` (exclui hardcode `admin@etmos.com` na query) |
| Ativos / Inativos | `isActive !== false` vs `false` |
| Personagens | soma `characterCount` (docs `characters` por `userId`) |
| Campanhas | soma `campaignCount` (docs `campaigns` por `gmId` apenas) |
| Admins | users cujo `uid` ∈ `admins` |
| Top N | sort por `characterCount` / `campaignCount` (barras SVG) |

Metadados de detalhe de usuário: `lastLoginAt` (ou `updatedAt`), última campanha/personagem por `createdAt`/`updatedAt` + nome.

---

## 8. Permissões de produto (resumo)

| Ação | Quem |
|------|------|
| Register / Login user | Whitelist ativa |
| CRUD próprio user/character | Owner |
| Ler characters da campanha | GM da campanha (rules) |
| Escrever campanha | GM |
| Ler campanha | GM ou `playerIds` |
| Mensagens subcoleção | Participantes |
| Whitelist write | Admin (`admins/{uid}` exists) |
| userLimits write / systemConfig write | Admin |
| systemConfig / userLimits read | Auth (limits: self ou admin) |
| Painel `/admin/*` | `isAdmin` runtime |
| Desativar user / purge content / reset pwd | Admin UI + confirmação |

---

## 9. Sistema de magia (produto)

- Partículas em `/public/img/particulas/{funcoe|objeto|caracteristica|complemento}/*.png`.
- Dados: `src/lib/magicCardsData.ts`; paths via `imageUtils` / `MagicCardsDrawer`.
- Ordem canônica de feitiço: **Função → Objeto → Característica** (+ complemento).
- Landing demo: leque + flip cards com `Particular em Branco.png`.

---

## 10. Inconsistências conhecidas (negócio/infra)

1. `AdminContext` paralelo ao fluxo `AuthContext` + admin modular — pouco/ nenhum uso no shell atual.
2. Chat: dual path (`messages` subcollection vs `chat_messages`).
3. Rules omissas para `creatures` / `enemies` / `chat_messages` / Storage.
4. Admins collection rules restringem write ao próprio uid — listagem admin de todos os admins na UI depende de permissões efetivas do ambiente.
5. Contagem de campanhas no admin = só GM, não participação como player.
