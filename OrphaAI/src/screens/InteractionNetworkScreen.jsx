import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { useAuth } from '../auth/AuthContext';
import {
  AuthGate,
  ClinicalPhaseBadge,
  DirectionalBadge,
  Panel,
  PrimaryButton,
} from '../components/CommonUI';
import EvidenceDossierModal from '../components/EvidenceDossierModal';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';
import { useResponsiveLayout } from '../utils/responsive';

function shortLabel(text, max = 12) {
  if (!text) return '';
  const s = String(text);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function buildTripartiteNetworkLayout(network, interactionFilter = 'All') {
  if (!network || !Array.isArray(network.nodes)) {
    return { nodes: [], edges: [] };
  }

  const nodes = [];
  const edges = [];

  const rawDiseases = network.nodes.filter((n) => n.type === 'disease');
  const rawGenes = network.nodes.filter((n) => n.type === 'protein' || n.type === 'gene');
  const rawDrugs = network.nodes.filter((n) => n.type === 'drug');

  if (rawDiseases.length === 1) {
    nodes.push({ ...rawDiseases[0], x: 180, y: 290, r: 32 });
  } else if (rawDiseases.length > 1) {
    const disStep = Math.min(65, 420 / Math.max(rawDiseases.length, 1));
    const disStartY = 290 - ((rawDiseases.length - 1) * disStep) / 2;
    rawDiseases.forEach((d, idx) => {
      nodes.push({
        ...d,
        x: 180,
        y: Math.max(70, Math.min(500, disStartY + idx * disStep)),
        r: 24,
      });
    });
  } else {
    nodes.push({
      id: 'disease_target',
      label: 'Target Disease',
      type: 'disease',
      x: 180,
      y: 290,
      r: 32,
    });
  }

  let filteredDrugs = rawDrugs;
  if (interactionFilter === 'Inhibitors') {
    filteredDrugs = rawDrugs.filter((d) =>
      (d.actionType || d.action_type || '').toLowerCase().includes('inhibitor')
    );
  } else if (interactionFilter === 'Activators') {
    filteredDrugs = rawDrugs.filter((d) => {
      const a = (d.actionType || d.action_type || '').toLowerCase();
      return a.includes('activator') || a.includes('agonist');
    });
  }

  const edgeConnectedIds = new Set();
  (network.edges || []).forEach((e) => {
    const s = typeof e.source === 'string' ? e.source : e.source?.id;
    const t = typeof e.target === 'string' ? e.target : e.target?.id;
    if (s) edgeConnectedIds.add(s);
    if (t) edgeConnectedIds.add(t);
  });

  const activeGenes = rawGenes.filter((g) => edgeConnectedIds.has(g.id) || rawGenes.length <= 8);
  const geneStep = Math.min(60, 440 / Math.max(activeGenes.length, 1));
  const geneStartY = 290 - ((activeGenes.length - 1) * geneStep) / 2;
  activeGenes.forEach((g, idx) => {
    nodes.push({
      ...g,
      x: 520,
      y: Math.max(70, Math.min(510, geneStartY + idx * geneStep)),
      r: 22,
    });
  });

  if (filteredDrugs.length === 1) {
    nodes.push({ ...filteredDrugs[0], x: 820, y: 290, r: 30 });
  } else {
    const drugStep = Math.min(48, 450 / Math.max(filteredDrugs.length, 1));
    const drugStartY = 290 - ((filteredDrugs.length - 1) * drugStep) / 2;
    filteredDrugs.forEach((d, idx) => {
      nodes.push({
        ...d,
        x: 820,
        y: Math.max(70, Math.min(510, drugStartY + idx * drugStep)),
        r: 20,
      });
    });
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  (network.edges || []).forEach((e) => {
    const srcId = typeof e.source === 'string' ? e.source : e.source?.id;
    const tgtId = typeof e.target === 'string' ? e.target : e.target?.id;
    const src = srcId ? nodeMap.get(srcId) : undefined;
    const tgt = tgtId ? nodeMap.get(tgtId) : undefined;
    if (src && tgt) {
      edges.push({ ...e, source: src, target: tgt });
    }
  });

  return { nodes, edges };
}

export default function InteractionNetworkScreen({ navigation }) {
  const { user } = useAuth();
  const { isDesktopWeb } = useResponsiveLayout();
  const [networkType, setNetworkType] = useState('disease');
  const [diseasesList, setDiseasesList] = useState([]);
  const [selectedDisease, setSelectedDisease] = useState("Alzheimer's Disease");
  const [drugs, setDrugs] = useState([]);
  const [drugId, setDrugId] = useState('');
  const [network, setNetwork] = useState(null);
  const [message, setMessage] = useState('');
  const [interactionFilter, setInteractionFilter] = useState('All');
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [loading, setLoading] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panBaseRef = useRef({ x: 0, y: 0 });

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierCandidate, setDossierCandidate] = useState(null);

  const [panHandlers, setPanHandlers] = useState({});
  const panRef = useRef(pan);

  useEffect(() => {
    panRef.current = pan;
    panBaseRef.current = pan;
  }, [pan]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const responder = PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 4 || Math.abs(gesture.dy) > 4,
        onPanResponderGrant: () => {
          panBaseRef.current = panRef.current;
        },
        onPanResponderMove: (_, gesture) => {
          setPan({
            x: panBaseRef.current.x + gesture.dx,
            y: panBaseRef.current.y + gesture.dy,
          });
        },
      });
      setPanHandlers(responder.panHandlers);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    async function initOptions() {
      if (!user) return;
      try {
        const disData = await api('/network/diseases');
        if (disData.diseases && disData.diseases.length > 0) {
          setDiseasesList(disData.diseases);
          setSelectedDisease((prev) => prev || disData.diseases[0]);
        }
        const drugData = await api('/drugs?per_page=50');
        const list = drugData.drugs || [];
        setDrugs(list);
        if (list[0]) setDrugId(String(list[0].id));
      } catch (err) {
        setMessage(err?.message || 'Failed to load network options.');
      }
    }
    initOptions();
  }, [user]);

  useEffect(() => {
    async function loadActiveNetwork() {
      if (!user) return;
      setLoading(true);
      setMessage('');
      try {
        if (networkType === 'disease') {
          const target = selectedDisease || "Alzheimer's Disease";
          const data = await api(`/network/disease?name=${encodeURIComponent(target)}`);
          setNetwork(data);
          const defaultDrugNode = (data.nodes || []).find((n) => n.type === 'drug');
          setSelectedTarget(defaultDrugNode || (data.nodes || [])[0] || null);
        } else {
          const activeDrugName =
            drugs.find((d) => String(d.id) === String(drugId))?.name || drugId || 'Donepezil';
          const data = await api(`/network/drug?name=${encodeURIComponent(activeDrugName)}`);
          setNetwork(data);
          const defaultDrugNode = (data.nodes || []).find((n) => n.type === 'drug');
          setSelectedTarget(defaultDrugNode || (data.nodes || [])[0] || null);
        }
      } catch (err) {
        setMessage(err?.message || 'Failed to load interactome network.');
      } finally {
        setLoading(false);
      }
    }
    loadActiveNetwork();
  }, [networkType, selectedDisease, drugId, user, drugs]);

  const layout = useMemo(() => {
    return buildTripartiteNetworkLayout(network, interactionFilter);
  }, [network, interactionFilter]);

  const neighborIds = useMemo(() => {
    if (!selectedTarget || !network?.edges) return null;
    const set = new Set([selectedTarget.id]);
    network.edges.forEach((edge) => {
      const s = typeof edge.source === 'string' ? edge.source : edge.source?.id;
      const t = typeof edge.target === 'string' ? edge.target : edge.target?.id;
      if (s === selectedTarget.id && t) set.add(t);
      if (t === selectedTarget.id && s) set.add(s);
    });
    return set;
  }, [selectedTarget, network]);

  const pickerItems = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (networkType === 'disease') {
      return diseasesList
        .filter((d) => !q || d.toLowerCase().includes(q))
        .map((d) => ({ key: d, label: d }));
    }
    return drugs
      .filter((d) => !q || d.name.toLowerCase().includes(q))
      .map((d) => ({
        key: String(d.id),
        label: `${d.name}${d.drugClass ? ` (${d.drugClass})` : ''}`,
      }));
  }, [networkType, pickerSearch, diseasesList, drugs]);

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  const selectedDrug = drugs.find((d) => String(d.id) === String(drugId));
  const activeSelectorLabel =
    networkType === 'disease'
      ? selectedDisease
      : selectedDrug
      ? `${selectedDrug.name}${selectedDrug.drugClass ? ` (${selectedDrug.drugClass})` : ''}`
      : 'Select Drug';

  const openDossierForDrugNode = (node) => {
    const payload = {
      drug_name: node.label,
      name: node.label,
      clinical_status: node.clinicalPhase || 'Launched',
      clinicalPhase: node.clinicalPhase || 'Launched',
      action_type: node.actionType || 'Modulator',
      cns_mpo: node.cnsMpo,
      cns_mpo_score: node.cnsMpo,
      cmap_score: node.cmapScore,
      composite_score: node.weight || 0.85,
      score: node.weight || 0.85,
      target_genes: node.targetGenes || [node.targetGene || 'Target'],
    };
    setDossierCandidate(payload);
    setIsDossierOpen(true);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, isDesktopWeb && styles.contentDesktop]}
      testID="network-screen"
    >
      <View style={styles.tag}>
        <Text style={styles.tagText}>TRI-PARTITE BIOLOGICAL DISCOVERY WORKSPACE</Text>
      </View>
      <Text style={styles.title}>Target Disease ↔ Gene ↔ Drug Network</Text>
      <Text style={styles.subtitle}>
        Explore directional repurposing mechanisms bridging Target Indications, Causal Target Genes,
        and Candidate Drugs.
      </Text>

      <Panel style={styles.toolbar}>
        <Text style={styles.fieldLabel}>NETWORK MODE</Text>
        <View style={styles.segmentRow}>
          <Pressable
            testID="network-mode-disease"
            onPress={() => setNetworkType('disease')}
            style={[styles.segBtn, networkType === 'disease' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, networkType === 'disease' && styles.segTextActive]}>
              🎯 Disease Tri-Partite
            </Text>
          </Pressable>
          <Pressable
            testID="network-mode-drug"
            onPress={() => setNetworkType('drug')}
            style={[styles.segBtn, networkType === 'drug' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, networkType === 'drug' && styles.segTextActive]}>
              💊 Drug Radial View
            </Text>
          </Pressable>
        </View>

        <Text style={styles.fieldLabel}>
          {networkType === 'disease' ? 'SELECT TARGET INDICATION' : 'SELECT DRUG COMPOUND'}
        </Text>
        <Pressable
          testID="network-picker-trigger"
          onPress={() => {
            setPickerSearch('');
            setPickerOpen(true);
          }}
          style={styles.pickerTrigger}
        >
          <Text style={styles.pickerTriggerText} numberOfLines={1}>
            {activeSelectorLabel}
          </Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
        </Pressable>

        <Text style={styles.fieldLabel}>EDGE DIRECTION FILTER</Text>
        <View style={styles.segmentRow}>
          {['All', 'Inhibitors 🔴', 'Activators 🟢'].map((filter) => {
            const key = filter.split(' ')[0];
            const isActive = interactionFilter === key;
            return (
              <Pressable
                key={key}
                testID={`network-filter-${key.toLowerCase()}`}
                onPress={() => setInteractionFilter(key)}
                style={[styles.segBtn, isActive && styles.segBtnActive]}
              >
                <Text style={[styles.segText, isActive && styles.segTextActive]}>{filter}</Text>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      {Boolean(message) && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>{message}</Text>
        </View>
      )}

      <View style={isDesktopWeb ? styles.mainSplitDesktop : styles.mainSplitMobile}>
        <Panel style={[styles.graphPanel, isDesktopWeb && styles.graphPanelDesktop]}>
          <View style={styles.zoomBar}>
          <Pressable
            testID="network-zoom-in"
            onPress={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomBtnText}>+</Text>
          </Pressable>
          <Pressable
            testID="network-zoom-out"
            onPress={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomBtnText}>−</Text>
          </Pressable>
          <Pressable
            testID="network-zoom-reset"
            onPress={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetText}>Reset ({Math.round(zoom * 100)}%)</Text>
          </Pressable>
        </View>

        <View
          style={[styles.canvasBox, isDesktopWeb && styles.canvasBoxDesktop]}
          {...panHandlers}
        >
          {loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={COLORS.teal} />
              <Text style={styles.loadingTitle}>Constructing Tripartite Interactome...</Text>
            </View>
          ) : layout.nodes.length === 0 ? (
            <View style={styles.centerState}>
              <Text style={{ fontSize: 28 }}>🌐</Text>
              <Text style={styles.loadingTitle}>No Interactome Subgraph Available</Text>
              <PrimaryButton
                label="Load Alzheimer's Disease Network"
                onPress={() => {
                  setNetworkType('disease');
                  setSelectedDisease("Alzheimer's Disease");
                }}
              />
            </View>
          ) : (
            <Svg width="100%" height={isDesktopWeb ? 470 : 330} viewBox="0 0 1000 580">
              <G
                transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}
                origin="500, 290"
              >
                <SvgText
                  x={180}
                  y={32}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="800"
                  fill={COLORS.navy}
                >
                  {networkType === 'disease' ? 'INDICATION' : 'DISEASES'}
                </SvgText>
                <SvgText
                  x={520}
                  y={32}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="800"
                  fill="#0EA5E9"
                >
                  TARGET GENES
                </SvgText>
                <SvgText
                  x={820}
                  y={32}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="800"
                  fill="#8B5CF6"
                >
                  {networkType === 'disease' ? 'DRUG CANDIDATES' : 'DRUG'}
                </SvgText>
                <Line
                  x1={350}
                  y1={42}
                  x2={350}
                  y2={550}
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <Line
                  x1={670}
                  y1={42}
                  x2={670}
                  y2={550}
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {layout.edges.map((edge, idx) => {
                  const strokeColor =
                    edge.color ||
                    (edge.actionType === 'Inhibitor'
                      ? '#E11D48'
                      : edge.actionType === 'Activator'
                      ? '#10B981'
                      : edge.type === 'causal_association'
                      ? '#0EA5E9'
                      : '#8B5CF6');
                  const isConnected = neighborIds
                    ? neighborIds.has(edge.source.id) && neighborIds.has(edge.target.id)
                    : true;
                  return (
                    <Line
                      key={edge.id || `${edge.source.id}-${edge.target.id}-${idx}`}
                      x1={edge.source.x}
                      y1={edge.source.y}
                      x2={edge.target.x}
                      y2={edge.target.y}
                      stroke={strokeColor}
                      strokeWidth={isConnected ? (edge.weight ? Math.min(edge.weight * 2.8, 4) : 2.5) : 1}
                      strokeDasharray={edge.type === 'inferred' ? '4 3' : undefined}
                      opacity={isConnected ? 0.85 : 0.14}
                    />
                  );
                })}

                {layout.nodes.map((node) => {
                  const isNeighbor = neighborIds ? neighborIds.has(node.id) : true;
                  const isSelected = selectedTarget?.id === node.id;

                  let nodeFill = COLORS.purple;
                  let nodeStroke = COLORS.purple;
                  if (node.type === 'disease') {
                    nodeFill = '#0F172A';
                    nodeStroke = '#0EA5E9';
                  } else if (node.type === 'protein' || node.type === 'gene') {
                    nodeFill = '#EEF2FF';
                    nodeStroke = '#4F46E5';
                  } else if (node.type === 'drug') {
                    if (node.actionType === 'Inhibitor') {
                      nodeFill = '#FFF1F2';
                      nodeStroke = '#E11D48';
                    } else if (node.actionType === 'Activator') {
                      nodeFill = '#ECFDF5';
                      nodeStroke = '#10B981';
                    } else {
                      nodeFill = '#F5F3FF';
                      nodeStroke = '#8B5CF6';
                    }
                  }

                  return (
                    <G
                      key={node.id}
                      x={node.x}
                      y={node.y}
                      opacity={isNeighbor ? 1 : 0.2}
                      onPress={() => setSelectedTarget(node)}
                    >
                      {isSelected && (
                        <Circle
                          r={node.r + 7}
                          fill="none"
                          stroke={COLORS.tealBright}
                          strokeWidth="3.5"
                          strokeDasharray="4 4"
                        />
                      )}
                      <Circle
                        r={node.r}
                        fill={nodeFill}
                        stroke={nodeStroke}
                        strokeWidth={node.type === 'disease' ? 3 : 2.5}
                      />
                      <SvgText
                        y={5}
                        textAnchor="middle"
                        fontSize={node.type === 'disease' ? 16 : 13}
                        fontWeight="800"
                        fill={
                          node.type === 'disease'
                            ? '#38BDF8'
                            : node.type === 'protein' || node.type === 'gene'
                            ? '#4F46E5'
                            : nodeStroke
                        }
                      >
                        {node.type === 'disease'
                          ? '🎯'
                          : node.type === 'protein' || node.type === 'gene'
                          ? shortLabel(node.label, 6)
                          : '💊'}
                      </SvgText>
                      <SvgText
                        y={node.r + 18}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill={COLORS.navy}
                      >
                        {shortLabel(node.label, 18)}
                      </SvgText>
                    </G>
                  );
                })}
              </G>
            </Svg>
          )}
        </View>

        <View style={styles.legendBar}>
          <Text style={styles.legendText}>🔵 Causal Link</Text>
          <Text style={styles.legendText}>🔴 Inhibition</Text>
          <Text style={styles.legendText}>🟢 Activation</Text>
          <Text style={styles.legendText}>🟣 Convergence</Text>
        </View>
      </Panel>

      <Panel style={[styles.inspectorPanel, isDesktopWeb && styles.inspectorPanelDesktop]}>
        {!selectedTarget ? (
          <View style={styles.centerState}>
            <Text style={{ fontSize: 22 }}>🔍</Text>
            <Text style={styles.inspectorTitle}>Network Inspector</Text>
            <Text style={styles.inspectorSub}>
              Tap any node in the graph above to view binding roles, CNS MPO BBB scores, and links.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <View style={styles.inspectorHeader}>
              <Text style={styles.inspectorKicker}>
                {selectedTarget.type === 'drug'
                  ? 'CANDIDATE COMPOUND'
                  : selectedTarget.type === 'protein' || selectedTarget.type === 'gene'
                  ? 'TARGET GENE'
                  : 'TARGET INDICATION'}
              </Text>
              <Pressable onPress={() => setSelectedTarget(null)}>
                <Text style={styles.clearLink}>Clear ✕</Text>
              </Pressable>
            </View>

            <Text style={styles.nodeTitle}>{selectedTarget.label}</Text>

            {selectedTarget.type === 'drug' && (
              <>
                <View style={styles.badgeRow}>
                  <DirectionalBadge
                    actionType={selectedTarget.actionType}
                    direction={selectedTarget.therapeuticDirection}
                  />
                  <ClinicalPhaseBadge phase={selectedTarget.clinicalPhase} />
                </View>

                <View style={styles.detailBox}>
                  <DetailLine label="Clinical Phase" value={selectedTarget.clinicalPhase || 'Approved'} />
                  {selectedTarget.cnsMpo !== undefined && (
                    <DetailLine
                      label="Pfizer CNS MPO"
                      value={`${selectedTarget.cnsMpo} / 6.0 (${selectedTarget.cnsBadge || 'Calculated'})`}
                    />
                  )}
                  {selectedTarget.cmapScore !== undefined && (
                    <DetailLine
                      label="LINCS L1000 CMap"
                      value={`${selectedTarget.cmapScore > 0 ? '+' : ''}${selectedTarget.cmapScore}`}
                    />
                  )}
                  <DetailLine label="Action Type" value={selectedTarget.actionType || 'Modulator'} />
                </View>

                <PrimaryButton
                  testID="network-open-dossier"
                  label="Open Full Evidence Dossier →"
                  onPress={() => openDossierForDrugNode(selectedTarget)}
                />
                <Pressable
                  onPress={() =>
                    Linking.openURL(
                      `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(
                        selectedTarget.label
                      )}`
                    )
                  }
                  style={styles.externalLinkBtn}
                >
                  <Text style={styles.externalLinkText}>Inspect Compound on PubChem 🔍</Text>
                </Pressable>
              </>
            )}

            {(selectedTarget.type === 'protein' || selectedTarget.type === 'gene') && (
              <>
                <Text style={styles.inspectorSub}>
                  Causal molecular target implicated in the genetic etiology of the target condition.
                </Text>
                <Pressable
                  onPress={() =>
                    Linking.openURL(
                      `https://www.uniprot.org/uniprotkb?query=${encodeURIComponent(
                        selectedTarget.label
                      )}`
                    )
                  }
                  style={styles.uniprotBtn}
                >
                  <Text style={styles.uniprotBtnText}>View {selectedTarget.label} on UniProt ↗</Text>
                </Pressable>
              </>
            )}

            {selectedTarget.type === 'disease' && (
              <>
                <View style={styles.detailBox}>
                  <DetailLine
                    label="Disease Area"
                    value={selectedTarget.diseaseArea || 'Neurology'}
                  />
                  <DetailLine
                    label="Candidates"
                    value={`${selectedTarget.candidateCount || 10} screened`}
                  />
                </View>
                <PrimaryButton
                  label="Open in Repurposing Predictor →"
                  onPress={() =>
                    navigation.navigate('Predict', { disease: selectedTarget.label })
                  }
                />
              </>
            )}
          </View>
        )}
      </Panel>
      </View>

      <Modal
        visible={pickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {networkType === 'disease' ? 'Select Disease Indication' : 'Select Drug Compound'}
            </Text>
            <Pressable onPress={() => setPickerOpen(false)}>
              <Text style={{ color: COLORS.teal, fontWeight: '800' }}>Done</Text>
            </Pressable>
          </View>
          <View style={styles.modalSearchBox}>
            <Ionicons name="search" size={16} color={COLORS.gray400} />
            <TextInput
              value={pickerSearch}
              onChangeText={setPickerSearch}
              placeholder="Filter list..."
              placeholderTextColor={COLORS.gray400}
              style={styles.modalSearchInput}
              autoCapitalize="none"
            />
          </View>
          <FlatList
            data={pickerItems}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  if (networkType === 'disease') setSelectedDisease(item.key);
                  else setDrugId(item.key);
                  setPickerOpen(false);
                }}
                style={styles.pickerRow}
              >
                <Text style={styles.pickerRowText}>{item.label}</Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>

      <EvidenceDossierModal
        isOpen={isDossierOpen && Boolean(dossierCandidate)}
        onClose={() => {
          setIsDossierOpen(false);
          setDossierCandidate(null);
        }}
        candidate={dossierCandidate}
        diseaseName={selectedDisease || 'Target Indication'}
      />
    </ScrollView>
  );
}

function DetailLine({ label, value }) {
  return (
    <View style={styles.detailLine}>
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: 18, paddingBottom: 100, gap: 14 },
  contentDesktop: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  mainSplitMobile: { gap: 14 },
  mainSplitDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 18,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 10, fontWeight: '800', color: COLORS.teal },
  title: { fontSize: 25, fontWeight: '800', color: COLORS.navy },
  subtitle: { fontSize: 13.5, color: COLORS.gray600, lineHeight: 20 },
  toolbar: { borderTopWidth: 4, borderTopColor: COLORS.tealBright, gap: 10 },
  fieldLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.gray600,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 10,
    padding: 3,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  segBtnActive: { backgroundColor: COLORS.teal },
  segText: { fontSize: 12, fontWeight: '600', color: COLORS.gray700 },
  segTextActive: { color: COLORS.white, fontWeight: '800' },
  pickerTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: COLORS.white,
  },
  pickerTriggerText: { fontSize: 14, fontWeight: '700', color: COLORS.navy, flex: 1 },
  warnBox: {
    backgroundColor: COLORS.amberBg,
    borderColor: COLORS.amberBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  warnText: { color: COLORS.amberText, fontSize: 13, fontWeight: '600' },
  graphPanel: { padding: 12, gap: 10 },
  graphPanelDesktop: { flex: 1.65 },
  zoomBar: { flexDirection: 'row', justifyContent: 'flex-end', gap: 6 },
  zoomBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnText: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  resetBtn: {
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
  },
  resetText: { fontSize: 11.5, fontWeight: '700', color: COLORS.gray700 },
  canvasBox: {
    height: 340,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  canvasBoxDesktop: {
    height: 480,
  },
  centerState: { alignItems: 'center', justifyContent: 'center', padding: 20, gap: 10 },
  loadingTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  legendBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    backgroundColor: COLORS.gray50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    padding: 8,
    gap: 8,
  },
  legendText: { fontSize: 11.5, fontWeight: '700', color: COLORS.gray700 },
  inspectorPanel: { borderTopWidth: 4, borderTopColor: COLORS.tealBright },
  inspectorPanelDesktop: { flex: 1 },
  inspectorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inspectorKicker: { fontSize: 11, fontWeight: '800', color: COLORS.teal },
  clearLink: { fontSize: 12, fontWeight: '700', color: COLORS.coral },
  inspectorTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  inspectorSub: { fontSize: 13, color: COLORS.gray600, lineHeight: 19 },
  nodeTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  detailBox: {
    backgroundColor: COLORS.gray50,
    borderColor: COLORS.gray100,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  detailLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  detailLabel: { fontSize: 12, color: COLORS.gray600, fontWeight: '600' },
  detailValue: { fontSize: 12, color: COLORS.navy, fontWeight: '700', textAlign: 'right', flex: 1 },
  externalLinkBtn: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  externalLinkText: { color: COLORS.teal, fontSize: 13, fontWeight: '700' },
  uniprotBtn: {
    backgroundColor: COLORS.blueBg,
    borderColor: COLORS.blueBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  uniprotBtnText: { color: '#4F46E5', fontSize: 13, fontWeight: '700' },
  modalSafe: { flex: 1, backgroundColor: COLORS.white },
  modalHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 10,
    backgroundColor: COLORS.gray50,
  },
  modalSearchInput: { flex: 1, paddingVertical: 9, fontSize: 14, color: COLORS.navy },
  pickerRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray50,
  },
  pickerRowText: { fontSize: 14.5, fontWeight: '600', color: COLORS.navy },
});
