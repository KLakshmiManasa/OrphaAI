import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../components/Badge';
import { AuthGate, InfoBox, Panel, PrimaryButton, SecondaryButton } from '../components/CommonUI';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';
import { useResponsiveLayout } from '../utils/responsive';

export default function DiseaseLibraryScreen({ navigation }) {
  const { user } = useAuth();
  const { isDesktopWeb, isWideDesktop } = useResponsiveLayout();
  const columns = isWideDesktop ? 3 : isDesktopWeb ? 2 : 1;
  const [query, setQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('All');
  const [diseaseTypes, setDiseaseTypes] = useState([
    'All',
    'Oncology',
    'Neurology',
    'Metabolic',
    'Cardiovascular',
    'Rare / Orphan',
    'Immunology',
  ]);
  const [diseases, setDiseases] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [external, setExternal] = useState(null);
  const [keggModal, setKeggModal] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (q, area) => {
    setLoading(true);
    setMessage('');
    setExternal(null);
    try {
      let url = `/diseases?per_page=60&q=${encodeURIComponent(q)}`;
      if (area && area !== 'All') {
        url += `&type=${encodeURIComponent(area)}`;
      }
      const data = await api(url);
      const list = data.diseases || [];
      setDiseases(list);
      setTotalCount(data.total || list.length);
      if (list.length === 0 && q.trim()) {
        try {
          const ext = await api(`/external/disease/${encodeURIComponent(q.trim())}`);
          setExternal(ext);
        } catch {
          setMessage('No local record or live public-database match found.');
        }
      }
    } catch (err) {
      setMessage(err?.message || 'Failed to load diseases.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadTypes() {
      try {
        const data = await api('/diseases/types');
        if (data.types && data.types.length > 0) {
          setDiseaseTypes(data.types);
        }
      } catch {
        // Fallback to default types
      }
    }
    loadTypes();
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) load('', 'All');
    });
    return () => {
      active = false;
    };
  }, [user, load]);

  const handleAreaChange = (newArea) => {
    setSelectedArea(newArea);
    load(query, newArea);
  };

  const openKegg = async (disease) => {
    setMessage('');
    try {
      const data = await api(`/kegg/disease/${encodeURIComponent(disease.name)}`);
      setKeggModal({ disease, kegg: data });
    } catch (err) {
      setMessage(`KEGG lookup failed for ${disease.name}: ${err?.message || ''}`);
      navigation.navigate('DiseaseDetail', { item: disease });
    }
  };

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.tag}>
        <Text style={styles.tagText}>PATHOLOGICAL REPOSITORY • 670+ HUMAN INDICATIONS</Text>
      </View>
      <Text style={styles.title}>Disease Library</Text>
      <Text style={styles.subtitle}>
        Explore 670+ indexed disease indications across Oncology, Neurology, Metabolic, and Rare
        Diseases mapped to causal target genes and OMIM pathways.
      </Text>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.gray400} />
        <TextInput
          testID="diseases-search-input"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => load(query, selectedArea)}
          returnKeyType="search"
          placeholder="Search disease (e.g. Alzheimer's, ALS, Fever)..."
          placeholderTextColor={COLORS.gray400}
          autoCapitalize="none"
          style={styles.searchInput}
        />
        <PrimaryButton
          testID="diseases-search-button"
          label="Search"
          onPress={() => load(query, selectedArea)}
          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {diseaseTypes.map((area) => {
          const isActive = selectedArea === area;
          return (
            <Pressable
              key={area}
              testID={`diseases-filter-${area.toLowerCase()}`}
              onPress={() => handleAreaChange(area)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                {area}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={COLORS.teal} />
          <Text style={styles.loadingText}>Searching disease library...</Text>
        </View>
      )}

      {Boolean(message) && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>{message}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>
        Explore Diseases{' '}
        {totalCount > 0 && (
          <Text style={{ color: COLORS.teal, fontSize: 14 }}>
            ({totalCount.toLocaleString()} indexed)
          </Text>
        )}
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.columnWrapDesktop : undefined}
        data={diseases}
        keyExtractor={(item, idx) => String(item.id || `${item.name}-${idx}`)}
        initialNumToRender={12}
        ListHeaderComponent={header}
        renderItem={({ item: disease }) => {
          const genes = disease.associatedGenes || [];
          return (
            <View
              style={[
                styles.cardPad,
                columns > 1 && { flex: 1, maxWidth: `${100 / columns}%`, paddingHorizontal: 8 },
              ]}
            >
              <Panel style={styles.card}>
                <Pressable onPress={() => openKegg(disease)} style={{ gap: 10 }}>
                  <View style={styles.cardHead}>
                    <View style={styles.countCircle}>
                      <Text style={styles.countText}>
                        {disease.candidateCount || genes.length || 0}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.diseaseName}>{disease.name}</Text>
                      <View style={styles.badgesWrap}>
                        <Badge tone="purple">{disease.diseaseType || 'General Medicine'}</Badge>
                        {Boolean(disease.candidateCount && disease.candidateCount > 0) && (
                          <Badge tone="teal">{disease.candidateCount} candidates</Badge>
                        )}
                        {Boolean(disease.isRare) && <Badge tone="amber">rare / orphan</Badge>}
                        {Boolean(disease.omimId) && <Badge tone="navy">OMIM {disease.omimId}</Badge>}
                      </View>
                    </View>
                  </View>

                  {genes.length > 0 && (
                    <View style={styles.geneSection}>
                      <Text style={styles.geneLabel}>CAUSAL &amp; ASSOCIATED GENE TARGETS</Text>
                      <View style={styles.badgesWrap}>
                        {genes.slice(0, 6).map((g) => {
                          const sym = typeof g === 'string' ? g : g.symbol;
                          return (
                            <Badge key={sym} tone="teal">
                              {sym}
                            </Badge>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </Pressable>

                <View style={styles.cardFooter}>
                  <Pressable onPress={() => openKegg(disease)}>
                    <Text style={styles.footerLink}>KEGG Pathways →</Text>
                  </Pressable>
                  <Pressable
                    testID={`disease-screen-${disease.name}`}
                    onPress={() => navigation.navigate('Predict', { disease: disease.name })}
                    style={styles.screenBtn}
                  >
                    <Text style={styles.screenBtnText}>Screen Candidates →</Text>
                  </Pressable>
                </View>
              </Panel>
            </View>
          );
        }}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.cardPad}>
              {external ? (
                <Panel style={{ gap: 8 }}>
                  <Text style={styles.sectionTitle}>Live Public Database Match</Text>
                  {external.openTargets?.matches?.length > 0 && (
                    <Text style={styles.modalDesc}>
                      Open Targets:{' '}
                      {external.openTargets.matches.map((h) => `${h.name} (${h.id})`).join(', ')}
                    </Text>
                  )}
                  {external.kegg?.matches?.length > 0 && (
                    <Text style={styles.modalDesc}>
                      KEGG: {external.kegg.matches.map((h) => `${h.name} (${h.id})`).join(', ')}
                    </Text>
                  )}
                </Panel>
              ) : (
                <Panel style={{ alignItems: 'center', padding: 28 }}>
                  <Text style={styles.diseaseName}>No matching diseases found</Text>
                  <Text style={styles.mutedText}>Try another disease query or select All.</Text>
                </Panel>
              )}
            </View>
          ) : undefined
        }
        contentContainerStyle={[
          styles.listContent,
          isDesktopWeb && styles.listContentDesktop,
        ]}
      />

      <Modal
        visible={Boolean(keggModal)}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setKeggModal(null)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {keggModal?.disease.name} — KEGG Pathways
            </Text>
            <Pressable onPress={() => setKeggModal(null)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
          {keggModal && (
            <ScrollView contentContainerStyle={styles.modalBody}>
              <View style={styles.infoGrid}>
                <InfoBox label="KEGG Entry" value={keggModal.kegg.entry} />
                <InfoBox label="Category" value={keggModal.kegg.category} />
              </View>
              <View style={styles.infoGrid}>
                <InfoBox
                  label="Names"
                  value={(keggModal.kegg.names || [keggModal.disease.name]).join('; ')}
                />
                <InfoBox label="Linked Drugs" value={keggModal.kegg.drugs?.length || 0} />
              </View>
              {Boolean(keggModal.kegg.description) && (
                <Text style={styles.modalDesc}>{keggModal.kegg.description}</Text>
              )}
              <Text style={styles.sectionTitle}>Disease Pathways From KEGG</Text>
              {keggModal.kegg.pathways?.length > 0 ? (
                keggModal.kegg.pathways.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => Linking.openURL(`https://www.genome.jp/entry/${p.id}`)}
                    style={styles.pathwayRow}
                  >
                    <Text style={styles.pathwayName}>{p.name || p.id}</Text>
                    <Badge tone="purple">{p.id}</Badge>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.mutedText}>KEGG did not list disease pathways for this entry.</Text>
              )}
              {Boolean(keggModal.kegg.sourceUrl) && (
                <SecondaryButton
                  label="Open KEGG Entry ↗"
                  onPress={() => Linking.openURL(keggModal.kegg.sourceUrl)}
                />
              )}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.gray50 },
  listContent: { paddingBottom: 100 },
  listContentDesktop: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 48,
  },
  columnWrapDesktop: {
    paddingHorizontal: 10,
    alignItems: 'stretch',
  },
  header: { padding: 18, gap: 10 },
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
  title: { fontSize: 27, fontWeight: '800', color: COLORS.navy },
  subtitle: { fontSize: 13.5, color: COLORS.gray600, lineHeight: 20 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderColor: COLORS.gray200,
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 4,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.gray900, paddingVertical: 8 },
  chipRow: { gap: 8, paddingVertical: 4 },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  filterChipActive: { backgroundColor: COLORS.tealBg, borderColor: COLORS.teal },
  filterChipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.gray700 },
  filterChipTextActive: { color: COLORS.teal, fontWeight: '800' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  loadingText: { color: COLORS.gray600, fontSize: 13.5 },
  warnBox: {
    backgroundColor: COLORS.amberBg,
    borderColor: COLORS.amberBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  warnText: { color: COLORS.amberText, fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  cardPad: { paddingHorizontal: 18, marginBottom: 14 },
  card: { borderTopWidth: 3, borderTopColor: COLORS.tealBright, gap: 12 },
  cardHead: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  countCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontWeight: '800', fontSize: 14, color: COLORS.teal },
  diseaseName: { fontSize: 17.5, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  geneSection: { borderTopWidth: 1, borderTopColor: COLORS.gray100, paddingTop: 10, gap: 6 },
  geneLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.gray600 },
  mutedText: { fontSize: 12.5, color: COLORS.gray600, fontStyle: 'italic' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  footerLink: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  screenBtn: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  screenBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  modalSafe: { flex: 1, backgroundColor: COLORS.white },
  modalHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, flex: 1 },
  closeBtn: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  closeBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.gray700 },
  modalBody: { padding: 18, gap: 12 },
  modalDesc: { fontSize: 13.5, color: COLORS.gray800, lineHeight: 20 },
  infoGrid: { flexDirection: 'row', gap: 10 },
  pathwayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  pathwayName: { fontSize: 13.5, fontWeight: '600', color: COLORS.gray800, flex: 1 },
});
