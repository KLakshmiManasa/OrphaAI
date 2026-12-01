import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { LogoMark, Panel, PrimaryButton } from '../components/CommonUI';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  API_BASE,
  FALLBACK_API_BASE,
  LOCAL_DEV_API_BASE,
  STORAGE_KEYS,
} from '../config/env';
import { COLORS } from '../theme/colors';
import { emailPattern, passwordPattern } from '../utils/drugFormatters';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { loginWithPassword, registerWithPassword, user } = useAuth();

  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiOverride, setApiOverride] = useState(API_BASE);
  const [apiSavedNote, setApiSavedNote] = useState('');

  useEffect(() => {
    if (user) {
      navigation.navigate('MainTabs', { screen: 'Home' });
    }
  }, [navigation, user]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.apiBaseOverride)
      .then((val) => {
        if (val) setApiOverride(val);
      })
      .catch(() => {});
  }, []);

  const validate = () => {
    if (!emailPattern.test(email.trim())) {
      return 'Enter a valid email address with @ and a domain.';
    }
    if (tab === 'register' && !passwordPattern.test(password)) {
      return 'Password must be 8+ characters with uppercase, lowercase, number, and special character.';
    }
    if (tab === 'register' && fullName.trim().split(/\s+/).length < 2) {
      return 'Enter first and last name.';
    }
    if (!password) return 'Password is required.';
    return '';
  };

  const submit = async () => {
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [firstName, ...lastParts] = fullName.trim().split(/\s+/);
      if (tab === 'login') {
        await loginWithPassword({ email: email.trim(), password });
      } else {
        await registerWithPassword({
          email: email.trim(),
          password,
          firstName,
          lastName: lastParts.join(' '),
          institution,
        });
      }
      navigation.navigate('MainTabs', { screen: 'Home' });
    } catch (err) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const saveApiOverride = async (nextUrl) => {
    const cleaned = nextUrl.trim().replace(/\/+$/, '');
    setApiOverride(cleaned);
    await AsyncStorage.setItem(STORAGE_KEYS.apiBaseOverride, cleaned).catch(() => {});
    setApiSavedNote(`Backend URL set to ${cleaned}`);
    setTimeout(() => setApiSavedNote(''), 2500);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Panel style={styles.card}>
            <View style={styles.headerBlock}>
              <LogoMark size={52} />
              <Text style={styles.title}>OrphaAI Research Portal</Text>
              <Text style={styles.subtitle}>Access secured biomedical platform</Text>
            </View>

            <View style={styles.tabGroup}>
              {['login', 'register'].map((value) => {
                const isActive = tab === value;
                return (
                  <Pressable
                    key={value}
                    testID={`auth-tab-${value}`}
                    onPress={() => {
                      setTab(value);
                      setError('');
                    }}
                    style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                  >
                    <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                      {value === 'login' ? 'Sign In' : 'Register'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {tab === 'register' && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name</Text>
                  <TextInput
                    testID="auth-fullname-input"
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Dr. Jane Smith"
                    placeholderTextColor={COLORS.gray400}
                    style={styles.input}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Institution / Organization</Text>
                  <TextInput
                    testID="auth-institution-input"
                    value={institution}
                    onChangeText={setInstitution}
                    placeholder="University or laboratory"
                    placeholderTextColor={COLORS.gray400}
                    style={styles.input}
                  />
                </View>
              </>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                testID="auth-email-input"
                value={email}
                onChangeText={setEmail}
                placeholder="researcher@institution.edu"
                placeholderTextColor={COLORS.gray400}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                testID="auth-password-input"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••••••"
                placeholderTextColor={COLORS.gray400}
                secureTextEntry
                onSubmitEditing={submit}
                style={styles.input}
              />
            </View>

            {tab === 'register' && (
              <Text style={styles.passwordHint}>
                Use 8+ characters with uppercase, lowercase, number, and special character.
              </Text>
            )}

            {Boolean(error) && (
              <View style={styles.errorBox}>
                <Text testID="auth-error-text" style={styles.errorText}>
                  {error}
                </Text>
              </View>
            )}

            <PrimaryButton
              testID="auth-submit-button"
              label={
                loading
                  ? 'Please wait...'
                  : tab === 'login'
                  ? 'Sign In'
                  : 'Create Researcher Account'
              }
              onPress={submit}
              disabled={loading}
              style={{ width: '100%' }}
            />

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>OR CONTINUE WITH</Text>
              <View style={styles.orLine} />
            </View>

            <GoogleSignInButton
              disabled={loading}
              onError={setError}
              onClose={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            />

            <View style={styles.demoBox}>
              <Text style={styles.demoText}>
                <Text style={{ fontWeight: '800' }}>Demo Account:</Text> demo@orphaai.com / Demo1234
              </Text>
            </View>

            <Pressable
              testID="auth-api-config-toggle"
              onPress={() => setShowApiConfig((prev) => !prev)}
              style={styles.configToggle}
            >
              <Text style={styles.configToggleText}>
                {showApiConfig ? 'Hide Server Settings' : 'Configure Backend API URL'}
              </Text>
            </Pressable>

            {showApiConfig && (
              <View style={styles.configPanel}>
                <TextInput
                  testID="auth-api-url-input"
                  value={apiOverride}
                  onChangeText={setApiOverride}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
                <View style={styles.presetRow}>
                  <Pressable onPress={() => saveApiOverride(FALLBACK_API_BASE)} style={styles.presetBtn}>
                    <Text style={styles.presetBtnText}>Render Cloud</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => saveApiOverride(LOCAL_DEV_API_BASE)}
                    style={styles.presetBtn}
                  >
                    <Text style={styles.presetBtnText}>Local Emulator</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => saveApiOverride(apiOverride)}
                    style={[styles.presetBtn, { backgroundColor: COLORS.teal }]}
                  >
                    <Text style={[styles.presetBtnText, { color: COLORS.white }]}>Save</Text>
                  </Pressable>
                </View>
                {Boolean(apiSavedNote) && <Text style={styles.savedNote}>{apiSavedNote}</Text>}
              </View>
            )}
          </Panel>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.navyBg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 18 },
  card: { padding: 22, maxWidth: 480, width: '100%', alignSelf: 'center' },
  headerBlock: { alignItems: 'center', marginBottom: 20, gap: 6 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.navy, marginTop: 6 },
  subtitle: { fontSize: 13.5, color: COLORS.gray600 },
  tabGroup: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    marginBottom: 18,
    gap: 6,
  },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  tabBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.gray600 },
  tabTextActive: { fontWeight: '800', color: COLORS.navy },
  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.gray600, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.gray900,
    backgroundColor: COLORS.white,
  },
  passwordHint: { fontSize: 12, color: COLORS.gray600, marginBottom: 14, lineHeight: 17 },
  errorBox: {
    backgroundColor: COLORS.coralBg,
    borderColor: COLORS.coralBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    marginBottom: 14,
  },
  errorText: { color: COLORS.coral, fontSize: 13, lineHeight: 18 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18 },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.gray100 },
  orText: { fontSize: 11, fontWeight: '700', color: COLORS.gray600 },
  demoBox: {
    marginTop: 16,
    padding: 10,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    alignItems: 'center',
  },
  demoText: { fontSize: 12, color: COLORS.gray600 },
  configToggle: { marginTop: 12, alignItems: 'center' },
  configToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },
  configPanel: {
    marginTop: 10,
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.gray50,
    borderWidth: 1,
    borderColor: COLORS.gray100,
  },
  presetRow: { flexDirection: 'row', gap: 8 },
  presetBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  presetBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy },
  savedNote: { fontSize: 11.5, color: COLORS.teal, fontWeight: '700', textAlign: 'center' },
});
