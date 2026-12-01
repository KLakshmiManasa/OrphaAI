import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';

const DEFAULT_DISEASE_CACHE = [
  "Alzheimer's Disease",
  'Amyotrophic Lateral Sclerosis (ALS)',
  'Breast Cancer',
  'Diabetes Mellitus',
  "Parkinson's Disease",
  'Epilepsy',
  'Bipolar Disorder',
  'Depression',
  'Chronic Kidney Disease',
  'COVID-19',
  'Cardiovascular Disease',
  'Cystic Fibrosis',
  'Gout',
  'Acute Lymphoblastic Leukemia',
  'Multiple Sclerosis',
];

export default function DiseaseAutocomplete({
  value,
  onChange,
  onSelect,
  onSubmitEditing,
  placeholder = "Search disease... (e.g. Parkinson's, Fever, ALS)",
  disabled = false,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [diseaseCache, setDiseaseCache] = useState(DEFAULT_DISEASE_CACHE);
  const debouncedTimerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    async function prefetch() {
      try {
        const data = await api('/diseases?per_page=100');
        if (mounted && data.diseases && data.diseases.length > 0) {
          const names = data.diseases.map((d) => d.name || '').filter(Boolean);
          setDiseaseCache((prev) => Array.from(new Set([...prev, ...names])));
        }
      } catch {
        // Fallback gracefully to static seed cache
      }
    }
    prefetch();
    return () => {
      mounted = false;
      if (debouncedTimerRef.current) clearTimeout(debouncedTimerRef.current);
    };
  }, []);

  const handleInputChange = (val) => {
    onChange(val);

    if (debouncedTimerRef.current) {
      clearTimeout(debouncedTimerRef.current);
    }

    if (!val || val.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    debouncedTimerRef.current = setTimeout(async () => {
      const queryLower = val.trim().toLowerCase();
      let matches = diseaseCache.filter((d) => d.toLowerCase().includes(queryLower));

      try {
        setLoading(true);
        const res = await api(`/diseases/autocomplete?q=${encodeURIComponent(val.trim())}&limit=10`);

        const apiMatches =
          res.suggestions ||
          res.indications ||
          (res.diseases ? res.diseases.map((d) => d.name || '').filter(Boolean) : []);
        if (apiMatches && apiMatches.length > 0) {
          matches = Array.from(new Set([...apiMatches, ...matches]));
        }
      } catch {
        // Use local cached matches
      } finally {
        setLoading(false);
      }

      const topMatches = matches.slice(0, 8);
      setSuggestions(topMatches);
      setIsOpen(topMatches.length > 0);
    }, 200);
  };

  const handleSelect = (selectedDisease) => {
    onChange(selectedDisease);
    setIsOpen(false);
    setSuggestions([]);
    onSelect(selectedDisease);
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.inputBox, isOpen && styles.inputBoxActive]}>
        <Ionicons name="search" size={18} color={COLORS.gray400} />
        <TextInput
          testID="predict-disease-input"
          value={value}
          onChangeText={handleInputChange}
          onSubmitEditing={() => {
            setIsOpen(false);
            onSubmitEditing?.();
          }}
          returnKeyType="search"
          placeholder={placeholder}
          placeholderTextColor={COLORS.gray400}
          editable={!disabled}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.teal} />
        ) : value.length > 0 ? (
          <Pressable
            testID="predict-disease-clear"
            onPress={() => {
              onChange('');
              setSuggestions([]);
              setIsOpen(false);
            }}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.gray400} />
          </Pressable>
        ) : null}
      </View>

      {isOpen && suggestions.length > 0 && (
        <View style={styles.dropdown}>
          <Text style={styles.dropdownHeader}>
            Matching Disease Indications ({suggestions.length})
          </Text>
          {suggestions.map((item, idx) => (
            <Pressable
              key={`${item}-${idx}`}
              testID={`predict-suggestion-${idx}`}
              onPress={() => handleSelect(item)}
              style={({ pressed }) => [
                styles.suggestionRow,
                pressed && { backgroundColor: COLORS.tealBg },
              ]}
            >
              <Text style={styles.suggestionText}>{item}</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.teal} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', zIndex: 40 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  inputBoxActive: { borderColor: COLORS.teal },
  input: { flex: 1, fontSize: 14.5, color: COLORS.gray900, paddingVertical: 10 },
  dropdown: {
    marginTop: 6,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 6,
  },
  dropdownHeader: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  suggestionRow: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.gray50,
  },
  suggestionText: { fontSize: 14, fontWeight: '600', color: COLORS.navy, flex: 1, paddingRight: 8 },
});
