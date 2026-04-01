import { Platform } from 'react-native';

import { colors } from '@/constants/theme';

/** Opções partilhadas do Stack (dashboard, chat, histórico, comunidade). */
export const rootStackScreenOptions = {
  contentStyle: { backgroundColor: colors.background },
  headerShown: false as const,
  animation: 'slide_from_right' as const,
  gestureEnabled: true,
  fullScreenGestureEnabled: Platform.OS === 'ios',
};
