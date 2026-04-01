import { useUser } from '@clerk/clerk-expo';
import { BlurView } from 'expo-blur';
import type { CommunitySectionId } from '@/constants/community';
import { CHAT_NAV_ITEMS, CHAT_SCREEN_COPY, type FrontendAgentId } from '@/constants/agentTypes';
import { HOME_AGENT_ICONS } from '@/constants/homeAgentIcons';
import { colors, layout, radii, space, typography } from '@/constants/theme';
import { useChatSessionContext } from '@/context/ChatSessionContext';
import { hapticLight } from '@/lib/haptics';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatComposer } from '@/components/chat/ChatComposer';
import { ChatListBubble } from '@/components/chat/ChatListBubble';
import { NexusSendingIndicator } from '@/components/chat/NexusSendingIndicator';
import { AppSidebar } from '@/components/layout/AppSidebar';
import type { RnUploadFile } from '@/services/api';

/** Dashboard inicial: mesmos três cards que a sidebar (CHAT_NAV_ITEMS), sem Comunidade. */
export function MainDashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    selectAgent,
    currentAgent,
    armPendingDashboardSend,
    sending,
    cancelSend,
  } = useChatSessionContext();

  const userDisplayName = user?.firstName?.trim() || user?.username?.trim() || 'Usuário';

  const openAgentChat = (agent: FrontendAgentId) => {
    hapticLight();
    selectAgent(agent);
    setSidebarOpen(false);
    requestAnimationFrame(() => router.push('/chat'));
  };

  const handleDashboardSend = async (text: string, files: RnUploadFile[], images: string[]) => {
    if (!text.trim() && files.length === 0 && images.length === 0) return;
    hapticLight();
    armPendingDashboardSend({ text, files, images });
    selectAgent('geral');
    requestAnimationFrame(() => router.push('/chat'));
  };

  const openCommunity = (section: CommunitySectionId) => {
    hapticLight();
    cancelSend();
    setSidebarOpen(false);
    const path = section === 'dicas' ? '/community/dicas' : '/community/duvidas';
    requestAnimationFrame(() => router.push(path));
  };

  const topBarChrome = (
    <>
      <Pressable
        style={({ pressed }) => [styles.hamburgerBtn, pressed ? styles.headerBtnPressed : null]}
        onPress={() => {
          hapticLight();
          setSidebarOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="Abrir menu lateral"
      >
        <Ionicons name="menu" size={26} color={colors.textPrimary} accessibilityIgnoresInvertColors />
      </Pressable>
      <View style={styles.titleCenter} pointerEvents="none">
        <Text style={styles.title}>Nexus</Text>
      </View>
      <View style={styles.topActions}>
        <Pressable
          style={({ pressed }) => [styles.historyBtn, pressed ? styles.headerBtnPressed : null]}
          onPress={() => router.push('/threads')}
          accessibilityRole="button"
          accessibilityLabel="Abrir histórico de chats"
        >
          <Image source={require('../../../assets/images/historia.png')} style={styles.historyIcon} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.historyBtn, pressed ? styles.headerBtnPressed : null]}
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
            accessibilityLabel="Abrir perfil e configurações"
        >
          {user?.imageUrl ? (
            <Image source={{ uri: user.imageUrl }} style={styles.profileAvatar} />
          ) : (
            <Text style={styles.profileFallback}>
              {(userDisplayName[0] || 'U').toUpperCase()}
            </Text>
          )}
        </Pressable>
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.kavRoot}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <View style={[styles.root, { paddingTop: insets.top }]}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={28} tint="dark" style={styles.topBarBlur}>
            <View style={styles.topBar}>{topBarChrome}</View>
          </BlurView>
        ) : (
          <View style={styles.topBarSolid}>
            <View style={styles.topBar}>{topBarChrome}</View>
          </View>
        )}

        <ScrollView
          style={styles.scrollFill}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          <Text style={styles.greeting}>Olá, {userDisplayName}</Text>
          <Text style={styles.prompt}>Vamos fazer resumos e organizar seu plano de estudos?</Text>

          {CHAT_NAV_ITEMS.map((chat) => (
            <ChatListBubble
              key={chat.id}
              title={chat.title}
              subtitle={chat.subtitle}
              icon={HOME_AGENT_ICONS[chat.id]}
              active={currentAgent != null && currentAgent === chat.id}
              onPress={() => openAgentChat(chat.id)}
              accessibilityLabel={`Abrir ${chat.title}`}
            />
          ))}
        </ScrollView>

        {sending ? <NexusSendingIndicator variant="compact" /> : null}
        <ChatComposer
          sending={sending}
          onSend={handleDashboardSend}
          onCancel={cancelSend}
          inputPlaceholder={CHAT_SCREEN_COPY.geral.inputPlaceholder}
        />

        <AppSidebar
          visible={sidebarOpen}
          activeAgent={currentAgent}
          onClose={() => setSidebarOpen(false)}
          onOpenAgent={openAgentChat}
          onOpenCommunity={openCommunity}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kavRoot: { flex: 1, backgroundColor: colors.background },
  root: { flex: 1, backgroundColor: colors.background },
  scrollFill: { flex: 1 },
  topBarBlur: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
  },
  topBarSolid: {
    backgroundColor: colors.backgroundMuted,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
  },
  topBar: {
    position: 'relative',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.smd,
  },
  titleCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: typography.appTitle,
  headerBtnPressed: { opacity: 0.85, backgroundColor: colors.overlayPressed },
  hamburgerBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBtn: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyIcon: {
    width: layout.historyIconSize,
    height: layout.historyIconSize,
    resizeMode: 'contain',
    tintColor: colors.textPrimary,
  },
  profileAvatar: { width: layout.avatarSm, height: layout.avatarSm, borderRadius: layout.avatarSm / 2 },
  profileFallback: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  topActions: { flexDirection: 'row', gap: space.sm },
  scroll: { paddingHorizontal: space.md, paddingBottom: space.lg + space.sm - space.xs },
  greeting: { ...typography.greeting, marginBottom: space.xs, marginTop: space.md + space.xs },
  prompt: { ...typography.invite, marginBottom: space.lg + space.sm },
});
