import { colors, typography } from '@/constants/theme';
import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: '404', headerShown: false }} />
      <View style={styles.container}>
        <Text style={styles.title}>404 — Página não encontrada</Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Ir para o início</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },
  title: { ...typography.sectionTitle, textAlign: 'center' },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: { fontSize: 14, color: colors.link },
});
