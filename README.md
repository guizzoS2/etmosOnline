# Etmos Online

Uma plataforma web interativa para o sistema de RPG brasileiro Etmos, oferecendo ferramentas digitais para jogadores e mestres organizarem suas mesas de forma imersiva e intuitiva.

## �� Funcionalidades

- **Autenticação de Usuários:** Sistema seguro de login e registro para jogadores e mestres.
- **Fichas de Personagem Dinâmicas:** Criação e gerenciamento de fichas de personagem (jogadores e NPCs) com salvamento automático.
- **Bestiário Comunitário:** Uma biblioteca de criaturas criadas pela comunidade, com sistema de votação e favoritos.
- **Privacidade de Criaturas:** Mestres podem criar criaturas privadas para suas campanhas, visíveis apenas para eles.
- **Gerenciamento de Campanhas:** Ferramentas para o mestre gerenciar jogadores, NPCs e criaturas em suas campanhas.
- **Rolagem de Dados Integrada:** Rolagens de dados diretamente na ficha do personagem, criatura ou painel do mestre, com resultados exibidos em um pop-up e enviados para o chat da campanha.
- **Formatação de Rolagens no Chat:** As rolagens no chat são claramente identificadas, mostrando o nome do personagem/criatura e o nome do jogador (ou "GM").
- **Componentes de UI Reativos:** Elementos como caixas de texto que crescem automaticamente e modais de confirmação para ações destrutivas, melhorando a experiência do usuário.
- **Armazenamento em Tempo Real:** Todas as informações são salvas e atualizadas em tempo real usando Firebase.

## 🛠️ Tecnologias

- React + TypeScript
- Tailwind CSS
- Firebase (Auth, Firestore, Storage)
- React Router DOM
- Headless UI

## 📦 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/etmos-online.git
cd etmos-online
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
Crie um arquivo `.env` na raiz do projeto com as configurações do Firebase:
```env
VITE_FIREBASE_API_KEY=sua-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-auth-domain
VITE_FIREBASE_PROJECT_ID=seu-project-id
VITE_FIREBASE_STORAGE_BUCKET=seu-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
VITE_FIREBASE_APP_ID=seu-app-id
```

4. Inicie o servidor de desenvolvimento (ou use o modo emulador abaixo, sem `.env`):
```bash
npm run dev
```

## 🧪 Rodar localmente com dados de exemplo (emulador)

Não precisa de `.env` nem toca no Firebase real. Precisa de Java 21+.

```bash
npm run emulators        # terminal 1: Auth e Firestore locais
npm run seed:emulator    # terminal 2: cria usuários, campanha, fichas, criaturas e chat
npm run dev:emulator     # terminal 2: app em http://localhost:5173
```

Contas (senha `etmos123`): `ana@etmos.test` e `bruno@etmos.test` (jogadores), `mestre@etmos.test` (mestre), `admin@etmos.test` (admin), `carla@etmos.test` (desativada). Os dados somem ao parar os emuladores; rode o seed de novo.

## ✅ Testes

```bash
npm test             # Vitest
npm run test:rules   # regras do Firestore no emulador (Java 21+)
```

## 🎨 Design

O projeto utiliza uma paleta de cores inspirada no mágico do Etmos:
- Roxo Etmos: #2D1B4D
- Dourado Etmos: #D4AF37
- Fundo Escuro: #1A1A1A

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
