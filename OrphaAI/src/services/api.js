import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  API_BASE,
  FALLBACK_API_BASE,
  LOCAL_DEV_API_BASE,
  STORAGE_KEYS,
} from '../config/env';

const DEFAULT_TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'ApiError';
    this.payload = options.payload;
    this.suggestions = options.suggestions;
    this.status = options.status;
  }
}

export async function getStoredAccessToken() {
  try {
    const token =
      (await AsyncStorage.getItem(STORAGE_KEYS.accessToken)) ||
      (await AsyncStorage.getItem(STORAGE_KEYS.legacyToken)) ||
      '';
    return token;
  } catch {
    return '';
  }
}

export async function getActiveApiBase() {
  try {
    const override = await AsyncStorage.getItem(STORAGE_KEYS.apiBaseOverride);
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore storage read failure
  }
  return API_BASE;
}

export async function getCandidateApiBases() {
  const candidates = [];
  const pushUnique = (url) => {
    const clean = typeof url === 'string' ? url.trim().replace(/\/+$/, '') : '';
    if (clean && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  try {
    const override = await AsyncStorage.getItem(STORAGE_KEYS.apiBaseOverride);
    if (override && override.trim()) {
      pushUnique(override);
    }
  } catch {
    // Ignore storage read failure
  }

  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  if (isDev) {
    pushUnique(LOCAL_DEV_API_BASE);
    pushUnique(API_BASE);
    pushUnique(process.env.EXPO_PUBLIC_API_BASE);
    pushUnique(FALLBACK_API_BASE);
  } else {
    pushUnique(API_BASE);
    pushUnique(FALLBACK_API_BASE);
    pushUnique(LOCAL_DEV_API_BASE);
  }

  return candidates;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function requestApi(path, options = {}) {
  const token = await getStoredAccessToken();
  const bases = await getCandidateApiBases();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response = null;
  let lastNetworkErr = null;

  for (let i = 0; i < bases.length; i += 1) {
    const base = bases[i];
    const hasNext = i < bases.length - 1;
    try {
      const res = await fetchWithTimeout(`${base}${path}`, { ...options, headers });
      // Retry next backend only on gateway/proxy outage when a fallback exists
      if (hasNext && (res.status === 502 || res.status === 503 || res.status === 504)) {
        continue;
      }
      response = res;
      break;
    } catch (err) {
      lastNetworkErr = err;
    }
  }

  if (!response) {
    throw new ApiError(
      lastNetworkErr?.name === 'AbortError'
        ? 'Server request timed out. Please verify your backend server is running.'
        : 'Unable to connect to OrphaAI servers. Please check your network connection.'
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (
    response.status === 401 &&
    token &&
    !options._retriedWithoutAuth &&
    !String(path).startsWith('/auth/') &&
    /invalid token|expired/i.test(String(payload.error || payload.message || ''))
  ) {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.accessToken,
      STORAGE_KEYS.legacyToken,
      STORAGE_KEYS.refreshToken,
    ]).catch(() => {});
    const retryHeaders = { ...(options.headers || {}) };
    delete retryHeaders.Authorization;
    return requestApi(path, { ...options, headers: retryHeaders, _retriedWithoutAuth: true });
  }

  if (!response.ok) {
    throw new ApiError(payload.error || payload.message || `Request failed (${response.status})`, {
      payload,
      suggestions: Array.isArray(payload.suggestions) ? payload.suggestions : undefined,
      status: response.status,
    });
  }

  return payload;
}

export async function api(path, options = {}) {
  return requestApi(path, options);
}
