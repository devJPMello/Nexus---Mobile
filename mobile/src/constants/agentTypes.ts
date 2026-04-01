/** Igual a `frontend/src/constants/agentTypes.js` — IDs do cliente ↔ enum do backend. */
export type FrontendAgentId = 'geral' | 'study-plan' | 'summaries';

export const AGENT_TYPE_MAP: Record<FrontendAgentId, string> = {
  'study-plan': 'study_plan',
  summaries: 'summary',
  geral: 'general',
};

export const FRONTEND_AGENT_MAP: Record<string, string> = {
  study_plan: 'study-plan',
  summary: 'summaries',
  general: 'geral',
};

export const AGENT_LABELS: Record<string, string> = {
  'study-plan': 'Plano de Estudos',
  summaries: 'Resumos',
  geral: 'Chat Geral',
};

export const getBackendAgentType = (frontendId: string): string | null =>
  (AGENT_TYPE_MAP as Record<string, string>)[frontendId] ?? null;

export const getFrontendAgentId = (backendType: string): string | null =>
  FRONTEND_AGENT_MAP[backendType] ?? null;

/** Três chats principais (home + sidebar, mesma ordem e subtítulos). Comunidade fica só na sidebar. */
export type ChatNavItem = {
  id: FrontendAgentId;
  title: string;
  subtitle: string;
};

export const CHAT_NAV_ITEMS: ChatNavItem[] = [
  { id: 'geral', title: AGENT_LABELS.geral, subtitle: 'Conversa livre' },
  { id: 'study-plan', title: AGENT_LABELS['study-plan'], subtitle: 'Planejamento com IA' },
  { id: 'summaries', title: AGENT_LABELS.summaries, subtitle: 'Resumos automáticos' },
];

/** Estado vazio da lista de mensagens + placeholder do campo (por agente). Ícones: ver `HOME_AGENT_ICONS`. */
export const CHAT_SCREEN_COPY: Record<
  FrontendAgentId,
  { emptyTitle: string; emptySubtitle: string; inputPlaceholder: string }
> = {
  geral: {
    emptyTitle: 'Chat geral',
    emptySubtitle:
      'Conversa livre com o assistente: tire dúvidas, peça explicações ou compartilhe o que precisar. Escreva abaixo ou envie um anexo.',
    inputPlaceholder: 'Mensagem no chat geral…',
  },
  summaries: {
    emptyTitle: 'Resumos',
    emptySubtitle:
      'Envie texto, PDF ou imagem para o assistente sintetizar ou organizar em resumo. Útil para apontamentos, artigos ou materiais de estudo.',
    inputPlaceholder: 'Pedido de resumo ou mensagem…',
  },
  'study-plan': {
    emptyTitle: 'Plano de estudos',
    emptySubtitle:
      'Descreva disciplinas, objetivos, prazos e rotina. O assistente ajuda a montar e ajustar seu plano de estudos passo a passo.',
    inputPlaceholder: 'Disciplinas, prazos ou dúvidas sobre o plano…',
  },
};
