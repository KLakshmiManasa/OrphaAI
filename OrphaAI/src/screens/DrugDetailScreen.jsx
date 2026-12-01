import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../components/Badge';
import { AuthGate, InfoBox, Panel, SecondaryButton } from '../components/CommonUI';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';

export default function DrugDetailScreen({ navigation, route }) {
  const { user } = useAuth();
  const item = route.params?.item;
  const [drug, setDrug] = useState(item);
  const [pubchem, setPubchem] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      if (!item?.id) return;
      try {
        const data = await api(`/drugs/${item.id}`);
        setDrug(data.drug);
        const ext = await api(`/pubchem/${encodeURIComponent(data.drug.name)}`).catch(() => null);
        setPubchem(ext);
      } catch (err) {
        setMessage(err?.message || 'Failed to load details.');
      }
    }
    if (user) load();
  }, [item, user]);

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} testID="drug-detail-screen">
        <SecondaryButton
          testID="drug-detail-back-btn"
          label="← Back to Drug Library"
          onPress={() => navigation.goBack()}
          style={{ alignSelf: 'flex-start' }}
        />

        {Boolean(message) && <Text style={styles.warnText}>{message}</Text>}

        <Panel style={styles.card}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{drug?.name}</Text>
              <Text style={styles.desc}>{drug?.description || drug?.indication}</Text>
            </View>
            <Badge tone={drug?.status === 'approved' ? 'teal' : 'amber'}>
              {drug?.status || 'unknown'}
            </Badge>
          </View>

          <View style={styles.infoGrid}>
            <InfoBox label="Class" value={drug?.drugClass} />
            <InfoBox
              label="Molecular Formula"
              value={drug?.molecularFormula || pubchem?.molecularFormula}
            />
          </View>
          <View style={styles.infoGrid}>
            <InfoBox
              label="Molecular Weight"
              value={drug?.molecularWeight || pubchem?.molecularWeight}
            />
            <InfoBox
              label="DrugBank / ChEMBL"
              value={`${drug?.drugbankId || 'N/A'} / ${drug?.chemblId || 'N/A'}`}
            />
          </View>

          {Boolean(pubchem?.image2d) && (
            <Image
              source={{ uri: pubchem.image2d }}
              style={styles.structureImg}
              resizeMode="contain"
            />
          )}

          <Text style={styles.subHeading}>Primary Targets</Text>
          <View style={styles.badgeRow}>
            {(drug?.primaryTargets || []).map((t, idx) => {
              const sym = typeof t === 'string' ? t : t.symbol;
              return (
                <Badge key={`${sym}-${idx}`} tone="navy">
                  {sym}
                </Badge>
              );
            })}
          </View>

          <Text style={styles.subHeading}>Pathways</Text>
          <View style={styles.badgeRow}>
            {(drug?.pathways || []).map((p) => (
              <Badge key={p.id} tone="purple">
                {p.name}
              </Badge>
            ))}
          </View>
        </Panel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: 18, gap: 14, paddingBottom: 80 },
  warnText: { color: COLORS.amberText, fontSize: 13.5 },
  card: { gap: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.navy },
  desc: { color: COLORS.gray600, marginTop: 4, fontSize: 14, lineHeight: 20 },
  infoGrid: { flexDirection: 'row', gap: 10 },
  structureImg: {
    width: '100%',
    height: 180,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  subHeading: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
