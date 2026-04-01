# Nexus — app mobile (Expo)

## Dependências principais (passo 1)

| Pacote | Função |
|--------|--------|
| `expo` ~55 | SDK managed |
| `expo-router` | Rotas tipo ficheiro (`/`, `/login`, 404) |
| `@clerk/clerk-expo` | Auth nativa (fluxo custom email/password neste passo) |
| `@clerk/clerk-expo/token-cache` | Persistência de sessão com `expo-secure-store` |
| `expo-secure-store` | Armazenamento seguro de tokens |
| `expo-auth-session` | Base para OAuth / deep link (iterações seguintes) |
| `expo-web-browser` | Completar sessão OAuth (`maybeCompleteAuthSession` no root) |
| `expo-constants` | Opcional para `extra` em `app.config` (não obrigatório se só usares `EXPO_PUBLIC_*`) |

Lista completa: ver `package.json`.

## Ambiente

1. Copiar `env.example` → `.env` na pasta `mobile/` (ver `README.md` para precedência e paridade com o web).
2. Preencher `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (igual ao `VITE_CLERK_PUBLISHABLE_KEY` do web).
3. Preencher `EXPO_PUBLIC_API_BASE_URL` com um URL que **o telemóvel ou emulador consiga aceder** (ver secção CORS abaixo).

## Comandos

```bash
cd mobile
npm install
npx expo start
```

- Android emulador: podes usar `http://10.0.2.2:3000` como API se o backend correr no host.
- iOS Simulator: `http://localhost:3000` costuma funcionar.
- Dispositivo físico: IP da máquina na LAN, ex. `http://192.168.1.x:3000`.

## Clerk — native app e deep linking

1. No [Clerk Dashboard](https://dashboard.clerk.com/) ativa **Native API** / aplicação nativa.
2. **Scheme**: `nexus` (definido em `app.json` → `expo.scheme`).
3. **iOS bundle ID**: `com.nexus.mobile`.
4. **Android package**: `com.nexus.mobile`.
5. Adiciona os redirect URLs que o Clerk indicar para OAuth (iteração seguinte), normalmente algo como `nexus://` ou o URL gerado pelo Expo.

## CORS no backend Nest

Em `backend/src/main.ts`, `enableCors` deve incluir a origem de desenvolvimento do Metro (não há um único valor fixo). Opções:

- **Desenvolvimento**: acrescentar `true` ou uma função que permita `http://<teu-ip>:8081` (ou a porta que o Metro mostrar) e origens do Expo web se usares `expo start --web`.
- **Produção**: lista explícita de domínios.

Garante também que o servidor escuta em `0.0.0.0` (não só `127.0.0.1`) se queres chamadas a partir do telemóvel na rede, por exemplo:

```bash
# exemplo — ajustar ao teu arranque Nest
set HOST=0.0.0.0
npm run start:dev
```

(ou o equivalente no `package.json` do backend.)

## Cliente API (paridade com o web)

- Implementação: `services/api.ts` — mesmos métodos e paths que `frontend/src/services/api.js`:
  `sendChatMessage`, `uploadUserContent`, `getChatHistory`, `deleteThread`, `getChatList`,
  `getCurrentStudyPlan`, `getRecentSummaries`, `clearAllHistory`.
- URL base: `EXPO_PUBLIC_API_BASE_URL` via `getApiBaseUrl()` em `lib/env.ts` (sem fallback hardcoded no cliente).
- Upload no RN: passar `{ uri, name, type? }[]` compatível com `FormData` do React Native (além de `File` no web).

Hooks / constantes espelhadas do web: `hooks/useApiData.ts`, `constants/agentTypes.ts`.

## CORS no backend

Com `NODE_ENV !== 'production'`, o Nest passa a usar `origin: true` (adequado a Metro/Expo). Em **produção** (`NODE_ENV=production`), mantém-se a lista fixa de origens em `main.ts`. Ajusta `prodCorsOrigins` se os domínios de deploy forem outros.

## Build EAS (opcional)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # ou ios
```

Configura `extra` / variáveis no perfil EAS para `EXPO_PUBLIC_*` em secrets ou `app.config.js`.
