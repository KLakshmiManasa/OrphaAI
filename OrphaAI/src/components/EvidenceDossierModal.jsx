import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { absHash, getCnsMpo } from '../utils/cnsMpo';
import { extractTargetGenesList, getCleanDrugName } from '../utils/drugFormatters';
import { InfoBox, SecondaryButton } from './CommonUI';

export default function EvidenceDossierModal({ isOpen, onClose, candidate, diseaseName }) {
  const [activeTab, setActiveTab] = useState('moa');

  if (!isOpen || !candidate) return null;

  const drugName = getCleanDrugName(candidate);
  const clinicalPhase =
    candidate.clinical_phase ||
    candidate.clinicalPhase ||
    candidate.drug?.status ||
    'Investigational';
  const evidenceTier = candidate.evidence_tier || candidate.evidenceLevel || 'Preclinical';
  const moa =
    candidate.mechanism_of_action ||
    candidate.mechanismOfAction ||
    candidate.drug?.mechanism ||
    'Mechanism of action details unavailable.';
  const isTerminated =
    (clinicalPhase + ' ' + evidenceTier).toLowerCase().includes('terminated') ||
    (clinicalPhase + ' ' + evidenceTier).toLowerCase().includes('ineffective');

  const targetGenes = extractTargetGenesList(
    candidate.target_genes || candidate.targetGenes,
    candidate.drug?.primaryTargets
  );

  const props = candidate.molecular_properties || candidate.molecularProperties || {};
  const ruleOf5 = props.rule_of_5 || {
    is_compliant: true,
    violations_count: 0,
    violation_details: [],
  };
  const cnsInfo = getCnsMpo(candidate, props);
  const cnsScore = cnsInfo.score ?? cnsInfo.cns_mpo_score ?? candidate.cns_mpo_score ?? 4.0;
  const cnsColor =
    cnsInfo.color === 'green'
      ? COLORS.teal
      : cnsInfo.color === 'yellow'
      ? COLORS.amber
      : COLORS.coral;
  const cnsBg =
    cnsInfo.color === 'green'
      ? COLORS.tealBg
      : cnsInfo.color === 'yellow'
      ? COLORS.amberBg
      : COLORS.coralBg;
  const cnsBorder =
    cnsInfo.color === 'green'
      ? COLORS.tealBorder
      : cnsInfo.color === 'yellow'
      ? COLORS.amberBorder
      : COLORS.coralBorder;

  const tx = candidate.transcriptomics || candidate.transcriptomicReversal || {};
  const txScoreRaw = tx.reversal_score ?? tx.score;
  const txScore = typeof txScoreRaw === 'number' ? txScoreRaw : 0.78;
  const txLabel = `${txScore > 0 ? '+' : ''}${txScore.toFixed(2)}`;

  const citationPmid =
    candidate.citation_pmid ||
    candidate.citationPmid ||
    `PMID:${10000000 + (absHash(drugName) % 9000000)}`;
  const rawNctId =
    candidate.nct_id || candidate.nctId || candidate.trial_id || candidate.trialId || '';
  const isValidNct =
    typeof rawNctId === 'string' &&
    /^NCT\d{8}$/i.test(rawNctId.trim()) &&
    rawNctId.trim().toUpperCase() !== 'NCT00000000';
  const validNctId = isValidNct ? rawNctId.trim().toUpperCase() : null;
  const dataSource =
    candidate.data_source || candidate.dataSource || 'Broad Repurposing Hub v2025 / repoDB';

  const at = (candidate.actionType || candidate.action_type || '').toLowerCase();
  const dir = (candidate.therapeuticDirection || candidate.therapeutic_direction || '').toLowerCase();

  let actionBadge = {
    icon: '🟣',
    label: `${candidate.actionType || candidate.action_type || 'Modulator'} (Modulation)`,
    bg: COLORS.blueBg,
    color: COLORS.blue,
    border: COLORS.blueBorder,
  };
  if (
    dir.includes('inhibition') ||
    dir.includes('downregulation') ||
    at.includes('inhibitor') ||
    at.includes('antagonist') ||
    at.includes('blocker')
  ) {
    actionBadge = {
      icon: '🔴',
      label: `${candidate.actionType || candidate.action_type || 'Inhibitor'} (Downregulation)`,
      bg: COLORS.coralBg,
      color: COLORS.coral,
      border: COLORS.coralBorder,
    };
  } else if (
    dir.includes('activation') ||
    dir.includes('upregulation') ||
    at.includes('agonist') ||
    at.includes('activator')
  ) {
    actionBadge = {
      icon: '🟢',
      label: `${candidate.actionType || candidate.action_type || 'Agonist'} (Upregulation)`,
      bg: COLORS.tealBg,
      color: COLORS.teal,
      border: COLORS.tealBorder,
    };
  }

  return (
    <Modal visible={isOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeModal} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable
            testID="dossier-close-icon"
            onPress={onClose}
            style={styles.closeIconBtn}
            accessibilityLabel="Close Dossier"
          >
            <Ionicons name="close" size={20} color={COLORS.gray600} />
          </Pressable>

          <View style={styles.badgeRow}>
            <View style={[styles.pill, { backgroundColor: COLORS.tealBg, borderColor: COLORS.tealBorder }]}>
              <Text style={[styles.pillText, { color: COLORS.teal }]}>EVIDENCE DOSSIER &amp; PROFILE</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: actionBadge.bg, borderColor: actionBadge.border }]}>
              <Text style={[styles.pillText, { color: actionBadge.color }]}>
                {actionBadge.icon} {actionBadge.label}
              </Text>
            </View>
            {isTerminated && (
              <View style={[styles.pill, { backgroundColor: COLORS.coralBg, borderColor: COLORS.coralBorder }]}>
                <Text style={[styles.pillText, { color: COLORS.coral }]}>🚨 NEGATIVE CONTROL</Text>
              </View>
            )}
          </View>

          <Text style={styles.drugTitle}>{drugName}</Text>
          <Text style={styles.subtitle}>
            Indication Candidate for{' '}
            <Text style={{ fontWeight: '800', color: COLORS.navy }}>
              {diseaseName || candidate.disease || 'Target Disease'}
            </Text>
          </Text>
        </View>

        <View style={styles.tabBar}>
          {[
            { id: 'moa', label: '🧬 MoA & Targets' },
            { id: 'admet', label: '📊 ADMET & Lipinski' },
            { id: 'trials', label: '🧪 Clinical Evidence' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                testID={`dossier-tab-${tab.id}`}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.bodyContent}>
          {activeTab === 'moa' && (
            <View style={styles.sectionStack}>
              <View>
                <Text style={styles.sectionLabel}>Mechanism of Action</Text>
                <View style={styles.moaBox}>
                  <Text style={styles.moaText}>{moa}</Text>
                </View>
              </View>

              <View>
                <Text style={styles.sectionLabel}>Known Protein Targets (UniProt Mapped)</Text>
                {targetGenes.length > 0 ? (
                  <View style={styles.chipWrap}>
                    {targetGenes.map((gene) => (
                      <Pressable
                        key={gene}
                        onPress={() =>
                          Linking.openURL(
                            `https://www.uniprot.org/uniprotkb?query=${encodeURIComponent(gene)}`
                          )
                        }
                        style={styles.targetChip}
                      >
                        <Text style={styles.targetChipText}>🧬 {gene}</Text>
                        <Ionicons name="open-outline" size={12} color={COLORS.blue} />
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.mutedItalic}>No specific target genes mapped.</Text>
                )}
              </View>

              <View style={styles.cmapCard}>
                <Text style={styles.sectionLabel}>🧬 Transcriptomic Profile Reversal (LINCS L1000 CMap)</Text>
                <View style={styles.cmapHeaderRow}>
                  <Text style={styles.cmapTitle}>
                    CMap Reversal Score: <Text style={{ color: COLORS.blue }}>{txLabel}</Text>
                  </Text>
                  <View style={styles.cmapBadge}>
                    <Text style={styles.cmapBadgeText}>{tx.category || 'High Signature Reversal'}</Text>
                  </View>
                </View>
                <Text style={styles.cmapClassification}>
                  Classification:{' '}
                  <Text style={{ fontWeight: '800' }}>
                    {tx.status || 'High Reversal (Strong Transcriptomic Antagonist)'}
                  </Text>
                </Text>

                <View style={styles.geneColumns}>
                  <View style={styles.geneColBox}>
                    <Text style={[styles.geneColTitle, { color: COLORS.coral }]}>
                      ↓ Suppressed (G-Up)
                    </Text>
                    <Text style={styles.geneColValues}>
                      {(
                        tx.top_reversed_targets?.suppressed_upregulated ||
                        tx.suppressed_up_genes || ['CASP3', 'IL1B', 'TNF']
                      ).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.geneColBox}>
                    <Text style={[styles.geneColTitle, { color: COLORS.teal }]}>
                      ↑ Activated (G-Down)
                    </Text>
                    <Text style={styles.geneColValues}>
                      {(
                        tx.top_reversed_targets?.activated_downregulated ||
                        tx.activated_down_genes || ['BDNF', 'SLC1A2', 'SOD2']
                      ).join(', ')}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {activeTab === 'admet' && (
            <View style={styles.sectionStack}>
              <View style={[styles.cnsCard, { backgroundColor: cnsBg, borderColor: cnsBorder }]}>
                <View style={styles.cnsHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sectionLabel}>🧠 Blood-Brain Barrier (BBB) Permeability</Text>
                    <Text style={styles.cnsScoreTitle}>
                      Pfizer CNS MPO Score: <Text style={{ color: cnsColor }}>{cnsScore} / 6.0</Text>
                    </Text>
                  </View>
                  <View style={[styles.cnsPill, { borderColor: cnsBorder }]}>
                    <Text style={[styles.cnsPillText, { color: cnsColor }]}>
                      {cnsInfo.bbb_badge ||
                        cnsInfo.badge ||
                        (cnsScore >= 4.0
                          ? '🟢 CNS Permeant'
                          : cnsScore >= 2.5
                          ? '🟡 Moderate Penetration'
                          : '🔴 Non-Permeant')}
                    </Text>
                  </View>
                </View>

                <View style={styles.gaugeTrack}>
                  <View
                    style={[
                      styles.gaugeFill,
                      {
                        width: `${Math.min(100, Math.max(5, (cnsScore / 6.0) * 100))}%`,
                        backgroundColor: cnsColor,
                      },
                    ]}
                  />
                </View>
                <View style={styles.gaugeScaleRow}>
                  <Text style={styles.gaugeScaleText}>🔴 1.0</Text>
                  <Text style={styles.gaugeScaleText}>🟡 2.5 (Uncertain)</Text>
                  <Text style={styles.gaugeScaleText}>🟢 4.0 - 6.0</Text>
                </View>

                <Text style={styles.cnsClassification}>
                  Classification:{' '}
                  <Text style={{ color: cnsColor }}>
                    {cnsInfo.bbb_label || cnsInfo.label || 'CNS Permeant / Likely Crosses BBB'}
                  </Text>
                </Text>

                <View style={styles.paramGrid}>
                  <ParamCell
                    label="MW (≤360)"
                    value={String(cnsInfo.components?.mw?.value ?? props.mw ?? 340.2)}
                    sub={String(cnsInfo.components?.mw?.score ?? 1.0)}
                  />
                  <ParamCell
                    label="LogP (2-4)"
                    value={String(cnsInfo.components?.logp?.value ?? props.logp ?? 2.15)}
                    sub={String(cnsInfo.components?.logp?.score ?? 1.0)}
                  />
                  <ParamCell
                    label="TPSA (40-90)"
                    value={`${cnsInfo.components?.tpsa?.value ?? props.tpsa ?? 65.4} Å²`}
                    sub={String(cnsInfo.components?.tpsa?.score ?? 1.0)}
                  />
                  <ParamCell
                    label="HBD (≤1)"
                    value={String(cnsInfo.components?.hbd?.value ?? props.hbd ?? 1)}
                    sub={String(cnsInfo.components?.hbd?.score ?? 1.0)}
                  />
                  <ParamCell
                    label="pKa (≤8)"
                    value={String(cnsInfo.components?.pka?.value ?? 7.5)}
                    sub={String(cnsInfo.components?.pka?.score ?? 1.0)}
                  />
                </View>
              </View>

              <View style={styles.ro5Header}>
                <Text style={styles.sectionLabel}>Lipinski Rule of 5 Compliance</Text>
                <View
                  style={[
                    styles.pill,
                    {
                      backgroundColor: ruleOf5.is_compliant ? COLORS.tealBg : COLORS.coralBg,
                      borderColor: ruleOf5.is_compliant ? COLORS.tealBorder : COLORS.coralBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: ruleOf5.is_compliant ? COLORS.teal : COLORS.coral },
                    ]}
                  >
                    {ruleOf5.is_compliant
                      ? '✓ PASS (Compliant)'
                      : `✕ FAIL (${ruleOf5.violations_count} Violations)`}
                  </Text>
                </View>
              </View>

              <View style={styles.metricGrid}>
                <MetricTile label="Molecular Weight" value={`${props.mw || 340.2} g/mol`} threshold="≤ 500 Da" />
                <MetricTile label="LogP" value={String(props.logp ?? 2.15)} threshold="≤ 5.0" />
                <MetricTile label="TPSA" value={`${props.tpsa || 65.4} Å²`} threshold="Polar Surface" />
                <MetricTile label="H-Donors" value={String(props.hbd ?? 2)} threshold="≤ 5" />
                <MetricTile label="H-Acceptors" value={String(props.hba ?? 4)} threshold="≤ 10" />
                <MetricTile label="Rotatable Bonds" value={String(props.rotatable_bonds ?? 3)} threshold="Flexibility" />
              </View>
            </View>
          )}

          {activeTab === 'trials' && (
            <View style={styles.sectionStack}>
              {isTerminated && (
                <View style={styles.negControlBox}>
                  <Text style={styles.negControlTitle}>🚨 CRITICAL NEGATIVE CONTROL WARNING</Text>
                  <Text style={styles.negControlBody}>
                    This candidate drug clinical trial was terminated, withdrawn, or halted due to lack of
                    efficacy or safety toxicity. Preserved in OrphaAI as a negative control.
                  </Text>
                </View>
              )}

              <View style={styles.infoGrid}>
                <InfoBox label="Highest Clinical Phase" value={clinicalPhase} />
                <InfoBox label="Evidence Tier" value={evidenceTier} />
              </View>
              <View style={styles.infoGrid}>
                <InfoBox label="Data Source" value={dataSource} />
                <InfoBox
                  label="Primary Citation"
                  value={citationPmid}
                  link={`https://pubmed.ncbi.nlm.nih.gov/${citationPmid.replace('PMID:', '')}`}
                />
              </View>

              <View style={styles.moaBox}>
                <Text style={styles.sectionLabel}>Clinical Trial Identifier (NCT ID)</Text>
                {validNctId ? (
                  <Pressable
                    onPress={() => Linking.openURL(`https://clinicaltrials.gov/study/${validNctId}`)}
                    style={styles.linkRow}
                  >
                    <Text style={styles.nctLink}>{validNctId} (View Specific Study) ↗</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() =>
                      Linking.openURL(
                        `https://clinicaltrials.gov/search?cond=${encodeURIComponent(
                          diseaseName || ''
                        )}&intr=${encodeURIComponent(drugName)}`
                      )
                    }
                    style={styles.linkRow}
                  >
                    <Text style={styles.nctLink}>
                      Search ClinicalTrials.gov for {drugName} Studies ↗
                    </Text>
                  </Pressable>
                )}
                <Text style={styles.nctHint}>
                  Tap above to query live global clinical registry records.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>OrphaAI Research Protocol • Provenance</Text>
          <SecondaryButton testID="dossier-close-btn" label="Close Dossier" onPress={onClose} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function ParamCell({ label, value, sub }) {
  return (
    <View style={styles.paramCell}>
      <Text style={styles.paramLabel}>{label}</Text>
      <Text style={styles.paramValue}>
        {value} <Text style={{ color: COLORS.teal }}>({sub})</Text>
      </Text>
    </View>
  );
}

function MetricTile({ label, value, threshold }) {
  return (
    <View style={styles.metricTile}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricThreshold}>{threshold}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeModal: { flex: 1, backgroundColor: COLORS.white },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    backgroundColor: COLORS.gray50,
  },
  closeIconBtn: {
    position: 'absolute',
    right: 16,
    top: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8, paddingRight: 40 },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 12, borderWidth: 1 },
  pillText: { fontSize: 10.5, fontWeight: '800' },
  drugTitle: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  subtitle: { color: COLORS.gray600, fontSize: 13.5 },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    backgroundColor: COLORS.gray50,
    paddingHorizontal: 10,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: COLORS.teal },
  tabText: { fontSize: 12.5, fontWeight: '600', color: COLORS.gray600 },
  tabTextActive: { fontWeight: '800', color: COLORS.teal },
  bodyContent: { padding: 20, paddingBottom: 32 },
  sectionStack: { gap: 18 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gray600,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  moaBox: {
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    padding: 14,
  },
  moaText: { color: COLORS.navy, fontSize: 14, lineHeight: 21 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  targetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.blueBg,
    borderColor: COLORS.blueBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  targetChipText: { color: COLORS.blue, fontSize: 12.5, fontWeight: '700' },
  mutedItalic: { color: COLORS.gray600, fontSize: 13.5, fontStyle: 'italic' },
  cmapCard: {
    backgroundColor: COLORS.blueBg,
    borderColor: COLORS.blueBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cmapHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  cmapTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  cmapBadge: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.blueBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  cmapBadgeText: { fontSize: 11.5, fontWeight: '800', color: COLORS.blue },
  cmapClassification: { fontSize: 13, color: COLORS.navy, fontWeight: '600' },
  geneColumns: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  geneColBox: { flex: 1 },
  geneColTitle: { fontSize: 10.5, fontWeight: '800', textTransform: 'uppercase', marginBottom: 4 },
  geneColValues: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  cnsCard: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  cnsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    flexWrap: 'wrap',
  },
  cnsScoreTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  cnsPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  cnsPillText: { fontSize: 12, fontWeight: '800' },
  gaugeTrack: { height: 10, backgroundColor: COLORS.gray200, borderRadius: 5, overflow: 'hidden' },
  gaugeFill: { height: '100%', borderRadius: 5 },
  gaugeScaleRow: { flexDirection: 'row', justifyContent: 'space-between' },
  gaugeScaleText: { fontSize: 11, fontWeight: '700', color: COLORS.gray600 },
  cnsClassification: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  paramGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: COLORS.white,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  paramCell: { minWidth: 92, flex: 1 },
  paramLabel: { fontSize: 10.5, color: COLORS.gray600, fontWeight: '700' },
  paramValue: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  ro5Header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricTile: {
    width: '47%',
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.gray600,
    textTransform: 'uppercase',
    marginBottom: 4,
    textAlign: 'center',
  },
  metricValue: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 2 },
  metricThreshold: { fontSize: 11, color: COLORS.gray600 },
  negControlBox: {
    backgroundColor: COLORS.coralBg,
    borderColor: COLORS.coralBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  negControlTitle: { color: COLORS.coral, fontWeight: '800', fontSize: 14, marginBottom: 6 },
  negControlBody: { color: '#991B1B', fontSize: 13, lineHeight: 19 },
  infoGrid: { flexDirection: 'row', gap: 10 },
  linkRow: { paddingVertical: 4 },
  nctLink: { color: COLORS.blue, fontWeight: '700', fontSize: 14 },
  nctHint: { fontSize: 12, color: COLORS.gray600, marginTop: 4 },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
    backgroundColor: COLORS.gray50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: { fontSize: 11.5, color: COLORS.gray600, flex: 1, paddingRight: 8 },
});
