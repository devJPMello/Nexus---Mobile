import * as Clipboard from 'expo-clipboard';
import { markdownStyles } from '@/components/chat/mdStyles';
import { colors, radii, space } from '@/constants/theme';
import { getFilePreviewSubtype, getImagePreviewLabel } from '@/lib/attachmentPreview';
import type { ChatMessage } from '@/lib/chatTypes';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Markdown from 'react-native-markdown-display';

type Props = {
  message: ChatMessage;
  isEditing?: boolean;
  draftText?: string;
  onChangeDraft?: (t: string) => void;
  onStartEdit?: (id: string | number, text: string) => void;
  onSaveEdit?: () => void;
  onCancelEdit?: () => void;
  editDisabled?: boolean;
};

function formatTime(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/** Espelha `Geral.jsx`: não repetir o texto placeholder quando já há previews. */
function shouldHideUserPlaceholderText(text: string | undefined): boolean {
  const t = text?.trim() ?? '';
  if (!t) return false;
  return (
    t === 'Arquivos anexados' ||
    t.includes('imagem(ns) anexada(s)') ||
    t.includes('imagem(ns) e')
  );
}

export function MessageBubble({
  message,
  isEditing = false,
  draftText = '',
  onChangeDraft,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  editDisabled = false,
}: Props) {
  const isUser = message.sender === 'user';
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    await Clipboard.setStringAsync(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hideUserPlaceholderText = isUser && shouldHideUserPlaceholderText(message.text);
  const previewCard = [styles.previewCard, isUser ? styles.previewCardUser : styles.previewCardAssistant];
  const thumbWrap = [styles.thumbWrap, isUser ? styles.thumbWrapUser : styles.thumbWrapAssistant];

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
        {message.attachedImages && message.attachedImages.length > 0 ? (
          <View style={styles.previewList} accessibilityLabel="Pré-visualização de imagens">
            {message.attachedImages.map((img, index) => {
              const imageType = getImagePreviewLabel(img.preview, img.name);
              const imageName = img.name || `Imagem ${index + 1}`;
              return (
                <View key={`${message.id}-img-${index}`} style={previewCard}>
                  <View style={thumbWrap}>
                    <Image
                      source={{ uri: img.preview }}
                      style={styles.thumbImage}
                      resizeMode="cover"
                      accessibilityLabel={imageName}
                    />
                  </View>
                  <View style={styles.previewInfo}>
                    <Text style={[styles.previewName, isUser ? styles.previewNameUser : styles.previewNameAssistant]} numberOfLines={1}>
                      {imageName}
                    </Text>
                    <Text style={[styles.previewSubtype, isUser ? styles.previewSubtypeUser : styles.previewSubtypeAssistant]}>
                      {imageType}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        {message.attachedFiles && message.attachedFiles.length > 0 ? (
          <View style={styles.previewList} accessibilityLabel="Ficheiros anexados">
            {message.attachedFiles.map((file, index) => (
              <View key={`${file.name}-${file.type}-${index}`} style={previewCard}>
                <View style={styles.fileIconBox} accessibilityLabel="Ícone de ficheiro">
                  <Text style={styles.fileIconGlyph}>📄</Text>
                </View>
                <View style={styles.previewInfo}>
                  <Text style={[styles.previewName, isUser ? styles.previewNameUser : styles.previewNameAssistant]} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={[styles.previewSubtype, isUser ? styles.previewSubtypeUser : styles.previewSubtypeAssistant]}>
                    {getFilePreviewSubtype(file.type)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {isUser && isEditing ? (
          <>
            <TextInput
              style={styles.editInput}
              value={draftText}
              onChangeText={onChangeDraft}
              multiline
              maxLength={32000}
              placeholder="Editar mensagem…"
              placeholderTextColor={colors.textSubtle}
              accessibilityLabel="Editar texto da mensagem"
            />
            <View style={styles.editActions}>
              <Pressable style={styles.editSave} onPress={onSaveEdit} accessibilityRole="button">
                <Text style={styles.editSaveText}>Guardar e reenviar</Text>
              </Pressable>
              <Pressable style={styles.editCancel} onPress={onCancelEdit} accessibilityRole="button">
                <Text style={styles.editCancelText}>Cancelar</Text>
              </Pressable>
            </View>
          </>
        ) : isUser ? (
          hideUserPlaceholderText ? null : message.text?.trim() ? (
            <Text style={styles.textUser}>{message.text}</Text>
          ) : null
        ) : message.text?.trim() ? (
          <Markdown style={markdownStyles}>{message.text}</Markdown>
        ) : null}

        <View style={styles.footer}>
          <Text style={[styles.time, isUser ? styles.timeUser : styles.timeAssistant]}>{formatTime(message.timestamp)}</Text>
          <View style={styles.footerRight}>
            {isUser && onStartEdit && !isEditing ? (
              <Pressable
                onPress={() => onStartEdit(message.id, message.text)}
                disabled={editDisabled}
                accessibilityRole="button"
                accessibilityLabel="Editar mensagem"
              >
                <Text style={[styles.editLink, editDisabled && styles.disabled]}>Editar</Text>
              </Pressable>
            ) : null}
            {!isUser ? (
              <Pressable onPress={onCopy} accessibilityRole="button" accessibilityLabel="Copiar mensagem">
                <Text style={styles.copy}>{copied ? 'Copiado' : 'Copiar'}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginVertical: space.sm, flexDirection: 'row' },
  rowUser: { justifyContent: 'flex-end' },
  rowAssistant: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '88%',
    padding: space.sm + 4,
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  bubbleUser: {
    backgroundColor: colors.userBubble,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  bubbleAssistant: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSoft,
  },
  textUser: { color: colors.textPrimary, fontSize: 15, lineHeight: 22 },
  editInput: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: radii.sm,
    padding: 10,
    minHeight: 80,
    maxHeight: 200,
    textAlignVertical: 'top',
  },
  editActions: { flexDirection: 'row', gap: 10, marginTop: space.sm },
  editSave: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: space.sm,
    borderRadius: radii.sm,
  },
  editSaveText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  editCancel: { paddingHorizontal: 12, paddingVertical: space.sm },
  editCancelText: { color: '#ffccbc', fontWeight: '600', fontSize: 13 },

  previewList: {
    gap: space.sm - space.xs,
    marginBottom: space.sm,
    maxWidth: '100%',
    alignSelf: 'stretch',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.smd,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.smd,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  previewCardUser: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  previewCardAssistant: {
    backgroundColor: colors.backgroundMuted,
    borderColor: colors.borderHairline,
  },
  thumbWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbWrapUser: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  thumbWrapAssistant: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  thumbImage: { width: '100%', height: '100%' },
  previewInfo: { flex: 1, minWidth: 0, gap: 4 },
  previewName: { fontSize: 14, fontWeight: '500' },
  previewNameUser: { color: colors.textPrimary },
  previewNameAssistant: { color: colors.textPrimary },
  previewSubtype: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  previewSubtypeUser: { color: 'rgba(255,255,255,0.6)' },
  previewSubtypeAssistant: { color: colors.textSubtle },
  fileIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconGlyph: { fontSize: 20 },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: space.sm,
    gap: 12,
  },
  footerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  time: { fontSize: 11 },
  timeUser: { color: 'rgba(255,255,255,0.5)' },
  timeAssistant: { color: colors.textSubtle },
  copy: { fontSize: 12, color: colors.link },
  editLink: { fontSize: 12, color: '#e1bee7', fontWeight: '600' },
  disabled: { opacity: 0.4 },
});
