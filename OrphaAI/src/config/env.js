import { Platform } from 'react-native';

export const FALLBACK_API_BASE = 'https://orphaai-backend-nebu.onrender.com/api/v1';

const IS_LOCAL_WEB_HOST =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  /^(localhost|127\.0\.0\.1)$/i.test(window.location?.hostname || '');

export const LOCAL_DEV_API_BASE =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api/v1'
    : 'http://localhost:5000/api/v1';

const IS_DEV_MODE = typeof __DEV__ !== 'undefined' && __DEV__;

export const API_BASE =
  IS_DEV_MODE && (IS_LOCAL_WEB_HOST || Platform.OS !== 'web')
    ? LOCAL_DEV_API_BASE
    : process.env.EXPO_PUBLIC_API_BASE || FALLBACK_API_BASE;

export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  'https://rueqocfsletjyyvfzfdg.supabase.co';

export const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZXFvY2ZzbGV0anl5dmZ6ZmRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2ODY1NDksImV4cCI6MjA5NzI2MjU0OX0.6GC5vJuc7OEaKHpB0ZGvkLgOHYvyZQNEh9r3CjOkGHg';

export const GOOGLE_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  '645276021991-2npbgjkdq4ih7oumiqb632tcfc411eds.apps.googleusercontent.com';

export const DEFAULT_OLLAMA_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:11434'
    : 'http://localhost:11434';

export const OLLAMA_MODEL = 'orpha-ai';

export const STORAGE_KEYS = Object.freeze({
  accessToken: 'orphaai_access_token',
  legacyToken: 'orphaai_token',
  refreshToken: 'orphaai_refresh_token',
  user: 'orphaai_user',
  ollamaHostUrl: 'orphaai_ollama_host_url',
  apiBaseOverride: 'orphaai_api_base_override',
});
