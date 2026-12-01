import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { COLORS } from '../theme/colors';

export default function GoogleSignInButton({
  disabled = false,
  onError,
  onClose,
  setIsLoggedIn,
}) {
  const { loginWithGoogleOAuth } = useAuth();
  const [busy, setBusy] = useState(false);

  const handlePress = async () => {
    if (disabled || busy) return;
    setBusy(true);
    try {
      const result = await loginWithGoogleOAuth();
      if (!result?.redirecting) {
        setIsLoggedIn?.(true);
        onClose?.();
      }
    } catch (err) {
      onError?.(err?.message || 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      testID="google-signin-button"
      onPress={handlePress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        (disabled || busy) && { opacity: 0.6 },
        pressed && { backgroundColor: COLORS.gray50 },
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={COLORS.navy} />
      ) : (
        <View style={styles.content}>
          <Ionicons name="logo-google" size={18} color="#DB4437" />
          <Text style={styles.label}>Continue with Google</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    color: COLORS.navy,
    fontSize: 14.5,
    fontWeight: '700',
  },
});
