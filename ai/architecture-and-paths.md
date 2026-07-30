# Architecture & Paths — Etmos Online

## 1. Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 3 + PostCSS
- Firebase Auth / Firestore / Storage (client SDK)
- React Router 7
- Hosting SPA (`firebase.json` → `dist`)

Entry: `src/main.tsx` → `App.tsx` → `BrowserRouter` + `AuthProvider` + `AdminProvider` + `AppRoutes` + `SessionWarningModal`.

---

## 2. Rotas / telas

| Path | Página | Guard |
|------|--------|-------|
| `/` | `src/pages/NewLanding.tsx` | Público |
| `/login` | `src/pages/NewLogin.tsx` | Público |
| `/register` | `src/pages/NewRegister.tsx` | Público |
| `/forgot-password` | `src/pages/NewForgotPassword.tsx` | Público |
| `/admin` | → redirect `overview` | Admin |
| `/admin/overview` | `AdminOverviewPage` | Admin |
| `/admin/users` | `AdminUsersPage` | Admin |
| `/admin/whitelist` | `WhitelistPanel` | Admin |
| `/admin/system` | `SystemLimitsForm` | Admin |
| `/admin/create-admin` | `CreateAdminPanel` | Admin |
| `/dashboard` | `NewDashboard.tsx` | User |
| `/profile` | `NewProfile.tsx` | User |
| `/characters/new` | `NewCharacterSheet.tsx` | User |
| `/characters/:characterId` | `NewCharacterSheet.tsx` | User |
| `/campaigns/:campaignId` | `NewCampaign.tsx` | User |
| `/campaigns/:campaignId/manage` | `NewCampaignManage.tsx` | User |
| `/campaigns/:campaignId/creatures/:creatureId` | `CampaignCreatureSheet.tsx` | User |
| `/bestiary` | `NewBestiary.tsx` | User |
| `/bestiary/new` | `NewCreatureForm.tsx` | User |
| `/bestiary/:id` | `NewCreatureSheet.tsx` | User |
| `/bestiary/:id/edit` | `NewCreatureForm.tsx` | User |
| `*` | `SmartRedirect` → login / admin / dashboard | — |

Router: `src/routes/index.tsx`.

---

## 3. Inventário de modais / overlays

| Componente / estado | Onde |
|---------------------|------|
| `SessionWarningModal` | `src/components/SessionWarningModal.tsx` (global App) |
| `Modal` (genérico) | `src/components/Modal.tsx` |
| Create Campaign / Character / Delete Character | `NewDashboard.tsx` |
| Delete campaign, Add Creature, Create NPC, Add NPC list | `NewCampaignManage.tsx` |
| `AvatarSelectionModal` | `src/components/AvatarSelectionModal.tsx` (Profile) |
| Magic particles drawer | `MagicCardsDrawer.tsx`, `ui/MagicDrawer.tsx` |
| Card select drawer (campanha) | `NewCampaign.tsx` (componente interno `isOpen`) |
| `UserDetailModal` | `src/components/admin/UserDetailModal.tsx` |
| `ConfirmActionModal` | `src/components/admin/ConfirmActionModal.tsx` |
| Flip / demos Landing | não modais; seções inline |

---

## 4. Fluxo de dados (alto nível)

```
UI (pages/components)
  → hooks (useAuth, useAdminData, useAutoSave, useReauthentication)
  → contexts (AuthContext, AdminContext†)
  → services (firestore.ts, firestore/creatureService.ts, adminActions.ts)
  → Firebase Auth + Firestore (+ Storage SDK init)

† AdminContext ainda montado em App; painel admin atual usa AuthContext + AdminDataContext.
```

Coleções Firestore usadas no código:  
`users`, `admins`, `whitelist`, `userLimits`, `systemConfig`, `characters`, `campaigns`, `campaigns/{id}/messages`, `chat_messages`, `creatures`, `enemies`.

---

## 5. Árvore de pastas críticas

```
etmos/
├── ai/                          ← contexto para IAs (este diretório)
├── public/
│   ├── img/particulas/          ← assets magia (funcoe, objeto, caracteristica, complemento)
│   ├── sw.js
│   └── vite.svg
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css                ← fonts, safe-area, flip, landing-scroll, layers
│   ├── App.css                  ← legado Vite (não usado no entry atual)
│   ├── config/firebase.ts
│   ├── routes/index.tsx
│   ├── types/index.ts
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── AdminContext.tsx
│   ├── hooks/
│   │   ├── useAutoSave.tsx
│   │   └── useReauthentication.tsx
│   ├── services/
│   │   ├── firestore.ts         ← character, campaign, enemy, user, chat, limits, admin
│   │   └── firestore/creatureService.ts
│   ├── lib/
│   │   ├── magicCardsData.ts
│   │   └── imageUtils.ts
│   ├── utils/avatarUtils.ts
│   ├── scripts/initAdmin.ts
│   ├── assets/                  ← chibamba, mesa, posters, livro…
│   ├── components/
│   │   ├── auth/AuthLayout.tsx
│   │   ├── landing/*            ← redesign Landing
│   │   ├── admin/*              ← painel admin modular
│   │   ├── character-sheet/*    ← ficha modular (DS Landing/Auth)
│   │   ├── bestiary/*           ← listagem + CreatureForm compartilhado
│   │   ├── campaign/*           ← CampaignForm + tokens DS
│   │   ├── profile/*            ← ProfileHeader + Edit/Security forms
│   │   ├── dashboard/*          ← dashboard modular (CampaignGrid/Card)
│   │   ├── ui/ (Button, CreatureCard, DraggableCard, MagicDrawer)
│   │   ├── Header.tsx
│   │   ├── Modal.tsx
│   │   ├── MagicCardsDrawer.tsx
│   │   ├── AvatarSelectionModal.tsx
│   │   ├── SessionWarningModal.tsx
│   │   └── TouchDragDrop.tsx
│   └── pages/
│       ├── NewLanding.tsx
│       ├── NewLogin.tsx / NewRegister.tsx / NewForgotPassword.tsx
│       ├── NewAdminDashboard.tsx
│       ├── NewDashboard.tsx / NewProfile.tsx
│       ├── NewCampaign.tsx / NewCampaignManage.tsx
│       ├── NewCharacterSheet.tsx ← orquestra character-sheet/*
│       ├── NewBestiary.tsx / NewCreatureForm.tsx / NewCreatureSheet.tsx
│       ├── CampaignCreatureSheet.tsx
│       ├── LandingFeatures.tsx / DiceRollerChat.tsx  ← órfãos / demos
├── firestore.rules
├── firestore.indexes.json       ← vazio
├── firebase.json
├── tailwind.config.cjs
├── postcss.config.cjs
├── vite.config.ts
├── package.json
└── .env                         ← secrets (não versionar)
```

---

## 6. Inventário `src/components/landing/`

| Arquivo | Função |
|---------|--------|
| `LandingNav.tsx` | Header pill + auth CTAs |
| `LandingHero.tsx` | Full-viewport hero + chibamba |
| `LandingCardFan.tsx` | Mesa de cartas embaralhável |
| `LandingFlipCards.tsx` | Grid flip 3D features |
| `LandingTools.tsx` | Dados + chat demo |
| `LandingDicePreview.tsx` | Rola-dados |
| `LandingChatPreview.tsx` | Chat mock |
| `LandingVideo.tsx` | YouTube embed |
| `LandingCta.tsx` | CTA final |
| `LandingFooter.tsx` | Footer links |
| `index.ts` | Barrel |

---

## 7. Inventário `src/components/admin/`

| Arquivo | Função |
|---------|--------|
| `AdminLayout.tsx` / `AdminSidebar.tsx` / `AdminHeader.tsx` | Shell |
| `AdminDataContext.tsx` / `useAdminData.ts` / `types.ts` | Estado + load |
| `adminActions.ts` | Reset pwd, deactivate, purge, create admin |
| `OverviewDashboard.tsx` / `MetricBarChart.tsx` / `StatCard.tsx` | KPIs |
| `UsersManagement.tsx` / `UserDetailModal.tsx` / `ConfirmActionModal.tsx` | Users |
| `WhitelistPanel.tsx` | Whitelist tabela |
| `SystemLimitsForm.tsx` | Defaults globais |
| `CreateAdminPanel.tsx` | Novo admin |
| `AdminOverviewPage.tsx` / `AdminUsersPage.tsx` | Route wrappers |
| `index.ts` | Barrel |

---

## 7b. Inventário `src/components/bestiary/`

| Arquivo | Função |
|---------|--------|
| `BestiaryToolbar.tsx` | Busca, sort, tags, CTA Nova Criatura |
| `CreatureCard.tsx` | Card ficha de monstro (listagem) |
| `CreatureForm.tsx` | Formulário único create/edit |
| `bestiaryClasses.ts` / `index.ts` | Tokens DS + barrel; filtros listagem via URL `?q&sort&tags` |

---

## 7c. Inventário `src/components/character-sheet/`

| Arquivo | Função |
|---------|--------|
| `CharacterHeader.tsx` | Banner: nome, ano/nível, PV/PM (ferimentos/estresse), ações |
| `CharacterAttributes.tsx` | Grid Alma/Corpo/Mente + rolagem |
| `CharacterSections.tsx` | Tabs: Visão Geral / Perícias / Inventário / Magias / Biografia |
| `StatBlock.tsx` / `ResourceBar.tsx` | Valor numérico + barra de recurso (SVG, sem `style={{}}`) |
| `OverviewPanel.tsx` / `SkillsPanel.tsx` / `InventoryPanel.tsx` / `BiographyPanel.tsx` / `MagicPanel.tsx` | Conteúdo por aba |
| `ThresholdModal.tsx` / `DiceResultsDisplay.tsx` / `CustomDiceRoller.tsx` | Modais e dados |
| `sheetClasses.ts` / `utils.ts` / `index.ts` | Tokens DS + fórmulas + barrel |

---

## 7d. Inventário `src/components/campaign/`

| Arquivo | Função |
|---------|--------|
| `CampaignForm.tsx` | Form único create (modal) / edit (manage settings) |
| `campaignClasses.ts` / `index.ts` | Tokens DS + tabs manage |

Listagem de campanhas: Dashboard (`CampaignGrid` + busca/filtro papel/status). Mesa: `NewCampaign`. Painel GM: `NewCampaignManage` (abas). Sem campos `system` / diário no modelo — não inventados.

---

## 8. Config Firebase (paths)

| Arquivo | Conteúdo |
|---------|----------|
| `src/config/firebase.ts` | `initializeApp`, `auth`, `db`, `storage` via `VITE_*` |
| `firestore.rules` | Security rules |
| `firestore.indexes.json` | Indexes (vazio) |
| `firebase.json` | Firestore + Hosting rewrites |
| — | **Ausente:** `storage.rules` |

---

## 9. Env vars esperadas

`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.

---

## 10. Dívida estrutural (paths)

- `src/contexts/AdminContext.tsx` — duplicado vs admin modular.
- `src/pages/LandingFeatures.tsx`, `DiceRollerChat.tsx` — fora das rotas ativas.
- `src/App.css` — não importado em `main.tsx`.
- Monólitos restantes: `NewCampaign.tsx`, `NewCampaignManage.tsx`.
- Ficha: `NewCharacterSheet.tsx` orquestra `src/components/character-sheet/` (Header, Attributes, Sections/tabs, StatBlock, ResourceBar, painéis).
