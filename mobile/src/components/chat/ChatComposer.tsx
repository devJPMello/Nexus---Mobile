import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { colors, layout, radii, space, typography } from '@/constants/theme';
import { hapticLight } from '@/lib/haptics';
import { useEffect, useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RnUploadFile } from '@/services/api';

type Props = {
  sending: boolean;
  onSend: (text: string, files: RnUploadFile[], images: string[]) => void | Promise<void>;
  onCancel: () => void;
  /** Quando omitido, usa o placeholder genérico (ex.: dashboard). */
  inputPlaceholder?: string;
};

export function ChatComposer({ sending, onSend, onCancel, inputPlaceholder = 'Mensagem…' }: Props) {
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [text, setText] = useState('');
  const [pendingFiles, setPendingFiles] = useState<RnUploadFile[]>([]);
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [uploadState, setUploadState] = useState<'idle' | 'selected' | 'sending' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [pickerModalVisible, setPickerModalVisible] = useState(false);
  const [pickerBusy, setPickerBusy] = useState(false);

  const pickImages = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      base64: true,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.length) return;

    const dataUrls = result.assets
      .map((a) => {
        if (!a.base64) return null;
        const mime = a.mimeType ?? 'image/jpeg';
        return `data:${mime};base64,${a.base64}`;
      })
      .filter((x): x is string => x != null);

    if (dataUrls.length > 0) {
      setPendingImages((prev) => [...prev, ...dataUrls]);
    }
  };

  const pickDocuments = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf'],
      copyToCacheDirectory: true,
      multiple: true,
    });

    if (result.canceled || !('assets' in result) || !result.assets?.length) return;

    // O backend só aceita PDF se `mimetype === application/pdf` OU o nome termina em `.pdf`
    // (`ContentService.extractText`). No Android o picker costuma vir sem extensão / com octet-stream.
    const files: RnUploadFile[] = result.assets.map((a, idx) => {
      const rawName = a.name ?? '';
      const lower = rawName.toLowerCase();
      const safeName = rawName
        ? lower.endsWith('.pdf')
          ? rawName
          : `${rawName}.pdf`
        : `documento-${idx + 1}.pdf`;
      const rawMime = (a.mimeType ?? '').trim();
      const safeType =
        rawMime && rawMime !== 'application/octet-stream' ? rawMime : 'application/pdf';

      return {
        uri: a.uri,
        name: safeName,
        type: safeType,
        ...('size' in a && typeof (a as { size?: number }).size === 'number'
          ? { size: (a as { size: number }).size }
          : {}),
      };
    });
    setPendingFiles((prev) => [...prev, ...files]);
    setUploadState('selected');
    setUploadMessage(
      files.length > 1 ? `${files.length} arquivos selecionados.` : `${files[0]?.name ?? 'Arquivo'} selecionado.`,
    );
  };

  const safePickImages = async () => {
    if (pickerBusy) return;
    setPickerBusy(true);
    try {
      await pickImages();
    } catch (e) {
      console.warn('Falha ao abrir picker de imagens:', e);
    } finally {
      setPickerBusy(false);
    }
  };

  const safePickDocuments = async () => {
    if (pickerBusy) return;
    setPickerBusy(true);
    try {
      await pickDocuments();
    } catch (e) {
      console.warn('Falha ao abrir picker de documentos:', e);
    } finally {
      setPickerBusy(false);
    }
  };

  const clearAttachments = () => {
    setPendingFiles([]);
    setPendingImages([]);
    setUploadState('idle');
    setUploadMessage(null);
  };

  const submit = async () => {
    const t = text.trim();
    if (!t && pendingFiles.length === 0 && pendingImages.length === 0) return;
    const hadAttach = pendingFiles.length > 0 || pendingImages.length > 0;
    hapticLight();
    setUploadState('sending');
    setUploadMessage(hadAttach ? 'Enviando anexos…' : null);
    try {
      await onSend(t, pendingFiles, pendingImages);
      setText('');
      clearAttachments();
      if (hadAttach) {
        setUploadState('success');
        setUploadMessage('Anexo enviado com sucesso.');
      } else {
        setUploadState('idle');
        setUploadMessage(null);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Falha no envio. O tipo de arquivo pode não ser suportado pelo backend.';
      setUploadState('error');
      setUploadMessage(message);
    }
  };

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      requestAnimationFrame(() => setKeyboardVisible(true));
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      requestAnimationFrame(() => setKeyboardVisible(false));
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const hasAttach = pendingFiles.length > 0 || pendingImages.length > 0;
  const canSend = text.trim().length > 0 || hasAttach;

  return (
    <View style={[styles.wrap, { paddingBottom: keyboardVisible ? space.smd : insets.bottom }]}>
      {hasAttach ? (
        <View style={styles.attachBar}>
          <Text style={styles.attachSummary} accessibilityLiveRegion="polite">
            {pendingImages.length > 0 ? `${pendingImages.length} imagem(ns)` : ''}
            {pendingImages.length > 0 && pendingFiles.length > 0 ? ' · ' : ''}
            {pendingFiles.length > 0 ? `${pendingFiles.length} arquivo(s)` : ''}
          </Text>
          <Pressable onPress={clearAttachments} accessibilityRole="button" accessibilityLabel="Remover anexos">
            <Text style={styles.clearAttach}>Limpar anexos</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed ? styles.iconBtnPressed : null]}
          onPress={() => setPickerModalVisible(true)}
          disabled={sending || pickerBusy}
          accessibilityRole="button"
          accessibilityLabel="Adicionar anexo"
        >
          <Text style={styles.plusText}>+</Text>
        </Pressable>
        <TextInput
          style={styles.input}
          placeholder={inputPlaceholder}
          placeholderTextColor={colors.textSubtle}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={32000}
          editable={!sending}
          accessibilityLabel="Campo de mensagem"
        />
        {sending ? (
          <Pressable
            style={styles.cancelBtn}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancelar envio"
          >
            <Text style={styles.cancelBtnText}>Parar</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [
              styles.sendBtn,
              !canSend ? styles.sendDisabled : null,
              pressed && canSend ? styles.sendPressed : null,
            ]}
            onPress={submit}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Enviar"
          >
            <Text style={styles.sendBtnText}>Enviar</Text>
          </Pressable>
        )}
      </View>
      {uploadMessage ? (
        <Text
          style={[
            styles.uploadStateText,
            uploadState === 'error' ? styles.uploadError : null,
            uploadState === 'success' ? styles.uploadSuccess : null,
          ]}
          accessibilityLiveRegion="polite"
        >
          {uploadMessage}
        </Text>
      ) : null}
      <Modal
        visible={pickerModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setPickerModalVisible(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Selecionar anexo</Text>
            <Pressable
              style={({ pressed }) => [styles.modalAction, pressed ? styles.modalActionPressed : null]}
              onPress={() => {
                setPickerModalVisible(false);
                void safePickImages();
              }}
              accessibilityRole="button"
              accessibilityLabel="Selecionar imagem para enviar"
              disabled={pickerBusy}
            >
              <Text style={styles.modalActionText}>Imagem</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.modalAction, pressed ? styles.modalActionPressed : null]}
              onPress={() => {
                setPickerModalVisible(false);
                void safePickDocuments();
              }}
              accessibilityRole="button"
              accessibilityLabel="Selecionar PDF para enviar"
              disabled={pickerBusy}
            >
              <Text style={styles.modalActionText}>PDF</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.composerBar,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderHairline,
  },
  attachBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.smd,
    marginBottom: space.sm - space.xs,
  },
  attachSummary: { ...typography.caption, color: colors.textMuted, fontSize: 13 },
  clearAttach: { color: colors.dangerSoft, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: space.sm, gap: space.sm },
  iconBtn: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: space.sm,
    borderRadius: radii.md,
    marginBottom: space.xs / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: { backgroundColor: colors.overlayPressed },
  plusText: { color: colors.textSecondary, fontSize: 22, fontWeight: '700', lineHeight: 22 },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: space.smd,
    paddingVertical: space.sm,
    color: colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  sendBtn: {
    paddingHorizontal: space.md - space.xs,
    paddingVertical: space.sm + space.xs / 2,
    backgroundColor: colors.userBubble,
    borderRadius: radii.md,
    marginBottom: space.xs / 2,
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
  },
  sendPressed: { opacity: 0.9 },
  sendDisabled: { opacity: 0.4 },
  sendBtnText: { color: colors.textPrimary, fontWeight: '700' },
  cancelBtn: {
    paddingHorizontal: space.smd,
    paddingVertical: space.sm + space.xs / 2,
    backgroundColor: '#5c2626',
    borderRadius: radii.md,
    marginBottom: space.xs / 2,
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
  },
  cancelBtnText: { color: '#ffccbc', fontWeight: '700' },
  uploadStateText: { paddingHorizontal: space.smd, marginTop: space.sm - space.xs, color: colors.textSubtle, fontSize: 12 },
  uploadError: { color: colors.dangerSoft },
  uploadSuccess: { color: '#81c784' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
    padding: space.md,
    alignItems: 'flex-start',
  },
  modalCard: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radii.md,
    padding: space.smd,
    gap: space.sm - space.xs,
    width: space.xl * 5 + space.md,
  },
  modalTitle: { color: colors.textPrimary, fontSize: 13, fontWeight: '700', marginBottom: space.xs / 2 },
  modalAction: {
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
  },
  modalActionPressed: { opacity: 0.85 },
  modalActionText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
});
