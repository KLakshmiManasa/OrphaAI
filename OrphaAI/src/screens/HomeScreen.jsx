import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { ORPHAAI_ICON, Panel } from '../components/CommonUI';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';
import { useResponsiveLayout } from '../utils/responsive';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { isDesktopWeb } = useResponsiveLayout();
  const [stats, setStats] = useState({
    repurposing_records: 3897,
    unique_indications: 673,
    unique_compounds: 2232,
    cns_mpo_features: 5,
    cmap_profiles: 'LINCS L1000',
  });

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const data = await api('/meta/stats');
        if (active && data && data.repurposing_records) {
          setStats(data);
        }
      } catch {
        // Keep default benchmark counts
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const metrics = [
    {
      label: 'Repurposing Records',
      value: (stats.repurposing_records || 3897).toLocaleString(),
      icon: '📚',
      color: '#2DD4BF',
    },
    {
      label: 'Disease Indications',
      value: (stats.unique_indications || 673).toLocaleString(),
      icon: '🎯',
      color: '#38BDF8',
    },
    {
      label: 'Distinct Compounds',
      value: (stats.unique_compounds || 2232).toLocaleString(),
      icon: '💊',
      color: '#A7F3D0',
    },
    {
      label: 'CNS MPO BBB Scoring',
      value: '5-Parameter',
      icon: '🧠',
      color: '#FBBF24',
    },
    {
      label: 'Transcriptomic Reversal',
      value: 'LINCS L1000',
      icon: '🧬',
      color: '#C084FC',
    },
  ];

  const modules = [
    {
      key: 'Diseases',
      iconName: 'pulse-outline',
      title: 'Disease Analysis',
      desc: 'Explore diseases, associated targets, pathways, and biomedical information.',
      cta: 'Explore Disease Library →',
    },
    {
      key: 'Predict',
      iconName: 'flask-outline',
      title: 'Drug Repurposing',
      desc: 'Analyze diseases and discover existing drugs with potential repurposing opportunities.',
      cta: 'Run Prediction →',
    },
    {
      key: 'Network',
      iconName: 'git-network-outline',
      title: 'Drug–Target Network',
      desc: 'Explore relationships between drugs, molecular targets, and biological interactions.',
      cta: 'Explore Network →',
    },
  ];

  const steps = [
    { step: '01', title: 'Select Disease', desc: 'Choose a disease or indication to analyze.' },
    {
      step: '02',
      title: 'Biomedical Data',
      desc: 'Combine relevant biomedical information from available data sources.',
    },
    {
      step: '03',
      title: 'AI Analysis',
      desc: "Apply the platform's existing computational scoring methods.",
    },
    {
      step: '04',
      title: 'Repurposing Candidates',
      desc: 'Explore ranked drug candidates and supporting information.',
    },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={isDesktopWeb ? styles.scrollContentDesktop : styles.scrollContent}
    >
      <View style={[styles.heroBox, isDesktopWeb && styles.heroBoxDesktop]}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 400 300" opacity={0.28}>
            <Line
              x1="35"
              y1="45"
              x2="95"
              y2="95"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <Line
              x1="95"
              y1="95"
              x2="65"
              y2="180"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <Line
              x1="315"
              y1="50"
              x2="360"
              y2="120"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <Line
              x1="315"
              y1="50"
              x2="260"
              y2="90"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <Circle cx="35" cy="45" r="5" fill="#2DD4BF" />
            <Circle cx="95" cy="95" r="7" fill="#38BDF8" />
            <Circle cx="65" cy="180" r="4" fill="#A7F3D0" />
            <Circle cx="315" cy="50" r="6" fill="#38BDF8" />
            <Circle cx="360" cy="120" r="7" fill="#2DD4BF" />
            <Circle cx="260" cy="90" r="4" fill="#A7F3D0" />
          </Svg>
        </View>

        <View style={[styles.heroInner, isDesktopWeb && styles.heroInnerDesktop]}>
          <View style={styles.logoFrame}>
            <Image source={ORPHAAI_ICON} style={styles.heroLogo} resizeMode="contain" />
          </View>

          <Text style={[styles.heroTitle, isDesktopWeb && styles.heroTitleDesktop]}>
            AI-Powered <Text style={{ color: '#2DD4BF' }}>Drug Repurposing</Text> &amp; Disease Analysis
          </Text>

          <Text style={[styles.heroSubtitle, isDesktopWeb && styles.heroSubtitleDesktop]}>
            Accelerating biomedical discovery across 3,800+ curated repurposing records, 670+ human
            indications, and 2,200+ distinct compounds with CNS MPO BBB scoring and transcriptomic
            profile reversal.
          </Text>

          <View style={[styles.metricsGrid, isDesktopWeb && styles.metricsGridDesktop]}>
            {metrics.map((metric) => (
              <View
                key={metric.label}
                style={[styles.metricCard, isDesktopWeb && styles.metricCardDesktop]}
              >
                <Text style={styles.metricIcon}>{metric.icon}</Text>
                <Text style={[styles.metricValue, { color: metric.color }]}>{metric.value}</Text>
                <Text style={styles.metricLabel}>{metric.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View
        style={[
          styles.section,
          isDesktopWeb && styles.sectionDesktop,
          isDesktopWeb && styles.modulesOverlapDesktop,
        ]}
      >
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>PLATFORM MODULES</Text>
          </View>
          <Text style={[styles.sectionTitle, isDesktopWeb && styles.sectionTitleDesktop]}>
            Explore OrphaAI
          </Text>
          <Text style={styles.sectionSubtitle}>
            Comprehensive computational tools for biomedical target discovery and drug repurposing.
          </Text>
        </View>

        <View style={[styles.modulesStack, isDesktopWeb && styles.modulesRowDesktop]}>
          {modules.map((mod) => (
            <Panel
              key={mod.key}
              style={[styles.moduleCard, isDesktopWeb && styles.moduleCardDesktop]}
            >
              <View style={styles.moduleIconBox}>
                <Ionicons name={mod.iconName} size={22} color={COLORS.teal} />
              </View>
              <Text style={styles.moduleTitle}>{mod.title}</Text>
              <Text style={styles.moduleDesc}>{mod.desc}</Text>
              <Pressable
                testID={`home-module-${mod.key.toLowerCase()}`}
                onPress={() => navigation.navigate(mod.key)}
                style={styles.moduleLinkBtn}
              >
                <Text style={styles.moduleLinkText}>{mod.cta}</Text>
              </Pressable>
            </Panel>
          ))}
        </View>
      </View>

      <View style={[styles.section, isDesktopWeb && styles.sectionDesktop]}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>WORKFLOW</Text>
          </View>
          <Text style={[styles.sectionTitle, isDesktopWeb && styles.sectionTitleDesktop]}>
            How OrphaAI Works
          </Text>
          <Text style={styles.sectionSubtitle}>
            A structured 4-step pipeline bridging biomedical databases and machine learning.
          </Text>
        </View>

        <View style={[styles.stepsGrid, isDesktopWeb && styles.stepsGridDesktop]}>
          {steps.map((item) => (
            <Panel
              key={item.step}
              style={[styles.stepCard, isDesktopWeb && styles.stepCardDesktop]}
            >
              <View style={styles.stepPill}>
                <Text style={styles.stepPillText}>Step {item.step}</Text>
              </View>
              <Text style={styles.stepTitle}>{item.title}</Text>
              <Text style={styles.stepDesc}>{item.desc}</Text>
            </Panel>
          ))}
        </View>
      </View>

      <View style={[styles.footer, isDesktopWeb && styles.footerDesktop]}>
        <Text style={styles.footerBrand}>OrphaAI</Text>
        <Text style={styles.footerSub}>Drug repurposing research platform — public database aware</Text>
        <Text style={styles.footerDisclaimer}>
          For research use only. Do not use the Repurposing Predictor to make any medical treatment
          decisions.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.gray50 },
  scrollContent: { paddingBottom: 96 },
  scrollContentDesktop: { paddingBottom: 0 },
  heroBox: {
    backgroundColor: '#041221',
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 34,
    alignItems: 'center',
  },
  heroBoxDesktop: {
    paddingTop: 52,
    paddingBottom: 72,
    paddingHorizontal: 32,
  },
  heroInner: {
    width: '100%',
    alignItems: 'center',
  },
  heroInnerDesktop: {
    maxWidth: 960,
  },
  logoFrame: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderRadius: 20,
    marginBottom: 16,
  },
  heroLogo: { width: 48, height: 48 },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 35,
    marginBottom: 12,
  },
  heroTitleDesktop: {
    fontSize: 40,
    lineHeight: 48,
    marginBottom: 16,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  heroSubtitleDesktop: {
    maxWidth: 740,
    fontSize: 16.5,
    lineHeight: 26,
    marginBottom: 28,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
  },
  metricsGridDesktop: {
    flexWrap: 'nowrap',
    maxWidth: 880,
    gap: 14,
  },
  metricCard: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  metricCardDesktop: {
    width: undefined,
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  metricIcon: { fontSize: 18, marginBottom: 4 },
  metricValue: { fontSize: 18, fontWeight: '800' },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.74)',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 4,
    textAlign: 'center',
  },
  section: { paddingHorizontal: 18, paddingTop: 26 },
  sectionDesktop: {
    maxWidth: 1140,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 36,
  },
  modulesOverlapDesktop: {
    marginTop: -36,
    paddingTop: 0,
  },
  sectionHeader: { alignItems: 'center', marginBottom: 18 },
  sectionBadge: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  sectionBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.teal, letterSpacing: 0.6 },
  sectionTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.navy,
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  sectionTitleDesktop: {
    fontSize: 28,
  },
  sectionSubtitle: { color: COLORS.gray600, fontSize: 13.5, textAlign: 'center', lineHeight: 19 },
  modulesStack: { gap: 14 },
  modulesRowDesktop: {
    flexDirection: 'row',
    gap: 18,
  },
  moduleCard: { borderTopWidth: 4, borderTopColor: COLORS.tealBright, padding: 20 },
  moduleCardDesktop: {
    flex: 1,
    justifyContent: 'space-between',
  },
  moduleIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleTitle: { color: COLORS.navy, fontWeight: '800', fontSize: 18, marginBottom: 6 },
  moduleDesc: { color: COLORS.gray600, fontSize: 13.5, lineHeight: 20, marginBottom: 14 },
  moduleLinkBtn: { alignSelf: 'flex-start' },
  moduleLinkText: { color: COLORS.teal, fontWeight: '700', fontSize: 14 },
  stepsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stepsGridDesktop: {
    flexWrap: 'nowrap',
    gap: 16,
  },
  stepCard: { width: '48%', padding: 16 },
  stepCardDesktop: {
    width: undefined,
    flex: 1,
    padding: 20,
  },
  stepPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 10,
  },
  stepPillText: { fontSize: 11, fontWeight: '800', color: COLORS.teal },
  stepTitle: { color: COLORS.navy, fontWeight: '800', fontSize: 15, marginBottom: 4 },
  stepDesc: { color: COLORS.gray600, fontSize: 12.5, lineHeight: 18 },
  footer: { marginTop: 32, backgroundColor: COLORS.navy, padding: 26, alignItems: 'center', gap: 6 },
  footerDesktop: { marginTop: 48, paddingVertical: 36 },
  footerBrand: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  footerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12.5, textAlign: 'center' },
  footerDisclaimer: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 17,
  },
});
