import type { FrontendAgentId } from '@/constants/agentTypes';
import { getFrontendAgentId } from '@/constants/agentTypes';
import type { AttachedFileMeta, ChatMessage } from '@/lib/chatTypes';

export function parseTimestamp(value: unknown): Date | null {
  if (value == null) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const date = new Date(value as string | number);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function resolveAgentFromBackend(agentType: string | null | undefined): FrontendAgentId {
  if (!agentType || agentType === 'Chat Livre') {
    return 'geral';
  }
  return (getFrontendAgentId(agentType) as FrontendAgentId) || 'geral';
}

/** Igual a `adaptHistoryForAgent` em `ChatInterface.jsx`. */
export function adaptHistoryForAgent(
  records: Record<string, unknown>[] = [],
  agentKey: FrontendAgentId,
): ChatMessage[] {
  return records.flatMap((record) => {
    const promptTimestamp = parseTimestamp(record.createdAt) ?? new Date();
    const responseTimestamp = parseTimestamp(record.updatedAt) ?? promptTimestamp;

    const promptText = (record.prompt ?? record.message ?? '') as string;

    const fileContentPattern = /---\s*Conteúdo do arquivo:\s*([^\n]+)\s*---/g;
    const fileMatches = [...promptText.matchAll(fileContentPattern)];

    let displayText = promptText;
    let attachedFiles: AttachedFileMeta[] | undefined;

    if (fileMatches.length > 0) {
      attachedFiles = fileMatches.map((match) => {
        const fileName = match[1].trim();
        const extension = fileName.split('.').pop()?.toLowerCase() || 'pdf';
        const mimeTypes: Record<string, string> = {
          pdf: 'application/pdf',
          doc: 'application/msword',
          docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          txt: 'text/plain',
        };

        return {
          name: fileName,
          type: mimeTypes[extension] || 'application/pdf',
        };
      });

      const firstFileIndex = promptText.indexOf('--- Conteúdo do arquivo:');
      if (firstFileIndex > 0) {
        displayText = promptText.substring(0, firstFileIndex).trim();
      } else {
        displayText = attachedFiles.length > 0 ? 'Arquivos anexados' : '';
      }
    }

    const normalized: ChatMessage[] = [
      {
        id: `${record.id}-prompt`,
        text: displayText || (attachedFiles ? 'Arquivos anexados' : ''),
        sender: 'user',
        timestamp: promptTimestamp,
        attachedFiles,
        agent: agentKey,
      },
    ];

    if (record.response) {
      normalized.push({
        id: `${record.id}-response`,
        text: record.response as string,
        sender: 'assistant',
        timestamp: responseTimestamp,
        agent: agentKey,
      });
    }

    return normalized;
  });
}
