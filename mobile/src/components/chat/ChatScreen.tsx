import { ChatComposer } from '@/components/chat/ChatComposer';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { NexusSendingIndicator } from '@/components/chat/NexusSendingIndicator';
import { ChatHeaderMinimal } from '@/components/layout/ChatHeaderMinimal';
import { UiStatePanel } from '@/components/ui/UiStatePanel';
import { CHAT_SCREEN_COPY } from '@/constants/agentTypes';
import { HOME_AGENT_ICONS } from '@/constants/homeAgentIcons';
import { colors, layout, space } from '@/constants/theme';
import { useChatSessionContext } from '@/context/ChatSessionContext';
import type { ChatMessage } from '@/lib/chatTypes';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

export function ChatScreen() {
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [draftText, setDraftText] = useState('');

  const {
    currentAgent,
    backToDashboard,
    messages,
    sending,
    historyLoading,
    historyError,
    sendMessage,
    cancelSend,
    editMessageAndResend,
    activeThreadId,
    threadList,
    retryHistory,
  } = useChatSessionContext();

  const handleBack = () => {
    setEditingId(null);
    setDraftText('');
    backToDashboard();
    router.back();
  };

  const startEdit = (id: string | number, text: string) => {
    cancelSend();
    setEditingId(id);
    setDraftText(text);
  };

  const saveEdit = () => {
    if (editingId == null || !draftText.trim()) return;
    void editMessageAndResend(editingId, draftText.trim());
    setEditingId(null);
    setDraftText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftText('');
  };

  useEffect(() => {
    const ev = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(ev, () => {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!sending) return;
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }, [sending]);

  if (!currentAgent) {
    return null;
  }

  const agentCopy = CHAT_SCREEN_COPY[currentAgent];
  const threadTitulo = threadList.find((thread) => thread.thread_id === activeThreadId)?.titulo?.trim();
  const currentTitle = threadTitulo || agentCopy.emptyTitle;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <ChatHeaderMinimal
        title={currentTitle}
        onBack={handleBack}
        onOpenHistory={() => router.push('/threads')}
        onOpenProfile={() => router.push('/settings')}
      />

      {historyLoading ? (
        <View style={styles.historyStateSlot} accessibilityLiveRegion="polite">
          <UiStatePanel
            variant="loading"
            title="Carregando histórico…"
            message="A sincronizar mensagens desta conversa."
          />
        </View>
      ) : historyError ? (
        <View style={styles.historyStateSlot} accessibilityLiveRegion="polite">
          <UiStatePanel
            variant="error"
            title="Não foi possível carregar o histórico."
            message={historyError}
            actionLabel="Tentar novamente"
            onAction={() => retryHistory()}
          />
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        style={styles.listFill}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isEditing={editingId === item.id}
            draftText={draftText}
            onChangeDraft={setDraftText}
            onStartEdit={startEdit}
            onSaveEdit={saveEdit}
            onCancelEdit={cancelEdit}
            editDisabled={sending}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          messages.length === 0 && !historyLoading && !historyError ? styles.listContentEmpty : null,
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          !historyLoading && !historyError ? (
            <UiStatePanel
              variant="empty"
              title={agentCopy.emptyTitle}
              message={agentCopy.emptySubtitle}
              leading={
                <Image
                  source={HOME_AGENT_ICONS[currentAgent]}
                  style={styles.emptyAgentIcon}
                  accessibilityIgnoresInvertColors
                />
              }
            />
          ) : null
        }
        ListFooterComponent={sending ? <NexusSendingIndicator variant="bubble" /> : null}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={10}
        removeClippedSubviews={Platform.OS === 'android'}
        accessibilityLabel="Lista de mensagens"
      />

      <ChatComposer
        sending={sending}
        onSend={sendMessage}
        onCancel={cancelSend}
        inputPlaceholder={agentCopy.inputPlaceholder}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  listFill: { flex: 1 },
  historyStateSlot: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
    backgroundColor: colors.surfaceElevated,
  },
  listContent: { paddingHorizontal: space.sm, paddingVertical: space.smd, flexGrow: 1 },
  listContentEmpty: { justifyContent: 'center' },
  emptyAgentIcon: {
    width: layout.emptyStateIcon,
    height: layout.emptyStateIcon,
    resizeMode: 'contain',
    tintColor: colors.textSubtle,
  },
});
