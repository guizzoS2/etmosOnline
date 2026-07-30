# Design System — Fonte de verdade: Landing + Auth

**Escopo exclusivo:** Landing Page (`src/pages/NewLanding.tsx`, `src/components/landing/*`) e autenticação (`src/components/auth/AuthLayout.tsx`, `NewLogin` / `NewRegister` / `NewForgotPassword`).

**Não usar** como referência visual: Admin legado/modular com `#8A63D2` / `#231F32`, Dashboard, fichas, bestiário, Header antigo.

---

## 1. Tokens de cor

| Token | Valor | Uso |
|-------|--------|-----|
| Fundo página | `#0D0B14` | Canvas principal |
| Fundo card / painel | `#110E1B` | Cards, mesa, CTA containers |
| Fundo elevado / inputs area | `#1A1625` | Nested panels, botões secundários sólidos |
| `deep-purple` | `#1B132D` | Texto em CTA gold/lilac, headers de demos |
| `lilac` | `#B19CD9` | Labels, links, bordas suaves, accents |
| `gold` | `#FFD700` | Títulos H2, CTAs primários, hovers de destaque |
| `soft-white` | `#F8F9FA` | Títulos H1 / brand / texto principal claro |
| Overlay auth | `#0D0B14/80` | Escurece foto de fundo (sólido, sem blur) |
| Erro UI | `red-300` + `border-red-500/40` | Alerts (auth) |

**Legado no `tailwind.config` (não preferir em telas novas):** `etmos-purple`, `etmos-gold`, `etmos-dark`.

---

## 2. Tipografia

| Papel | Classe prática | Família |
|-------|----------------|---------|
| Títulos / brand / H1–H3 de seção | `playfair-display` | Playfair Display (Google Fonts via `index.css`) |
| Corpo, labels, botões, tabelas de demo, links | `inter` | Inter |

Hierarquia Landing:
- Eyebrow: `inter` uppercase tracking largo + `text-lilac`
- H1: `playfair-display` + `text-soft-white`; destaque `text-gold`
- H2 seções: `playfair-display` + `text-gold`
- Subtítulos: `inter` + `text-gray-300` / `text-lilac`

Auth:
- Brand link: `playfair-display` uppercase `text-lilac`
- Título card: `playfair-display` `text-soft-white`
- Subtitle: `inter` `text-lilac`

---

## 3. Espaçamento e layout

- Auth: `min-h-[100dvh]`, card `max-w-md`, padding `p-6 sm:p-8`.
- Landing Hero: `min-h-[100dvh]`, `pt-28` (compensa header pill `top-4`).
- Seções: `py-12 sm:py-16`, containers `max-w-7xl` / `max-w-6xl` / `max-w-3xl` (vídeo).
- Grid Hero: `lg:grid-cols-2`, `gap-8 lg:gap-10`.
- Bordas de card: `rounded-xl` / `rounded-2xl` (auth).
- Header pill: `rounded-full`, `w-[90%] max-w-5xl`, `fixed top-4 left-1/2 -translate-x-1/2`.

---

## 4. Componentes-padrão (extrair destas telas)

### 4.1 Header flutuante (LandingNav)
- Fundo **sólido** `#0D0B14`, `border border-lilac/20`, `shadow-2xl`.
- **Proibido:** `backdrop-blur`, glass.
- CTAs: `rounded-full`, primário `bg-gold text-deep-purple hover:bg-lilac`; secundário `border-lilac/40 bg-[#1A1625]`.
- Auth: Entrar/Criar Conta ↔ logado: Dashboard|Painel + Desconectar.

### 4.2 Card sólido
- `bg-[#110E1B] border border-gold/20` (ou `lilac/20` / `lilac/30`) `shadow-2xl` / `shadow-xl`.
- Sem translucidez de vidro.

### 4.3 Inputs (AuthLayout exports)
```
authInputClass: bg-[#0D0B14] border-lilac/30 text-soft-white
focus:border-gold focus:ring-1 focus:ring-gold
```
Labels: `authLabelClass` → `text-lilac font-semibold`.

### 4.4 Botão primário auth
```
bg-lilac text-deep-purple font-semibold hover:bg-gold
disabled: bg-[#1A1625] text-gray-500
```

### 4.5 Links
`text-lilac hover:text-gold` (`authLinkClass`).

### 4.6 CTA Landing
Primário: `bg-gold text-deep-purple hover:bg-lilac`.  
Secundário: `border-2 border-lilac bg-[#1A1625] text-soft-white hover:border-gold hover:text-gold`.

### 4.7 Flip cards / demos
- Frente clara (`Particular em Branco`): texto **escuro** (`text-deep-purple` / `#0D0B14`).
- Verso escuro (`#1A1625`): texto **lilac** / soft-white.
- WCAG: nunca lilac claro sobre fundo branco da partícula.

### 4.8 Fundo atmosférico
- Hero: `chibamba.png` `opacity-40` + gradiente `from-[#0D0B14] via-transparent`.
- Auth: imagem full + overlay `#0D0B14/80`.
- Tools/CTA: `mesa-de-encantamento-1-1.png.webp` com mesmo padrão de overlay leve.

---

## 5. Motion

- Transições: `transition-colors` / `duration-200|300`.
- Flip 3D: classes `.flip-perspective`, `.flip-inner`, `.is-flipped`, `.flip-face` em `index.css` (sem `style={{}}`).
- Hover cartas leque: `-translate-y-*`, `ring-gold/60`.
- Scrollbar demo dados: `.landing-scroll` (track `#0D0B14`, thumb `#2D1B4D`, hover lilac).

---

## 6. DO / DON’T (UI)

### DO
- Fundos sólidos Dark Fantasy (`#0D0B14` / `#110E1B` / `#1A1625`).
- Playfair em títulos; Inter em UI.
- Contraste WCAG: claro→escuro / escuro→claro.
- CTAs gold/lilac com texto `deep-purple` quando fundo claro/saturado.
- Paths de asset public com `/` (`/img/particulas/...`).
- Classes compartilhadas (`authInputClass`, etc.) ao replicar auth.

### DON’T
- `backdrop-blur` / glassmorphism.
- `style={{...}}` para layout/animação (preferir Tailwind / CSS layer).
- Copiar visual Admin (`#8A63D2`, `#231F32`) para telas “novas” alinhadas ao redesign.
- Texto claro sobre partícula branca.
- Inventar cores fora da tabela da §1 (Landing/Auth).
- Header full-bleed translúcido antigo (`bg-[#0D0B14]/80 backdrop-blur-lg`) nas superfícies redesign.

---

## 7. Assets validados nestas telas

| Asset | Path |
|-------|------|
| Chibamba | `src/assets/chibamba.png` |
| Mesa encantamento | `src/assets/mesa-de-encantamento-1-1.png.webp` |
| Partícula em branco | `/img/particulas/Particular%20em%20Branco.png` |
| Partículas demo | `/img/particulas/funcoe|objeto|caracteristica/*.png` |

---

## 8. Diretriz de replicação

Ao refatorar Dashboard, fichas, Header app, etc.:
1. Partir deste documento, não do CSS legado da página alvo.
2. Substituir `#8A63D2` → `lilac` / `gold` conforme hierarquia CTA.
3. Substituir `#231F32` → `#1A1625` ou `#0D0B14`.
4. Remover blur; elevar contraste de bordas `lilac/30` ou `gold/20`.
