import { useUser } from '@clerk/clerk-expo';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { FrontendAgentId } from '@/constants/agentTypes';
import { getBackendAgentType } from '@/constants/agentTypes';
import { mapChatSendError, mapUploadError } from '@/lib/chatErrors';
import type { ChatMessage, SendChatApiResponse, ThreadRow } from '@/lib/chatTypes';
import { adaptHistoryForAgent, resolveAgentFromBackend } from '@/lib/chatHistory';
import { processUploadItemsForChat } from '@/lib/uploadProcessing';
import apiService, { type RnUploadFile } from '@/services/api';

export type PendingDashboardSend = {
  text: string;
  files: RnUploadFile[];
  images: string[];
};

export function useChatSession() {
  const { user } = useUser();
  const userId = user?.id ?? '';

  const [currentAgent, setCurrentAgent] = useState<FrontendAgentId | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [threadList, setThreadList] = useState<ThreadRow[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [threadsError, setThreadsError] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const activeThreadIdRef = useRef<string | null>(null);
  const pendingDashboardSendRef = useRef<PendingDashboardSend | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    activeThreadIdRef.current = activeThreadId;
  }, [activeThreadId]);

  /** `silent: true` atualiza a lista sem `threadsLoading` (evita skeleton/overlay e “lag” ao reabrir o histórico). */
  const refreshThreadList = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent === true;
    if (!silent) {
      setThreadsLoading(true);
    }
    setThreadsError(null);
    try {
      const data = (await apiService.getChatList(null, 1, 50)) as { threads?: ThreadRow[] };
      const threads = data?.threads;
      setThreadList(Array.isArray(threads) ? threads : []);
    } catch (e) {
      console.error('Erro ao carregar lista de conversas:', e);
      setThreadsError('Falha ao carregar o histórico. Verifique a conexão com a API.');
    } finally {
      if (!silent) {
        setThreadsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refreshThreadList();
  }, [refreshThreadList]);

  const fetchHistoryForThread = useCallback(async (threadId: string, agentKey: FrontendAgentId) => {
    const history = await apiService.getChatHistory(threadId);
    const rows = Array.isArray(history) ? (history as Record<string, unknown>[]) : [];
    return adaptHistoryForAgent(rows, agentKey);
  }, []);

  useEffect(() => {
    if (!activeThreadId || !currentAgent) {
      if (messagesRef.current.length === 0) {
        setMessages([]);
      }
      return;
    }

    let cancelled = false;

    const hydrateChat = async () => {
      // Primeira mensagem de um fio novo: o backend devolve threadId e activeThreadId deixa de ser null.
      // Re-hidratar em background é correcto, mas não mostrar o skeleton — a conversa já está no ecrã.
      const showHistoryOverlay = messagesRef.current.length === 0;
      if (showHistoryOverlay) {
        setHistoryLoading(true);
      }
      try {
        const prev = messagesRef.current;
        const hasMessagesWithImages = prev.some(
          (msg) => msg.sender === 'user' && msg.attachedImages && msg.attachedImages.length > 0,
        );

        if (!hasMessagesWithImages) {
          const normalized = await fetchHistoryForThread(activeThreadId, currentAgent);
          if (!cancelled) setMessages(normalized);
          return;
        }

        const frontendUserMessageIndices = new Map<number, NonNullable<ChatMessage['attachedImages']>>();
        let frontendUserIndex = 0;
        prev.forEach((msg) => {
          if (msg.sender === 'user') {
            if (msg.attachedImages && msg.attachedImages.length > 0) {
              frontendUserMessageIndices.set(frontendUserIndex, msg.attachedImages);
            }
            frontendUserIndex++;
          }
        });

        const normalized = await fetchHistoryForThread(activeThreadId, currentAgent);
        let backendUserIndex = 0;
        const mergedMessages = normalized.map((msg) => {
          if (msg.sender === 'user') {
            const preservedImages = frontendUserMessageIndices.get(backendUserIndex);
            backendUserIndex++;
            if (preservedImages && preservedImages.length > 0) {
              return { ...msg, attachedImages: preservedImages };
            }
          }
          return msg;
        });

        if (!cancelled) setMessages(mergedMessages);
      } catch (e) {
        console.error('Erro ao buscar histórico:', e);
        if (!cancelled) {
          setMessages([]);
          setHistoryError('Não foi possível carregar o histórico. Tente novamente.');
        }
      } finally {
        if (!cancelled && showHistoryOverlay) {
          setHistoryLoading(false);
        }
      }
    };

    void hydrateChat();
    return () => {
      cancelled = true;
    };
  }, [activeThreadId, currentAgent, fetchHistoryForThread]);

  const armPendingDashboardSend = useCallback((payload: PendingDashboardSend) => {
    pendingDashboardSendRef.current = payload;
  }, []);

  const takePendingDashboardSend = useCallback((): PendingDashboardSend | null => {
    const p = pendingDashboardSendRef.current;
    pendingDashboardSendRef.current = null;
    return p;
  }, []);

  const selectAgent = useCallback((agent: FrontendAgentId) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setHistoryError(null);
    setCurrentAgent(agent);
    setActiveThreadId(null);
    setMessages([]);
  }, []);

  const selectThread = useCallback((thread: ThreadRow) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    const agentKey = resolveAgentFromBackend(thread.agente_utilizado);
    setHistoryError(null);
    setCurrentAgent(agentKey);
    setActiveThreadId(thread.thread_id);
    setMessages([]);
  }, []);

  const backToDashboard = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setSending(false);
    setHistoryError(null);
    setCurrentAgent(null);
    setActiveThreadId(null);
    setMessages([]);
  }, []);

  const retryHistory = useCallback(async () => {
    if (!activeThreadId || !currentAgent) return;
    setHistoryError(null);
    setHistoryLoading(true);
    try {
      const prev = messagesRef.current;
      const hasMessagesWithImages = prev.some(
        (msg) => msg.sender === 'user' && msg.attachedImages && msg.attachedImages.length > 0,
      );

      if (!hasMessagesWithImages) {
        const normalized = await fetchHistoryForThread(activeThreadId, currentAgent);
        setMessages(normalized);
        return;
      }

      const frontendUserMessageIndices = new Map<number, NonNullable<ChatMessage['attachedImages']>>();
      let frontendUserIndex = 0;
      prev.forEach((msg) => {
        if (msg.sender === 'user') {
          if (msg.attachedImages && msg.attachedImages.length > 0) {
            frontendUserMessageIndices.set(frontendUserIndex, msg.attachedImages);
          }
          frontendUserIndex++;
        }
      });

      const normalized = await fetchHistoryForThread(activeThreadId, currentAgent);
      let backendUserIndex = 0;
      const mergedMessages = normalized.map((msg) => {
        if (msg.sender === 'user') {
          const preservedImages = frontendUserMessageIndices.get(backendUserIndex);
          backendUserIndex++;
          if (preservedImages && preservedImages.length > 0) {
            return { ...msg, attachedImages: preservedImages };
          }
        }
        return msg;
      });

      setMessages(mergedMessages);
    } catch (e) {
      console.error('Erro ao tentar recarregar histórico:', e);
      setMessages([]);
      setHistoryError('Não foi possível carregar o histórico. Tente novamente.');
    } finally {
      setHistoryLoading(false);
    }
  }, [activeThreadId, currentAgent, fetchHistoryForThread]);

  const cancelSend = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setSending(false);
  }, []);

  const editMessageAndResend = useCallback(
    async (messageId: string | number, newText: string) => {
      if (!newText.trim()) return;
      const agent = currentAgent;
      if (!agent) return;

      cancelSend();
      await new Promise((r) => setTimeout(r, 100));

      setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === messageId);
        if (idx === -1) return prev;
        const updated = prev.map((m) => (m.id === messageId ? { ...m, text: newText } : m));
        const after = updated[idx + 1];
        if (after?.sender === 'assistant') {
          return updated.filter((_, i) => i !== idx + 1);
        }
        return updated;
      });

      const abortController = new AbortController();
      abortControllerRef.current = abortController;
      setSending(true);

      try {
        const backendAgentType = getBackendAgentType(agent);
        const response = (await apiService.sendChatMessage(
          newText,
          backendAgentType,
          activeThreadIdRef.current,
          null,
          abortController,
        )) as SendChatApiResponse;

        const threadId = response.threadId || activeThreadIdRef.current;
        if (threadId) {
          setActiveThreadId(threadId);
        }

        const assistantMessage: ChatMessage = {
          id: Date.now() + 1,
          text: response.response,
          sender: 'assistant',
          timestamp: new Date(),
          agent,
        };

        setMessages((prev) => {
          const copy = [...prev];
          const idx = copy.findIndex((m) => m.id === messageId);
          if (idx !== -1) {
            copy.splice(idx + 1, 0, assistantMessage);
          } else {
            copy.push(assistantMessage);
          }
          return copy;
        });

        if (threadId) {
          void refreshThreadList({ silent: true });
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.message === 'REQUEST_ABORTED') {
          return;
        }
        const errorMessage: ChatMessage = {
          id: Date.now() + 1,
          text: mapChatSendError(error),
          sender: 'assistant',
          timestamp: new Date(),
          agent,
        };
        setMessages((prev) => {
          const copy = [...prev];
          const idx = copy.findIndex((m) => m.id === messageId);
          if (idx !== -1) {
            copy.splice(idx + 1, 0, errorMessage);
          } else {
            copy.push(errorMessage);
          }
          return copy;
        });
      } finally {
        if (abortControllerRef.current === abortController) {
          abortControllerRef.current = null;
        }
        setSending(false);
      }
    },
    [cancelSend, currentAgent, refreshThreadList],
  );

  const sendMessage = useCallback(
    async (message: string, files: RnUploadFile[], imageDataUrls: string[]) => {
      const agent = currentAgent;
      if (!agent) return;

      const filesArray = files ?? [];
      const imagesArray = imageDataUrls ?? [];

      if (!message.trim() && filesArray.length === 0 && imagesArray.length === 0) {
        return;
      }

      let threadIdToUse = activeThreadId;

      let displayText = message;
      if ((filesArray.length > 0 || imagesArray.length > 0) && !message.trim()) {
        if (imagesArray.length > 0 && filesArray.length === 0) {
          displayText = `${imagesArray.length} imagem(ns) anexada(s)`;
        } else if (filesArray.length > 0 && imagesArray.length === 0) {
          displayText = 'Arquivos anexados';
        } else {
          displayText = `${imagesArray.length} imagem(ns) e ${filesArray.length} arquivo(s) anexado(s)`;
        }
      } else if (filesArray.length > 0 || imagesArray.length > 0) {
        displayText = message;
      }

      const userMessage: ChatMessage = {
        id: Date.now(),
        text: displayText || '',
        sender: 'user',
        timestamp: new Date(),
        agent,
        attachedFiles:
          filesArray.length > 0
            ? filesArray.map((file) => ({
                name: file.name,
                type: file.type || 'application/pdf',
                ...(typeof file.size === 'number' ? { size: file.size } : {}),
              }))
            : undefined,
        attachedImages:
          imagesArray.length > 0
            ? imagesArray.map((img, index) => ({
                preview: img,
                name: `Imagem ${index + 1}`,
              }))
            : undefined,
      };

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setSending(true);
      setMessages((prev) => [...prev, userMessage]);
      messagesRef.current = [...messagesRef.current, userMessage];

      let finalMessage = message;
      let imagesToSend: string[] | undefined;

      if (imagesArray.length > 0) {
        const validImages = imagesArray.filter((img) => {
          if (typeof img !== 'string') return false;
          return img.startsWith('data:image/') || img.length > 100;
        });
        if (validImages.length > 0) {
          imagesToSend = validImages;
          if (!message || !message.trim()) {
            finalMessage = `Por favor, analise esta(s) imagem(ns) e me explique o que você vê.`;
          }
        }
      }

      if (filesArray.length > 0) {
        if (!userId) {
          setSending(false);
          const errMsg: ChatMessage = {
            id: Date.now() + 1,
            text: 'Erro: inicie sessão para enviar arquivos.',
            sender: 'assistant',
            timestamp: new Date(),
            agent,
          };
          setMessages((prev) => [...prev, errMsg]);
          return;
        }
        try {
          const uploadResult = (await apiService.uploadUserContent(filesArray, userId)) as {
            items?: {
              filename?: string;
              textContent?: string;
              hasImages?: boolean;
              images?: string[];
            }[];
          };
          if (uploadResult.items && uploadResult.items.length > 0) {
            const processed = processUploadItemsForChat(
              uploadResult.items,
              filesArray,
              message,
              imagesToSend,
            );
            finalMessage = processed.finalMessage;
            imagesToSend = processed.imagesToSend;
          } else {
            console.warn('Upload result sem items:', uploadResult);
          }
        } catch (uploadError) {
          console.error(uploadError);
          setSending(false);
          const errorMessage: ChatMessage = {
            id: Date.now() + 1,
            text: mapUploadError(uploadError),
            sender: 'assistant',
            timestamp: new Date(),
            agent,
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }
      }

      try {
        const backendAgentType = getBackendAgentType(agent);
        const response = (await apiService.sendChatMessage(
          finalMessage,
          backendAgentType,
          threadIdToUse,
          imagesToSend ?? null,
          abortController,
        )) as SendChatApiResponse;

        const threadId = response.threadId || threadIdToUse;
        if (threadId) {
          setActiveThreadId(threadId);
        }

        const assistantMessage: ChatMessage = {
          id: Date.now() + 1,
          text: response.response,
          sender: 'assistant',
          timestamp: new Date(),
          agent,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        if (threadId) {
          void refreshThreadList({ silent: true });
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.message === 'REQUEST_ABORTED') {
          return;
        }
        const errorMessage: ChatMessage = {
          id: Date.now() + 1,
          text: mapChatSendError(error),
          sender: 'assistant',
          timestamp: new Date(),
          agent,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        if (abortControllerRef.current === abortController) {
          abortControllerRef.current = null;
        }
        setSending(false);
      }
    },
    [activeThreadId, currentAgent, refreshThreadList, userId],
  );

  const clearAllHistory = useCallback(async () => {
    const res = await apiService.clearAllHistory();
    setMessages([]);
    setActiveThreadId(null);
    setThreadList([]);
    await refreshThreadList({ silent: true });
    return res;
  }, [refreshThreadList]);

  return {
    currentAgent,
    selectAgent,
    backToDashboard,
    armPendingDashboardSend,
    takePendingDashboardSend,
    messages,
    threadList,
    activeThreadId,
    sending,
    threadsLoading,
    threadsError,
    historyLoading,
    historyError,
    retryHistory,
    refreshThreadList,
    selectThread,
    sendMessage,
    cancelSend,
    editMessageAndResend,
    clearAllHistory,
  };
}
