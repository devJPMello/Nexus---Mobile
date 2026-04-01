# Nexus — app mobile (Expo)

Cliente alinhado com o monorepo: autenticação Clerk e `ApiService` com os mesmos endpoints que o frontend web.

## Variáveis de ambiente

### Modelo commitado

- **`env.example`** — copia para **`.env`** na raiz desta pasta (`mobile/`). Não commits `.env`.

### Paridade com o frontend web (Vite)

| Web (`frontend/.env`) | Mobile (`mobile/.env`) |
|------------------------|-------------------------|
| `VITE_CLERK_PUBLISHABLE_KEY` | `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (mesmo valor Clerk) |
| `VITE_API_BASE_URL` | `EXPO_PUBLIC_API_BASE_URL` (mesma URL base da API, sem `/` final) |

O modelo do web está em **`frontend/env.example`**.

### Ordem de precedência (Expo / Metro)

1. Ficheiros na raiz `mobile/`: **`.env`** define o base.
2. **`.env.local`** (e variantes `*.local`) sobrepõe `.env` para segredos ou overrides locais — **não** commits (ver `.gitignore`).
3. Opcional em **EAS / produção**: `expo.extra` em `app.config.*` com chaves `clerkPublishableKey` e `apiBaseUrl` é lido em `lib/env.ts` quando variáveis `EXPO_PUBLIC_*` não estão disponíveis no bundle.

Variáveis **têm** o prefixo `EXPO_PUBLIC_` para serem embutidas no bundle pelo Metro.

### API sem URL hardcoded

`services/api.ts` usa apenas **`getApiBaseUrl()`** (`lib/env.ts`), ou seja `EXPO_PUBLIC_API_BASE_URL` ou `expo.extra.apiBaseUrl`. Se faltar, as chamadas falham com erro explícito.

Em **dispositivo físico**, usa o IP da máquina na LAN ou URL do túnel — `http://localhost:3000` só funciona se o runtime for o mesmo host (ex.: alguns emuladores com `10.0.2.2`).

### Clerk e `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`

O `app/_layout.tsx` exige a chave publishable; é o mesmo projeto Clerk que no web.

### Backend: CORS e hosts (produção)

Em **desenvolvimento**, o Nest está configurado com CORS permissivo (`origin: true`) para Metro e origens variáveis. Em **produção** (`NODE_ENV=production`), o backend usa uma **lista explícita** de origens em `backend/src/main.ts` — inclui as mesmas necessárias que o site web; acrescenta os domínios reais do front web **e** qualquer origem onde sirvas o bundle (por exemplo Expo web). Apps **nativos** muitas vezes não enviam `Origin` como browser; na mesma, mantém o host do API acessível na rede e TLS válido quando aplicável.

## Comandos rápidos

```bash
cd mobile
cp env.example .env   # ou equivalente no Windows
# editar .env
npm install
npx expo start
```

Mais detalhes operacionais: `SETUP.md`.

## Chat (paridade com `ChatInterface.jsx`)

- **Início / dashboard:** `app/(protected)/index.tsx` → `components/dashboard/MainDashboardScreen.tsx` (cartões + mensagem rápida para chat geral).
- **Conversa:** `app/(protected)/chat.tsx` → `components/chat/ChatScreen.tsx` (lista, edição/reenvio, anexos).
- Estado e API: `hooks/useChatSession.ts` + `context/ChatSessionContext.tsx`.
- Histórico / anexos: `lib/chatHistory.ts`, `lib/uploadProcessing.ts`, `lib/chatErrors.ts`.
- Lista de conversas: `app/(protected)/threads.tsx`. Definições + limpar histórico: `app/(protected)/settings.tsx`.
- Dependências extra: `expo-image-picker`, `expo-document-picker`, `expo-clipboard`, `react-native-markdown-display`.

### Fora desta iteração

- `WelcomeAnimation` 3D (three/anime) — não portado.
- Exportar PDF (`jspdf`) — no RN usar alternativa (ex. `expo-print`) se precisares.

### Incluído depois do chat base

- **Dashboard inicial** (cartões Plano / Resumos / Chat geral + compositor para pergunta rápida em modo geral).
- **Editar mensagem** do utilizador e reenviar (mesmo contrato `sendChatMessage` que no web).

### Como testar

1. Arranca o Nest na URL definida em `EXPO_PUBLIC_API_BASE_URL`.
2. Android emulator: costuma ser `http://10.0.2.2:3000`; telemóvel: IP LAN da máquina.
3. `npx expo start` → inicia sessão → envia mensagem; abre **Conversas** para mudar de thread.
