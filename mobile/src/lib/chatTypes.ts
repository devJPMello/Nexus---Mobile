import type { FrontendAgentId } from '@/constants/agentTypes';

export type { FrontendAgentId };

export type AttachedFileMeta = {
  name: string;
  type: string;
  size?: number;
};

export type AttachedImagePreview = {
  preview: string;
  name: string;
};

export type ChatMessage = {
  id: string | number;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  agent: FrontendAgentId | string | null;
  attachedFiles?: AttachedFileMeta[];
  attachedImages?: AttachedImagePreview[];
};

export type ThreadRow = {
  thread_id: string;
  agente_utilizado: string;
  titulo?: string;
  ultima_mensagem?: string | Date;
  total_mensagens?: number;
};

export type SendChatApiResponse = {
  id?: string;
  threadId?: string;
  response: string;
  agentType?: string | null;
  createdAt?: string;
};

export type UploadResultItem = {
  filename?: string;
  textContent?: string;
  hasImages?: boolean;
  images?: string[];
};
