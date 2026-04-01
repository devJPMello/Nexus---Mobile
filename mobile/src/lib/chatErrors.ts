/** Espelha mensagens de erro do `ChatInterface.jsx` (upload + envio). */

export function mapChatSendError(error: unknown): string {
  const defaultMsg = 'Ocorreu um erro ao processar sua mensagem. Tente novamente.';
  if (error instanceof Error) {
    if (error.message === 'REQUEST_ABORTED') return '';
    const m = error.message;
    if (m.includes('400')) {
      return 'Erro: requisição inválida. Verifique se as imagens não estão muito grandes (máximo recomendado: 10 MB por imagem).';
    }
    if (m.includes('413')) {
      return 'Erro: as imagens são muito grandes. Reduza o tamanho e tente novamente.';
    }
    if (m.includes('500')) {
      return 'Erro: problema no servidor. Tente novamente em alguns instantes.';
    }
    if (m.includes('NetworkError') || m.includes('Failed to fetch')) {
      return 'Erro: problema de conexão. Verifique sua internet e tente novamente.';
    }
    if (m.includes('Missing API base URL')) {
      return 'Erro: API não configurada. Defina EXPO_PUBLIC_API_BASE_URL no .env.';
    }
    if (m) return `Erro: ${m}`;
  }
  return defaultMsg;
}

export function mapUploadError(error: unknown): string {
  let errorText = 'Erro ao processar arquivos. Tente novamente.';
  if (error instanceof Error) {
    if (error.message.includes('user-id')) {
      errorText = 'Erro: ID de usuário não encontrado. Inicie sessão novamente.';
    } else if (error.message.includes('Nenhum arquivo')) {
      errorText = 'Erro: nenhum arquivo válido foi enviado.';
    } else if (error.message.includes('400')) {
      errorText = 'Erro: arquivo inválido ou muito grande. Verifique o formato e o tamanho.';
    } else {
      errorText = `Erro ao processar arquivos: ${error.message}`;
    }
  }
  return errorText;
}
