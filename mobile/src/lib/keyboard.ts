import { Platform } from 'react-native';

import { layout } from '@/constants/theme';

/** Offset extra a somar ao safe-area top no iOS (cabeçalho + chrome). */
export function chatKeyboardVerticalOffset(safeAreaTop: number): number {
  if (Platform.OS !== 'ios') return 0;
  return safeAreaTop + layout.chatHeaderKeyboardOffsetIOS;
}

export function dashboardKeyboardVerticalOffset(safeAreaTop: number): number {
  if (Platform.OS !== 'ios') return 0;
  return safeAreaTop + layout.dashboardKeyboardOffsetIOS;
}
