import { ChatHeaderMinimal } from '@/components/layout/ChatHeaderMinimal';
import { colors, radii, space, typography } from '@/constants/theme';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export type CommunityShellProps = {
  title: string;
  lead: string;
  bullets: string[];
  footnote?: string;
};

export function CommunityShell({ title, lead, bullets, footnote }: CommunityShellProps) {
  return (
    <View style={styles.flex}>
      <ChatHeaderMinimal title={title} onBack={() => router.back()} showActions={false} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.lead}>{lead}</Text>
          {bullets.map((line, i) => (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bulletMark}>•</Text>
              <Text style={styles.bulletText}>{line}</Text>
            </View>
          ))}
          {footnote ? <Text style={styles.footnote}>{footnote}</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: space.md,
  },
  lead: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: space.sm + 2,
    lineHeight: 22,
  },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, marginBottom: space.sm },
  bulletMark: {
    color: colors.accent,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  footnote: {
    marginTop: space.sm,
    ...typography.caption,
    color: colors.textSubtle,
    lineHeight: 18,
  },
});
