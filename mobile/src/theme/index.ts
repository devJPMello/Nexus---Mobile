import type { ViewStyle } from 'react-native';

import { colors } from './colors';
import { radii, spacing } from './spacing';
import { typography } from './typography';

export const cardShadow: ViewStyle = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.22,
  shadowRadius: 5,
  elevation: 3,
};

export const layout = {
  minTouchTarget: 44,
  headerIconSize: 26,
  historyIconSize: 18,
  avatarSm: 28,
  emptyStateIcon: 48,
  chatHeaderKeyboardOffsetIOS: 52,
  dashboardKeyboardOffsetIOS: 56,
} as const;

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  cardShadow,
  layout,
};

export { colors, spacing, radii, typography };
