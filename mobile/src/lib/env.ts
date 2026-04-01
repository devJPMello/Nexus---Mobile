import Constants from 'expo-constants';

function readExtra(key: string): string | undefined {
  const extra = Constants.expoConfig?.extra as Record<string, string> | undefined;
  const v = extra?.[key];
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

/**
 * Paridade com o web: `VITE_CLERK_PUBLISHABLE_KEY` → `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
 * (mesmo valor no dashboard Clerk).
 */
export const clerkPublishableKey =
  (process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || undefined) ??
  readExtra('clerkPublishableKey') ??
  '';

/**
 * Paridade com o web: `VITE_API_BASE_URL` → `EXPO_PUBLIC_API_BASE_URL`.
 * Sem fallback hardcoded: tem de vir do ambiente ou de `expo.extra`.
 */
export function resolveApiBaseUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  const raw = (fromEnv && fromEnv.length > 0 ? fromEnv : undefined) ?? readExtra('apiBaseUrl');
  if (!raw || raw.length === 0) return null;
  return raw.replace(/\/$/, '');
}

/**
 * URL base obrigatória para `ApiService`. Falha explicitamente se não estiver definida.
 */
export function getApiBaseUrl(): string {
  const url = resolveApiBaseUrl();
  if (!url) {
    throw new Error(
      'Missing API base URL. Define EXPO_PUBLIC_API_BASE_URL in mobile/.env (see env.example) or expo.extra.apiBaseUrl.',
    );
  }
  return url;
}

/** Para UI: mostrar URL configurada ou indicar que falta. */
export const apiBaseUrlDisplay = resolveApiBaseUrl() ?? '';
