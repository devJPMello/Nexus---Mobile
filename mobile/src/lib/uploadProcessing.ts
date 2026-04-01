import type { RnUploadFile } from '@/services/api';
import type { UploadResultItem } from '@/lib/chatTypes';

/**
 * Processa `uploadResult.items` como no web (`ChatInterface.jsx`) e devolve
 * `finalMessage`, `imagesToSend` acumulado e texto extraído concatenado.
 */
export function processUploadItemsForChat(
  items: UploadResultItem[],
  filesArray: RnUploadFile[],
  message: string,
  imagesToSend: string[] | undefined,
): { finalMessage: string; imagesToSend: string[] | undefined; uploadedContent: string } {
  const allImages: string[] = [];
  const fileContents: string[] = [];

  items.forEach((item, index) => {
    const fileName = item.filename || filesArray[index]?.name || `Arquivo ${index + 1}`;
    const textContent = item.textContent || '';

    if (item.hasImages && item.images && Array.isArray(item.images)) {
      allImages.push(...item.images);
    }

    if (textContent && textContent.trim().length > 0) {
      fileContents.push(`\n\n--- Conteúdo do arquivo: ${fileName} ---\n${textContent}`);
    }
  });

  const uploadedContent = fileContents.join('\n\n');
  let mergedImages = imagesToSend;
  if (allImages.length > 0) {
    mergedImages =
      mergedImages && mergedImages.length > 0 ? [...mergedImages, ...allImages] : [...allImages];
  }

  const totalImages = mergedImages?.length || 0;
  let finalMessage = message;

  if (!message || !message.trim()) {
    if (totalImages > 0) {
      finalMessage = `Por favor, analise as imagens${uploadedContent ? ' e o seguinte conteúdo textual' : ''}.`;
    } else {
      finalMessage = `Por favor, analise e responda sobre o conteúdo dos seguintes arquivos anexados:\n\n${uploadedContent}`;
    }
  } else {
    if (totalImages > 0) {
      finalMessage = `${message}${uploadedContent ? '\n\nAbaixo está o conteúdo textual dos arquivos anexados:\n\n' + uploadedContent : ''}`;
    } else {
      finalMessage = `${message}\n\nAbaixo está o conteúdo dos arquivos anexados para referência:\n\n${uploadedContent}`;
    }
  }

  return { finalMessage, imagesToSend: mergedImages, uploadedContent };
}
