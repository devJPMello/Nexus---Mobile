import { colors, layout, radii, space, typography } from '@/constants/theme';
import { hapticLight } from '@/lib/haptics';
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type AccessibilityProps,
} from 'react-native';

export type UiStateVariant = 'loading' | 'error' | 'empty' | 'success';

export type UiStatePanelProps = {
  variant: UiStateVariant;
  title: string;
  message?: string;
  /** Quando não é `loading`, usado se `leading` não for passado. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Ícone ou imagem à medida (substitui `icon`). */
  leading?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** Para estados sem ação visível (ex.: loading). */
  accessibilityLabel?: string;
  accessibilityLiveRegion?: AccessibilityProps['accessibilityLiveRegion'];
};

const ICONS: Record<Exclude<UiStateVariant, 'loading'>, keyof typeof Ionicons.glyphMap> = {
  error: 'alert-circle-outline',
  empty: 'file-tray-outline',
  success: 'checkmark-circle-outline',
};

export function UiStatePanel({
  variant,
  title,
  message,
  icon,
  leading,
  actionLabel,
  onAction,
  accessibilityLabel,
  accessibilityLiveRegion,
}: UiStatePanelProps) {
  const onPressAction = () => {
    if (!onAction) return;
    hapticLight();
    onAction();
  };

  const lead =
    variant === 'loading' ? (
      <ActivityIndicator size="large" color={colors.link} accessibilityLabel="A carregar" />
    ) : leading ? (
      leading
    ) : (
      <Ionicons
        name={icon ?? ICONS[variant]}
        size={layout.emptyStateIcon * 0.85}
        color={colors.textSubtle}
        accessibilityIgnoresInvertColors
      />
    );

  return (
    <View
      style={styles.wrap}
      accessibilityRole="summary"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityLiveRegion={accessibilityLiveRegion}
    >
      <View style={styles.lead}>{lead}</View>
      <Text style={variant === 'error' ? styles.titleError : styles.title}>{title}</Text>
      {message ? (
        <Text style={styles.message} accessibilityRole="text">
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          style={({ pressed }) => [styles.btn, pressed ? styles.btnPressed : null]}
          onPress={onPressAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.btnText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.lg,
    maxWidth: 360,
    alignSelf: 'center',
    width: '100%',
  },
  lead: { marginBottom: space.md, minHeight: layout.minTouchTarget, justifyContent: 'center' },
  title: { ...typography.stateTitle, marginBottom: space.sm },
  titleError: { ...typography.stateTitleError, marginBottom: space.sm },
  message: { ...typography.stateBody, marginBottom: space.md },
  btn: {
    marginTop: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.smd,
    borderRadius: radii.md,
    backgroundColor: colors.accentSurface,
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 200,
  },
  btnPressed: { opacity: 0.88 },
  btnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
});
