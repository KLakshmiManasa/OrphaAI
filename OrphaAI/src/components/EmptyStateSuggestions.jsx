import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { Panel } from './CommonUI';

const FALLBACK_SUGGESTIONS = [
  "Alzheimer's Disease",
  'Amyotrophic Lateral Sclerosis (ALS)',
  'Breast Cancer',
  'Diabetes Mellitus',
  "Parkinson's Disease",
  'Epilepsy',
];

export default function EmptyStateSuggestions({ query, suggestions = [], onSelectDisease }) {
  const displayList = suggestions.length > 0 ? suggestions : FALLBACK_SUGGESTIONS;

  return (
    <Panel style={styles.card}>
      <View style={styles.iconCircle}>
        <Ionicons name="search-outline" size={26} color={COLORS.amber} />
      </View>
      <Text style={styles.title}>No Repurposing Candidates Found</Text>
      <Text style={styles.desc}>
        No matching drug candidates were found for{' '}
        <Text style={{ fontWeight: '800', color: COLORS.navy }}>&ldquo;{query}&rdquo;</Text> in our Broad
        Institute Drug Repurposing Hub database.
      </Text>

      <View style={styles.suggestBox}>
        <Text style={styles.suggestHeader}>Suggested Alternative Diseases &amp; Indications</Text>
        <View style={styles.chipsWrap}>
          {displayList.map((diseaseName) => (
            <Pressable
              key={diseaseName}
              onPress={() => onSelectDisease(diseaseName)}
              style={({ pressed }) => [styles.chip, pressed && { backgroundColor: COLORS.tealBg }]}
            >
              <Text style={styles.chipText}>{diseaseName} →</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', padding: 24, marginTop: 18 },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.amberBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginBottom: 6, textAlign: 'center' },
  desc: { fontSize: 13.5, color: COLORS.gray600, textAlign: 'center', lineHeight: 20, marginBottom: 18 },
  suggestBox: {
    width: '100%',
    backgroundColor: COLORS.navyBg,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray100,
  },
  suggestHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.teal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 12,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.tealLight,
    backgroundColor: COLORS.white,
  },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
});
