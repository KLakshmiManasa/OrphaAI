import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import {
  extractTargetGenesList,
  getCleanDrugName,
  getCleanIndicationClass,
} from '../utils/drugFormatters';
import { Panel } from './CommonUI';

export default function CurrentTreatmentCard({ item, onInspect }) {
  if (!item || typeof item !== 'object') return null;

  const drug = item.drug;
  const drugName = getCleanDrugName(item);
  const indicationBadge = getCleanIndicationClass(item);

  const genes = extractTargetGenesList(
    item.targetGenes || item.target_genes || item.targets,
    drug?.primaryTargets
  );
  const targets = genes.length > 0 ? genes.join(', ') : 'PTGS1, PTGS2 (COX-1 / COX-2)';

  const mechanism =
    item.mechanismOfAction ||
    item.mechanism ||
    drug?.mechanism ||
    item.reason ||
    'Cyclooxygenase inhibition; antipyretic and anti-inflammatory baseline modulation.';

  return (
    <Panel style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.drugName}>{drugName}</Text>
        <View style={styles.badgesRow}>
          <View style={styles.socBadge}>
            <Text style={styles.socBadgeText}>🛡️ FDA Approved Standard of Care</Text>
          </View>
          {Boolean(indicationBadge) && (
            <View style={styles.indBadge}>
              <Text style={styles.indBadgeText}>{indicationBadge}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.detailsBlock}>
        <Text style={styles.detailLine}>
          <Text style={styles.detailBold}>Primary Molecular Targets: </Text>
          <Text style={styles.targetsText}>{targets}</Text>
        </Text>
        <Text style={styles.detailLine}>
          <Text style={styles.detailBold}>Mechanism of Action: </Text>
          <Text style={styles.moaText}>{mechanism}</Text>
        </Text>
      </View>

      {onInspect && (
        <Pressable
          testID={`soc-inspect-${drugName}`}
          onPress={() => onInspect(item)}
          style={({ pressed }) => [styles.inspectBtn, pressed && { backgroundColor: '#EFF6FF' }]}
        >
          <Text style={styles.inspectBtnText}>View Reference Details →</Text>
        </Pressable>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  card: { borderLeftWidth: 4, borderLeftColor: '#1E3A8A', marginBottom: 12, gap: 10 },
  topRow: { gap: 8 },
  drugName: { color: COLORS.navy, fontSize: 19, fontWeight: '800', letterSpacing: -0.2 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  socBadge: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  socBadgeText: { color: '#1D4ED8', fontSize: 11, fontWeight: '800' },
  indBadge: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  indBadgeText: { color: '#475569', fontSize: 11, fontWeight: '700' },
  detailsBlock: { gap: 6 },
  detailLine: { fontSize: 13, lineHeight: 19 },
  detailBold: { color: COLORS.navy, fontWeight: '700' },
  targetsText: { color: '#0F766E', fontWeight: '600' },
  moaText: { color: COLORS.gray600 },
  inspectBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 2,
  },
  inspectBtnText: { color: '#1E3A8A', fontSize: 13, fontWeight: '700' },
});
