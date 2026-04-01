import { useAuth } from '@clerk/clerk-expo';
import { Redirect, Stack } from 'expo-router';

/**
 * Rotas públicas de autenticação — espelha a ideia de PublicRoute no web.
 */
export default function AuthGroupLayout() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (isSignedIn) {
    return <Redirect href="/" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
    </Stack>
  );
}
