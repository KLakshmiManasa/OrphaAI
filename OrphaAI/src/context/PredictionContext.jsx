import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_OLLAMA_BASE_URL, STORAGE_KEYS } from '../config/env';

const PredictionContext = createContext({
  currentDisease: '',
  approvedDrugs: [],
  predictedCandidates: [],
  topCandidates: [],
  currentScreen: '/predict',
  isChatOpen: false,
  setIsChatOpen: () => {},
  openChat: () => {},
  closeChat: () => {},
  ollamaBaseUrl: DEFAULT_OLLAMA_BASE_URL,
  setOllamaBaseUrl: async () => {},
  updatePredictionContext: () => {},
});

function isApprovedStandard(item) {
  if (!item || typeof item !== 'object') return false;
  return (
    item.is_standard_of_care === true ||
    item.isStandardOfCare === true ||
    item.clinical_status === 'Approved_Standard'
  );
}

export function PredictionProvider({ children }) {
  const [currentDisease, setCurrentDisease] = useState('');
  const [approvedDrugs, setApprovedDrugs] = useState([]);
  const [predictedCandidates, setPredictedCandidates] = useState([]);
  const [topCandidates, setTopCandidates] = useState([]);
  const [currentScreen, setCurrentScreen] = useState('/predict');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [ollamaBaseUrl, setOllamaBaseUrlState] = useState(DEFAULT_OLLAMA_BASE_URL);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.ollamaHostUrl)
      .then((saved) => {
        if (saved && saved.trim()) {
          setOllamaBaseUrlState(saved.trim().replace(/\/+$/, ''));
        }
      })
      .catch(() => {});
  }, []);

  const setOllamaBaseUrl = useCallback(async (rawUrl) => {
    const cleaned = (rawUrl || '').trim().replace(/\/+$/, '') || DEFAULT_OLLAMA_BASE_URL;
    const withProtocol = /^https?:\/\//i.test(cleaned) ? cleaned : `http://${cleaned}`;
    setOllamaBaseUrlState(withProtocol);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ollamaHostUrl, withProtocol);
    } catch {
      // Ignore storage persistence failure
    }
  }, []);

  const openChat = useCallback(() => setIsChatOpen(true), []);
  const closeChat = useCallback(() => setIsChatOpen(false), []);

  const updatePredictionContext = useCallback(
    ({
      disease,
      approvedDrugs: nextApproved,
      predictedCandidates: nextPredicted,
      candidates,
      screen,
    }) => {
      if (disease !== undefined) setCurrentDisease(disease);
      if (screen !== undefined) setCurrentScreen(screen);

      if (nextApproved !== undefined) {
        setApprovedDrugs(Array.isArray(nextApproved) ? nextApproved : []);
      } else if (Array.isArray(candidates)) {
        setApprovedDrugs(candidates.filter((item) => isApprovedStandard(item)));
      }

      if (nextPredicted !== undefined) {
        setPredictedCandidates(Array.isArray(nextPredicted) ? nextPredicted : []);
      } else if (Array.isArray(candidates)) {
        setPredictedCandidates(candidates.filter((item) => item && !isApprovedStandard(item)));
      }

      if (candidates !== undefined) {
        setTopCandidates(Array.isArray(candidates) ? candidates : []);
      }
    },
    []
  );

  return (
    <PredictionContext.Provider
      value={{
        currentDisease,
        approvedDrugs,
        predictedCandidates,
        topCandidates,
        currentScreen,
        isChatOpen,
        setIsChatOpen,
        openChat,
        closeChat,
        ollamaBaseUrl,
        setOllamaBaseUrl,
        updatePredictionContext,
      }}
    >
      {children}
    </PredictionContext.Provider>
  );
}

export function usePredictionContext() {
  return useContext(PredictionContext);
}
