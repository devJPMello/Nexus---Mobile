import { ChatHeaderMinimal } from '@/components/layout/ChatHeaderMinimal';
import { useClerk } from '@clerk/clerk-expo';
import { colors, radii, space, typography } from '@/constants/theme';
import { useChatSessionContext } from '@/context/ChatSessionContext';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function SettingsScreen() {
  const router = useRouter();
  const { signOut } = useClerk();
  const { clearAllHistory } = useChatSessionContext();
  const [signingOut, setSigningOut] = useState(false);

  const onClearHistory = () => {
    Alert.alert(
      'Limpar histórico',
      'Tem certeza? Esta ação não pode ser desfeita e remove todas as conversas no servidor.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                const res = (await clearAllHistory()) as {
                  deletedThreads?: number;
                  deletedMessages?: number;
                };
                const msg =
                  typeof res?.deletedThreads === 'number'
                    ? `Removidas ${res.deletedThreads} conversa(s) e ${res.deletedMessages ?? 0} mensagem(ns).`
                    : 'Histórico limpo no servidor.';
                Alert.alert('Concluído', msg);
              } catch {
                Alert.alert('Erro', 'Não foi possível limpar o histórico no servidor.');
              }
            })();
          },
        },
      ],
    );
  };

  const onSignOut = () => {
    if (signingOut) return;
    void (async () => {
      try {
        setSigningOut(true);
        await signOut();
        router.replace('/login');
      } catch (error) {
        console.error('Erro ao sair da conta:', error);
        Alert.alert('Erro', 'Não foi possível sair da conta. Tente novamente.');
      } finally {
        setSigningOut(false);
      }
    })();
  };

  return (
    <View style={styles.wrapper}>
      <ChatHeaderMinimal title="Perfil" onBack={() => router.back()} showActions={false} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingTop: space.sm,
          paddingHorizontal: space.md + 4,
          paddingBottom: space.lg + 6,
        }}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados</Text>
          <Pressable
            style={styles.dangerBtn}
            onPress={onClearHistory}
            accessibilityRole="button"
            accessibilityLabel="Limpar todo o histórico de conversas"
          >
            <Text style={styles.dangerBtnText}>Limpar todo o histórico de conversas</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conta</Text>
          <Pressable
            style={({ pressed }) => [
              styles.signOutBtn,
              signingOut ? styles.btnDisabled : null,
              pressed ? styles.btnPressed : null,
            ]}
            onPress={onSignOut}
            disabled={signingOut}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Sair da conta"
          >
            <Text style={styles.signOutBtnText}>{signingOut ? 'Saindo...' : 'Sair da conta'}</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Termo de Responsabilidade e Privacidade</Text>
          <Text style={styles.termText}>
            Sua privacidade e segurança são importantes para o Nexus. Coletamos apenas os dados necessários
            para fornecer o serviço, protegemos as informações com medidas adequadas e não compartilhamos dados
            pessoais publicamente, exceto quando exigido por lei.
          </Text>
          <Text style={styles.termText}>
            Ao utilizar a plataforma, o usuário compromete-se a não usar o sistema para atividades ilegais,
            conteúdos que violem direitos de terceiros, racismo, xenofobia, terrorismo, pornografia ilegal ou
            qualquer material que contrarie a boa-fé e a ordem pública.
          </Text>
          <Text style={styles.termText}>
            Também é responsabilidade do usuário não tentar danificar os sistemas do Nexus, de parceiros ou de
            terceiros por meio de ataques, vírus, scripts maliciosos ou qualquer comportamento que comprometa
            a segurança da plataforma.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  section: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radii.lg - 2,
    padding: 14,
    marginBottom: 14,
  },
  sectionTitle: { ...typography.sectionTitle, marginBottom: space.sm + 4 },
  dangerBtn: {
    backgroundColor: '#5c2626',
    padding: space.md,
    borderRadius: radii.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  dangerBtnText: { color: '#ffccbc', fontWeight: '700', fontSize: 16 },
  signOutBtn: {
    backgroundColor: '#3b2d1f',
    padding: space.md,
    borderRadius: radii.md,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  signOutBtnText: { color: '#ffd7a8', fontWeight: '700', fontSize: 16 },
  btnDisabled: { opacity: 0.6 },
  btnPressed: { opacity: 0.85 },
  termText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },
});
