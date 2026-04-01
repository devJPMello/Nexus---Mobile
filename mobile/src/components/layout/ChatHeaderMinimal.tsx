import { useUser } from '@clerk/clerk-expo';
import { colors, layout, space, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  title: string;
  onBack: () => void;
  /** No chat: histórico + perfil. Em subpáginas (histórico, perfil): omitir ou false. */
  showActions?: boolean;
  onOpenHistory?: () => void;
  onOpenProfile?: () => void;
};

/** Largura aproximada da área dos dois ícones à direita no chat (alinhamento do título). */
const TRAILING_SLOT_WIDTH = layout.minTouchTarget + space.sm + layout.minTouchTarget;

export function ChatHeaderMinimal({
  title,
  onBack,
  showActions = true,
  onOpenHistory,
  onOpenProfile,
}: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const profileImage = user?.imageUrl;
  const profileInitial = (user?.firstName?.trim()?.[0] || user?.username?.trim()?.[0] || 'U').toUpperCase();

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed ? styles.iconBtnPressed : null]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons
            name="chevron-back"
            size={layout.headerIconSize}
            color={colors.textSecondary}
            accessibilityIgnoresInvertColors
          />
        </Pressable>

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {showActions && onOpenHistory && onOpenProfile ? (
          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.iconBtn, pressed ? styles.iconBtnPressed : null]}
              onPress={onOpenHistory}
              accessibilityRole="button"
              accessibilityLabel="Abrir histórico de chats"
            >
              <Image source={require('../../../assets/images/historia.png')} style={styles.historyIcon} />
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.iconBtn, pressed ? styles.iconBtnPressed : null]}
              onPress={onOpenProfile}
              accessibilityRole="button"
              accessibilityLabel="Abrir perfil e configurações"
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileAvatar} />
              ) : (
                <Text style={styles.profileFallback}>{profileInitial}</Text>
              )}
            </Pressable>
          </View>
        ) : (
          <View style={styles.trailingSpacer} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
    backgroundColor: colors.backgroundMuted,
    paddingHorizontal: space.smd,
    paddingBottom: space.smd - space.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  iconBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: layout.minTouchTarget / 2,
  },
  iconBtnPressed: { backgroundColor: colors.overlayPressed, opacity: 0.92 },
  historyIcon: {
    width: layout.historyIconSize,
    height: layout.historyIconSize,
    resizeMode: 'contain',
    tintColor: colors.textPrimary,
  },
  profileAvatar: { width: layout.avatarSm, height: layout.avatarSm, borderRadius: layout.avatarSm / 2 },
  profileFallback: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  title: { flex: 1, ...typography.screenTitle },
  actions: { flexDirection: 'row', gap: space.sm },
  trailingSpacer: { width: TRAILING_SLOT_WIDTH },
});
