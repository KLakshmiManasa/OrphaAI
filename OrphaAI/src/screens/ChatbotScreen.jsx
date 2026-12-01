import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { AuthGate, LogoMark, Panel, PrimaryButton } from '../components/CommonUI';
import { usePredictionContext } from '../context/PredictionContext';
import { COLORS } from '../theme/colors';

export default function ChatbotScreen({ navigation }) {
  const { user } = useAuth();
  const { openChat, ollamaBaseUrl } = usePredictionContext();

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <Panel style={styles.card}>
          <LogoMark size={72} />
          <Text style={styles.title}>OrphaAI Research Assistant</Text>
          <Text style={styles.desc}>
            Chat with the local OrphaAI Ollama model (orpha-ai) for drug repurposing explanations,
            Standard of Care vs. candidate comparisons, CNS MPO / L1000 scoring, and target reasoning.
          </Text>
          <PrimaryButton
            testID="chatbot-screen-open-btn"
            label="Open OrphaAI Assistant"
            onPress={openChat}
            leftIcon={<Ionicons name="chatbubble-ellipses-outline" size={18} color={COLORS.white} />}
          />
          <Text style={styles.note}>
            Connects directly to {ollamaBaseUrl}/api/chat using your active dashboard context.
          </Text>
        </Panel>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray50 },
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { alignItems: 'center', padding: 28, gap: 14 },
  title: { fontSize: 23, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  desc: { fontSize: 14, color: COLORS.gray600, lineHeight: 21, textAlign: 'center' },
  note: { fontSize: 12, color: COLORS.gray600, textAlign: 'center' },
});
