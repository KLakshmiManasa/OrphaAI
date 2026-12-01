import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { AuthGate, Panel, PrimaryButton, SecondaryButton } from '../components/CommonUI';
import CurrentTreatmentCard from '../components/CurrentTreatmentCard';
import DiseaseAutocomplete from '../components/DiseaseAutocomplete';
import EmptyStateSuggestions from '../components/EmptyStateSuggestions';
import EvidenceDossierModal from '../components/EvidenceDossierModal';
import PredictionCandidateCard from '../components/PredictionCandidateCard';
import { usePredictionContext } from '../context/PredictionContext';
import { api } from '../services/api';
import { exportCsvReport, exportPdfDossier } from '../services/exportService';
import { COLORS } from '../theme/colors';
import { getCleanDrugName } from '../utils/drugFormatters';
import { useResponsiveLayout } from '../utils/responsive';

const EXAMPLE_DISEASES = [
  "Alzheimer's Disease",
  'Fever',
  'Amyotrophic Lateral Sclerosis (ALS)',
  'Epilepsy',
  'Breast Cancer',
  "Parkinson's Disease",
];

export default function PredictScreen({ navigation, route }) {
  const { user } = useAuth();
  const { updatePredictionContext } = usePredictionContext();
  const { isDesktopWeb } = useResponsiveLayout();

  const [disease, setDisease] = useState('');
  const [results, setResults] = useState([]);
  const [currentTreatments, setCurrentTreatments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');
  const [diseaseSuggestions, setDiseaseSuggestions] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [actionFilter, setActionFilter] = useState('All');

  useEffect(() => {
    updatePredictionContext({ screen: '/predict' });
  }, [updatePredictionContext]);

  const runPrediction = useCallback(
    async (diseaseToRun) => {
      const targetDisease = (typeof diseaseToRun === 'string' ? diseaseToRun : disease).trim();
      if (!targetDisease) return;

      if (disease !== targetDisease) {
        setDisease(targetDisease);
      }

      setLoading(true);
      setError('');
      setResults([]);
      setCurrentTreatments([]);
      setDiseaseSuggestions([]);
      setHasSearched(true);
      setDownloadStatus('');

      try {
        const data = await api('/predictions/run', {
          method: 'POST',
          body: JSON.stringify({
            disease_name: targetDisease,
            model: 'ensemble',
            top_n: 10,
            min_score: 0.15,
          }),
        });

        setMeta(data);
        const rawTreatments = Array.isArray(data.currentTreatments) ? data.currentTreatments : [];
        setCurrentTreatments(rawTreatments);

        const candidatesList = Array.isArray(data.candidates)
          ? data.candidates
          : Array.isArray(data.repurposedPredictions)
          ? data.repurposedPredictions
          : Array.isArray(data.predictions)
          ? data.predictions
          : [];
        setResults(candidatesList);

        const predictedList = Array.isArray(data.repurposedPredictions)
          ? data.repurposedPredictions
          : Array.isArray(data.predictions)
          ? data.predictions
          : candidatesList.filter(
              (d) => d && d.is_standard_of_care !== true && d.isStandardOfCare !== true
            );

        updatePredictionContext({
          disease: data.matched_disease || data.disease?.name || targetDisease,
          approvedDrugs: rawTreatments,
          predictedCandidates: predictedList,
          candidates: candidatesList,
          screen: '/predict',
        });
      } catch (err) {
        setError(err?.message || 'No prediction candidates found.');
        if (err?.suggestions && err.suggestions.length > 0) {
          setDiseaseSuggestions(err.suggestions);
        }
      } finally {
        setLoading(false);
      }
    },
    [disease, updatePredictionContext]
  );

  const runDrugIndications = useCallback(
    async (drugName) => {
      const cleanDrug = (drugName || '').trim();
      if (!cleanDrug) return;

      setLoading(true);
      setError('');
      setResults([]);
      setCurrentTreatments([]);
      setDiseaseSuggestions([]);
      setHasSearched(true);
      setDownloadStatus('');

      try {
        const data = await api(
          `/predict/drug-indications?drug=${encodeURIComponent(cleanDrug)}`
        );
        setMeta({
          disease: { id: 1, name: `Indications for ${data.drug_name || cleanDrug}` },
          model: 'Broad Hub Repurposing Matrix',
        });

        const rawInds = Array.isArray(data.indications) ? data.indications : [];
        const normalizedInds = rawInds.map((ind, idx) =>
          typeof ind === 'string'
            ? {
                id: `ind-${idx}`,
                rank: idx + 1,
                drug_name: cleanDrug,
                name: cleanDrug,
                disease: ind,
                original_indication: ind,
                rationale: `${cleanDrug} is associated with ${ind} in the Broad Repurposing Hub.`,
                is_standard_of_care: false,
              }
            : ind
        );
        setResults(normalizedInds);
        updatePredictionContext({
          disease: `Indications for ${cleanDrug}`,
          approvedDrugs: [],
          predictedCandidates: normalizedInds,
          candidates: normalizedInds,
          screen: '/predict',
        });
      } catch (err) {
        setError(err?.message || `No repurposing indications found for ${cleanDrug}.`);
      } finally {
        setLoading(false);
      }
    },
    [updatePredictionContext]
  );

  useEffect(() => {
    const paramDisease = route.params?.disease;
    const paramDrug = route.params?.drug;
    if (!paramDisease && !paramDrug) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (paramDisease) {
        setDisease(paramDisease);
        runPrediction(paramDisease);
        navigation.setParams({ disease: undefined, drug: undefined });
      } else if (paramDrug) {
        runDrugIndications(paramDrug);
        navigation.setParams({ disease: undefined, drug: undefined });
      }
    });
    return () => {
      active = false;
    };
  }, [route.params?.disease, route.params?.drug, navigation, runPrediction, runDrugIndications]);

  const safeCurrentTreatments = useMemo(() => {
    return Array.isArray(currentTreatments) ? currentTreatments : [];
  }, [currentTreatments]);

  const allCandidates = useMemo(() => {
    const seen = new Set();
    const combined = [];

    for (const item of safeCurrentTreatments) {
      if (!item) continue;
      const key = getCleanDrugName(item).toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    for (const item of results) {
      if (!item) continue;
      const key = getCleanDrugName(item).toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    return combined;
  }, [results, safeCurrentTreatments]);

  const filteredResults = useMemo(() => {
    if (actionFilter === 'Inhibitors') {
      return allCandidates.filter((r) => {
        const at = (r.actionType || r.action_type || '').toLowerCase();
        const dir = (r.therapeuticDirection || r.therapeutic_direction || '').toLowerCase();
        return (
          dir.includes('inhibition') ||
          dir.includes('downregulation') ||
          at.includes('inhibitor') ||
          at.includes('antagonist') ||
          at.includes('blocker')
        );
      });
    }
    if (actionFilter === 'Agonists') {
      return allCandidates.filter((r) => {
        const at = (r.actionType || r.action_type || '').toLowerCase();
        const dir = (r.therapeuticDirection || r.therapeutic_direction || '').toLowerCase();
        return (
          dir.includes('activation') ||
          dir.includes('upregulation') ||
          at.includes('agonist') ||
          at.includes('activator')
        );
      });
    }
    return allCandidates;
  }, [allCandidates, actionFilter]);

  const standardOfCare = useMemo(() => {
    const list = filteredResults.filter(
      (item) =>
        item.is_standard_of_care === true ||
        item.isStandardOfCare === true ||
        item.clinical_status === 'Approved_Standard'
    );
    const seen = new Set();
    const deduped = [];
    for (const item of list) {
      const name = getCleanDrugName(item).toLowerCase();
      if (name && !seen.has(name)) {
        seen.add(name);
        deduped.push(item);
      }
    }
    return deduped;
  }, [filteredResults]);

  const standardDrugNames = useMemo(() => {
    return new Set(standardOfCare.map((t) => getCleanDrugName(t).toLowerCase()).filter(Boolean));
  }, [standardOfCare]);

  const repurposedCandidates = useMemo(() => {
    let list = filteredResults.filter(
      (item) =>
        item.is_standard_of_care !== true &&
        item.isStandardOfCare !== true &&
        item.clinical_status !== 'Approved_Standard' &&
        !standardDrugNames.has(getCleanDrugName(item).toLowerCase())
    );

    if (list.length === 0 && filteredResults.length > standardOfCare.length) {
      list = filteredResults.filter(
        (item) => !standardDrugNames.has(getCleanDrugName(item).toLowerCase())
      );
    }

    if (list.length === 0 && filteredResults.length > 3) {
      list = filteredResults.slice(3);
    }

    const seen = new Set();
    const deduped = [];
    for (const item of list) {
      const name = getCleanDrugName(item).toLowerCase();
      if (name && !seen.has(name)) {
        seen.add(name);
        deduped.push(item);
      }
    }
    return deduped;
  }, [filteredResults, standardOfCare.length, standardDrugNames]);

  useEffect(() => {
    if (!hasSearched) return;
    const activeDisease = meta?.disease?.name || meta?.matched_disease || disease;
    if (!activeDisease && standardOfCare.length === 0 && repurposedCandidates.length === 0) return;
    updatePredictionContext({
      disease: activeDisease,
      approvedDrugs: standardOfCare,
      predictedCandidates: repurposedCandidates,
      candidates: allCandidates,
      screen: '/predict',
    });
  }, [
    hasSearched,
    meta?.disease?.name,
    meta?.matched_disease,
    disease,
    standardOfCare,
    repurposedCandidates,
    allCandidates,
    updatePredictionContext,
  ]);

  const openDossier = (cand) => {
    setSelectedCandidate(cand);
    setIsDossierOpen(true);
  };

  const handleDownloadPdf = async () => {
    const disName = meta?.disease?.name || meta?.matched_disease || disease || 'Target Indication';
    setDownloadStatus('Generating PDF Research Dossier...');
    try {
      const file = await exportPdfDossier(disName, allCandidates);
      setDownloadStatus(`PDF ready: ${file}`);
    } catch (err) {
      setDownloadStatus(`Export error: ${err?.message || 'Failed to generate PDF'}`);
    }
  };

  const handleDownloadCsv = async () => {
    const disName = meta?.disease?.name || meta?.matched_disease || disease || 'results';
    setDownloadStatus('Exporting CSV...');
    try {
      const file = await exportCsvReport(disName, allCandidates);
      setDownloadStatus(`CSV ready: ${file}`);
    } catch (err) {
      setDownloadStatus(`CSV error: ${err?.message || 'Failed to export CSV'}`);
    }
  };

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  const hasResults = safeCurrentTreatments.length > 0 || allCandidates.length > 0;
  const isNovelDiscovery = Boolean(
    meta?.novel_discovery_mode ||
      meta?.is_novel_hypothesis ||
      allCandidates.some((r) => r.is_novel_hypothesis || r.isNovelHypothesis)
  );

  const listHeader = (
    <View style={[styles.headerContainer, isDesktopWeb && styles.desktopContainer]}>
      <View style={styles.badgeTag}>
        <View style={styles.dot} />
        <Text style={styles.badgeTagText}>AI DISCOVERY WORKSPACE</Text>
      </View>
      <Text style={[styles.pageTitle, isDesktopWeb && styles.pageTitleDesktop]}>
        Drug Repurposing Predictor
      </Text>
      <Text style={styles.pageSubtitle}>
        Analyze diseases or clinical indications to generate computational drug repurposing
        candidates backed by molecular fingerprints, target networks, and AI scoring.
      </Text>

      <Panel style={styles.searchCard}>
        <Text style={styles.inputLabel}>TARGET DISEASE OR INDICATION</Text>
        <DiseaseAutocomplete
          value={disease}
          onChange={setDisease}
          onSelect={(selectedName) => runPrediction(selectedName)}
          onSubmitEditing={() => runPrediction()}
          disabled={loading}
        />

        <PrimaryButton
          testID="predict-run-button"
          label={loading ? 'Analyzing Target...' : 'Run Prediction →'}
          onPress={() => runPrediction()}
          disabled={loading}
          style={{ marginTop: 12, width: '100%' }}
        />

        <View style={styles.examplesRow}>
          <Text style={styles.examplesLabel}>Try an example:</Text>
          {EXAMPLE_DISEASES.map((ex) => {
            const active = disease === ex;
            return (
              <Pressable
                key={ex}
                testID={`predict-example-${ex}`}
                onPress={() => runPrediction(ex)}
                style={[styles.exampleChip, active && styles.exampleChipActive]}
              >
                <Text style={[styles.exampleChipText, active && styles.exampleChipTextActive]}>
                  {ex}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      {Boolean(error) && !loading && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.coral} />
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      )}

      {!hasResults && !loading && (
        <View style={styles.pipelineSection}>
          <Text style={styles.pipelineTitle}>How OrphaAI analyzes a disease</Text>
          <View style={[styles.pipelineGrid, isDesktopWeb && styles.pipelineGridDesktop]}>
            {[
              { step: '01', title: 'Disease / Indication', desc: 'Select target indication' },
              { step: '02', title: 'Biomedical Data', desc: 'Cross-reference genes & OMIM' },
              { step: '03', title: 'AI Analysis', desc: 'Similarity & network propagation' },
              { step: '04', title: 'Candidate Scoring', desc: 'Ensemble multi-score ranking' },
            ].map((item) => (
              <Panel
                key={item.step}
                style={[styles.pipelineCard, isDesktopWeb && styles.pipelineCardDesktop]}
              >
                <Text style={styles.pipelineStep}>STEP {item.step}</Text>
                <Text style={styles.pipelineCardTitle}>{item.title}</Text>
                <Text style={styles.pipelineCardDesc}>{item.desc}</Text>
              </Panel>
            ))}
          </View>
        </View>
      )}

      {hasSearched && !loading && !hasResults && (
        <EmptyStateSuggestions
          query={disease}
          suggestions={diseaseSuggestions}
          onSelectDisease={(s) => runPrediction(s)}
        />
      )}

      {loading && (
        <View style={styles.loadingBlock}>
          <ActivityIndicator size="large" color={COLORS.teal} />
          <Text style={styles.loadingText}>Computing molecular &amp; target rankings...</Text>
        </View>
      )}

      {hasResults && (
        <View style={styles.resultsHeaderBlock}>
          <Text style={styles.resultsTitle}>
            Prediction Results for {meta?.disease?.name || meta?.matched_disease || disease}
          </Text>
          <Text style={styles.resultsSub}>
            Local Knowledge Base: Broad Institute Drug Repurposing Hub • Ranked by Evidence Strength
          </Text>

          <View style={[styles.exportRow, isDesktopWeb && styles.exportRowDesktop]}>
            <PrimaryButton
              testID="predict-export-pdf"
              label="Download PDF Dossier"
              onPress={handleDownloadPdf}
              style={isDesktopWeb ? undefined : { flex: 1 }}
              leftIcon={<Ionicons name="download-outline" size={16} color={COLORS.white} />}
            />
            <SecondaryButton
              testID="predict-export-csv"
              label="Export CSV"
              onPress={handleDownloadCsv}
              style={isDesktopWeb ? undefined : { flex: 1 }}
              leftIcon={<Ionicons name="document-text-outline" size={16} color={COLORS.navy} />}
            />
          </View>

          {Boolean(downloadStatus) && <Text style={styles.downloadStatus}>{downloadStatus}</Text>}

          {isNovelDiscovery && (
            <View style={styles.novelBanner}>
              <Text style={styles.novelBannerTitle}>⚡ TARGET-TO-DRUG BRIDGE ACTIVE</Text>
              <Text style={styles.novelBannerBody}>
                {meta?.novel_banner_message ||
                  'Computational Discovery Mode active: inferring candidate drugs via target gene convergence.'}
              </Text>
            </View>
          )}

          <View style={[styles.filterBar, isDesktopWeb && styles.filterBarDesktop]}>
            <View style={[styles.filterTabs, isDesktopWeb && styles.filterTabsDesktop]}>
              {['All', 'Inhibitors', 'Agonists'].map((tab) => {
                const isActive = actionFilter === tab;
                return (
                  <Pressable
                    key={tab}
                    testID={`predict-filter-${tab.toLowerCase()}`}
                    onPress={() => setActionFilter(tab)}
                    style={[styles.filterTab, isActive && styles.filterTabActive]}
                  >
                    <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                      {tab}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.totalSummary}>
              Total Evaluated:{' '}
              <Text style={{ fontWeight: '800' }}>
                {standardOfCare.length + repurposedCandidates.length}
              </Text>{' '}
              ({standardOfCare.length} Standard • {repurposedCandidates.length} Predicted)
            </Text>
          </View>

          <View style={styles.sectionBlock}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionHeading}>
                Currently Approved / Standard Treatments{' '}
                <Text style={{ color: COLORS.gray600 }}>({standardOfCare.length})</Text>
              </Text>
              <View style={styles.baselineBadge}>
                <Text style={styles.baselineBadgeText}>CURRENT CLINICAL BASELINE</Text>
              </View>
            </View>
            <Text style={styles.sectionNote}>
              FDA approved first-line therapies clinically prescribed for this pathology
            </Text>

            {standardOfCare.length > 0 ? (
              standardOfCare.map((item, idx) => (
                <CurrentTreatmentCard
                  key={String(item.id || `${getCleanDrugName(item)}-${idx}-soc`)}
                  item={item}
                  onInspect={() => openDossier(item)}
                />
              ))
            ) : (
              <Panel style={styles.emptyNotice}>
                <Text style={styles.emptyNoticeTitle}>ℹ️ No standard of care entries recorded</Text>
                <Text style={styles.emptyNoticeBody}>
                  No established standard of care baseline recorded in local repository; all
                  candidates represent novel repurposing hypotheses.
                </Text>
              </Panel>
            )}
          </View>

          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionHeading}>
              Predicted Candidate Drugs{' '}
              <Text style={{ color: COLORS.teal }}>({repurposedCandidates.length})</Text>
            </Text>
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>AI RANKED REPURPOSING HYPOTHESES</Text>
            </View>
          </View>
          <Text style={styles.sectionNote}>
            Tap any candidate card to inspect full Evidence Dossier (CNS MPO, L1000, Targets)
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={hasResults ? repurposedCandidates : []}
        keyExtractor={(item, idx) =>
          String(item.id || `${getCleanDrugName(item)}-${item.rank || idx}-rep`)
        }
        renderItem={({ item }) => (
          <View style={[styles.cardHorizontalPad, isDesktopWeb && styles.desktopContainer]}>
            <PredictionCandidateCard pred={item} onInspect={() => openDossier(item)} />
          </View>
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          hasResults ? (
            <View style={[styles.cardHorizontalPad, isDesktopWeb && styles.desktopContainer]}>
              <Panel style={styles.emptyNotice}>
                <Text style={styles.emptyNoticeTitle}>
                  ℹ️ No novel repurposing candidates identified
                </Text>
                <Text style={styles.emptyNoticeBody}>
                  All evaluated compounds match established clinical standard of care for this query.
                </Text>
              </Panel>
            </View>
          ) : undefined
        }
        contentContainerStyle={[styles.listContent, isDesktopWeb && styles.listContentDesktop]}
        keyboardShouldPersistTaps="handled"
      />

      <EvidenceDossierModal
        isOpen={isDossierOpen && Boolean(selectedCandidate)}
        onClose={() => {
          setIsDossierOpen(false);
          setSelectedCandidate(null);
        }}
        candidate={selectedCandidate}
        diseaseName={meta?.disease?.name || meta?.matched_disease || disease}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.gray50 },
  listContent: { paddingBottom: 100 },
  listContentDesktop: { paddingBottom: 48 },
  desktopContainer: { maxWidth: 1140, width: '100%', alignSelf: 'center' },
  headerContainer: { padding: 18 },
  cardHorizontalPad: { paddingHorizontal: 18 },
  badgeTag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 4,
    marginBottom: 10,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.teal },
  badgeTagText: { fontSize: 10.5, fontWeight: '800', color: COLORS.teal, letterSpacing: 0.5 },
  pageTitle: { fontSize: 27, fontWeight: '800', color: COLORS.navy, marginBottom: 6 },
  pageTitleDesktop: { fontSize: 34 },
  pageSubtitle: { color: COLORS.gray600, fontSize: 13.5, lineHeight: 20, marginBottom: 18 },
  searchCard: { borderTopWidth: 4, borderTopColor: COLORS.tealBright, padding: 18 },
  inputLabel: { fontSize: 11.5, fontWeight: '800', color: COLORS.navy, letterSpacing: 0.5, marginBottom: 10 },
  examplesRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 14 },
  examplesLabel: { fontSize: 11, fontWeight: '700', color: COLORS.gray600, textTransform: 'uppercase' },
  exampleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  exampleChipActive: { backgroundColor: COLORS.tealBg, borderColor: COLORS.tealBorder },
  exampleChipText: { fontSize: 12, fontWeight: '600', color: COLORS.gray800 },
  exampleChipTextActive: { color: COLORS.teal, fontWeight: '800' },
  errorBanner: {
    marginTop: 14,
    backgroundColor: COLORS.coralBg,
    borderColor: COLORS.coralBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: { color: COLORS.coral, fontSize: 13.5, fontWeight: '600', flex: 1 },
  pipelineSection: { marginTop: 26 },
  pipelineTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy, textAlign: 'center', marginBottom: 14 },
  pipelineGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pipelineGridDesktop: { flexWrap: 'nowrap', gap: 14 },
  pipelineCard: { width: '48%', padding: 14 },
  pipelineCardDesktop: { width: undefined, flex: 1, padding: 18 },
  pipelineStep: { fontSize: 10.5, fontWeight: '800', color: COLORS.teal, marginBottom: 4 },
  pipelineCardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 2 },
  pipelineCardDesc: { fontSize: 12, color: COLORS.gray600 },
  loadingBlock: { paddingVertical: 32, alignItems: 'center', gap: 10 },
  loadingText: { color: COLORS.teal, fontWeight: '700', fontSize: 14 },
  resultsHeaderBlock: { marginTop: 22 },
  resultsTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy },
  resultsSub: { fontSize: 12.5, color: COLORS.gray600, marginTop: 4, marginBottom: 14 },
  exportRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  exportRowDesktop: { alignSelf: 'flex-start', gap: 12 },
  downloadStatus: { fontSize: 12, color: COLORS.teal, fontWeight: '700', marginBottom: 10 },
  novelBanner: {
    backgroundColor: COLORS.navy,
    borderColor: '#38BDF8',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
  },
  novelBannerTitle: { fontSize: 11.5, fontWeight: '800', color: '#38BDF8', marginBottom: 4 },
  novelBannerBody: { color: COLORS.white, fontSize: 13, lineHeight: 19 },
  filterBar: { marginVertical: 12, gap: 8 },
  filterBarDesktop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  filterTabsDesktop: { width: 340 },
  filterTab: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  filterTabActive: { backgroundColor: COLORS.teal },
  filterTabText: { fontSize: 12.5, fontWeight: '600', color: COLORS.gray700 },
  filterTabTextActive: { color: COLORS.white, fontWeight: '800' },
  totalSummary: { fontSize: 12, color: COLORS.gray600 },
  sectionBlock: { marginBottom: 20 },
  sectionTitleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 4 },
  sectionHeading: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  baselineBadge: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  baselineBadgeText: { fontSize: 10, fontWeight: '800', color: '#334155' },
  aiBadge: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  aiBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.teal },
  sectionNote: { fontSize: 12, color: COLORS.gray600, marginBottom: 12 },
  emptyNotice: { backgroundColor: COLORS.gray50, borderStyle: 'dashed', borderColor: '#CBD5E1' },
  emptyNoticeTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy, marginBottom: 4 },
  emptyNoticeBody: { fontSize: 13, color: COLORS.gray600, lineHeight: 19 },
});
