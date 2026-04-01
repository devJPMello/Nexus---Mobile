import type { MarkdownProps } from 'react-native-markdown-display';

import { colors, radii, space } from '@/constants/theme';

/** Estilos escuros para `react-native-markdown-display`, alinhados ao tema Nexus. */
export const markdownStyles: NonNullable<MarkdownProps['style']> = {
  body: { color: colors.textSecondary, fontSize: 15, lineHeight: 22 },
  heading1: { color: colors.textPrimary, fontSize: 20, marginVertical: space.sm },
  heading2: { color: colors.textPrimary, fontSize: 18, marginVertical: 6 },
  heading3: { color: colors.textSecondary, fontSize: 16, marginVertical: space.xs },
  paragraph: { marginTop: space.xs, marginBottom: space.sm },
  strong: { fontWeight: '700', color: colors.textPrimary },
  em: { fontStyle: 'italic' },
  bullet_list: { marginVertical: space.xs },
  ordered_list: { marginVertical: space.xs },
  list_item: { marginVertical: 2 },
  code_inline: {
    backgroundColor: colors.surfaceElevated,
    color: '#f48fb1',
    paddingHorizontal: space.xs,
    borderRadius: radii.sm - 4,
    fontFamily: 'monospace',
  },
  fence: {
    backgroundColor: colors.composerBar,
    color: '#c8e6c9',
    padding: 10,
    borderRadius: radii.sm,
    marginVertical: space.sm,
    fontFamily: 'monospace',
  },
  link: { color: colors.link },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingLeft: 10,
    marginVertical: space.sm,
    color: colors.textMuted,
  },
};
