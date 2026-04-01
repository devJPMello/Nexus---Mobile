import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, radii, space, typography } from '@/constants/theme';

type Props = {
  title: string;
  subtitle?: string;
  active?: boolean;
  icon?: ImageSourcePropType;
  iconTintColor?: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function ChatListBubble({
  title,
  subtitle,
  active = false,
  icon,
  iconTintColor = '#e0e0e0',
  onPress,
  accessibilityLabel,
}: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.root, active ? styles.active : null, pressed ? styles.pressed : null]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
    >
      <View style={styles.inner}>
        <View style={[styles.stripe, active ? styles.stripeActive : null]} />
        <View style={styles.row}>
          {icon ? (
            <Image source={icon} style={[styles.icon, { tintColor: iconTintColor }]} accessibilityIgnoresInvertColors />
          ) : null}
          <View style={styles.textCol}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <View style={styles.metaRow}>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.surface,
    marginBottom: space.sm,
    ...cardShadow,
  },
  active: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  pressed: { opacity: 0.9 },
  inner: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: space.sm + 6,
    paddingVertical: space.sm + 4,
  },
  stripe: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginRight: space.sm + 4,
  },
  stripeActive: {
    backgroundColor: colors.accent,
  },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm + 4, minWidth: 0 },
  icon: { width: 28, height: 28, resizeMode: 'contain' },
  textCol: { flex: 1, minWidth: 0 },
  title: typography.cardTitle,
  metaRow: { marginTop: space.xs },
  subtitle: typography.caption,
});
