import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { SANDBOX_DISCLOSURE } from '@/lib/sandboxLabels';

/**
 * Small, unobtrusive disclosure that the shown travel data is sample/estimated.
 * Frontend copy only. Theme-aware so it stays legible in light and dark mode.
 */
export default function SandboxNotice({ style }: { style?: StyleProp<ViewStyle> }) {
  const { isDark } = useTheme();
  const fg = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.5)';
  const bg = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
  const border = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)';
  return (
    <View
      style={[styles.wrap, { backgroundColor: bg, borderColor: border }, style]}
      accessible
      accessibilityRole="text"
    >
      <Ionicons name="information-circle-outline" size={13} color={fg} />
      <Text style={[styles.text, { color: fg }]}>{SANDBOX_DISCLOSURE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
  },
});
