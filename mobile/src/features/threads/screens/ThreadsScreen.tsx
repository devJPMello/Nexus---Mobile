import { useFocusEffect } from '@react-navigation/native';
import type { FrontendAgentId } from '@/constants/agentTypes';
import { colors, layout, radii, space, typography } from '@/constants/theme';
import { UiStatePanel } from '@/components/ui/UiStatePanel';
import { useChatSessionContext } from '@/context/ChatSessionContext';
import { resolveAgentFromBackend } from '@/lib/chatHistory';
import {
  formatHistoryTimestamp,
  HISTORY_AGENT_COLORS,
  HISTORY_AGENT_FALLBACK_COLOR,
  HISTORY_FILTER_OPTIONS,
  historyAgentLabel,
  type HistoryFilterValue,
} from '@/lib/historyUi';
import { ChatHeaderMinimal } from '@/components/layout/ChatHeaderMinimal';
import { apiBaseUrlDisplay } from '@/lib/env';
import type { ThreadRow } from '@/lib/chatTypes';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  LayoutAnimation,
  Pressable,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  UIManager,
} from 'react-native';

type ThreadWithAgent = ThreadRow & {
  agentKey: FrontendAgentId;
  agentLabel: string;
};

export function ThreadsScreen() {
  const { threadList, threadsLoading, threadsError, selectThread, refreshThreadList, activeThreadId } =
    useChatSessionContext();

  const [selectedFilter, setSelectedFilter] = useState<HistoryFilterValue>('all');
  const [pullRefreshing, setPullRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setSelectedFilter('all');
      void refreshThreadList({ silent: true });
    }, [refreshThreadList]),
  );

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        UIManager.setLayoutAnimationEnabledExperimental?.(true);
      }
    }, []),
  );

  const normalizedThreads = useMemo((): ThreadWithAgent[] => {
    return threadList
      .filter((t) => typeof t.thread_id === 'string' && t.thread_id.trim().length > 0)
      .map((thread) => {
        const agentKey = resolveAgentFromBackend(thread.agente_utilizado);
        return {
          ...thread,
          agentKey,
          agentLabel: historyAgentLabel(agentKey),
        };
      });
  }, [threadList]);

  const filteredThreads = useMemo(() => {
    if (selectedFilter === 'all') return normalizedThreads;
    return normalizedThreads.filter((t) => t.agentKey === selectedFilter);
  }, [normalizedThreads, selectedFilter]);

  const onPullRefresh = useCallback(async () => {
    setPullRefreshing(true);
    try {
      await refreshThreadList({ silent: true });
    } finally {
      setPullRefreshing(false);
    }
  }, [refreshThreadList]);

  const onSelect = useCallback(
    (item: ThreadRow) => {
      selectThread(item);
      router.replace('/chat');
    },
    [selectThread],
  );

  const renderThread = useCallback(
    ({ item }: { item: ThreadWithAgent }) => {
      const metaDate = formatHistoryTimestamp(item.ultima_mensagem);
      const count = item.total_mensagens ?? 0;
      const color = HISTORY_AGENT_COLORS[item.agentKey] ?? HISTORY_AGENT_FALLBACK_COLOR;

      return (
        <Pressable
          style={[styles.card, item.thread_id === activeThreadId ? styles.cardActive : undefined]}
          onPress={() => {
            onSelect(item);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Abrir conversa ${item.titulo ?? item.thread_id}`}
        >
          <View style={styles.titleRow}>
            <View style={[styles.indicator, { backgroundColor: color }]} />
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.titulo || 'Conversa sem título'}
            </Text>
          </View>
          <Text style={styles.agentLine}>{item.agentLabel}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{count} mensagens</Text>
            {metaDate ? (
              <>
                <Text style={styles.metaSep}> · </Text>
                <Text style={styles.metaText}>{metaDate}</Text>
              </>
            ) : null}
          </View>
        </Pressable>
      );
    },
    [activeThreadId, onSelect],
  );

  const FilterHeader = (
    <View style={styles.headerBlock}>
      <Text style={styles.filterLabel}>Filtrar por agente</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {HISTORY_FILTER_OPTIONS.map((opt) => {
          const selected = selectedFilter === opt.value;
          return (
            <Pressable
              key={opt.value}
              style={[styles.chip, selected ? styles.chipSelected : undefined]}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setSelectedFilter(opt.value);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={opt.label}
            >
              <Text style={[styles.chipText, selected ? styles.chipTextSelected : undefined]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const listEmptyErrorMessage = [
    `API configurada no app: ${apiBaseUrlDisplay || 'não definida'}.`,
    'No celular, use o IP da máquina em vez de localhost.',
  ].join('\n\n');

  const ListEmpty = threadsLoading ? (
    <UiStatePanel
      variant="loading"
      title="Carregando conversas…"
      message="A atualizar a lista de histórico."
      accessibilityLiveRegion="polite"
    />
  ) : threadsError ? (
    <UiStatePanel
      variant="error"
      title="Não foi possível carregar o histórico."
      message={listEmptyErrorMessage}
      actionLabel="Tentar novamente"
      onAction={() => void refreshThreadList()}
      accessibilityLiveRegion="polite"
    />
  ) : threadList.length > 0 && filteredThreads.length === 0 ? (
    <UiStatePanel
      variant="empty"
      icon="funnel-outline"
      title="Nenhuma conversa com este filtro"
      message='Use "Todos os agentes" acima ou escolha outro agente.'
      actionLabel="Ver todas as conversas"
      onAction={() => setSelectedFilter('all')}
    />
  ) : (
    <UiStatePanel
      variant="empty"
      title="Sem conversas ainda"
      message="Suas interações aparecerão aqui assim que você conversar com um agente."
      leading={
        <Image
          source={require('../../../../assets/images/historia.png')}
          style={styles.emptyHistoryIcon}
          accessibilityIgnoresInvertColors
        />
      }
    />
  );

  return (
    <View style={styles.container}>
      <ChatHeaderMinimal
        title="Histórico de Interações"
        onBack={() => router.back()}
        showActions={false}
      />
      {FilterHeader}
      <View style={styles.listArea}>
        <FlatList
          style={styles.list}
          data={filteredThreads}
          keyExtractor={(item) => item.thread_id}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={filteredThreads.length === 0 ? styles.listContentEmpty : styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={pullRefreshing}
              onRefresh={onPullRefresh}
              tintColor={colors.link}
            />
          }
          renderItem={renderThread}
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={10}
          maxToRenderPerBatch={8}
          windowSize={8}
          updateCellsBatchingPeriod={50}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listArea: { flex: 1, position: 'relative' },
  list: { flex: 1 },
  listContent: { paddingBottom: space.lg },
  listContentEmpty: { flexGrow: 1, justifyContent: 'center' },
  emptyHistoryIcon: {
    width: layout.emptyStateIcon,
    height: layout.emptyStateIcon,
    resizeMode: 'contain',
    tintColor: colors.textSubtle,
  },
  headerBlock: {
    paddingHorizontal: space.md,
    paddingTop: space.smd,
    paddingBottom: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  filterLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSubtle,
    marginBottom: space.smd,
    fontSize: 13,
  },
  chipsRow: { flexDirection: 'row', gap: space.sm, paddingRight: space.md },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  chipSelected: {
    backgroundColor: colors.accentSurface,
    borderColor: colors.accent,
  },
  chipText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: colors.textPrimary },
  card: {
    marginHorizontal: space.md,
    marginTop: space.sm,
    paddingVertical: space.smd,
    paddingHorizontal: space.smd,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  cardActive: {
    backgroundColor: colors.accentSurface,
    borderColor: colors.accent,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  indicator: {
    width: 3,
    borderRadius: radii.xs,
    marginTop: space.xs,
    height: space.md + space.xs,
    alignSelf: 'flex-start',
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  agentLine: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    marginTop: space.xs,
    marginLeft: space.smd,
    color: colors.textMuted,
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.xs, marginLeft: space.smd },
  metaText: { color: colors.textSubtle, fontSize: 11, lineHeight: 14 },
  metaSep: { color: colors.textSubtle, fontSize: 11, lineHeight: 14 },
});
