import { colors, radii, space } from '@/constants/theme';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

type Props = {
  /** Quando true, alinha como mensagem do assistente na lista; quando false, compacto (ex.: dashboard). */
  variant?: 'bubble' | 'compact';
};

export function NexusSendingIndicator({ variant = 'bubble' }: Props) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  if (variant === 'compact') {
    return (
      <View
        style={styles.compactRow}
        accessibilityLiveRegion="polite"
        accessibilityLabel="Nexus a gerar resposta"
      >
        <Animated.Image
          source={require('../../../assets/images/logo-branca.png')}
          style={[styles.logoCompact, { opacity }]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </View>
    );
  }

  return (
    <View
      style={styles.row}
      accessibilityLiveRegion="polite"
      accessibilityLabel="Nexus a gerar resposta"
    >
      <View style={styles.bubble}>
        <Animated.Image
          source={require('../../../assets/images/logo-branca.png')}
          style={[styles.logo, { opacity }]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <Text style={styles.caption}>Gerando resposta…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginVertical: space.sm,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '88%',
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.sm + 6,
    borderRadius: radii.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
    borderColor: colors.borderSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  logo: { width: 28, height: 28 },
  caption: { color: colors.textSubtle, fontSize: 14 },
  compactRow: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCompact: { width: 32, height: 32 },
});
