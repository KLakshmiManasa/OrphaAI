import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import { STORAGE_KEYS } from '../config/env';
import { getStoredAccessToken, requestApi } from '../services/api';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext(null);

async function setSecureToken(key, value) {
  await AsyncStorage.setItem(key, value);
  if (Platform.OS !== 'web') {
    try {
      const SecureStore = await import('expo-secure-store');
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Ignore SecureStore unavailability on unsupported runtimes
    }
  }
}

async function removeSecureToken(key) {
  await AsyncStorage.removeItem(key).catch(() => {});
  if (Platform.OS !== 'web') {
    try {
      const SecureStore = await import('expo-secure-store');
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore SecureStore unavailability on unsupported runtimes
    }
  }
}

function extractAuthToken(payload) {
  if (!payload || typeof payload !== 'object') return '';
  return (
    payload.access_token ||
    payload.token ||
    payload.jwt ||
    payload.accessToken ||
    payload.authToken ||
    payload.idToken ||
    payload.id_token ||
    (payload.data &&
      (payload.data.access_token ||
        payload.data.token ||
        payload.data.jwt ||
        payload.data.accessToken ||
        payload.data.authToken)) ||
    ''
  );
}

function extractAuthUser(payload) {
  if (!payload || typeof payload !== 'object') return { email: 'researcher' };
  return (
    payload.user ||
    (payload.data && payload.data.user) ||
    payload.profile ||
    (payload.data && payload.data.profile) ||
    { email: 'researcher' }
  );
}

async function storeFlaskSession(payload) {
  const token = extractAuthToken(payload);
  if (token) {
    await setSecureToken(STORAGE_KEYS.accessToken, token);
    await AsyncStorage.setItem(STORAGE_KEYS.legacyToken, token);
  }
  const refresh =
    payload?.refreshToken ||
    payload?.refresh_token ||
    (payload?.data && (payload.data.refreshToken || payload.data.refresh_token));
  if (refresh) {
    await setSecureToken(STORAGE_KEYS.refreshToken, refresh);
  }
  const user = extractAuthUser(payload);
  if (user) {
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }
}

async function clearFlaskSession() {
  await removeSecureToken(STORAGE_KEYS.accessToken);
  await AsyncStorage.removeItem(STORAGE_KEYS.legacyToken).catch(() => {});
  await removeSecureToken(STORAGE_KEYS.refreshToken);
  await AsyncStorage.removeItem(STORAGE_KEYS.user).catch(() => {});
}

function normaliseFlaskUser(u) {
  if (!u) return null;
  const firstName = u.firstName ?? u.first_name ?? '';
  const lastName = u.lastName ?? u.last_name ?? '';
  return {
    id: u.id ?? null,
    email: u.email ?? '',
    firstName,
    lastName,
    fullName: u.fullName ?? `${firstName} ${lastName}`.trim(),
    avatarUrl: u.avatarUrl ?? u.avatar_url ?? null,
    role: u.role ?? 'user',
    institution: u.institution,
    source: u.source || 'flask',
  };
}

function normaliseSupabaseUser(supaUser, defaults = {}) {
  if (!supaUser) return null;
  const meta = supaUser.user_metadata || {};
  const email = supaUser.email || defaults.email || '';
  const rawName = String(meta.full_name || meta.name || defaults.fullName || '').trim();
  const firstName =
    meta.firstName ||
    meta.first_name ||
    meta.given_name ||
    defaults.firstName ||
    (rawName ? rawName.split(/\s+/)[0] : email.split('@')[0] || 'Researcher');
  const lastName =
    meta.lastName ||
    meta.last_name ||
    meta.family_name ||
    defaults.lastName ||
    (rawName ? rawName.split(/\s+/).slice(1).join(' ') : '');

  return {
    id: supaUser.id,
    email,
    firstName,
    lastName,
    fullName: rawName || `${firstName} ${lastName}`.trim(),
    avatarUrl: meta.avatar_url || meta.picture || null,
    role: meta.role || defaults.role || 'researcher',
    institution: meta.institution || defaults.institution || 'Research Institution',
    source: 'supabase',
    isActive: true,
  };
}

async function upsertSupabaseProfile(supabaseUser) {
  if (!supabaseUser) return;
  const meta = supabaseUser.user_metadata ?? {};
  await supabase.from('profiles').upsert(
    {
      id: supabaseUser.id,
      full_name: meta.full_name ?? meta.name ?? '',
      email: supabaseUser.email ?? '',
      avatar_url: meta.avatar_url ?? meta.picture ?? null,
      role: 'user',
    },
    { onConflict: 'id' }
  );
}

async function exchangeSupabaseForFlaskJwt(supabaseUser, accessToken) {
  if (!supabaseUser) throw new Error('No Supabase user provided');
  const meta = supabaseUser.user_metadata ?? {};
  let token = accessToken || '';
  if (!token) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    token = session?.access_token || '';
  }

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return requestApi('/auth/google-supabase', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      access_token: token,
      email: supabaseUser.email ?? '',
      full_name: meta.full_name ?? meta.name ?? '',
      avatar_url: meta.avatar_url ?? meta.picture ?? '',
      supabase_uid: supabaseUser.id,
    }),
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState('');

  const exchangingRef = useRef(false);
  const handledOAuthUrlsRef = useRef(new Set());

  const finishFlaskLogin = useCallback(async (data) => {
    await storeFlaskSession(data);
    const norm = normaliseFlaskUser(extractAuthUser(data)) || {
      id: null,
      email: 'researcher@orphaai.com',
      firstName: 'OrphaAI',
      lastName: 'Researcher',
      fullName: 'OrphaAI Researcher',
      avatarUrl: null,
      role: 'user',
      source: 'flask',
    };
    setUser(norm);
    setError('');
    return norm;
  }, []);

  const persistSupabaseSession = useCallback(async (supabaseUser, supaSession, defaults = {}) => {
    const norm = normaliseSupabaseUser(supabaseUser, defaults);
    if (!norm) return null;
    const token = supaSession?.access_token || '';
    if (token) {
      await setSecureToken(STORAGE_KEYS.accessToken, token);
      await AsyncStorage.setItem(STORAGE_KEYS.legacyToken, token);
    }
    if (supaSession?.refresh_token) {
      await setSecureToken(STORAGE_KEYS.refreshToken, supaSession.refresh_token);
    }
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(norm));
    setUser(norm);
    setError('');
    return norm;
  }, []);

  const doExchange = useCallback(
    async (supabaseUser, supaSession = null, defaults = {}) => {
      if (!supabaseUser || exchangingRef.current) return null;
      exchangingRef.current = true;
      try {
        let activeSession = supaSession;
        if (!activeSession?.access_token) {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          activeSession = session;
        }

        upsertSupabaseProfile(supabaseUser).catch(() => {});

        try {
          const data = await exchangeSupabaseForFlaskJwt(
            supabaseUser,
            activeSession?.access_token || ''
          );
          if (data && (data.user || extractAuthToken(data))) {
            return await finishFlaskLogin(data);
          }
        } catch (syncErr) {
          console.warn('[OrphaAI] Google->Flask exchange fallback to Supabase session:', syncErr?.message);
        }

        // Fallback cleanly: keep valid Supabase session instead of signing the user out
        return await persistSupabaseSession(supabaseUser, activeSession, {
          institution: 'Google OAuth User',
          ...defaults,
        });
      } finally {
        exchangingRef.current = false;
      }
    },
    [finishFlaskLogin, persistSupabaseSession]
  );

  const logout = useCallback(async () => {
    await clearFlaskSession();
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
    setError('');
    exchangingRef.current = false;
  }, []);

  const loginWithPassword = useCallback(
    async ({ email, password }) => {
      setError('');
      const cleanEmail = email.trim();
      let flaskErr = null;

      try {
        const data = await requestApi('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        return await finishFlaskLogin(data);
      } catch (err) {
        flaskErr = err;
      }

      try {
        const { data: supaData, error: supaErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (!supaErr && supaData?.user) {
          return await doExchange(supaData.user, supaData.session);
        }
        if (supaErr?.message && /confirm/i.test(supaErr.message)) {
          throw new Error(supaErr.message);
        }
      } catch (supaEx) {
        if (supaEx?.message && /confirm/i.test(supaEx.message)) {
          throw supaEx;
        }
      }

      throw flaskErr || new Error('Invalid email or password.');
    },
    [doExchange, finishFlaskLogin]
  );

  const registerWithPassword = useCallback(
    async ({ email, password, firstName, lastName, institution }) => {
      setError('');
      const cleanEmail = email.trim();
      const fullName = `${firstName} ${lastName}`.trim();
      const cleanInstitution = (institution || '').trim() || 'Research Institution';

      try {
        const data = await requestApi('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            email: cleanEmail,
            password,
            firstName,
            lastName,
            institution: cleanInstitution,
          }),
        });

        // Best-effort sync to Supabase without blocking registration
        supabase.auth
          .signUp({
            email: cleanEmail,
            password,
            options: {
              data: {
                firstName,
                lastName,
                name: fullName,
                full_name: fullName,
                institution: cleanInstitution,
                role: 'researcher',
              },
            },
          })
          .catch(() => {});

        return await finishFlaskLogin(data);
      } catch (flaskErr) {
        if (flaskErr?.status === 409 || flaskErr?.status === 400) {
          throw flaskErr;
        }

        const { data: supaData, error: supaErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              firstName,
              lastName,
              name: fullName,
              full_name: fullName,
              institution: cleanInstitution,
              role: 'researcher',
            },
          },
        });
        if (supaErr) {
          throw new Error(supaErr.message || flaskErr?.message || 'Registration failed.');
        }
        if (supaData?.user && supaData?.session) {
          return await persistSupabaseSession(supaData.user, supaData.session, {
            firstName,
            lastName,
            fullName,
            institution: cleanInstitution,
          });
        }
        if (supaData?.user) {
          throw new Error(
            'Account created on Supabase, but email verification is required before signing in.'
          );
        }
        throw flaskErr;
      }
    },
    [finishFlaskLogin, persistSupabaseSession]
  );

  const loginWithGoogleCredential = useCallback(
    async (credentialOrToken) => {
      setError('');
      let supaUser = null;
      let supaSession = null;

      try {
        const { data: supaAuth, error: supaErr } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: credentialOrToken,
        });
        if (!supaErr && supaAuth?.user) {
          supaUser = supaAuth.user;
          supaSession = supaAuth.session;
          upsertSupabaseProfile(supaUser).catch(() => {});
        }
      } catch (supaEx) {
        console.warn('[OrphaAI] Supabase signInWithIdToken exception:', supaEx?.message);
      }

      try {
        const data = await requestApi('/auth/google', {
          method: 'POST',
          body: JSON.stringify({
            credential: credentialOrToken,
            token: credentialOrToken,
            id_token: credentialOrToken,
            supabase_uid: supaUser?.id || undefined,
          }),
        });
        if (data && (data.user || extractAuthToken(data))) {
          return await finishFlaskLogin(data);
        }
      } catch (err) {
        if (!supaUser) {
          throw new Error(err?.message || 'Google sign-in failed to establish session.');
        }
      }

      if (supaUser) {
        return await persistSupabaseSession(supaUser, supaSession, {
          institution: 'Google OAuth User',
        });
      }

      throw new Error('Google sign-in failed to establish session.');
    },
    [finishFlaskLogin, persistSupabaseSession]
  );

  const completeOAuthFromUrl = useCallback(
    async (callbackUrl) => {
      if (!callbackUrl || typeof callbackUrl !== 'string') {
        throw new Error('Missing Google OAuth callback URL.');
      }
      if (handledOAuthUrlsRef.current.has(callbackUrl)) {
        return null;
      }
      handledOAuthUrlsRef.current.add(callbackUrl);

      const parsedUrl = new URL(callbackUrl);
      const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
      const errDesc =
        parsedUrl.searchParams.get('error_description') ||
        hashParams.get('error_description') ||
        parsedUrl.searchParams.get('error') ||
        hashParams.get('error');
      if (errDesc) {
        throw new Error(errDesc);
      }

      const code = parsedUrl.searchParams.get('code');
      const accessToken = hashParams.get('access_token') || parsedUrl.searchParams.get('access_token');
      const refreshToken =
        hashParams.get('refresh_token') || parsedUrl.searchParams.get('refresh_token');

      if (code) {
        const { data: exchData, error: exchErr } = await supabase.auth.exchangeCodeForSession(code);
        if (exchErr || !exchData?.user) {
          throw new Error(exchErr?.message || 'Failed to exchange OAuth code.');
        }
        return await doExchange(exchData.user, exchData.session);
      }

      if (accessToken && refreshToken) {
        const { data: sessionData, error: setErr } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (setErr || !sessionData?.user) {
          throw new Error(setErr?.message || 'Failed to establish Supabase session.');
        }
        return await doExchange(sessionData.user, sessionData.session);
      }

      throw new Error('Could not complete Google OAuth flow.');
    },
    [doExchange]
  );

  const loginWithGoogleOAuth = useCallback(async () => {
    setError('');

    if (Platform.OS === 'web') {
      let redirectUrl = 'http://localhost:8081';
      if (typeof window !== 'undefined' && window.location?.origin) {
        redirectUrl = window.location.origin;
      } else {
        const Linking = await import('expo-linking');
        redirectUrl = Linking.createURL('auth/callback');
      }

      const { data, error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: false,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (oauthErr || !data?.url) {
        const msg = oauthErr?.message || 'Unable to initiate Google OAuth session.';
        setError(msg);
        throw new Error(msg);
      }

      return { redirecting: true, url: data.url };
    }

    const [ConstantsModule, Linking, WebBrowser] = await Promise.all([
      import('expo-constants'),
      import('expo-linking'),
      import('expo-web-browser'),
    ]);
    const Constants = ConstantsModule.default || ConstantsModule;
    const ExecutionEnvironment = ConstantsModule.ExecutionEnvironment;
    const isExpoGo =
      Constants?.appOwnership === 'expo' ||
      Constants?.executionEnvironment === ExecutionEnvironment?.StoreClient;
    const linkingUri = typeof Constants?.linkingUri === 'string' ? Constants.linkingUri : '';
    const expoGoScheme = linkingUri.startsWith('exps://') ? 'exps' : 'exp';
    const redirectUrl = isExpoGo
      ? Linking.createURL('auth/callback', { scheme: expoGoScheme })
      : Linking.createURL('auth/callback', { scheme: 'orphaai' });

    const { data, error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (oauthErr || !data?.url) {
      const msg = oauthErr?.message || 'Unable to initiate Google OAuth session.';
      setError(msg);
      throw new Error(msg);
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
    if (result.type !== 'success' || !result.url) {
      const msg = 'Google sign-in was cancelled.';
      setError(msg);
      throw new Error(msg);
    }

    return await completeOAuthFromUrl(result.url);
  }, [completeOAuthFromUrl]);

  const restoreSession = useCallback(async () => {
    setInitializing(true);
    setError('');
    try {
      const storedUserRaw = await AsyncStorage.getItem(STORAGE_KEYS.user).catch(() => null);
      let storedUser = null;
      if (storedUserRaw) {
        try {
          storedUser = JSON.parse(storedUserRaw);
        } catch {
          storedUser = null;
        }
      }

      const existingToken = await getStoredAccessToken();
      if (existingToken && storedUser?.source !== 'supabase') {
        try {
          const data = await requestApi('/auth/me');
          setUser(normaliseFlaskUser(data.user));
          return;
        } catch {
          await clearFlaskSession();
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        await doExchange(session.user, session);
        return;
      }

      if (storedUser && existingToken) {
        setUser(normaliseFlaskUser(storedUser));
        return;
      }

      setUser(null);
    } finally {
      setInitializing(false);
    }
  }, [doExchange]);

  useEffect(() => {
    let active = true;
    let linkingSub = null;

    if (Platform.OS === 'web') {
      import('expo-web-browser')
        .then((WebBrowser) => WebBrowser.maybeCompleteAuthSession())
        .catch(() => {});
    } else {
      const handleIncomingUrl = (url) => {
        if (!active || !url || typeof url !== 'string') return;
        const hasAuthParams =
          url.includes('auth/callback') &&
          (url.includes('code=') || url.includes('access_token=') || url.includes('error='));
        if (!hasAuthParams) return;
        completeOAuthFromUrl(url).catch((err) => {
          if (active) setError(err?.message || 'Failed to complete Google sign-in.');
        });
      };

      import('expo-linking')
        .then((Linking) => {
          if (!active) return;
          Linking.getInitialURL().then(handleIncomingUrl).catch(() => {});
          linkingSub = Linking.addEventListener('url', (event) => handleIncomingUrl(event?.url));
        })
        .catch(() => {});
    }

    Promise.resolve().then(() => {
      if (active) restoreSession();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        doExchange(session.user, session);
      }
    });

    return () => {
      active = false;
      linkingSub?.remove?.();
      subscription?.unsubscribe();
    };
  }, [restoreSession, doExchange, completeOAuthFromUrl]);

  const setIsLoggedIn = useCallback((val) => {
    if (!val) {
      clearFlaskSession();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: Boolean(user),
      setIsLoggedIn,
      setUser,
      initializing,
      error,
      loginWithPassword,
      registerWithPassword,
      loginWithGoogleOAuth,
      loginWithGoogleCredential,
      logout,
      refreshUser: restoreSession,
    }),
    [
      user,
      setIsLoggedIn,
      initializing,
      error,
      loginWithPassword,
      registerWithPassword,
      loginWithGoogleOAuth,
      loginWithGoogleCredential,
      logout,
      restoreSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
