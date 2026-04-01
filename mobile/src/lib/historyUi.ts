import { AGENT_LABELS, type FrontendAgentId } from '@/constants/agentTypes';

/** Paridade com `HistoryOffCanvas.jsx` (web). */
export const HISTORY_AGENT_COLORS: Record<FrontendAgentId, string> = {
  geral: '#10B981',
  summaries: '#06B6D4',
  'study-plan': '#8B5CF6',
};

export const HISTORY_AGENT_FALLBACK_COLOR = '#64748B';

export type HistoryFilterValue = 'all' | FrontendAgentId;

export const HISTORY_FILTER_OPTIONS: { value: HistoryFilterValue; label: string }[] = [
  { value: 'all', label: 'Todos os agentes' },
  { value: 'geral', label: AGENT_LABELS.geral },
  { value: 'summaries', label: AGENT_LABELS.summaries },
  { value: 'study-plan', label: AGENT_LABELS['study-plan'] },
];

export function historyAgentLabel(agentKey: FrontendAgentId): string {
  return AGENT_LABELS[agentKey] ?? 'Chat Livre';
}

export function formatHistoryTimestamp(value: string | Date | undefined | null): string {
  if (value == null || value === '') return '';
  try {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
