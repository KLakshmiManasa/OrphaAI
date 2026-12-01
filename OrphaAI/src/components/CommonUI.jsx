import { Ionicons } from '@expo/vector-icons';
import React, { Component } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { extractTargetGenesList } from '../utils/drugFormatters';
import { Badge } from './Badge';

export const ORPHAAI_ICON = require('../../assets/icon.png');

export function Panel({ children, style }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function LogoMark({ size = 36, showText = false, color = COLORS.teal }) {
  return (
    <View style={styles.logoWrap}>
      <Image source={ORPHAAI_ICON} style={{ width: size, height: size }} resizeMode="contain" />
      {showText && (
        <View style={styles.logoTextRow}>
          <Text style={[styles.logoTitle, { fontSize: Math.max(18, Math.round(size * 0.56)), color }]}>
            Orpha<Text style={{ color: COLORS.gray900 }}>AI</Text>
          </Text>
          <View style={styles.biomedTag}>
            <Text style={styles.biomedTagText}>BIOMED</Text>
          </View>
        </View>
      )}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  style,
  textStyle,
  leftIcon,
  testID,
}) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryBtn,
        disabled && { opacity: 0.65 },
        pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {leftIcon}
      <Text style={[styles.primaryBtnText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  style,
  textStyle,
  leftIcon,
  testID,
}) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.secondaryBtn,
        disabled && { opacity: 0.6 },
        pressed && { backgroundColor: COLORS.gray50 },
        style,
      ]}
    >
      {leftIcon}
      <Text style={[styles.secondaryBtnText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function InfoBox({ label, value, link }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      {link ? (
        <Pressable onPress={() => Linking.openURL(link)}>
          <Text style={[styles.infoValue, { color: COLORS.blue }]}>{value || 'N/A'} →</Text>
        </Pressable>
      ) : (
        <Text style={styles.infoValue}>
          {value !== undefined && value !== null && value !== '' ? String(value) : 'N/A'}
        </Text>
      )}
    </View>
  );
}

export function AuthGate({ onSignIn }) {
  return (
    <View style={styles.authGateWrapper}>
      <Panel style={styles.authGatePanel}>
        <View style={styles.authLockCircle}>
          <Ionicons name="lock-closed-outline" size={26} color={COLORS.teal} />
        </View>
        <Text style={styles.authGateTitle}>Authentication Required</Text>
        <Text style={styles.authGateDesc}>
          Access to this biomedical module requires an authorized user session. Please sign in to
          continue.
        </Text>
        <PrimaryButton
          testID="authgate-signin-button"
          label="Sign In to Platform"
          onPress={onSignIn}
          style={{ width: '100%' }}
        />
      </Panel>
    </View>
  );
}

export function DirectionalBadge({ actionType, direction }) {
  const at = (actionType || '').toLowerCase();
  const dir = (direction || '').toLowerCase();

  let tone = 'purple';
  let icon = '🟣';
  let label = `${actionType || 'Modulator'} (Modulation)`;

  if (
    dir.includes('inhibition') ||
    dir.includes('downregulation') ||
    at.includes('inhibitor') ||
    at.includes('antagonist') ||
    at.includes('blocker')
  ) {
    tone = 'coral';
    icon = '🔴';
    label = `${actionType || 'Inhibitor'} (Downregulation)`;
  } else if (
    dir.includes('activation') ||
    dir.includes('upregulation') ||
    at.includes('agonist') ||
    at.includes('activator')
  ) {
    tone = 'teal';
    icon = '🟢';
    label = `${actionType || 'Agonist'} (Upregulation)`;
  }

  return (
    <Badge tone={tone}>
      {icon} {label}
    </Badge>
  );
}

export function ClinicalPhaseBadge({ phase, evidenceLevel }) {
  const p = (phase || evidenceLevel || '').toLowerCase();

  let toneLabel = phase || 'Investigational';
  let evidenceCategory = 'Investigational';
  let bg = '#F59E0B';
  let border = '#D97706';
  let icon = '🔬';

  if (
    p.includes('failed') ||
    p.includes('negative control') ||
    p.includes('terminated') ||
    p.includes('withdrawn')
  ) {
    toneLabel = phase || 'Terminated / Ineffective';
    evidenceCategory = 'Negative Control';
    bg = '#E11D48';
    border = '#991B1B';
    icon = '🚨';
  } else if (
    p.includes('launch') ||
    p.includes('fda approved') ||
    p.includes('approved') ||
    p.includes('high')
  ) {
    toneLabel = phase || 'FDA Approved / Launched';
    evidenceCategory = 'High Evidence';
    bg = '#10B981';
    border = '#059669';
    icon = '✓';
  } else if (
    p.includes('phase 2') ||
    p.includes('phase 3') ||
    p.includes('phase ii') ||
    p.includes('phase iii') ||
    p.includes('moderate')
  ) {
    toneLabel = phase || 'Phase 2 / Phase 3';
    evidenceCategory = 'Moderate Evidence';
    bg = '#2563EB';
    border = '#1D4ED8';
    icon = '📊';
  }

  return (
    <View style={[styles.phasePill, { backgroundColor: bg, borderColor: border }]}>
      <Text style={styles.phaseText}>
        {icon} {toneLabel} • {evidenceCategory}
      </Text>
    </View>
  );
}

export function CnsMpoBadge({ pred, drug }) {
  const cns =
    (typeof pred?.cns_mpo === 'object' ? pred.cns_mpo : undefined) ||
    pred?.cnsMpo ||
    pred?.bbbPermeability ||
    (typeof drug?.cnsMpo === 'object' ? drug.cnsMpo : undefined) ||
    drug?.bbbPermeability;

  const score =
    cns?.cns_mpo_score ??
    cns?.score ??
    pred?.cns_mpo_score ??
    pred?.cnsMpoScore ??
    (typeof pred?.cns_mpo === 'number' ? pred.cns_mpo : undefined);

  if (score === undefined || score === null) return null;

  const badge =
    cns?.bbb_badge ||
    cns?.badge ||
    (score >= 4.0 ? '🟢 CNS Permeant' : score >= 2.5 ? '🟡 Moderate BBB' : '🔴 Non-Permeant');

  let tone = 'teal';
  if (score < 2.5) tone = 'coral';
  else if (score < 4.0) tone = 'amber';

  return (
    <Badge tone={tone}>
      🧠 BBB MPO: {score} ({badge})
    </Badge>
  );
}

export function TargetGeneLinks({ targetGenes, primaryTargets }) {
  const genes = extractTargetGenesList(targetGenes, primaryTargets);
  if (genes.length === 0) {
    return <Text style={styles.noGenesText}>No gene targets mapped</Text>;
  }

  return (
    <View style={styles.genesWrap}>
      {genes.map((gene) => (
        <Pressable
          key={gene}
          onPress={() =>
            Linking.openURL(`https://www.uniprot.org/uniprotkb?query=${encodeURIComponent(gene)}`)
          }
          style={styles.geneChip}
        >
          <Text style={styles.geneChipText}>🧬 {gene}</Text>
          <Ionicons name="open-outline" size={11} color="#4F46E5" />
        </Pressable>
      ))}
    </View>
  );
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    console.error('ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.authGateWrapper}>
          <Panel style={styles.authGatePanel}>
            <Text style={{ fontSize: 28 }}>⚠️</Text>
            <Text style={styles.authGateTitle}>Something went wrong displaying this view</Text>
            <Text style={styles.authGateDesc}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </Text>
            <PrimaryButton
              label="Reload View"
              onPress={() => this.setState({ hasError: false, error: null })}
            />
          </Panel>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    borderRadius: 16,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoTitle: {
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  biomedTag: {
    backgroundColor: COLORS.teal,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  biomedTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  primaryBtn: {
    backgroundColor: COLORS.teal,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14.5,
  },
  secondaryBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    color: COLORS.navy,
    fontWeight: '700',
    fontSize: 14,
  },
  infoBox: {
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    borderRadius: 10,
    padding: 12,
    flex: 1,
    minWidth: 140,
  },
  infoLabel: {
    color: COLORS.gray600,
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  infoValue: {
    color: COLORS.navy,
    fontWeight: '700',
    fontSize: 13.5,
  },
  authGateWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.gray50,
  },
  authGatePanel: {
    alignItems: 'center',
    padding: 28,
    gap: 12,
  },
  authLockCircle: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.tealBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authGateTitle: {
    color: COLORS.navy,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  authGateDesc: {
    color: COLORS.gray600,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  phasePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  phaseText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  genesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  geneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  geneChipText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '700',
  },
  noGenesText: {
    color: COLORS.gray600,
    fontSize: 13,
    fontStyle: 'italic',
  },
});
