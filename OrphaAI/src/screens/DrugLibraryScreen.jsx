import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { extractTargetGenesList } from '../utils/drugFormatters';
import { useResponsiveLayout } from '../utils/responsive';

export default function DrugLibraryScreen({ navigation }) {
  const { user } = useAuth();
  const { isDesktopWeb, isWideDesktop } = useResponsiveLayout();
  const columns = isWideDesktop ? 3 : isDesktopWeb ? 2 : 1;
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [drugs, setDrugs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [external, setExternal] = useState(null);
  const [pubchemModal, setPubchemModal] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (q, act) => {
    setLoading(true);
    setMessage('');
    setExternal(null);
    try {
      let url = `/drugs?per_page=60&q=${encodeURIComponent(q)}`;
      if (act && act !== 'All') {
        url += `&action_type=${encodeURIComponent(act)}`;
      }
      const data = await api(url);
      const list = data.drugs || [];
      setDrugs(list);
      setTotalCount(data.total || list.length);
      if (list.length === 0 && q.trim()) {
        try {
          const ext = await api(`/external/drug/${encodeURIComponent(q.trim())}`);
          setExternal(ext);
        } catch {
          setMessage('No local record or live public-database match found.');
        }
      }
    } catch (err) {
      setMessage(err?.message || 'Failed to load drugs.');
    } finally {
      setLoading(false);
    }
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

  const handleActionChange = (newAct) => {
    setActionFilter(newAct);
    load(query, newAct);
  };

  const openPubChem = async (drug) => {
    setMessage('');
    try {
      const data = await api(`/pubchem/${encodeURIComponent(drug.name)}`);
      setPubchemModal({ drug, pubchem: data });
    } catch (err) {
      setMessage(`PubChem lookup unavailable for ${drug.name}: ${err?.message || ''}`);
      navigation.navigate('DrugDetail', { item: drug });
    }
  };

  if (!user) {
    return <AuthGate onSignIn={() => navigation.navigate('Login')} />;
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.tag}>
        <Text style={styles.tagText}>PHARMACOLOGICAL REPOSITORY • 2,232+ COMPOUNDS</Text>
      </View>
      <Text style={styles.title}>Drug Library</Text>
      <Text style={styles.subtitle}>
        Explore approved and investigational compounds indexed from the Broad Institute Repurposing
        Hub, annotated with Action Types and CNS MPO scores.
      </Text>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.gray400} />
        <TextInput
          testID="drugs-search-input"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => load(query, actionFilter)}
          returnKeyType="search"
          placeholder="Search drug name (e.g. Metformin, Donepezil)..."
          placeholderTextColor={COLORS.gray400}
          autoCapitalize="none"
          style={styles.searchInput}
        />
        <PrimaryButton
          testID="drugs-search-button"
          label="Search"
          onPress={() => load(query, actionFilter)}
          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {[
          { key: 'All', label: 'All Compounds' },
          { key: 'Inhibitor', label: '🔴 Inhibitors' },
          { key: 'Agonist', label: '🟢 Agonists' },
          { key: 'Modulator', label: '🟣 Modulators' },
        ].map((item) => {
          const isActive = actionFilter === item.key;
          return (
            <Pressable
              key={item.key}
              testID={`drugs-filter-${item.key.toLowerCase()}`}
              onPress={() => handleActionChange(item.key)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={COLORS.teal} />
          <Text style={styles.loadingText}>Searching drug library...</Text>
        </View>
      )}

      {Boolean(message) && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>{message}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>
        Explore Drugs{' '}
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
        data={drugs}
        keyExtractor={(item, idx) => String(item.id || `${item.name}-${idx}`)}
        initialNumToRender={12}
        ListHeaderComponent={header}
        renderItem={({ item: drug, index }) => {
          const rawAreas =
            drug.disease_area ||
            drug.diseaseArea ||
            drug.therapeutic_area ||
            drug.therapeuticArea ||
            drug.drugClass ||
            '';
          const areas = rawAreas
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean);
          const targets = extractTargetGenesList(undefined, drug.primaryTargets);
          const cnsScore =
            drug.cns_mpo_score ??
            drug.cnsMpoScore ??
            (typeof drug.cnsMpo === 'number' ? drug.cnsMpo : drug.cnsMpo?.score);

          return (
            <View
              style={[
                styles.cardPad,
                columns > 1 && { flex: 1, maxWidth: `${100 / columns}%`, paddingHorizontal: 8 },
              ]}
            >
              <Panel style={styles.card}>
                <Pressable onPress={() => openPubChem(drug)} style={{ gap: 10 }}>
                  <View style={styles.cardHead}>
                    <View style={styles.indexCircle}>
                      <Text style={styles.indexText}>#{index + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.drugName} numberOfLines={1}>
                        {drug.name}
                      </Text>
                      <View style={styles.badgesWrap}>
                        <Badge tone="purple">{drug.action_type || drug.actionType || 'Modulator'}</Badge>
                        <Badge tone="teal">{drug.clinicalPhase || drug.status || 'Launched'}</Badge>
                        {cnsScore !== undefined && <Badge tone="amber">MPO: {cnsScore}</Badge>}
                      </View>
                    </View>
                  </View>

                  <View style={styles.targetSection}>
                    <Text style={styles.targetLabel}>TARGET GENES</Text>
                    <View style={styles.badgesWrap}>
                      {targets.length > 0 ? (
                        targets.slice(0, 5).map((t) => (
                          <Badge key={t} tone="teal">
                            {t}
                          </Badge>
                        ))
                      ) : (
                        <Text style={styles.mutedText}>No primary targets listed</Text>
                      )}
                    </View>
                  </View>

                  <Text style={styles.indicationText} numberOfLines={2}>
                    {drug.indications ||
                      drug.indication ||
                      drug.description ||
                      (areas.length > 0 ? areas.join(', ') : 'Broad spectrum pharmacological candidate')}
                  </Text>
                </Pressable>

                <View style={styles.cardFooter}>
                  <Pressable onPress={() => openPubChem(drug)}>
                    <Text style={styles.footerLink}>PubChem Profile →</Text>
                  </Pressable>
                  <Pressable
                    testID={`drug-find-diseases-${drug.name}`}
                    onPress={() => navigation.navigate('Predict', { drug: drug.name })}
                    style={styles.findDiseasesBtn}
                  >
                    <Text style={styles.findDiseasesText}>Find Target Diseases →</Text>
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
                <Panel style={{ gap: 10 }}>
                  <Text style={styles.sectionTitle}>Live Public Database Match</Text>
                  {Boolean(external.pubchem?.image2d) && (
                    <Image
                      source={{ uri: external.pubchem.image2d }}
                      style={styles.pubchemImg}
                      resizeMode="contain"
                    />
                  )}
                  {external.pubchem && (
                    <Text style={styles.indicationText}>
                      PubChem CID: {external.pubchem.cid} • Formula: {external.pubchem.molecularFormula}
                    </Text>
                  )}
                  {external.chembl && (
                    <Text style={styles.indicationText}>
                      ChEMBL: {external.chembl.chemblId} • Max Phase: {external.chembl.maxPhase ?? 'N/A'}
                    </Text>
                  )}
                </Panel>
              ) : (
                <Panel style={{ alignItems: 'center', padding: 28 }}>
                  <Text style={styles.drugName}>No matching drugs found</Text>
                  <Text style={styles.mutedText}>Try another search query or clear Action filters.</Text>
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
        visible={Boolean(pubchemModal)}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPubchemModal(null)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {pubchemModal?.drug.name} — PubChem Data
            </Text>
            <Pressable onPress={() => setPubchemModal(null)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>
          {pubchemModal && (
            <ScrollView contentContainerStyle={styles.modalBody}>
              {Boolean(pubchemModal.pubchem.image2d) && (
                <Image
                  source={{ uri: pubchemModal.pubchem.image2d }}
                  style={styles.pubchemImg}
                  resizeMode="contain"
                />
              )}
              {Boolean(pubchemModal.pubchem.description) && (
                <Text style={styles.modalDesc}>{pubchemModal.pubchem.description}</Text>
              )}
              <View style={styles.infoGrid}>
                <InfoBox label="PubChem CID" value={pubchemModal.pubchem.pubchemId || pubchemModal.pubchem.cid} />
                <InfoBox label="Formula" value={pubchemModal.pubchem.molecularFormula} />
              </View>
              <View style={styles.infoGrid}>
                <InfoBox label="Mol Weight" value={pubchemModal.pubchem.molecularWeight} />
                <InfoBox label="XLogP" value={pubchemModal.pubchem.xlogp} />
              </View>
              <View style={styles.infoGrid}>
                <InfoBox label="TPSA" value={pubchemModal.pubchem.tpsa} />
                <InfoBox label="InChIKey" value={pubchemModal.pubchem.inchiKey} />
              </View>
              <InfoBox
                label="Canonical SMILES"
                value={pubchemModal.pubchem.canonicalSmiles || pubchemModal.pubchem.connectivitySmiles}
              />
              {Boolean(pubchemModal.pubchem.sourceUrl) && (
                <SecondaryButton
                  label="Open on PubChem ↗"
                  onPress={() => Linking.openURL(pubchemModal.pubchem.sourceUrl)}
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
  card: { gap: 12 },
  cardHead: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  indexCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: { fontWeight: '800', fontSize: 13, color: COLORS.teal },
  drugName: {
    fontSize: 17.5,
    fontWeight: '800',
    color: COLORS.navy,
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  targetSection: { borderTopWidth: 1, borderTopColor: COLORS.gray100, paddingTop: 10, gap: 6 },
  targetLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.gray600 },
  mutedText: { fontSize: 12.5, color: COLORS.gray600, fontStyle: 'italic' },
  indicationText: { fontSize: 13, color: COLORS.gray600, lineHeight: 19 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  footerLink: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  findDiseasesBtn: {
    backgroundColor: COLORS.tealBg,
    borderColor: COLORS.tealBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  findDiseasesText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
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
  pubchemImg: {
    width: '100%',
    height: 180,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  modalDesc: { fontSize: 13.5, color: COLORS.gray800, lineHeight: 20 },
  infoGrid: { flexDirection: 'row', gap: 10 },
});
