import { isClerkAPIResponseError, useSignIn, useSSO } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, space, typography } from '@/constants/theme';

function getClerkErrorMessage(err: unknown): string {
  if (isClerkAPIResponseError(err)) {
    const msg = err.errors?.[0]?.message;
    return msg || 'Não foi possível entrar. Tente novamente.';
  }
  return 'Não foi possível entrar. Verifique os dados e tente novamente.';
}

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const signInState = useSignIn() as {
    isLoaded: boolean;
    signIn: {
      create: (params: { identifier: string; password: string }) => Promise<{
        status: string;
        createdSessionId?: string | null;
      }>;
    } | null;
    setActive?: (params: { session: string }) => Promise<void>;
  };
  const { isLoaded, signIn, setActive } = signInState;
  const { startSSOFlow } = useSSO();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => identifier.trim().length > 0 && password.length > 0,
    [identifier, password],
  );

  const logoSize = useMemo(() => {
    const w = Math.max(0, windowWidth - space.sm * 2);
    const h = Math.max(w * 0.42, 120);
    return { width: w, height: h };
  }, [windowWidth]);

  async function onSubmit() {
    if (!isLoaded || !signIn) return;
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);
    try {
      const result = await signIn.create({
        identifier: identifier.trim(),
        password,
      });

      if (result.status === 'complete' && result.createdSessionId) {
        await setActive?.({ session: result.createdSessionId });
        router.replace('/');
        return;
      }

      setError('Não foi possível entrar agora. Complete o fluxo solicitado e tente novamente.');
    } catch (err) {
      setError(getClerkErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function onGoogleSignIn() {
    if (!isLoaded || submitting || googleLoading) return;
    setGoogleLoading(true);
    setError(null);
    try {
      const { createdSessionId, setActive: setSessionActive, authSessionResult } = await startSSOFlow({
        strategy: 'oauth_google',
      });

      if (!createdSessionId) {
        const t = authSessionResult?.type;
        if (t === 'cancel' || t === 'dismiss') return;
        setError('Não foi possível entrar com o Google. Tente novamente.');
        return;
      }

      await setSessionActive?.({ session: createdSessionId });
      router.replace('/');
    } catch (err) {
      setError(getClerkErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoBleed}>
            <Image
              source={require('../../../../assets/images/logo-branca.png')}
              style={[styles.logo, logoSize]}
              resizeMode="contain"
              accessibilityLabel="Nexus"
            />
          </View>

          <Text style={styles.title}>Bem-vindo de volta</Text>
          <Text style={styles.subtitle}>Entre com email e senha ou continue com o Google.</Text>

          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="seu@email.com"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                accessibilityLabel="Email"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Senha</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                accessibilityLabel="Senha"
              />
            </View>

            {!!error && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            )}

            <Pressable
              onPress={onSubmit}
              disabled={submitting || googleLoading || !canSubmit || !isLoaded}
              style={({ pressed }) => [
                styles.button,
                pressed && !submitting ? styles.buttonPressed : null,
                (!canSubmit || !isLoaded || googleLoading) && styles.buttonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Entrar"
            >
              {submitting ? (
                <ActivityIndicator color={colors.textPrimary} />
              ) : (
                <Text style={styles.buttonText}>Entrar</Text>
              )}
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              onPress={onGoogleSignIn}
              disabled={!isLoaded || submitting || googleLoading}
              style={({ pressed }) => [
                styles.googleButton,
                pressed && !googleLoading ? styles.googleButtonPressed : null,
                (!isLoaded || submitting || googleLoading) && styles.buttonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Continuar com Google"
            >
              {googleLoading ? (
                <ActivityIndicator color="#1f1f1f" />
              ) : (
                <>
                  <Ionicons name="logo-google" size={22} color="#1f1f1f" accessibilityIgnoresInvertColors />
                  <Text style={styles.googleButtonText}>Continuar com Google</Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    justifyContent: 'center',
  },
  logoBleed: {
    marginHorizontal: -space.lg,
    alignItems: 'center',
    marginBottom: space.md,
  },
  logo: {
    alignSelf: 'center',
  },
  title: {
    ...typography.appTitle,
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
    marginBottom: space.sm,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: space.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: space.lg,
  },
  googleButton: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  googleButtonPressed: {
    opacity: 0.92,
  },
  googleButtonText: {
    color: '#1f1f1f',
    fontSize: 16,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: space.md,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderHairline,
  },
  dividerText: {
    marginHorizontal: space.md,
    fontSize: 13,
    color: colors.textSubtle,
    fontWeight: '500',
  },
  field: {
    marginBottom: space.md,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: space.xs,
  },
  input: {
    height: 48,
    borderRadius: radii.md,
    paddingHorizontal: space.md,
    backgroundColor: colors.backgroundMuted,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    color: colors.textPrimary,
    fontSize: 16,
  },
  error: {
    color: '#ff7a7a',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    marginBottom: space.md,
  },
  button: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.userBubble,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
});
