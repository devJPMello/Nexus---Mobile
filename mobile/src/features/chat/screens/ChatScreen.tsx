import { useFocusEffect } from '@react-navigation/native';
import { useChatSessionContext } from '@/context/ChatSessionContext';
import { Redirect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ChatScreen as ChatFeatureScreen } from '@/components/chat/ChatScreen';
import { colors } from '@/constants/theme';

export function ChatScreen() {
  const { currentAgent, takePendingDashboardSend, sendMessage } = useChatSessionContext();
  const [allowRedirect, setAllowRedirect] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAllowRedirect(true), 350);
    return () => clearTimeout(t);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const run = () => {
        if (!currentAgent) return;
        const p = takePendingDashboardSend();
        if (p && (p.text.trim() || p.files.length > 0 || p.images.length > 0)) {
          void sendMessage(p.text, p.files, p.images);
        }
      };
      const id = requestAnimationFrame(run);
      return () => cancelAnimationFrame(id);
    }, [currentAgent, sendMessage, takePendingDashboardSend]),
  );

  if (!currentAgent) {
    if (!allowRedirect) {
      return (
        <View style={styles.boot}>
          <ActivityIndicator color="#90caf9" size="large" />
        </View>
      );
    }
    return <Redirect href="/" />;
  }

  return <ChatFeatureScreen />;
}

const styles = StyleSheet.create({
  boot: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
});
