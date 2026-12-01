import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const TONE_STYLES = Object.freeze({
  teal: { bg: '#F0FDF4', color: '#0F6E56', border: '#BBF7D0' },
  navy: { bg: '#F0F4F8', color: '#0C2B4B', border: '#CBD5E1' },
  amber: { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  purple: { bg: '#EEF2FF', color: '#4F46E5', border: '#C7D2FE' },
  cyan: { bg: '#ECFEFF', color: '#0891B2', border: '#A5F3FC' },
  coral: { bg: '#FFF1F2', color: '#E11D48', border: '#FECDD3' },
});

export function Badge({ children, tone = 'teal', style }) {
  const palette = TONE_STYLES[tone] || TONE_STYLES.teal;
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: palette.color }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
