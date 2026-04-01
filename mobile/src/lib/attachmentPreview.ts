/**
 * Espelha a lógica de preview do web (`frontend/src/components/chat/Geral.jsx`,
 * blocos `getImageType` e `file.type?.split('/')[1]`).
 */

export function getImagePreviewLabel(preview: string, name: string | undefined): string {
  if (preview && preview.startsWith('data:image/')) {
    const match = preview.match(/data:image\/(\w+);/);
    return match ? match[1].toUpperCase() : 'IMG';
  }
  if (name) {
    const ext = name.split('.').pop()?.toUpperCase();
    return ext || 'IMG';
  }
  return 'IMG';
}

export function getFilePreviewSubtype(mimeType: string | undefined): string {
  if (!mimeType || !mimeType.includes('/')) return 'PDF';
  const part = mimeType.split('/')[1]?.toUpperCase();
  return part || 'PDF';
}
