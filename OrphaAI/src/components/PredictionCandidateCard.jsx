import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { getCleanDrugName } from '../utils/drugFormatters';
import { Badge } from './Badge';
import {
  ClinicalPhaseBadge,
  CnsMpoBadge,
  DirectionalBadge,
  Panel,
  TargetGeneLinks,
} from './CommonUI';

export default function PredictionCandidateCard({ pred, onInspect }) {
  if (!pred || typeof pred !== 'object') return null;

  const drug = pred.drug;
  const drugName = getCleanDrugName(pred);
  const clinicalPhase = pred.clinicalPhase || pred.clinical_phase || drug?.status || 'Investigational';
  const evidenceLevel = pred.evidenceLevel || pred.evidence_strength || 'Investigational';
  const targetGenes = pred.targetGenes || pred.target_genes || drug?.primaryTargets;
  const diseaseArea = pred.diseaseArea || pred.disease_area || drug?.drugClass;
  const mechanism = pred.mechanismOfAction || pred.mechanism || drug?.mechanism;
  const actionType = pred.actionType || pred.action_type || drug?.actionType || 'Unknown';
  const therapeuticDirection =
    pred.therapeuticDirection || pred.therapeutic_direction || drug?.therapeuticDirection || 'Modulation';

  const isNovel =
    pred.is_novel_hypothesis ||
    pred.isNovelHypothesis ||
    pred.prediction_type === 'Novel In Silico Hypothesis';
  const isSoc = Boolean(pred.is_standard_of_care || pred.isStandardOfCare);
  const originalIndication = pred.original_indication || pred.originalIndication;

  const isNegativeControl = Boolean(
    pred.is_negative_control ||
      pred.isNegativeControl ||
      evidenceLevel.toLowerCase().includes('failed') ||
      clinicalPhase.toLowerCase().includes('terminated') ||
      clinicalPhase.toLowerCase().includes('withdrawn')
  );

  const trialId = pred.trial_id || pred.trialId || pred.nct_id || pred.nctId || '';
  const failureReason = pred.failure_reason || pred.failureReason || '';
  const warningBanner =
    pred.warning_banner ||
    pred.warningBanner ||
    (isNegativeControl
      ? `Known Negative Control: Trial terminated (${clinicalPhase}${
          failureReason ? ` - ${failureReason}` : ''
        }).${trialId ? ` See ${trialId}.` : ''}`
      : '');

  const homologyPct = pred.scores?.similarity
    ? Math.round(pred.scores.similarity * 100)
    : pred.scores?.network
    ? Math.round(pred.scores.network * 100)
    : 85;

  const borderColorLeft = isNegativeControl
    ? '#E11D48'
    : isNovel
    ? '#06B6D4'
    : '#0D9488';

  const l1000Score =
    pred.transcriptomic_reversal_score ??
    pred.transcriptomicReversalScore ??
    pred.scores?.transcriptomic;

  return (
    <Pressable testID={`candidate-card-${drugName}`} onPress={onInspect}>
      <Panel
        style={[
          styles.card,
          {
            borderLeftColor: borderColorLeft,
            backgroundColor: isNegativeControl ? '#FFFBFB' : COLORS.white,
            borderColor: isNegativeControl ? COLORS.coralBorder : COLORS.gray100,
          },
        ]}
      >
        {isNegativeControl && (
          <View style={styles.negBanner}>
            <Text style={styles.negBannerText}>⚠️ {warningBanner}</Text>
          </View>
        )}

        <View style={styles.headerRow}>
          <View
            style={[
              styles.rankBox,
              {
                backgroundColor: isNegativeControl
                  ? COLORS.coralBg
                  : isNovel
                  ? COLORS.cyanBg
                  : COLORS.tealBg,
                borderColor: isNegativeControl
                  ? COLORS.coralBorder
                  : isNovel
                  ? COLORS.cyanBorder
                  : COLORS.tealBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.rankText,
                {
                  color: isNegativeControl
                    ? COLORS.coral
                    : isNovel
                    ? COLORS.cyan
                    : COLORS.teal,
                },
              ]}
            >
              #{pred.rank || 1}
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.drugTitle}>{drugName}</Text>
            <View style={styles.statusChipRow}>
              {isSoc ? (
                <View style={styles.socChip}>
                  <Text style={styles.socChipText}>🛡️ Standard of Care Baseline</Text>
                </View>
              ) : (
                <View style={styles.repChip}>
                  <Text style={styles.repChipText}>✨ Novel Repurposing Candidate</Text>
                </View>
              )}
              {Boolean(isNovel) && <Badge tone="cyan">⚡ Novel Hypothesis</Badge>}
            </View>
          </View>
        </View>

        <View style={styles.badgesWrap}>
          <DirectionalBadge actionType={actionType} direction={therapeuticDirection} />
          <ClinicalPhaseBadge phase={clinicalPhase} evidenceLevel={evidenceLevel} />
          <CnsMpoBadge pred={pred} drug={drug} />
        </View>

        {!isSoc && (
          <View style={styles.metaStatsRow}>
            {Boolean(originalIndication) && (
              <View style={styles.originPill}>
                <Text style={styles.originPillText}>
                  Original Indication:{' '}
                  <Text style={{ color: COLORS.navy, fontWeight: '800' }}>{originalIndication}</Text>
                </Text>
              </View>
            )}
            <View style={styles.homologyPill}>
              <Text style={styles.homologyText}>
                Target Homology: <Text style={{ color: COLORS.navy, fontWeight: '800' }}>{homologyPct}%</Text>
              </Text>
            </View>
            {typeof l1000Score === 'number' && (
              <View style={styles.homologyPill}>
                <Text style={styles.homologyText}>
                  L1000 Reversal:{' '}
                  <Text style={{ color: COLORS.blue, fontWeight: '800' }}>
                    {l1000Score > 0 ? `+${l1000Score.toFixed(2)}` : l1000Score.toFixed(2)}
                  </Text>
                </Text>
              </View>
            )}
          </View>
        )}

        {Boolean(diseaseArea) && (
          <Text style={styles.fieldLine}>
            Therapeutic Field: <Text style={{ color: COLORS.navy, fontWeight: '700' }}>{diseaseArea}</Text>
          </Text>
        )}

        <Text style={styles.rationale}>
          {pred.rationale ||
            `${drugName} identified with candidate potential based on target gene binding and clinical evidence.`}
        </Text>

        <View style={styles.targetsBox}>
          <Text style={styles.targetsLabel}>MOLECULAR TARGET GENES (UNIPROT LINKS)</Text>
          <TargetGeneLinks targetGenes={targetGenes} primaryTargets={drug?.primaryTargets} />
        </View>

        {Boolean(mechanism) && (
          <View style={styles.moaBox}>
            <Text style={styles.moaText}>
              <Text style={{ color: COLORS.teal, fontWeight: '800' }}>Mechanism of Action: </Text>
              {mechanism}
            </Text>
          </View>
        )}

        {onInspect && (
          <View style={styles.footerRow}>
            <Text style={styles.footerHint}>🔍 Tap to inspect MoA, ADMET &amp; Trials</Text>
            <Pressable
              testID={`candidate-dossier-${drugName}`}
              onPress={onInspect}
              style={({ pressed }) => [styles.dossierBtn, pressed && { backgroundColor: COLORS.tealBg }]}
            >
              <Text style={styles.dossierBtnText}>Evidence Dossier →</Text>
            </Pressable>
          </View>
        )}
      </Panel>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderLeftWidth: 4, marginBottom: 14, gap: 10 },
  negBanner: {
    backgroundColor: COLORS.coralBg,
    borderColor: COLORS.coralBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  negBannerText: { color: '#991B1B', fontWeight: '700', fontSize: 12.5, lineHeight: 18 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rankBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { fontWeight: '900', fontSize: 15 },
  drugTitle: { color: COLORS.navy, fontSize: 19, fontWeight: '800', marginBottom: 4 },
  statusChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  socChip: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  socChipText: { color: '#1E293B', fontSize: 11, fontWeight: '800' },
  repChip: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  repChipText: { color: '#065F46', fontSize: 11, fontWeight: '800' },
  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaStatsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  originPill: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  originPillText: { color: COLORS.emerald900, fontSize: 11.5, fontWeight: '700' },
  homologyPill: {
    backgroundColor: COLORS.gray50,
    borderColor: COLORS.gray200,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  homologyText: { color: COLORS.gray600, fontSize: 11.5, fontWeight: '600' },
  fieldLine: { color: COLORS.gray600, fontSize: 12.5, fontWeight: '600' },
  rationale: { color: COLORS.gray800, fontSize: 13.5, lineHeight: 20 },
  targetsBox: {
    backgroundColor: COLORS.gray50,
    borderColor: COLORS.gray100,
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  targetsLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.gray600, letterSpacing: 0.4 },
  moaBox: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
  },
  moaText: { color: COLORS.gray600, fontSize: 12.5, lineHeight: 18 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
    gap: 8,
    flexWrap: 'wrap',
  },
  footerHint: { fontSize: 11.5, color: COLORS.gray600 },
  dossierBtn: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  dossierBtnText: { color: '#065F46', fontSize: 12.5, fontWeight: '700' },
});
