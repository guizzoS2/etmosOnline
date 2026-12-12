# Refactoring Plan — Etmos Online (médio porte / pessoal)

Objetivo: sair de páginas monólito + rules incompletas + dualidade de serviços/contextos para um núcleo modular alinhado ao redesign Landing/Auth, sem over-engineering.

## Status (dez/2026)

- **Fase 0:** feita. `firestore.rules` cobre todas as coleções usadas (incluindo `creatures` e `chat_messages`) e fecha a auto-promoção a admin; testada no emulador. Órfãos removidos (`AdminContext`, `App.css`, `LandingFeatures` e outros). Falta: whitelist com ID = email (hoje a lista é legível sem login) e decidir sobre Storage (não usado no código).
- **Fase 1:** parcial. `AuthUser` e `getHomePath` (`src/lib/authRedirect.ts`) feitos; sem `(user as any)`. Falta: `AppShell`/Header redesign.
- **Fase 2:** feita. `NewDashboard.tsx` só orquestra; dados e ações em `hooks/useDashboardData.ts`.
- **Fase 3:** feita. Chat de campanha único em `chat_messages` (regra da subcoleção não usada removida). `NewCampaign.tsx` 1321 → 327 linhas (componentes em `components/campaign/`, chat com `useCampaignChat`). `NewCampaignManage.tsx` 1080 → 182 linhas (abas e modais em `components/campaign/manage/`, dados em `hooks/useCampaignManage.ts`). Pendente: mensagens privadas ainda são filtradas no cliente (qualquer membro consegue lê-las pela API).
- **Fase 4:** feita. `NewCharacterSheet.tsx` 736 → 324 linhas (estado e edições em `hooks/useCharacterSheet.ts`, dados em `hooks/useSheetDice.ts`, regras puras em `character-sheet/utils.ts`). Bestiário já usava só `creatureService`; lógica de partículas unificada em `bestiary/creatureUtils.ts`. Pendente para design: `CampaignCreatureSheet` ainda no visual antigo. Regra a decidir: complementos desmarcados voltam a ser marcados ao recarregar a ficha.
- **Fase 5:** feita, exceto visual e paginação. Todo o I/O do admin está em `services/firestore/adminService.ts`; componentes não importam mais Firestore. Hardcode `admin@etmos.com` removido (admins aparecem com papel "Admin" via coleção `admins`). Reativar usuário na UI. Ações administrativas registradas em `adminLogs` (só admin cria com o próprio uid e lê; ninguém edita ou apaga). "Remover" da whitelist agora apaga o documento (antes só desativava). Pendente: paginação/agregação no servidor (hoje lê coleções inteiras) e visual do admin (etapa de design).
- **Fase 6:** base feita. Vitest (`npm test`): regras da ficha, bestiário, redirects, `useCharacterSheet`, `useDashboardData` (limites e entrar por link), estatísticas do admin e junção de campanhas. Testes das regras do Firestore no repositório (`tests/rules/`, `npm run test:rules`, emulador). CI no GitHub Actions: lint, testes, build e regras. Lint com 0 erros (5 avisos). Script `init-admin` removido (as regras não deixam mais o cliente criar admin). Pendente: virtualizar tabelas do admin, revisar `public/sw.js`.

---

## Fase 0 — Fundação (1–2 dias)

1. Congelar DS: `/ai/design-system.md` como única referência visual de telas “novas”.
2. Completar `firestore.rules` para `creatures`, `enemies`, e **uma** estratégia de chat.
3. Adicionar `storage.rules` se Storage for usado (avatars/uploads); senão documentar “Storage unused”.
4. Popular `firestore.indexes.json` conforme queries reais (`email !=`, arrays `playerIds`, etc.).
5. Remover ou marcar deprecated: `AdminContext` se 100% substituído; `App.css` morto; pages órfãs (`LandingFeatures`) — arquivar ou deletar em PR dedicado.

**Critério de saída:** rules cobrem todas as coleções referenciadas no código; build verde.

---

## Fase 1 — Auth & shell app (2–3 dias)

1. Extrair `components/auth/*` (já existe `AuthLayout`) — manter único caminho de login.
2. Criar `AppShell` user (Header redesign sem blur) reusando tokens Landing; substituir `Header.tsx` legado gradualmente.
3. Type `AuthUser = User & { isAdmin?: boolean; isActive?: boolean }` — eliminar `(user as any)`.
4. Centralizar redirects pós-login num helper `getHomePath(user)`.

**Critério:** Landing + Auth + Header app visualmente coerentes; zero `/new-login`.

---

## Fase 2 — Domínio Dashboard (3–5 dias)

Quebrar `NewDashboard.tsx`:

```
pages/DashboardPage.tsx
features/dashboard/
  CampaignCarousel.tsx
  CharacterList.tsx
  CreateCampaignForm.tsx
  CreateCharacterForm.tsx
  DeleteConfirm.tsx
hooks/useDashboardData.ts
```

- Services já existentes (`campaignService`, `characterService`, `userLimitsService`) — só consumir; não duplicar queries na page.
- Modais → componentes com props; confirmação obrigatória em delete.

**Critério:** Dashboard < 200 linhas de orquestração; limites ainda enforced.

---

## Fase 3 — Campanha & chat (1 semana)

1. Unificar mensagens: preferir `campaigns/{id}/messages` (já nas rules); migrar/deprecar `chat_messages`.
2. Extrair de `NewCampaign.tsx`: `CampaignChat`, `DicePanel`, `MagicBoard`, `ParticipantList`, `CampaignHeader`.
3. `NewCampaignManage.tsx` → tabs/seções: Players, NPCs, Creatures, Settings, Danger Zone.
4. Drawers de magia (`MagicCardsDrawer`) — API de props estável; dados de `magicCardsData` + `imageUtils` só em service/lib.

**Critério:** uma fonte de verdade para chat; manage page navegável em mobile.

---

## Fase 4 — Personagem & Bestiário (1 semana)

1. `NewCharacterSheet.tsx` → seções: Atributos, Conceito, Habilidades, Magia, Salvamento (`useAutoSave` permanece).
2. Bestiário: garantir rules `creatures`; pages finas + `creatureService` como único I/O.
3. Componentes `CreatureCard` já em `ui/` — alinhar visual ao DS.

**Critério:** ficha editável sem scroll monólito incompreensível; bestiary funciona com rules.

---

## Fase 5 — Admin polish (2–3 dias)

Já modular; próximos passos:

1. Paginação server-side quando `users` crescer (Cloud Function ou queries limitadas).
2. Remover hardcode `admin@etmos.com`.
3. Alinhar visual Admin ao DS Landing (opcional mas recomendado — hoje tokens mistos).
4. Reativar usuário (`isActive: true`) na UI.
5. Auditoria de ações admin (log collection).

---

## Fase 6 — Qualidade (contínuo)

| Item | Ação |
|------|------|
| Testes | Vitest: services puros + hooks críticos (limits, whitelist check mock) |
| Lint | Manter ESLint; falhar CI em `any` novo se possível |
| Perf | Evitar `getDocs` full collection no admin; virtualizar tabelas |
| Docs | Atualizar `/ai/*.md` a cada mudança de regra/rota |
| PWA | Revisar `public/sw.js` vs Vite PWA real |

---

## Modelo alvo de pastas (proposto)

```
src/
  app/                 # providers, router
  pages/               # thin route entrypoints only
  features/
    auth/
    landing/
    dashboard/
    campaign/
    character/
    bestiary/
    admin/             # move from components/admin
  shared/
    ui/                # Button, Modal, Input (DS)
    lib/
    hooks/
    types/
  services/firebase/
```

Migração: **strangler** — mover feature por feature; não big-bang.

---

## Priorização sugerida (impacto × risco)

1. **P0** Rules Firestore gaps (segurança/produtos quebrados).
2. **P0** Chat unificado + Header redesign.
3. **P1** Dashboard split.
4. **P1** Campaign split.
5. **P2** Character sheet split.
6. **P2** Admin visual → DS + server pagination.
7. **P3** Testes automatizados e limpeza órfãos.

---

## Fora de escopo (evitar)

- Microfrontends / monorepo.
- Redux/Zustand “porque sim” — Context + hooks bastam neste porte.
- Recharts obrigatório — SVG/Tailwind ok até KPIs crescerem.
- Backend Admin SDK no client.

---

## Definition of Done (refatoração de uma feature)

- [ ] Pasta `features/<domínio>` com UI + hook + tipos
- [ ] Page só compõe
- [ ] Service sem JSX
- [ ] Visual conforme `design-system.md`
- [ ] Rules/indexes atualizados se tocou coleção nova/query nova
- [ ] `/ai/business-rules.md` ou `architecture-and-paths.md` atualizado se rota/regra mudou
