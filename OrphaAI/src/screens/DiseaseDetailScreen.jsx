import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../components/Badge';
import { AuthGate, Panel, SecondaryButton } from '../components/CommonUI';
import PredictionCandidateCard from '../components/PredictionCandidateCard';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';

export default function DiseaseDetailScreen({ navigation, route }) {
  const { user } = useAuth();
  const item = route.params?.item;
  const [disease, setDisease] = useState(item);
  const [predictions, setPredictions] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      if (!item?.id) return;
      try {
        const detail = await api(`/diseases/${item.id}`);
        setDisease(detail.disease);
        const preds = await api(`/diseases/${item.id}/predictions`);
        setPredictions(preds.predictions || []);
      } catch (err) {
        setMessage(err?.message || 'Failed to load disease details.');
      }
    }
    if (user) load();
  }, [item, user]);

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} testID="disease-detail-screen">
        <SecondaryButton
          testID="disease-detail-back-btn"
          label="← Back to Disease Library"
          onPress={() => navigation.goBack()}
          style={{ alignSelf: 'flex-start' }}
        />

        {Boolean(message) && <Text style={styles.warnText}>{message}</Text>}

        <Panel style={styles.card}>
          <Text style={styles.title}>{disease?.name}</Text>
          <Text style={styles.desc}>{disease?.description || 'No description available.'}</Text>

          <View style={styles.badgeRow}>
            <Badge tone="purple">{disease?.diseaseType || 'untyped'}</Badge>
            {Boolean(disease?.isRare) && <Badge tone="amber">rare disease</Badge>}
            {Boolean(disease?.omimId) && <Badge tone="navy">OMIM {disease.omimId}</Badge>}
          </View>

          <Text style={styles.subHeading}>Associated Genes</Text>
          <View style={styles.badgeRow}>
            {(disease?.associatedGenes || []).map((g, idx) => {
              const sym = typeof g === 'string' ? g : g.symbol;
              return (
                <Badge key={`${sym}-${idx}`} tone="teal">
                  {sym}
                </Badge>
              );
            })}
          </View>

          <Text style={styles.subHeading}>Pathways</Text>
          <View style={styles.badgeRow}>
            {(disease?.pathways || []).map((p) => (
              <Badge key={p.id} tone="purple">
                {p.name}
              </Badge>
            ))}
          </View>
        </Panel>

        <Panel style={styles.card}>
          <Text style={styles.subHeading}>Stored Predictions</Text>
          {predictions.length === 0 ? (
            <Text style={styles.mutedText}>
              No predictions stored yet. Run the predictor for this disease.
            </Text>
          ) : (
            predictions.slice(0, 8).map((p, idx) => (
              <PredictionCandidateCard key={String(p.id || idx)} pred={p} />
            ))
          )}
        </Panel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: 18, gap: 14, paddingBottom: 80 },
  warnText: { color: COLORS.amberText, fontSize: 13.5 },
  card: { gap: 12 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy },
  desc: { color: COLORS.gray600, fontSize: 14, lineHeight: 20 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subHeading: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  mutedText: { fontSize: 13.5, color: COLORS.gray600 },
});
