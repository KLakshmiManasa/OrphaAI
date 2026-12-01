import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

export default function ProtectedRoute({ children, loading, user, fallback = null }) {
  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={COLORS.teal} />
        <Text style={styles.loadingText}>Restoring secure session...</Text>
      </View>
    );
  }

  if (!user) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.gray50,
    gap: 12,
  },
  loadingText: {
    color: COLORS.gray600,
    fontWeight: '700',
    fontSize: 15,
  },
});
