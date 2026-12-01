import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OLLAMA_MODEL } from '../config/env';
import { usePredictionContext } from '../context/PredictionContext';
import { COLORS } from '../theme/colors';

function formatDrugSummary(item) {
  if (!item) return null;
  if (typeof item === 'string') return `- ${item}`;

  const drug = item.drug;
  const name = item.drug_name || item.drugName || item.name || drug?.name || 'Unknown compound';
  const orig = item.original_indication || item.originalIndication || drug?.indication || '';
  const phase = item.clinicalPhase || item.clinical_phase || drug?.status || '';
  const evidence = item.evidenceLevel || item.evidence_strength || '';
  const rawTargets =
    item.targetGenes ||
    item.target_genes ||
    (Array.isArray(drug?.primaryTargets)
      ? drug.primaryTargets
          .map((t) => (typeof t === 'string' ? t : t?.symbol))
          .filter(Boolean)
          .join(', ')
      : '');
  const mechanism = item.mechanismOfAction || item.mechanism || drug?.mechanism || '';
  const conf = item.confidencePct ?? item.confidence_percentage;
  const cnsObj =
    (typeof item.cns_mpo === 'object' ? item.cns_mpo : undefined) ||
    item.cnsMpo ||
    (typeof drug?.cnsMpo === 'object' ? drug.cnsMpo : undefined);
  const cnsMpo =
    item.cns_mpo_score ??
    item.cnsMpoScore ??
    cnsObj?.cns_mpo_score ??
    (typeof item.cns_mpo === 'number'
      ? item.cns_mpo
      : typeof drug?.cnsMpo === 'number'
      ? drug.cnsMpo
      : undefined);
  const bbbLabel = item.bbb_label ?? item.bbbLabel ?? cnsObj?.bbb_label ?? '';
  const l1000 =
    item.transcriptomic_reversal_score ??
    item.transcriptomicReversalScore ??
    item.scores?.transcriptomic ??
    item.transcriptomics?.reversal_score;

  const parts = [`- ${name}`];
  if (orig) parts.push(`Origin/Indication: ${orig}`);
  if (phase) parts.push(`Phase: ${phase}`);
  if (evidence) parts.push(`Evidence: ${evidence}`);
  if (conf !== undefined && conf !== null) parts.push(`Confidence: ${conf}%`);
  if (rawTargets) parts.push(`Targets: ${String(rawTargets)}`);
  if (mechanism) parts.push(`MoA: ${mechanism}`);
  if (cnsMpo !== undefined && cnsMpo !== null) {
    parts.push(`CNS MPO: ${cnsMpo}/6${bbbLabel ? ` (${bbbLabel})` : ''}`);
  }
  if (l1000 !== undefined && l1000 !== null) parts.push(`L1000 Reversal: ${l1000}`);
  if (item.is_negative_control || item.isNegativeControl) {
    parts.push(
      `WARNING: Negative Control (${item.failure_reason || item.failureReason || 'Terminated/Withdrawn'})`
    );
  }
  return parts.join(' | ');
}

function buildDashboardContextText({
  currentDisease,
  approvedDrugs,
  predictedCandidates,
  topCandidates,
  currentScreen,
}) {
  const approvedList =
    approvedDrugs.length > 0
      ? approvedDrugs
      : topCandidates.filter(
          (d) =>
            typeof d === 'object' &&
            Boolean(d) &&
            (d.is_standard_of_care === true ||
              d.isStandardOfCare === true ||
              d.clinical_status === 'Approved_Standard')
        );

  const predictedList =
    predictedCandidates.length > 0
      ? predictedCandidates
      : topCandidates.filter(
          (d) =>
            Boolean(d) &&
            (typeof d === 'string' ||
              (d.is_standard_of_care !== true &&
                d.isStandardOfCare !== true &&
                d.clinical_status !== 'Approved_Standard'))
        );

  const lines = [
    '[ACTIVE ORPHAAI DASHBOARD CONTEXT]',
    `Current Screen: ${currentScreen || '/predict'}`,
    `Selected Disease / Indication: ${currentDisease || 'None selected yet'}`,
  ];

  if (approvedList.length > 0) {
    lines.push(`Approved Standard of Care Drugs (${approvedList.length}):`);
    approvedList.slice(0, 8).forEach((item) => {
      const formatted = formatDrugSummary(item);
      if (formatted) lines.push(formatted);
    });
  } else {
    lines.push('Approved Standard of Care Drugs: None currently loaded in view.');
  }

  if (predictedList.length > 0) {
    lines.push(`Predicted Repurposing Candidates (${predictedList.length}):`);
    predictedList.slice(0, 10).forEach((item) => {
      const formatted = formatDrugSummary(item);
      if (formatted) lines.push(formatted);
    });
  } else {
    lines.push('Predicted Repurposing Candidates: None currently loaded in view.');
  }

  lines.push(
    'Instruction: Answer specifically using the disease, approved drugs, and predicted candidates above when relevant. Do not invent missing IC50 values or clinical trial IDs.'
  );

  return lines.join('\n');
}

function buildConnectionError(hostUrl, statusCode, errMsg) {
  const lower = String(errMsg || '').toLowerCase();
  if (statusCode === 404 || lower.includes('not found') || lower.includes('pull')) {
    return {
      title: `Ollama model "${OLLAMA_MODEL}" not found`,
      body: `Connected to ${hostUrl}, but the custom "${OLLAMA_MODEL}" model is not created yet.`,
      commands: ['ollama create orpha-ai -f Modelfile', 'ollama list'],
    };
  }
  return {
    title: 'Cannot connect to Ollama server',
    body: `Unable to reach ${hostUrl}. For Android Emulator use http://10.0.2.2:11434; for a physical phone over Wi-Fi set your PC LAN IP below and start Ollama with CORS enabled.`,
    commands: ['set OLLAMA_HOST=0.0.0.0', 'set OLLAMA_ORIGINS=*', 'ollama serve'],
  };
}

export default function CapsuleBotLauncher() {
  const {
    currentDisease,
    approvedDrugs,
    predictedCandidates,
    topCandidates,
    currentScreen,
    isChatOpen,
    setIsChatOpen,
    ollamaBaseUrl,
    setOllamaBaseUrl,
  } = usePredictionContext();

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am OrphaAI Assistant, powered locally via Ollama (orpha-ai). Search any disease in the Predict tab and ask me to compare approved Standard of Care therapies, explain predicted repurposing candidates, or interpret CNS MPO and L1000 reversal scores.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorBanner, setErrorBanner] = useState(null);
  const [ollamaReady, setOllamaReady] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showHostEditor, setShowHostEditor] = useState(false);
  const [hostDraft, setHostDraft] = useState(ollamaBaseUrl);

  const xhrRef = useRef(null);
  const scrollRef = useRef(null);
  const msgSeqRef = useRef(0);

  const approvedCount = useMemo(() => {
    if (approvedDrugs.length > 0) return approvedDrugs.length;
    return topCandidates.filter(
      (d) =>
        typeof d === 'object' &&
        Boolean(d) &&
        (d.is_standard_of_care === true ||
          d.isStandardOfCare === true ||
          d.clinical_status === 'Approved_Standard')
    ).length;
  }, [approvedDrugs, topCandidates]);

  const predictedCount = useMemo(() => {
    if (predictedCandidates.length > 0) return predictedCandidates.length;
    return topCandidates.filter(
      (d) =>
        Boolean(d) &&
        (typeof d === 'string' ||
          (d.is_standard_of_care !== true &&
            d.isStandardOfCare !== true &&
            d.clinical_status !== 'Approved_Standard'))
    ).length;
  }, [predictedCandidates, topCandidates]);

  const starterPrompts = useMemo(() => {
    if (currentDisease) {
      return [
        `Compare Standard of Care vs top repurposed candidates for ${currentDisease}`,
        `Explain the CNS MPO and L1000 reversal scores for ${currentDisease}`,
        `Which target genes connect the repurposed drugs to ${currentDisease}?`,
      ];
    }
    return [
      'How do you distinguish Standard of Care vs repurposed candidates?',
      'Explain CNS MPO (0-6) and LINCS L1000 reversal scores',
      'Why do computational predictions require wet-lab validation?',
    ];
  }, [currentDisease]);

  const checkOllamaHealth = useCallback(async (targetBase = ollamaBaseUrl) => {
    try {
      const res = await fetch(`${targetBase}/api/tags`, { method: 'GET' });
      if (!res.ok) {
        setOllamaReady(false);
        setErrorBanner(buildConnectionError(targetBase, res.status));
        return false;
      }
      const data = await res.json();
      const hasModel =
        Array.isArray(data?.models) &&
        data.models.some((m) => (m.name || '').startsWith(OLLAMA_MODEL));
      setOllamaReady(hasModel ? 'ready' : 'missing-model');
      if (!hasModel) {
        setErrorBanner(buildConnectionError(targetBase, 404));
      } else {
        setErrorBanner(null);
      }
      return hasModel;
    } catch (err) {
      setOllamaReady(false);
      setErrorBanner(buildConnectionError(targetBase, undefined, err?.message));
      return false;
    }
  }, [ollamaBaseUrl]);

  useEffect(() => {
    if (!isChatOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) checkOllamaHealth(ollamaBaseUrl);
    });
    return () => {
      active = false;
    };
  }, [isChatOpen, ollamaBaseUrl, checkOllamaHealth]);

  const stopGeneration = () => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
    setIsStreaming(false);
  };

  const clearChat = () => {
    stopGeneration();
    setErrorBanner(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: currentDisease
          ? `Chat cleared. Ready to analyze ${currentDisease} (${approvedCount} Standard of Care, ${predictedCount} Repurposed Candidates).`
          : 'Chat cleared. Ask any question about drug repurposing, CNS MPO, or search a disease in Predict.',
      },
    ]);
  };

  const copyMessage = async (id, text) => {
    try {
      await Clipboard.setStringAsync(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const fallbackNonStreamingChat = async (apiMessages, assistantMsgId) => {
    const res = await fetch(`${ollamaBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: apiMessages,
      }),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw { status: res.status, message: errJson?.error || `HTTP ${res.status}` };
    }
    const json = await res.json();
    const content = json?.message?.content || 'No response generated.';
    setOllamaReady('ready');
    setMessages((prev) => prev.map((m) => (m.id === assistantMsgId ? { ...m, content } : m)));
  };

  const sendMessage = async (overrideText) => {
    const trimmed = (typeof overrideText === 'string' ? overrideText : input).trim();
    if (!trimmed || isStreaming) return;

    msgSeqRef.current += 1;
    const seq = msgSeqRef.current;
    const userMsgId = `user-${seq}`;
    const assistantMsgId = `assistant-${seq}-reply`;
    const historySnapshot = messages.filter(
      (m) => m.id !== 'welcome' && !m.id.startsWith('welcome-')
    );

    const userMessage = { id: userMsgId, role: 'user', content: trimmed };
    const assistantPlaceholder = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
    };

    setInput('');
    setErrorBanner(null);
    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setIsStreaming(true);

    const contextBlock = buildDashboardContextText({
      currentDisease,
      approvedDrugs,
      predictedCandidates,
      topCandidates,
      currentScreen,
    });

    const apiMessages = [
      ...historySnapshot.map((m) => ({ role: m.role, content: m.content })),
      {
        role: 'user',
        content: `${contextBlock}\n\n[USER QUESTION]\n${trimmed}`,
      },
    ];

    try {
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open('POST', `${ollamaBaseUrl}/api/chat`);
        xhr.setRequestHeader('Content-Type', 'application/json');

        let processedIndex = 0;
        let lineBuffer = '';
        let accumulated = '';

        const consumeChunk = () => {
          const responseText = xhr.responseText || '';
          if (responseText.length <= processedIndex) return;
          const delta = responseText.slice(processedIndex);
          processedIndex = responseText.length;

          lineBuffer += delta;
          const lines = lineBuffer.split('\n');
          lineBuffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;
            try {
              const parsed = JSON.parse(line);
              if (parsed.error) {
                reject(new Error(parsed.error));
                return;
              }
              const token = parsed?.message?.content || '';
              if (token) {
                accumulated += token;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMsgId ? { ...m, content: accumulated } : m))
                );
              }
            } catch {
              // Partial JSON line will complete on next chunk
            }
          }
        };

        xhr.onprogress = () => {
          consumeChunk();
        };

        xhr.onload = async () => {
          consumeChunk();
          if (lineBuffer.trim()) {
            try {
              const parsed = JSON.parse(lineBuffer.trim());
              const token = parsed?.message?.content || '';
              if (token) {
                accumulated += token;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMsgId ? { ...m, content: accumulated } : m))
                );
              }
            } catch {
              // Ignore incomplete trailing line
            }
          }

          if (xhr.status >= 200 && xhr.status < 300) {
            setOllamaReady('ready');
            if (!accumulated.trim()) {
              try {
                await fallbackNonStreamingChat(apiMessages, assistantMsgId);
              } catch (fbErr) {
                reject(fbErr);
                return;
              }
            }
            resolve();
          } else {
            let errText = `HTTP ${xhr.status}`;
            try {
              const parsedErr = JSON.parse(xhr.responseText || '{}');
              if (parsedErr?.error) errText = parsedErr.error;
            } catch {
              // Ignore non-JSON error
            }
            reject({ status: xhr.status, message: errText });
          }
        };

        xhr.onerror = () => {
          reject(new Error('Network error reaching Ollama endpoint.'));
        };

        xhr.onabort = () => {
          if (!accumulated.trim()) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: 'Generation stopped.' } : m
              )
            );
          }
          resolve();
        };

        xhr.send(
          JSON.stringify({
            model: OLLAMA_MODEL,
            stream: true,
            messages: apiMessages,
          })
        );
      });
    } catch (err) {
      if (err?.status !== 404) {
        try {
          await fallbackNonStreamingChat(apiMessages, assistantMsgId);
          return;
        } catch (fbErr) {
          setOllamaReady(fbErr?.status === 404 ? 'missing-model' : false);
          setErrorBanner(buildConnectionError(ollamaBaseUrl, fbErr?.status, fbErr?.message));
          setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
          return;
        }
      }

      setOllamaReady(err?.status === 404 ? 'missing-model' : false);
      setErrorBanner(buildConnectionError(ollamaBaseUrl, err?.status, err?.message));
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      xhrRef.current = null;
      setIsStreaming(false);
    }
  };

  const applyHostUrl = async () => {
    await setOllamaBaseUrl(hostDraft);
    setShowHostEditor(false);
    await checkOllamaHealth(
      /^https?:\/\//i.test(hostDraft.trim())
        ? hostDraft.trim().replace(/\/+$/, '')
        : `http://${hostDraft.trim().replace(/\/+$/, '')}`
    );
  };

  return (
    <>
      <Modal
        visible={isChatOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsChatOpen(false)}
      >
        <SafeAreaView style={styles.safeChat} edges={['top', 'bottom']}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        ollamaReady === 'ready'
                          ? COLORS.emerald400
                          : ollamaReady === false || ollamaReady === 'missing-model'
                          ? COLORS.amber
                          : COLORS.gray400,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={styles.headerTitle}>OrphaAI Assistant</Text>
                    <View style={styles.modelBadge}>
                      <Text style={styles.modelBadgeText}>{OLLAMA_MODEL}</Text>
                    </View>
                  </View>
                  <Text style={styles.headerSub} numberOfLines={1}>
                    {ollamaBaseUrl}
                  </Text>
                </View>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  testID="chatbot-settings-btn"
                  onPress={() => {
                    setHostDraft(ollamaBaseUrl);
                    setShowHostEditor((prev) => !prev);
                  }}
                  style={styles.iconBtn}
                  accessibilityLabel="Configure Ollama Host"
                >
                  <Ionicons name="settings-outline" size={18} color={COLORS.gray200} />
                </Pressable>
                <Pressable
                  testID="chatbot-clear-btn"
                  onPress={clearChat}
                  style={styles.iconBtn}
                  accessibilityLabel="Clear chat"
                >
                  <Ionicons name="trash-outline" size={18} color={COLORS.gray200} />
                </Pressable>
                <Pressable
                  testID="chatbot-close-btn"
                  onPress={() => setIsChatOpen(false)}
                  style={styles.iconBtn}
                  accessibilityLabel="Close Assistant"
                >
                  <Ionicons name="close" size={20} color={COLORS.white} />
                </Pressable>
              </View>
            </View>

            {showHostEditor && (
              <View style={styles.hostEditorBox}>
                <Text style={styles.hostEditorLabel}>
                  Ollama Server URL (Emulator: 10.0.2.2:11434 • Physical Device: LAN IP)
                </Text>
                <View style={styles.hostInputRow}>
                  <TextInput
                    testID="chatbot-host-input"
                    value={hostDraft}
                    onChangeText={setHostDraft}
                    placeholder="http://192.168.1.10:11434"
                    placeholderTextColor={COLORS.gray400}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.hostInput}
                  />
                  <Pressable testID="chatbot-host-save" onPress={applyHostUrl} style={styles.hostSaveBtn}>
                    <Text style={styles.hostSaveText}>Save</Text>
                  </Pressable>
                </View>
                <View style={styles.presetRow}>
                  {['http://10.0.2.2:11434', 'http://localhost:11434'].map((preset) => (
                    <Pressable
                      key={preset}
                      onPress={() => setHostDraft(preset)}
                      style={styles.presetChip}
                    >
                      <Text style={styles.presetChipText}>{preset}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.contextBar}>
              <View style={styles.contextLeft}>
                <Ionicons name="server-outline" size={14} color={COLORS.teal} />
                <Text style={styles.contextText} numberOfLines={1}>
                  {currentDisease
                    ? `Context: ${currentDisease} (${approvedCount} Approved • ${predictedCount} Repurposed)`
                    : 'No active disease — general repurposing Q&A'}
                </Text>
              </View>
              <Pressable testID="chatbot-check-btn" onPress={() => checkOllamaHealth()} style={styles.checkBtn}>
                <Ionicons name="refresh" size={13} color={COLORS.teal} />
                <Text style={styles.checkText}>
                  {ollamaReady === 'ready' ? 'Connected' : 'Check'}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.thread}
              contentContainerStyle={styles.threadContent}
              onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.msgRow,
                      { justifyContent: isUser ? 'flex-end' : 'flex-start' },
                    ]}
                  >
                    <View
                      style={[
                        styles.bubble,
                        isUser ? styles.userBubble : styles.assistantBubble,
                      ]}
                    >
                      {!isUser && msg.content === '' && isStreaming ? (
                        <View style={styles.typingRow}>
                          <ActivityIndicator size="small" color={COLORS.teal} />
                          <Text style={styles.typingText}>Streaming response...</Text>
                        </View>
                      ) : (
                        <Text selectable style={isUser ? styles.userText : styles.assistantText}>
                          {msg.content}
                        </Text>
                      )}

                      {!isUser && Boolean(msg.content) && (
                        <Pressable
                          onPress={() => copyMessage(msg.id, msg.content)}
                          style={styles.copyRow}
                        >
                          <Ionicons
                            name={copiedId === msg.id ? 'checkmark' : 'copy-outline'}
                            size={12}
                            color={copiedId === msg.id ? COLORS.emerald500 : COLORS.gray400}
                          />
                          <Text
                            style={[
                              styles.copyText,
                              copiedId === msg.id && { color: COLORS.emerald500 },
                            ]}
                          >
                            {copiedId === msg.id ? 'Copied' : 'Copy'}
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}

              {!isStreaming && messages.length <= 2 && (
                <View style={styles.starterWrap}>
                  {starterPrompts.map((prompt) => (
                    <Pressable
                      key={prompt}
                      onPress={() => sendMessage(prompt)}
                      style={styles.starterChip}
                    >
                      <Ionicons name="sparkles-outline" size={13} color={COLORS.teal} />
                      <Text style={styles.starterText}>{prompt}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {errorBanner && (
                <View style={styles.errorCard}>
                  <View style={styles.errorHeader}>
                    <Ionicons name="warning-outline" size={18} color={COLORS.amber} />
                    <Text style={styles.errorTitle}>{errorBanner.title}</Text>
                  </View>
                  <Text style={styles.errorBody}>{errorBanner.body}</Text>
                  <View style={styles.cmdBox}>
                    <Text selectable style={styles.cmdText}>
                      {errorBanner.commands.join('\n')}
                    </Text>
                  </View>
                  <View style={styles.errorActions}>
                    <Pressable
                      onPress={() => {
                        setHostDraft(ollamaBaseUrl);
                        setShowHostEditor(true);
                      }}
                      style={styles.editHostLink}
                    >
                      <Text style={styles.editHostText}>Edit Host IP</Text>
                    </Pressable>
                    <Pressable onPress={() => checkOllamaHealth()} style={styles.retryBtn}>
                      <Text style={styles.retryText}>Retry Connection</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.inputFooter}>
              <View style={styles.composerRow}>
                <TextInput
                  testID="chatbot-message-input"
                  value={input}
                  onChangeText={setInput}
                  placeholder={
                    currentDisease
                      ? `Ask about ${currentDisease} candidates, CNS MPO...`
                      : 'Ask OrphaAI Assistant about drug repurposing...'
                  }
                  placeholderTextColor={COLORS.gray400}
                  multiline
                  editable={!isStreaming}
                  style={styles.composerInput}
                />
                {isStreaming ? (
                  <Pressable testID="chatbot-stop-btn" onPress={stopGeneration} style={styles.stopBtn}>
                    <Ionicons name="stop" size={18} color={COLORS.white} />
                  </Pressable>
                ) : (
                  <Pressable
                    testID="chatbot-send-btn"
                    onPress={() => sendMessage()}
                    disabled={!input.trim()}
                    style={[styles.sendBtn, !input.trim() && { backgroundColor: COLORS.gray300 }]}
                  >
                    <Ionicons name="send" size={17} color={COLORS.white} />
                  </Pressable>
                )}
              </View>
              <Text style={styles.disclaimerText}>
                Computational predictions require experimental &amp; clinical validation.
              </Text>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <View style={styles.floatingWrap} pointerEvents="box-none">
        <Pressable
          testID="chatbot-floating-launcher"
          onPress={() => setIsChatOpen(!isChatOpen)}
          accessibilityLabel="Toggle AI Assistant"
          style={({ pressed }) => [styles.capsuleBtn, pressed && { transform: [{ scale: 0.94 }] }]}
        >
          <View style={styles.capsuleTilt}>
            <View
              style={[
                styles.capsuleWhite,
                isChatOpen && { transform: [{ translateX: -6 }, { translateY: -4 }, { rotate: '-12deg' }] },
              ]}
            />
            <View
              style={[
                styles.capsuleRed,
                isChatOpen && { transform: [{ translateX: 6 }, { translateY: 4 }, { rotate: '12deg' }] },
              ]}
            />
          </View>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  safeChat: { flex: 1, backgroundColor: COLORS.white },
  header: {
    backgroundColor: COLORS.slate900,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  modelBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  modelBadgeText: { color: COLORS.emerald400, fontSize: 10.5, fontWeight: '700' },
  headerSub: { color: '#94A3B8', fontSize: 11 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  hostEditorBox: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    gap: 8,
  },
  hostEditorLabel: { fontSize: 11, fontWeight: '700', color: COLORS.gray700 },
  hostInputRow: { flexDirection: 'row', gap: 8 },
  hostInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
    color: COLORS.navy,
  },
  hostSaveBtn: {
    backgroundColor: COLORS.teal,
    borderRadius: 8,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  hostSaveText: { color: COLORS.white, fontWeight: '700', fontSize: 12.5 },
  presetRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  presetChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  presetChipText: { fontSize: 11, color: COLORS.navy, fontWeight: '600' },
  contextBar: {
    backgroundColor: COLORS.gray50,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  contextLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  contextText: { fontSize: 11.5, color: COLORS.gray700, fontWeight: '600', flex: 1 },
  checkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  checkText: { fontSize: 11.5, fontWeight: '700', color: COLORS.teal },
  thread: { flex: 1, backgroundColor: COLORS.gray50 },
  threadContent: { padding: 14, gap: 12 },
  msgRow: { flexDirection: 'row', width: '100%' },
  bubble: { maxWidth: '88%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { backgroundColor: COLORS.slate900, borderBottomRightRadius: 4 },
  assistantBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderBottomLeftRadius: 4,
  },
  userText: { color: COLORS.white, fontSize: 13.5, lineHeight: 20 },
  assistantText: { color: COLORS.gray800, fontSize: 13.5, lineHeight: 20 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typingText: { fontSize: 12.5, color: COLORS.gray600 },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, alignSelf: 'flex-start' },
  copyText: { fontSize: 11, color: COLORS.gray400, fontWeight: '600' },
  starterWrap: { gap: 8, marginTop: 4 },
  starterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  starterText: { fontSize: 12.5, color: COLORS.gray700, fontWeight: '600', flex: 1 },
  errorCard: {
    backgroundColor: COLORS.amberBg,
    borderColor: COLORS.amberBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  errorHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorTitle: { fontWeight: '800', fontSize: 13, color: '#78350F', flex: 1 },
  errorBody: { fontSize: 12, color: '#92400E', lineHeight: 17 },
  cmdBox: { backgroundColor: COLORS.slate900, borderRadius: 10, padding: 10 },
  cmdText: {
    color: COLORS.gray100,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11.5,
  },
  errorActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editHostLink: { paddingVertical: 6 },
  editHostText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },
  retryBtn: { backgroundColor: COLORS.amber, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  retryText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  inputFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    padding: 12,
    gap: 6,
  },
  composerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  composerInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.gray900,
    maxHeight: 110,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimerText: { fontSize: 10.5, color: COLORS.gray400, textAlign: 'center' },
  floatingWrap: { position: 'absolute', right: 16, bottom: 84, zIndex: 999 },
  capsuleBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  capsuleTilt: { flexDirection: 'row', transform: [{ rotate: '-45deg' }] },
  capsuleWhite: {
    width: 24,
    height: 24,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  capsuleRed: {
    width: 24,
    height: 24,
    backgroundColor: '#DC2626',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1,
    borderColor: '#B91C1C',
  },
});
