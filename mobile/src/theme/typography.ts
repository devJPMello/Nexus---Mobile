import type { TextStyle } from 'react-native';

import { colors } from './colors';

export const typography = {
  appTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: colors.textPrimary,
  } satisfies TextStyle,
  screenTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  sectionTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  sidebarSection: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  greeting: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.textSecondary,
  } satisfies TextStyle,
  invite: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '500',
    color: colors.textPrimary,
  } satisfies TextStyle,
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textPrimary,
  } satisfies TextStyle,
  bodySemibold: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  } satisfies TextStyle,
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  } satisfies TextStyle,
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: colors.textMuted,
  } satisfies TextStyle,
  emptyTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.textSecondary,
  } satisfies TextStyle,
  emptySubtitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textMuted,
    textAlign: 'center',
  } satisfies TextStyle,
  stateTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  } satisfies TextStyle,
  stateBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textMuted,
    textAlign: 'center',
  } satisfies TextStyle,
  stateTitleError: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.dangerSoft,
    textAlign: 'center',
  } satisfies TextStyle,
} as const;
