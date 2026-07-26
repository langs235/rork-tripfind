import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/ThemeContext';
import { SANDBOX_DISCLOSURE } from '@/lib/sandboxLabels';

type Tone = 'dark' | 'light' | 'auto';

/**
 * Small, unobtrusive disclosure that the shown travel data is sample/estimated.
 * Frontend copy only.
 *
 * `tone` lets a screen with a fixed surface colour force legible contrast:
 *  - 'dark'  -> light text (for permanently-dark surfaces, e.g. trip-results)
 *  - 'light' -> dark text
 *  - 'auto'  -> follows the global app theme (default; for theme-driven screens)
 */
export default function SandboxNotice({
  tone = 'auto',
  style,
}: {
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const { isDark } = useTheme();
  const onDarkSurface = tone === 'dark' ? true : tone === 'light' ? false : isDark;

  const fg = onDarkSurface ? 'rgba(255,255,255,0.72)' : 'rgba(0,0,0,0.62)';
  const bg = onDarkSurface ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const border = onDarkSurface ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)';

  return (
    <View
      style={[styles.wrap, { backgroundColor: bg, borderColor: border }, style]}
      accessible
      accessibilityRole="text"
    >
      <Ionicons name="information-circle-outline" size={14} color={fg} />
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
    fontSize: 12,
    lineHeight: 16,
  },
});
