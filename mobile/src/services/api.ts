import { getApiBaseUrl } from '@/lib/env';

/** Arquivo vindo de `expo-document-picker` / galeria — mesmo contrato que `FormData` espera no RN. */
export type RnUploadFile = {
  uri: string;
  name: string;
  type?: string;
  /** Tamanho em bytes, se o picker fornecer (ex.: `expo-document-picker`). */
  size?: number;
};

export type UploadInput =
  | File
  | FileList
  | RnUploadFile
  | RnUploadFile[]
  | null
  | undefined;

function jsonByteLength(json: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(json).length;
  }
  if (typeof Blob !== 'undefined') {
    return new Blob([json]).size;
  }
  return json.length;
}

function isRnUploadFile(f: unknown): f is RnUploadFile {
  return (
    typeof f === 'object' &&
    f !== null &&
    'uri' in f &&
    typeof (f as RnUploadFile).uri === 'string' &&
    typeof (f as RnUploadFile).name === 'string'
  );
}

function normalizeUploadList(files: UploadInput): unknown[] {
  if (files == null) return [];
  if (Array.isArray(files)) return files;
  if (typeof FileList !== 'undefined' && files instanceof FileList) return Array.from(files);
  return [files];
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  let errorMessage = fallback;
  try {
    const errorData: unknown = await response.json();
    if (errorData && typeof errorData === 'object' && 'message' in errorData) {
      const msg = (errorData as { message: unknown }).message;
      if (Array.isArray(msg)) {
        errorMessage = msg.join(', ');
      } else if (typeof msg === 'string') {
        errorMessage = msg;
      }
    } else if (typeof errorData === 'string') {
      errorMessage = errorData;
    }
  } catch {
    try {
      const text = await response.text();
      if (text) {
        errorMessage = text.substring(0, 200);
      }
    } catch {
      /* ignore */
    }
  }
  return errorMessage;
}

/**
 * Paridade com `frontend/src/services/api.js` — mesmos paths e comportamento (fetch).
 * URL base apenas via `getApiBaseUrl()` → `EXPO_PUBLIC_API_BASE_URL` ou `expo.extra` (sem URL fixa no código).
 */
class ApiService {
  async sendChatMessage(
    message: string,
    agentType: string | null = null,
    threadId: string | null = null,
    images: string[] | null = null,
    abortController: AbortController | null = null,
  ): Promise<unknown> {
    try {
      const body: Record<string, unknown> = {
        message,
        agentType,
        threadId,
      };

      if (images && images.length > 0) {
        const validImages = images.filter((img) => {
          if (typeof img !== 'string') {
            console.warn('Imagem inválida (não é string):', typeof img);
            return false;
          }
          const isBase64 = img.startsWith('data:image/') || /^[A-Za-z0-9+/=]+$/.test(img);
          if (!isBase64) {
            console.warn('Imagem não está em formato base64 válido');
            return false;
          }
          return true;
        });

        if (validImages.length !== images.length) {
          console.warn(`${images.length - validImages.length} imagem(ns) inválida(s) foram removidas`);
        }

        if (validImages.length > 0) {
          body.images = validImages;
          console.log(`Enviando ${validImages.length} imagem(ns) válida(s)`);
        } else {
          console.warn('Nenhuma imagem válida para enviar');
        }
      }

      const fetchOptions: RequestInit = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      };

      const bodyStr = JSON.stringify(body);
      const bodySize = jsonByteLength(bodyStr);
      console.log(`Tamanho do body: ${(bodySize / 1024 / 1024).toFixed(2)} MB`);

      if (bodySize > 10 * 1024 * 1024) {
        console.warn('Aviso: Body muito grande, pode causar problemas no servidor');
      }

      if (abortController) {
        fetchOptions.signal = abortController.signal;
      }

      const response = await fetch(`${getApiBaseUrl()}/agents/chat`, fetchOptions);

      if (!response.ok) {
        const errorMessage = await parseErrorMessage(
          response,
          `HTTP error! status: ${response.status}`,
        );
        throw new Error(errorMessage);
      }

      return response.json();
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('REQUEST_ABORTED');
      }
      console.error('Erro ao enviar mensagem:', error);
      throw error;
    }
  }

  /**
   * Upload multipart. No browser: `File`. No RN: `{ uri, name, type? }[]` (igual ao padrão FormData do RN).
   */
  async uploadUserContent(files: UploadInput, userId: string | null | undefined): Promise<unknown> {
    const filesArray = normalizeUploadList(files);

    if (!filesArray || filesArray.length === 0) {
      return { items: [] };
    }

    try {
      const validFiles = filesArray.filter((file) => {
        if (typeof File !== 'undefined' && file instanceof File) return true;
        return isRnUploadFile(file);
      });

      if (validFiles.length === 0) {
        console.warn('Nenhum arquivo válido encontrado para upload');
        return { items: [] };
      }

      const formData = new FormData();
      for (const file of validFiles) {
        if (typeof File !== 'undefined' && file instanceof File) {
          formData.append('files', file);
        } else if (isRnUploadFile(file)) {
          // Paridade com o web: `ChatInterface` assume PDF como fallback típico de anexo.
          formData.append('files', {
            uri: file.uri,
            name: file.name,
            type: file.type ?? 'application/pdf',
          } as unknown as Blob);
        }
      }

      const finalUserId = userId || 'anonymous-user';

      const response = await fetch(`${getApiBaseUrl()}/content/upload`, {
        method: 'POST',
        headers: {
          'user-id': finalUserId,
        },
        body: formData,
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData: unknown = await response.json();
          if (errorData && typeof errorData === 'object' && 'message' in errorData) {
            const m = (errorData as { message: unknown }).message;
            if (typeof m === 'string') errorMessage = m;
          } else if (typeof errorData === 'string') {
            errorMessage = errorData;
          }
        } catch {
          /* use default */
        }
        throw new Error(errorMessage);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao enviar arquivos:', error);
      throw error;
    }
  }

  async getChatHistory(threadId: string | null = null): Promise<unknown> {
    try {
      const url = threadId
        ? `${getApiBaseUrl()}/agents/chat/history?threadId=${encodeURIComponent(threadId)}`
        : `${getApiBaseUrl()}/agents/chat/history`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
      throw error;
    }
  }

  async deleteThread(threadId: string): Promise<{ success: boolean }> {
    try {
      const response = await fetch(`${getApiBaseUrl()}/agents/chat/thread/${encodeURIComponent(threadId)}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true };
    } catch (error) {
      console.error('Erro ao remover thread:', error);
      throw error;
    }
  }

  async getChatList(agentType: string | null = null, page = 1, limit = 15): Promise<unknown> {
    try {
      let url = `${getApiBaseUrl()}/agents/chat/list?page=${page}&limit=${limit}`;

      if (agentType) {
        url += `&agentType=${encodeURIComponent(agentType)}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar lista de conversas:', error);
      throw error;
    }
  }

  async getCurrentStudyPlan(): Promise<unknown> {
    try {
      const response = await fetch(`${getApiBaseUrl()}/agents/study-plan/current`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar plano de estudos:', error);
      throw error;
    }
  }

  async getRecentSummaries(): Promise<unknown> {
    try {
      const response = await fetch(`${getApiBaseUrl()}/agents/summary/recent`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar resumos:', error);
      throw error;
    }
  }

  async clearAllHistory(): Promise<unknown> {
    try {
      const response = await fetch(`${getApiBaseUrl()}/agents/chat/history`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
      throw error;
    }
  }
}

const apiService = new ApiService();

export default apiService;