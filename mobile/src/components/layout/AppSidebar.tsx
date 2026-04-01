import { ChatListBubble } from '@/components/chat/ChatListBubble';
import { colors, radii, space, typography } from '@/constants/theme';
import type { CommunitySectionId } from '@/constants/community';
import { CHAT_NAV_ITEMS, type FrontendAgentId } from '@/constants/agentTypes';
import { HOME_AGENT_ICONS } from '@/constants/homeAgentIcons';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  LayoutAnimation,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  visible: boolean;
  /** Só destaca um card quando há agente explícito no contexto (evita marcar “Geral” só pelo default do composer). */
  activeAgent: FrontendAgentId | null;
  onClose: () => void;
  onOpenAgent: (agent: FrontendAgentId) => void;
  onOpenCommunity: (section: CommunitySectionId) => void;
};

export function AppSidebar({
  visible,
  activeAgent,
  onClose,
  onOpenAgent,
  onOpenCommunity,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const panelW = Math.min(windowWidth * 0.82, 360);
  const progress = useRef(new Animated.Value(0)).current;
  const [internalVisible, setInternalVisible] = useState(false);
  const [communityExpanded, setCommunityExpanded] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental?.(true);
    }
  }, []);

  useEffect(() => {
    progress.stopAnimation();
    if (visible) {
      setInternalVisible(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setInternalVisible(false);
      });
    }
  }, [visible, progress]);

  if (!visible && !internalVisible) return null;

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-panelW, 0],
  });
  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        pointerEvents="auto"
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar menu lateral" />
      </Animated.View>
      <Animated.View style={[styles.panel, { width: panelW, transform: [{ translateX }] }]}>
        <View style={[styles.logoSection, { paddingTop: insets.top + space.sm + 2 }]}>
          <Image
            source={require('../../../assets/images/logo-branca.png')}
            style={styles.logo}
            accessibilityIgnoresInvertColors
          />
        </View>

        <Text style={styles.title}>Conversas</Text>

        <View style={styles.list}>
          {CHAT_NAV_ITEMS.map((chat) => (
            <ChatListBubble
              key={chat.id}
              title={chat.title}
              subtitle={chat.subtitle}
              icon={HOME_AGENT_ICONS[chat.id]}
              active={activeAgent != null && chat.id === activeAgent}
              onPress={() => onOpenAgent(chat.id)}
              accessibilityLabel={`Abrir ${chat.title}`}
            />
          ))}

          <View style={styles.communityCard}>
            <Pressable
              style={({ pressed }) => [styles.communityPressable, pressed ? styles.rowPressed : null]}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setCommunityExpanded((prev) => !prev);
              }}
              accessibilityRole="button"
              accessibilityLabel="Expandir chats da Comunidade"
            >
              {/*
                Mesmo recuo que ChatListBubble: padding inner + faixa 3px + marginRight
                antes do ícone — sem isto o ícone da Comunidade ficava ~15px mais à esquerda.
              */}
              <View style={styles.communityInner}>
                <View style={styles.communityStripeSpacer} />
                <View style={styles.communityRowMain}>
                  <Image
                    source={require('../../../assets/images/comunidade.png')}
                    style={styles.communityIcon}
                    accessibilityIgnoresInvertColors
                  />
                  <Text style={styles.communityText} numberOfLines={1}>
                    Comunidade
                  </Text>
                  <Text style={styles.expandIcon}>{communityExpanded ? '▾' : '▸'}</Text>
                </View>
              </View>
            </Pressable>

            {communityExpanded ? (
              <View style={styles.communityChildren}>
                <Pressable
                  style={({ pressed }) => [styles.childRow, pressed ? styles.rowPressed : null]}
                  onPress={() => onOpenCommunity('dicas')}
                  accessibilityRole="button"
                  accessibilityLabel="Abrir Comunidade Dicas"
                >
                  <Text style={styles.childTitle}>Comunidade - Dicas</Text>
                  <Text style={styles.childSubtitle}>Troca de dicas e produtividade</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.childRow, pressed ? styles.rowPressed : null]}
                  onPress={() => onOpenCommunity('duvidas')}
                  accessibilityRole="button"
                  accessibilityLabel="Abrir Comunidade Dúvidas"
                >
                  <Text style={styles.childTitle}>Comunidade - Dúvidas</Text>
                  <Text style={styles.childSubtitle}>Perguntas e respostas da comunidade</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    zIndex: 1,
  },
  panel: {
    maxWidth: 360,
    height: '100%',
    backgroundColor: colors.backgroundMuted,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: 14,
    zIndex: 2,
    elevation: 6,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  logoSection: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: space.sm + 2,
  },
  logo: {
    width: '100%',
    height: 120,
    maxWidth: 220,
    resizeMode: 'contain',
  },
  title: {
    ...typography.sidebarSection,
    marginBottom: space.sm + 4,
  },
  communityCard: {
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 14,
    backgroundColor: colors.surfaceElevated,
    marginBottom: space.sm + 4,
    overflow: 'hidden',
  },
  communityPressable: { width: '100%' },
  /** Espelha `ChatListBubble` → `styles.inner` (padding + linha da faixa antes do ícone). */
  communityInner: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: space.sm + 6,
    paddingVertical: space.sm + 4,
  },
  /** Mesmas medidas que `styles.stripe` + marginRight no ChatListBubble (faixa invisível). */
  communityStripeSpacer: {
    width: 3,
    alignSelf: 'stretch',
    marginRight: space.sm + 4,
  },
  /** Mesmo que `styles.row` no ChatListBubble: ícone, título, chevron à direita. */
  communityRowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm + 4,
    minWidth: 0,
  },
  communityIcon: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
    tintColor: '#e0e0e0',
  },
  communityText: { ...typography.cardTitle, flex: 1, minWidth: 0 },
  expandIcon: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: space.xs,
  },
  rowPressed: { opacity: 0.88 },
  list: { flex: 1, paddingBottom: space.lg },
  communityChildren: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
    gap: 6,
  },
  childRow: {
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: colors.surface,
  },
  childTitle: typography.cardTitle,
  childSubtitle: {
    ...typography.caption,
    marginTop: space.xs,
  },
});
