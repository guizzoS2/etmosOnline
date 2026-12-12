# Guidelines — Devs & IAs (Etmos Online)

Leia antes de alterar código. Complementa `business-rules.md`, `design-system.md`, `architecture-and-paths.md`.

---

## 1. Princípios

1. **Não quebrar auth unificado** — login único; redirect por `isAdmin`.
2. **Não reintroduzir `/new-login`**.
3. **UI nova = tokens Landing/Auth** (`design-system.md`), não Admin/`#8A63D2`.
4. **Sem `style={{}}`** para layout/tema; Tailwind ou `index.css` `@layer`.
5. **Sem glassmorphism** (`backdrop-blur`, cards translúcidos) em superfícies redesign.
6. **Paths de asset** sempre `/...` (nunca `\`).
7. Mudanças mínimas e focadas; sem refactors oportunistas fora do pedido.
8. Não commitar `.env` / secrets.

---

## 2. Convenções de código

| Tema | Convenção |
|------|-----------|
| Componentes | PascalCase; um componente export default por arquivo de UI |
| Hooks | `useX` em `src/hooks` ou colocalizado (`useAdminData`) |
| Serviços | Objetos/funções em `src/services`; sem UI |
| Tipos | Preferir `src/types` ou `components/*/types.ts` de domínio |
| Rotas | Declarar em `src/routes/index.tsx`; guards `AdminOnlyRoute` / `RegularUserRoute` |
| Classes utilitárias compartilhadas | Exportar strings Tailwind (`authInputClass`) ou `@layer components` |
| Fontes na prática | Classes `playfair-display` e `inter` (como Landing/Auth), alinhadas às famílias do Tailwind |

TypeScript: evitar `any` novo; quando legado (`user as any).isAdmin`, preferir type guard/`User & { isAdmin?: boolean }`.

---

## 3. Arquitetura desejada (orientada a componentes)

```
Page (rota) → compõe seções
  Section → usa domain components + hooks
    Hook → chama services puros
      Service → Firebase only
```

- **Puro:** formatadores, filtros, cálculos de KPI, validadores (sem I/O).
- **Service:** I/O Firestore/Auth; retorna dados tipados; sem `alert`/`confirm` (UI decide).
- **Component:** props explícitas; estado local só de UI; side-effects em hooks.

Admin atual (`AdminDataContext` + pages) é o modelo a espelhar no app jogador.

---

## 4. Firebase

- Toda nova coleção **deve** ter regra em `firestore.rules` (hoje `creatures`/`enemies`/`chat_messages` estão no deny).
- Não assumir indexes compostos sem atualizar `firestore.indexes.json`.
- Whitelist: respeitar `isActive`; soft-delete preferível a órfãos silenciosos sem UX.
- Criar admin: app Firebase **secundário** (`adminActions.createAdminAccount`) para não derrubar sessão.
- Logout admin/user: `logout()` + `navigate('/login', { replace: true })`.

---

## 5. Auth / permissões na UI

- Visitante: CTAs Entrar / Criar Conta.
- User: Dashboard (+ Desconectar na Landing).
- Admin: Acessar Painel → `/admin/overview` (+ Desconectar).
- Ações destrutivas admin: **sempre** `ConfirmActionModal` (ou equivalente) antes do request.

---

## 6. Refatoração — DOs

- Extrair monólitos (`NewCharacterSheet`, `NewCampaign`, `NewDashboard`) em pastas por domínio.
- Unificar chat para **uma** coleção alinhada às rules.
- Completar `firestore.rules` (+ Storage se upload ativo).
- Remover ou integrar `AdminContext` morto.
- Migrar visual legado → `design-system.md`.
- Reusar `AuthLayout` / padrões de input/botão em forms novos.
- Testar race: carregar config **antes** de stats que dependem de defaults.
- Documentar mudanças de regra de negócio em `/ai/business-rules.md`.

---

## 7. Refatoração — DON’Ts

- Não criar rota `/admin/login` separada.
- Não usar Modal genérico sem acessibilidade mínima (`role`, fechar, foco) em fluxos novos.
- Não hardcodar emails (`admin@etmos.com`) em queries sem config.
- Não buscar coleções inteiras no client quando o dataset crescer — paginar/query server-side.
- Não misturar tokens redesign com `#8A63D2` na mesma tela “nova”.
- Não apagar `/ai` docs sem substituir.
- Não inventar features de Admin SDK no client (disable Auth user real) sem backend.

---

## 8. Checklist pré-PR (IA/dev)

- [ ] Rotas e redirects `/login` corretos com `replace` quando sessão encerra
- [ ] Guards admin/user intactos
- [ ] Sem `backdrop-blur` em superfície redesign
- [ ] Sem `style={{}}` de tema
- [ ] Assets `/` paths
- [ ] Rules Firestore cobrem coleções tocadas
- [ ] Confirmação em deletes/purge/reset
- [ ] Tipografia Playfair/Inter conforme DS

---

## 9. Comandos úteis

```bash
npm run dev
npm run build
npm test             # Vitest: regras puras, hooks e services (Firestore simulado)
npm run test:rules   # regras do Firestore no emulador (precisa de Java)
```
